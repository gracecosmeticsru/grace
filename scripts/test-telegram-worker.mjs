// Standalone, finite rehearsal with a new temporary D1 and a fake provider. No live mode.
import assert from 'node:assert/strict';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve, sep} from 'node:path';
import {createTelegramWorker} from '../lib/telegram-worker.ts';
import {fakeTelegram, openLocalDatabase, seedDemo} from './telegram-local.mjs';

if (process.argv.length !== 2) throw Error('This isolated simulation accepts no arguments');
const directory = await mkdtemp(resolve(tmpdir(), 'grace-worker-simulation-'));
let storage;
try {
  storage = await openLocalDatabase({directory});
  const {db} = storage;
  await seedDemo(db);
  const fake = fakeTelegram();
  let attempts = 0;
  const worker = createTelegramWorker({
    db, enabled: true, expectedTitle: 'Тест группа',
    token: '123456789:isolated_fixture_no_external_network', chatId: '-1001234567890',
    fetcher: async (url, init) => {
      if (new URL(url).pathname.endsWith('/sendMessage') && ++attempts === 1) {
        return Response.json({ok: false, error_code: 429, parameters: {retry_after: 5}}, {status: 429});
      }
      return fake(url, init);
    },
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);
  try {
    await worker.run(controller.signal, result => {
      console.log(JSON.stringify({mode: 'simulation', ...result}));
      if (result.state === 'sent' || !['idle', 'pending'].includes(result.state)) controller.abort();
    });
  } finally {clearTimeout(timeout);}
  assert.equal(attempts, 2);
  assert.deepEqual(await db.prepare(`SELECT (SELECT COUNT(*) FROM guest_orders) AS orders, COUNT(*) AS jobs,
    SUM(state='sent') AS sent, SUM(json_array_length(message_ids_json)) AS acknowledgements FROM order_outbox`).first(),
    {orders: 1, jobs: 1, sent: 1, acknowledgements: 1});
  assert.equal((await worker.tick()).state, 'idle');
  console.log('PASS simulation: 1 order, 1 job, 1 fake acceptance after rate limit, 0 external requests.');
} finally {
  await storage?.dispose();
  assert.ok(resolve(directory).startsWith(resolve(tmpdir()) + sep + 'grace-worker-simulation-'));
  await rm(directory, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
}
