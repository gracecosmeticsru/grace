import test from 'node:test';
import assert from 'node:assert/strict';
import {previewMetadata} from '../scripts/preview-metadata.mjs';

const sha = 'a'.repeat(40);
const env = {GRACE_PREVIEW_BUILD: '1', GITHUB_ACTIONS: 'true', GITHUB_REPOSITORY: 'gracecosmeticsru/grace', GITHUB_SHA: sha, GITHUB_RUN_ID: '123', GITHUB_RUN_ATTEMPT: '1'};

test('ordinary builds have no preview identity or environment disclosure', () => {
  assert.equal(previewMetadata({CDEK_SECURE: 'must-not-leak'}, undefined), null);
});

test('preview identity is a fixed public allowlist bound to the actual checkout', () => {
  const value = previewMetadata({...env, CDEK_SECURE: 'must-not-leak', CLOUDFLARE_API_TOKEN: 'must-not-leak'}, sha);
  assert.deepEqual(value, {schema: 1, kind: 'grace-test-site', task: 'TASK-20261130-006', sourceSha: sha,
    repository: 'gracecosmeticsru/grace', runId: '123', runAttempt: '1',
    commitUrl: `https://github.com/gracecosmeticsru/grace/commit/${sha}`,
    runUrl: 'https://github.com/gracecosmeticsru/grace/actions/runs/123'});
});

test('missing, mismatched and foreign preview provenance fails the build', () => {
  for (const invalid of [{GITHUB_SHA: 'b'.repeat(40)}, {GITHUB_REPOSITORY: 'fork/grace'}, {GITHUB_ACTIONS: ''},
    {GITHUB_RUN_ID: '../123'}, {GITHUB_RUN_ATTEMPT: '0'}]) {
    assert.throws(() => previewMetadata({...env, ...invalid}, sha), /exact GitHub checkout/);
  }
  assert.throws(() => previewMetadata(env, 'not-a-sha'), /exact GitHub checkout/);
});
