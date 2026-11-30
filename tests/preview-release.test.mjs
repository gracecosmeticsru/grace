import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, mkdirSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {validateRecord, validateRun, validateTrustedRun, validateControlDiff, validateControlHistory, validateWorkerConfig, switchVersion} from '../scripts/preview-release.mjs';

const sourceSha = 'a'.repeat(40), controlSha = 'b'.repeat(40), archiveSha256 = 'c'.repeat(64);
const previous = '11111111-1111-1111-1111-111111111111', target = '22222222-2222-2222-2222-222222222222';
const record = {enabled: true, action: 'promote', sourceSha, archiveSha256, runId: 1, runAttempt: 1, artifactId: 2,
  expectedActiveVersion: previous, versionId: target, acceptedSourceSha: sourceSha, acceptedVersionId: target};

test('disabled record is inert; mutations require explicit accepted identity and expected active version', () => {
  assert.equal(validateRecord({enabled: false}), false);
  assert.equal(validateRecord(record), true);
  for (const change of [{acceptedSourceSha: controlSha}, {expectedActiveVersion: null}, {versionId: '--inject'}, {runId: '1'}, {action: 'deploy'}])
    assert.throws(() => validateRecord({...record, ...change}));
  assert.equal(validateRecord({...record, action: 'bootstrap', expectedActiveVersion: null}), true);
  assert.throws(() => validateRecord({...record, action: 'rollback'}));
  assert.equal(validateRecord({...record, action: 'rollback', controlSourceSha: controlSha, controlRunId: 3, controlRunAttempt: 1}), true);
});

test('failed, foreign, stale-attempt or mismatched artifacts cannot authorize upload', () => {
  const run = {repository: {full_name: 'gracecosmeticsru/grace'}, head_repository: {full_name: 'gracecosmeticsru/grace'},
    event: 'push', head_branch: 'codex/r03-test-site', head_sha: sourceSha, path: '.github/workflows/checks.yml',
    status: 'completed', conclusion: 'success', id: 1, run_attempt: 1};
  const artifact = {id: 2, expired: false, name: `grace-build-${sourceSha}-1-1`, digest: `sha256:${archiveSha256}`,
    workflow_run: {id: 1, head_sha: sourceSha}};
  validateRun(record, run, artifact);
  for (const change of [{conclusion: 'failure'}, {event: 'pull_request'}, {head_sha: controlSha}, {run_attempt: 2}, {path: '.github/workflows/other.yml'}, {head_repository: {full_name: 'other/fork'}}])
    assert.throws(() => validateRun(record, {...run, ...change}, artifact));
  for (const change of [{digest: `sha256:${'d'.repeat(64)}`}, {expired: true}, {workflow_run: {id: 3, head_sha: sourceSha}}])
    assert.throws(() => validateRun(record, run, {...artifact, ...change}));
  const control = {sourceSha: controlSha, runId: 3, runAttempt: 1};
  validateTrustedRun(control, {...run, head_sha: controlSha, id: 3});
  assert.throws(() => validateTrustedRun(control, {...run, head_sha: controlSha, id: 3, conclusion: 'failure'}));
});

test('record-only acceptance rejects executable changes, deletions and renames', () => {
  validateControlDiff([{status: 'M', path: 'deploy/preview-release.json'}, {status: 'A', path: 'docs/acceptance.md'}]);
  for (const entry of [{status: 'M', path: 'scripts/preview-release.mjs'}, {status: 'D', path: 'docs/old.md'},
    {status: 'R100', path: 'docs/new.md'}, {status: 'A', path: 'docs/hook.mjs'}]) assert.throws(() => validateControlDiff([entry]));
  assert.throws(() => validateControlDiff([]));
});

test('artifact config cannot attach resources, enable orders, run a build hook or target another Worker', () => {
  const config = {name: 'grace-review', main: 'index.js', no_bundle: true, workers_dev: true, preview_urls: true,
    assets: {directory: '../client'}, vars: {GRACE_ORDERS_ENABLED: '0', GRACE_ORDER_TEST_MODE: '0'}};
  validateWorkerConfig(config);
  validateWorkerConfig({...config, build: {watch_dir: './src'}}); // Generated Wrangler default, not an executable build command.
  for (const change of [{name: 'production'}, {vars: {GRACE_ORDERS_ENABLED: '1'}}, {d1_databases: [{binding: 'DB'}]},
    {build: {command: 'evil'}}, {routes: ['example.com/*']}, {triggers: {crons: ['* * * * *']}}])
    assert.throws(() => validateWorkerConfig({...config, ...change}));
});

test('rollback accepts the old artifact after a real app change only with a separately tested current uploader baseline', () => {
  const directory = mkdtempSync(join(tmpdir(), 'grace-release-history-'));
  const git = args => execFileSync('git', args, {cwd: directory, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']});
  try {
    git(['init']); git(['config', 'user.email', 'fixture@example.invalid']); git(['config', 'user.name', 'Fixture']);
    mkdirSync(join(directory, 'app')); mkdirSync(join(directory, 'deploy'));
    writeFileSync(join(directory, 'app/page.tsx'), 'version A');
    writeFileSync(join(directory, 'deploy/preview-release.json'), '{}');
    git(['add', '.']); git(['commit', '-m', 'A']); const oldSource = git(['rev-parse', 'HEAD']).trim();
    writeFileSync(join(directory, 'app/page.tsx'), 'version B');
    git(['add', '.']); git(['commit', '-m', 'B']); const currentSource = git(['rev-parse', 'HEAD']).trim();
    writeFileSync(join(directory, 'deploy/preview-release.json'), '{"action":"rollback"}');
    git(['add', '.']); git(['commit', '-m', 'control']); const control = git(['rev-parse', 'HEAD']).trim();
    assert.throws(() => validateControlHistory({action: 'promote', sourceSha: oldSource}, control, git), /Only the release/);
    validateControlHistory({action: 'rollback', sourceSha: oldSource, controlSourceSha: currentSource}, control, git);
    assert.throws(() => validateControlHistory({action: 'rollback', sourceSha: oldSource, controlSourceSha: oldSource}, control, git), /Only the release/);
    mkdirSync(join(directory, 'scripts'));
    writeFileSync(join(directory, 'scripts/preview-release.mjs'), 'untested privileged uploader change');
    git(['add', '.']); git(['commit', '-m', 'untested uploader']);
    assert.throws(() => validateControlHistory({action: 'rollback', sourceSha: oldSource, controlSourceSha: currentSource}, git(['rev-parse', 'HEAD']).trim(), git), /Only the release/);
  } finally { rmSync(directory, {recursive: true, force: true}); }
});

function runtime({head = controlSha, active = previous, afterSwitch, verifyPublic} = {}) {
  const writes = [];
  const state = {head, active};
  const io = {readHead: async () => state.head, readActive: async () => state.active,
    deploy: async id => { writes.push(id); state.active = id; if (writes.length === 1) await afterSwitch?.(state); }, verifyPublic};
  return {io, state, writes};
}
const request = {controlSha, target, expected: previous};

test('stale record and wrong active precondition perform zero switches', async () => {
  for (const setup of [{head: sourceSha}, {active: target}]) {
    const r = runtime(setup);
    await assert.rejects(switchVersion(request, r.io));
    assert.deepEqual(r.writes, []);
  }
});

test('successful promotion and rollback read back the explicit target', async () => {
  const r = runtime();
  assert.equal(await switchVersion(request, r.io), target);
  assert.equal(await switchVersion({controlSha, target: previous, expected: target}, r.io), previous);
  assert.deepEqual(r.writes, [target, previous]);
});

test('superseded head and ambiguous success are failed and restore the previous active version without retrying target', async () => {
  for (const afterSwitch of [state => { state.head = sourceSha; }, () => { throw new Error('response lost'); }]) {
    const r = runtime({afterSwitch});
    await assert.rejects(switchVersion(request, r.io), /UNACCEPTED/);
    assert.deepEqual(r.writes, [target, previous]);
    assert.equal(r.state.active, previous);
  }
});

test('a public marker mismatch also restores previous version; an external active version is not overwritten', async () => {
  const r = runtime({verifyPublic: () => { throw new Error('wrong SHA'); }});
  await assert.rejects(switchVersion(request, r.io), /UNACCEPTED/);
  assert.deepEqual(r.writes, [target, previous]);
  const external = runtime({afterSwitch: state => { state.active = 'external-version'; }});
  await assert.rejects(switchVersion(request, external.io), /UNACCEPTED/);
  assert.deepEqual(external.writes, [target]);
  assert.equal(external.state.active, 'external-version');
});
