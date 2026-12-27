// Standalone scheduler entry point. No host bindings, environment reads or implicit transport.
import {createTelegramOutbox} from './telegram-outbox.ts';

type Settings = Parameters<typeof createTelegramOutbox>[0] & {
  fetcher: typeof fetch;
  expectedTitle: string;
};
type Dispatch = Awaited<ReturnType<ReturnType<typeof createTelegramOutbox>['processOne']>>;
type Queue = {
  pending: number;
  sending: number;
  rejected: number;
  uncertain: number;
  oldestPendingAt: number | null;
  dueAt: number | null;
  leaseUntil: number | null;
  nextSendAt: number | null;
};
type Tick = Pick<Dispatch, 'state' | 'code'> & {
  queue: Pick<Queue, 'pending' | 'sending' | 'rejected' | 'uncertain'> & {oldestPendingMs: number} | null;
  nextCheckMs: number;
};
const pollMs = 15_000;

async function queueStatus(db: D1Database) {
  return db.prepare(`SELECT
    COUNT(CASE WHEN state='pending' THEN 1 END) AS pending,
    COUNT(CASE WHEN state='sending' THEN 1 END) AS sending,
    COUNT(CASE WHEN state='failed' AND COALESCE(failure_code,'')!='delivery_unknown' THEN 1 END) AS rejected,
    COUNT(CASE WHEN state='failed' AND failure_code='delivery_unknown' THEN 1 END) AS uncertain,
    MIN(CASE WHEN state='pending' THEN created_at END) AS oldestPendingAt,
    MIN(CASE WHEN state='pending' THEN next_attempt_at END) AS dueAt,
    MIN(CASE WHEN state='sending' THEN lease_until END) AS leaseUntil,
    (SELECT next_send_at FROM telegram_dispatch WHERE id=1) AS nextSendAt
    FROM order_outbox o LEFT JOIN guest_orders g ON o.order_id=g.id WHERE o.state!='sent'`).first<Queue>();
}

function pause(ms: number, signal: AbortSignal) {
  return new Promise<void>(resolve => {
    if (signal.aborted) return resolve();
    const timer = setTimeout(finish, ms);
    function finish() {
      clearTimeout(timer);
      signal.removeEventListener('abort', finish);
      resolve();
    }
    signal.addEventListener('abort', finish, {once: true});
  });
}

export function createTelegramWorker(settings: Settings) {
  if (typeof settings.fetcher !== 'function' || !settings.expectedTitle?.trim()) throw Error('Explicit transport and destination required');
  const outbox = createTelegramOutbox(settings);
  const now = settings.now ?? Date.now;
  let active: Promise<Tick> | undefined;

  async function processTick(): Promise<Tick> {
    if (!settings.enabled) return {state: 'disabled', queue: null, nextCheckMs: pollMs};
    try {
      const {state, code} = await outbox.processOne();
      const row = await queueStatus(settings.db);
      if (!row || (row.pending && row.nextSendAt === null)) throw Error('Queue unavailable');
      const {pending, sending, rejected, uncertain, dueAt, leaseUntil, nextSendAt, oldestPendingAt} = row;
      const time = now();
      const nextReady = dueAt == null ? Infinity : Math.max(dueAt, nextSendAt ?? 0);
      const nextEvent = Math.min(nextReady, leaseUntil ?? Infinity);
      const nextCheckMs = state === 'blocked' ? pollMs : Math.max(1000, Math.min(pollMs, nextEvent - time));
      // Only aggregate counters and a bounded error code leave the worker.
      return {state, ...(code ? {code} : {}), nextCheckMs,
        queue: {pending, sending, rejected, uncertain, oldestPendingMs: oldestPendingAt == null ? 0 : Math.max(0, time - oldestPendingAt)}};
    } catch {
      return {state: 'blocked', code: 'storage_unavailable', queue: null, nextCheckMs: pollMs};
    }
  }

  // A scheduler may call tick() directly. The database claim protects separate processes.
  function tick() {
    active ??= processTick().finally(() => {active = undefined;});
    return active;
  }

  // A long-running process can instead await run(). Stopping never aborts an in-flight send.
  async function run(signal: AbortSignal, report: (tick: Tick) => void, wait = pause) {
    while (!signal.aborted) {
      const result = await tick();
      report(result);
      if (result.state === 'disabled' || signal.aborted) return;
      await wait(result.nextCheckMs, signal);
    }
  }
  return {tick, run};
}
