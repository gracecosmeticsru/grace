import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import ts from 'typescript';

// Execute the real hook with controlled effects, fetch and debounce timers; no live CDEK traffic.
function harness() {
  let state, dependencies, cleanup;
  const requests = [], timers = new Map();
  const react = {
    useState(initial) {state ??= initial; return [state, value => {state = value;}];},
    useEffect(effect, next) {
      if (!dependencies || next.some((value, index) => value !== dependencies[index])) {
        cleanup?.(); dependencies = next; cleanup = effect();
      }
    },
  };
  const require = createRequire(import.meta.url);
  const source = readFileSync(new URL('../components/cdek-pickup-list.tsx', import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source + '\nexport {useCdekList};', {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX},
  });
  const exports = {};
  new Function('require', 'exports', 'fetch', 'setTimeout', 'clearTimeout', compiled.outputText)(
    id => id === 'react' ? react : id.endsWith('.css') ? {} : require(id), exports,
    (url, {signal}) => new Promise((resolve, reject) => {requests.push({url, signal, resolve, reject});}),
    callback => {const id = Symbol(); timers.set(id, callback); return id;},
    id => timers.delete(id),
  );
  return {
    render(query, retry = 0) {
      exports.useCdekList(query, retry);
      // Observe the committed effect's state update, exposing only the UI contract.
      const {data, loading, error} = exports.useCdekList(query, retry);
      return data ? {data, loading, error} : {loading, error};
    }, requests, timers,
    start() {const [id, callback] = timers.entries().next().value; timers.delete(id); return callback();},
    unmount() {cleanup?.();},
  };
}

test('CDEK list resets loading on retry and ignores stale results, errors and unmounted requests', async () => {
  const h = harness(), query = 'action=cities&q=test';
  assert.deepEqual(h.render(''), {loading: false, error: false});
  assert.equal(h.timers.size, 0);
  assert.deepEqual(h.render(query), {loading: true, error: false});
  const first = h.start();
  h.requests[0].resolve(Response.json({items: [], hasMore: false})); await first;
  assert.equal(h.render(query).loading, false);
  assert.deepEqual(h.render(query).data.items, []);

  assert.deepEqual(h.render(query, 1), {loading: true, error: false});
  const failed = h.start();
  h.requests[1].resolve(Response.json({items: 'invalid', hasMore: false})); await failed;
  assert.equal(h.render(query, 1).error, true);
  assert.deepEqual(h.render(query, 2), {loading: true, error: false});
  const retry = h.start();
  h.requests[2].resolve(Response.json({items: [{code: 44}], hasMore: true})); await retry;
  assert.equal(h.render(query, 2).data.items[0].code, 44);

  h.render(query, 3); const staleSuccess = h.start();
  assert.deepEqual(h.render('action=cities&q=new', 3), {loading: true, error: false});
  assert.equal(h.requests[3].signal.aborted, true);
  const current = h.start();
  h.requests[4].resolve(Response.json({items: [{code: 99}], hasMore: false})); await current;
  h.requests[3].resolve(Response.json({items: [{code: 44}], hasMore: false})); await staleSuccess;
  assert.equal(h.render('action=cities&q=new', 3).data.items[0].code, 99);

  h.render(query, 4); const staleFailure = h.start();
  assert.deepEqual(h.render(''), {loading: false, error: false});
  assert.equal(h.requests[5].signal.aborted, true);
  h.requests[5].reject(Error('late failure')); await staleFailure;
  assert.deepEqual(h.render(''), {loading: false, error: false});
  assert.deepEqual(h.render(query, 5), {loading: true, error: false});
  assert.equal(h.timers.size, 1);
  h.render(''); assert.equal(h.timers.size, 0);
  h.render(query, 6); const unmounted = h.start(); h.unmount();
  assert.equal(h.requests[6].signal.aborted, true);
  h.requests[6].resolve(Response.json({items: [{code: 1}], hasMore: false})); await unmounted;
  assert.deepEqual(h.render(query, 6), {loading: true, error: false});
  assert.equal(h.requests.length, 7);
});

test('returning to a previous CDEK query starts a fresh loading state, even with the same retry number', async () => {
  const h = harness(), a = 'action=points&cityCode=44&q=', b = a + 'street';
  h.render(a); const first = h.start();
  h.requests[0].resolve(Response.json({items: [{code: 'old'}], hasMore: false})); await first;
  assert.equal(h.render(a).data.items[0].code, 'old');
  h.render(b); const pending = h.start();
  assert.equal(h.render(a).loading, true);
  assert.equal(h.render(a).data, undefined);
  assert.equal(h.requests[1].signal.aborted, true);
  h.requests[1].reject(Error('cancelled B')); await pending;
  const repeated = h.start();
  h.requests[2].resolve(Response.json({items: [{code: 'fresh'}], hasMore: false})); await repeated;
  assert.equal(h.render(a).data.items[0].code, 'fresh');
  h.render(''); assert.equal(h.render(a).loading, true);
  assert.equal(h.render(a).data, undefined);
  h.unmount(); assert.equal(h.timers.size, 0);
});
