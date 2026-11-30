import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const repo = 'gracecosmeticsru/grace';
const branch = 'codex/r03-test-site';
const worker = 'grace-review';
const recordPath = 'deploy/preview-release.json';
const sha = /^[a-f0-9]{40}$/;
const hash = /^[a-f0-9]{64}$/;
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const check = (condition, message) => { if (!condition) throw new Error(message); };
const digest = value => createHash('sha256').update(value).digest('hex');

export function validateRecord(record) {
  if (record.enabled === false) return false;
  check(record.enabled === true && ['bootstrap', 'upload', 'promote', 'rollback'].includes(record.action), 'Invalid release action');
  check(sha.test(record.sourceSha) && hash.test(record.archiveSha256), 'Invalid source/archive identity');
  check([record.runId, record.runAttempt, record.artifactId].every(n => Number.isSafeInteger(n) && n > 0), 'Invalid Actions identity');
  check(record.action === 'bootstrap' ? record.expectedActiveVersion === null : uuid.test(record.expectedActiveVersion), 'Explicit expected active version required');
  if (['promote', 'rollback'].includes(record.action)) {
    check(uuid.test(record.versionId) && record.acceptedSourceSha === record.sourceSha && record.acceptedVersionId === record.versionId, 'Explicit accepted SHA/version pair required');
  }
  if (record.action === 'rollback') check(sha.test(record.controlSourceSha) &&
    [record.controlRunId, record.controlRunAttempt].every(n => Number.isSafeInteger(n) && n > 0), 'Rollback requires a separately tested current uploader source/run');
  return true;
}

export function validateTrustedRun({sourceSha, runId, runAttempt}, run) {
  check(run.repository?.full_name === repo && run.head_repository?.full_name === repo && run.event === 'push' &&
    run.head_branch === branch && run.head_sha === sourceSha && run.path === '.github/workflows/checks.yml' &&
    run.status === 'completed' && run.conclusion === 'success' && run.id === runId && run.run_attempt === runAttempt,
  'Source must be a successful trusted checks run for the exact SHA/attempt');
}

export function validateRun(record, run, artifact) {
  validateTrustedRun(record, run);
  check(artifact.id === record.artifactId && !artifact.expired &&
    artifact.name === `grace-build-${record.sourceSha}-${record.runId}-${record.runAttempt}` &&
    artifact.digest === `sha256:${record.archiveSha256}` && artifact.workflow_run?.id === record.runId &&
    artifact.workflow_run?.head_sha === record.sourceSha, 'Artifact provenance mismatch');
}

// A release-control commit may accept an already tested source; executable changes require a new checks run.
export function validateControlDiff(entries) {
  check(entries.length > 0, 'Release record must be committed after the tested source');
  for (const {status, path} of entries) check(['A', 'M'].includes(status) &&
    (path === recordPath || /^docs\/.+\.md$/.test(path)), 'Only the release record and Markdown documentation may follow the tested source');
}

export function validateControlHistory(record, controlSha, git) {
  const testedControl = record.action === 'rollback' ? record.controlSourceSha : record.sourceSha;
  git(['merge-base', '--is-ancestor', testedControl, controlSha]);
  const parts = git(['diff', '--no-renames', '--name-status', '-z', testedControl, controlSha]).split('\0').filter(Boolean);
  validateControlDiff(Array.from({length: parts.length / 2}, (_, i) => ({status: parts[i * 2], path: parts[i * 2 + 1]})));
}

export function validateWorkerConfig(config) {
  check(config.name === worker && config.main === 'index.js' && config.no_bundle === true &&
    config.workers_dev === true && config.preview_urls === true && config.assets?.directory === '../client', 'Unexpected preview Worker config');
  check(JSON.stringify(config.vars) === JSON.stringify({GRACE_ORDERS_ENABLED: '0', GRACE_ORDER_TEST_MODE: '0'}), 'Only disabled order flags are allowed');
  for (const key of ['d1_databases', 'r2_buckets', 'kv_namespaces', 'services', 'send_email', 'analytics_engine_datasets',
    'dispatch_namespaces', 'hyperdrive', 'pipelines', 'mtls_certificates', 'unsafe', 'ai', 'browser', 'images',
    'vectorize', 'workflows', 'routes', 'migrations', 'required_secrets']) {
    check(config[key] == null || Object.keys(config[key]).length === 0, `Unexpected binding/config: ${key}`);
  }
  check(!config.account_id && !config.route && !config.site && !config.keep_vars && !config.build?.command &&
    !(config.secrets?.required?.length) && !(config.logfwdr?.bindings?.length) &&
    !(config.triggers?.crons?.length) && !(config.durable_objects?.bindings?.length) &&
    !(config.queues?.producers?.length) && !(config.queues?.consumers?.length), 'Test Worker must have no external resources or build hooks');
}

// Serialized single writer, not an atomic Cloudflare compare-and-swap. Reconcile a superseded switch while still holding the workflow lock.
export async function switchVersion({controlSha, target, expected}, io) {
  check(await io.readHead() === controlSha, 'Stale release record');
  check(await io.readActive() === expected, 'Active version changed before switch');
  let switchError;
  try { await io.deploy(target); } catch (error) { switchError = error; }
  let actual = await io.readActive();
  if (!switchError && actual === target && io.verifyPublic) {
    try { await io.verifyPublic(); } catch (error) { switchError = error; }
  }
  const currentHead = await io.readHead();
  if (switchError || currentHead !== controlSha || actual !== target) {
    // Never repeat the failed target write. Restore only our own just-activated version, never an unexpected external writer.
    if (actual === target && expected && expected !== target && await io.readActive() === target) {
      await io.deploy(expected);
      actual = await io.readActive();
      check(actual === expected, 'UNACCEPTED: reconciliation did not restore the previous version');
    }
    throw new Error(`UNACCEPTED: switch failed or was superseded; active=${actual}; target was not retried`);
  }
  return actual;
}

async function release() {
  const record = JSON.parse(readFileSync(recordPath, 'utf8'));
  if (!validateRecord(record)) { console.log('Cloud preview deployment disabled; account/setup not assumed.'); return; }
  const env = process.env;
  const controlSha = execFileSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8'}).trim();
  check(env.GITHUB_ACTIONS === 'true' && env.GITHUB_REPOSITORY === repo && env.GITHUB_EVENT_NAME === 'push' &&
    env.GITHUB_REF === `refs/heads/${branch}` && env.GITHUB_SHA === controlSha, 'Only the trusted pilot branch may release');
  check(/^[a-f0-9]{32}$/.test(env.CLOUDFLARE_ACCOUNT_ID ?? '') && env.CLOUDFLARE_API_TOKEN && env.GITHUB_TOKEN, 'Cloudflare environment credentials are not configured');
  validateControlHistory(record, controlSha, args => execFileSync('git', args, {encoding: 'utf8'}));
  const evidence = resolve('preview-evidence');
  mkdirSync(evidence, {recursive: true});
  const receipt = {schema: 1, worker, controlSha, record, status: 'UNACCEPTED', startedAt: new Date().toISOString()};
  const save = () => writeFileSync(resolve(evidence, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n');
  save();
  const github = async path => {
    const response = await fetch(`https://api.github.com/repos/${repo}/${path}`, {headers: {Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json'}, signal: AbortSignal.timeout(30000)});
    check(response.ok, `GitHub read failed (${response.status})`);
    return response.json();
  };
  const cfBase = `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}`;
  const cf = async (path, allowAbsent = false) => {
    const response = await fetch(cfBase + path, {headers: {Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`}, signal: AbortSignal.timeout(30000)});
    const body = await response.json();
    if (allowAbsent && response.status === 404 && body.errors?.some(e => e.code === 10007)) return null;
    check(response.ok && body.success === true, `Cloudflare read failed (${response.status}); no write retried`);
    return body.result;
  };
  const scriptPath = `/workers/scripts/${worker}`;
  const readHead = async () => (await github(`git/ref/heads/${branch}`)).object.sha;
  const readActive = async () => {
    const result = await cf(`${scriptPath}/deployments`, true);
    if (result === null) return null;
    const versions = result.deployments?.[0]?.versions;
    check(versions?.length === 1 && versions[0].percentage === 100, 'Expected one active version at 100%');
    return versions[0].version_id;
  };
  try {
    const run = await github(`actions/runs/${record.runId}`);
    const artifact = await github(`actions/artifacts/${record.artifactId}`);
    validateRun(record, run, artifact);
    if (record.action === 'rollback') validateTrustedRun({sourceSha: record.controlSourceSha, runId: record.controlRunId,
      runAttempt: record.controlRunAttempt}, await github(`actions/runs/${record.controlRunId}`));
    check(await readHead() === controlSha, 'Stale release record before artifact download');
    const zipResponse = await fetch(`https://api.github.com/repos/${repo}/actions/artifacts/${record.artifactId}/zip`, {
      headers: {Authorization: `Bearer ${env.GITHUB_TOKEN}`}, signal: AbortSignal.timeout(120000),
    });
    check(zipResponse.ok, `Artifact download failed (${zipResponse.status})`);
    const zip = Buffer.from(await zipResponse.arrayBuffer());
    check(digest(zip) === record.archiveSha256, 'Downloaded artifact SHA256 mismatch');
    const zipPath = resolve(evidence, 'artifact.zip');
    writeFileSync(zipPath, zip);
    const extracted = resolve(evidence, 'build');
    // Linux CI uses the standard library only. Reject traversal, links, duplicates, secrets and non-dist payload before extraction.
    execFileSync('python3', ['-c', String.raw`
import zipfile,tarfile,pathlib,sys,hashlib
archive,out,sha=sys.argv[1:]; out=pathlib.Path(out); out.mkdir()
def safe(name):
 p=pathlib.PurePosixPath(name)
 return not p.is_absolute() and '..' not in p.parts and '\\' not in name and ':' not in name and all(not x.startswith(('.env','.dev.vars','.wrangler')) for x in p.parts)
with zipfile.ZipFile(archive) as z:
 names=z.namelist(); assert len(names)==len(set(names)) and all(safe(n) for n in names)
 assert all((i.external_attr>>16)&0o170000!=0o120000 for i in z.infolist())
 z.extractall(out)
tar=out/('grace-build-'+sha+'.tar.gz')
expected=(out/'build.sha256').read_text().split()
assert expected==[hashlib.sha256(tar.read_bytes()).hexdigest(),tar.name]
with tarfile.open(tar) as t:
 members=t.getmembers(); names=[m.name for m in members]
 assert len(names)==len(set(names)) and all(safe(m.name) and (m.name=='dist' or m.name.startswith('dist/')) and (m.isfile() or m.isdir()) for m in members)
 t.extractall(out,filter='data')
`, zipPath, extracted, record.sourceSha], {stdio: 'inherit', timeout: 120000});
    const source = JSON.parse(readFileSync(resolve(extracted, 'source.json'), 'utf8'));
    check(source.checkoutSha === record.sourceSha && source.githubSha === record.sourceSha && source.event === 'push' &&
      source.ref === `refs/heads/${branch}` && source.runId === String(record.runId) && source.runAttempt === String(record.runAttempt), 'Archive source manifest mismatch');
    receipt.buildSha256 = readFileSync(resolve(extracted, 'build.sha256'), 'utf8').split(/\s/)[0];
    const configPath = resolve(extracted, 'dist/server/wrangler.json');
    const configBytes = readFileSync(configPath);
    validateWorkerConfig(JSON.parse(configBytes));
    receipt.configSha256 = digest(configBytes);
    receipt.sourceLockfileSha256 = readFileSync(resolve(extracted, 'lockfile.sha256'), 'utf8').split(/\s/)[0];
    receipt.uploaderLockfileSha256 = digest(readFileSync('package-lock.json'));
    check(JSON.parse(readFileSync('node_modules/wrangler/package.json', 'utf8')).version === '4.92.0', 'Unexpected uploader version');
    const accountSubdomain = (await cf('/workers/subdomain')).subdomain;
    check(/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(accountSubdomain), 'Workers subdomain must already be configured');
    const stableUrl = `https://${worker}.${accountSubdomain}.workers.dev`;
    receipt.stableUrl = stableUrl;
    const versionUrl = id => `https://${id.slice(0, 8)}-${worker}.${accountSubdomain}.workers.dev`;
    const message = `R03 ${record.sourceSha} artifact ${record.archiveSha256}`;
    const cli = args => {
      const output = resolve(evidence, `wrangler-${Date.now()}.jsonl`);
      execFileSync(process.execPath, [resolve('node_modules/wrangler/bin/wrangler.js'), ...args, '--config', configPath], {
        cwd: extracted, timeout: 180000, stdio: 'inherit',
        env: {...env, WRANGLER_OUTPUT_FILE_PATH: output, WRANGLER_SEND_METRICS: 'false', WRANGLER_WRITE_LOGS: 'false', CI: 'true'},
      });
      return readFileSync(output, 'utf8').trim().split('\n').map(line => JSON.parse(line));
    };
    const verifyPublic = async url => {
      const response = await fetch(`${url}/version.json?release=${controlSha}`, {cache: 'no-store', signal: AbortSignal.timeout(30000)});
      check(response.ok, `Public version read failed (${response.status})`);
      const version = await response.json();
      check(version.kind === 'grace-test-site' && version.sourceSha === record.sourceSha && version.runId === String(record.runId) &&
        version.runAttempt === String(record.runAttempt), 'Public version does not match the tested artifact');
    };
    check(await readHead() === controlSha, 'Stale release record before mutation');
    const before = await readActive();
    check(before === record.expectedActiveVersion, 'Active version does not match the explicit precondition');
    receipt.activeBefore = before;
    save();
    if (record.action === 'bootstrap' || record.action === 'upload') {
      // First deploy is necessarily active; it is explicitly UNACCEPTED until a later reviewed promote record.
      const command = record.action === 'bootstrap' ? ['deploy'] : ['versions', 'upload'];
      const outputs = cli([...command, '--no-bundle', '--tag', record.sourceSha, '--message', message]);
      const result = outputs.find(item => item.type === (record.action === 'bootstrap' ? 'deploy' : 'version-upload'));
      check(result?.worker_name === worker && uuid.test(result.version_id), 'Missing upload identity; inspect active version before any retry');
      receipt.versionId = result.version_id;
      receipt.versionUrl = versionUrl(result.version_id);
      receipt.activeAfter = await readActive();
      check(await readHead() === controlSha, 'UNACCEPTED: upload record superseded');
      check(receipt.activeAfter === (record.action === 'bootstrap' ? result.version_id : before), 'Unexpected active version after upload');
      await verifyPublic(receipt.versionUrl);
      receipt.status = 'CANDIDATE_UNACCEPTED';
    } else {
      const version = await cf(`${scriptPath}/versions/${record.versionId}`);
      check(version.id === record.versionId && version.annotations?.['workers/tag'] === record.sourceSha &&
        version.annotations?.['workers/message'] === message, 'Version was not uploaded from this accepted artifact');
      await verifyPublic(versionUrl(record.versionId));
      receipt.versionId = record.versionId;
      receipt.versionUrl = versionUrl(record.versionId);
      receipt.activeAfter = await switchVersion({controlSha, target: record.versionId, expected: before}, {
        readHead, readActive, deploy: id => cli(['versions', 'deploy', `${id}@100%`, '--yes', '--message', `R03 control ${controlSha}`]),
        verifyPublic: () => verifyPublic(stableUrl),
      });
      receipt.status = 'ACCEPTED';
    }
  } catch (error) {
    receipt.status = 'FAILED_UNACCEPTED';
    receipt.error = error.message;
    // A failed upload/deploy may already have reached Cloudflare. Read, never blindly repeat it.
    try { receipt.actualActiveAfterFailure = await readActive(); } catch { receipt.actualActiveAfterFailure = 'UNKNOWN - read failed'; }
    throw error;
  } finally { receipt.finishedAt = new Date().toISOString(); save(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  release().catch(error => { console.error(error.message); process.exitCode = 1; });
}
