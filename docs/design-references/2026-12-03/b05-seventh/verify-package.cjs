// Read-only structural and rollback-check gate. Run from the repository root.
const fs = require('fs');
const crypto = require('crypto');
const assert = require('assert/strict');
const zlib = require('zlib');
const cp = require('child_process');
const read = file => JSON.parse(fs.readFileSync(file));
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const hash = file => digest(fs.readFileSync(file));
const dir = 'docs/design-references/2026-12-03/b05-seventh';
const milestone = read('docs/content/b05-content-milestone-1323-1922.json');
const manifest = read(milestone.changedManifest.file);
const evidence = read(dir + '/evidence-manifest.json');
assert.equal(hash(milestone.changedManifest.file), milestone.changedManifest.sha256);
for (const [file, sha] of Object.entries({...milestone.hashes, ...milestone.protectedHashes})) assert.equal(hash(file), sha, file);
for (const {file, sha256} of milestone.sourceFiles) assert.equal(hash(file), sha256, file);
for (const item of evidence.artifacts) {
  const bytes = fs.readFileSync(item.file);
  assert.equal(digest(bytes), item.archivedSha256, item.file);
  assert.equal(digest(item.compression === 'gzip' ? zlib.gunzipSync(bytes) : bytes), item.originalSha256, item.originalPath);
}
for (const item of evidence.sourceMirrors) assert.equal(hash(item.file), item.sha256, item.file);
const before = JSON.parse(cp.execFileSync('git', ['show', milestone.baselineCommit + ':data/product-card-copy.json'], {maxBuffer:8*1024*1024}));
const expected = structuredClone(before);
for (const field of ['ru', 'en']) for (const change of manifest.changes[field]) {
  assert.equal(before[change.productId]?.[field] ?? null, change.before, change.productId);
  expected[change.productId] = {...expected[change.productId], [field]:change.after};
}
assert.deepEqual(read('data/product-card-copy.json'), expected);
assert.equal(manifest.allProductIds.length,138);
assert.equal(manifest.allVariantIds.length,420);
assert.equal(manifest.ruProductIds.length,74);
assert.equal(manifest.enProductIds.length,83);
const changedRuntime = cp.execFileSync('git', ['diff','--name-only',milestone.baselineCommit,'--','components','lib','data','public'], {encoding:'utf8'}).trim().split(/\r?\n/).filter(Boolean);
assert.deepEqual(changedRuntime,['data/product-card-copy.json']);
assert.equal(hash(milestone.rollback.patch), milestone.rollback.sha256);
cp.execFileSync('git',['apply','--reverse','--check',milestone.rollback.patch]);
const qa = read('docs/content/b05-seventh-qa-summary.json');
assert.equal(qa.summary.passed,960);
assert.equal(qa.summary.failed,0);
assert.equal(qa.hashesStable,true);
assert.equal(qa.sourceAfter['data/product-card-copy.json'],manifest.mapSHA);
console.log(JSON.stringify({status:'PASS',products:138,variants:420,changedRU:74,changedEN:83,sourceFiles:milestone.sourceFiles.length,artifactHashes:evidence.artifacts.length,sharedFiles:Object.keys(milestone.hashes).length,protectedUnchanged:true,wholeMapEquality:true,reversePatchCheck:true,rollbackPerformed:false,independentQaRecorded:960},null,2));
