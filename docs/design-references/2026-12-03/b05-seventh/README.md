# Seventh content package evidence

Frozen map: 2bdadfb350e2c15cdf70af3b604c3b905fd1f38dc3602094ef9807a4b6de8df1. Baseline: 9c53a415543750e55da695f471cf13a6a7bf5f78.

138 products /420 variants;74 RU and83 EN fields changed. A9:1323 verified,418 pending,6 hidden. A13:1922 shortened,35 unresolved;14 supplemental English identities remain outside the original A9 queue. The final owner report explains unresolved cases separately.

The original103 tail proposals and handoff remain unchanged. Two explicit tracked-image revisions preserve Lunar/Chupa history. final21 proposals are mirrored byte-for-byte in docs/content/b05-copy-final21-a13-proposals.json. Local paths in frozen source ledgers were not rewritten; evidence-manifest.json maps original paths to archived files and hashes. Gzip archives decompress losslessly.

Completed preapply checks:622 actual-font RU measurements and268 numeric-visibility measurements. Historical NoSweat/SPF/shade failures are retained and are not current PASS claims. Numeric preservation uses the union of visible RU and EN. Complete long English names can still be visually clipped by the existing two-line clamp. Root's independent data/scope check is preserved. Independent postmerge actual-route QA passed960/960:420 variants at320/761 and20 representative variants at six wider widths; alignment8/8 and268 numeric comparisons passed. Five screenshots and the lossless full result are preserved.311 rows still show the existing English clamp. Physical Safari and owner acceptance are not implied.

The original preparation/apply/preflight scripts are archived for reproduction in an isolated checkout with the recorded baseline and reconstructed original evidence paths. Do not rerun apply-seventh.cjs in this frozen working tree. A read-only structural verification script is provided separately; no new browser runs are needed for packaging.

Rollback is limited to five shared JSON files. From the repository root, first run:

```powershell
git apply --reverse --check docs/b05-content-1323-1922.patch
```

Only when a rollback is explicitly intended, after reviewing subsequent edits:

```powershell
git apply --reverse docs/b05-content-1323-1922.patch
```

The actual rollback has NOT been performed. It needs task tests and browser verification afterwards. Source proposals, evidence and original catalogue are intentionally retained. The approved formatter, IDs, variants, prices, stock, imagery, hidden list and other homepage blocks remain unchanged.

Read-only package verification (from the repository root):

```powershell
node docs/design-references/2026-12-03/b05-seventh/verify-package.cjs
node --experimental-strip-types --test tests/brand-card-title.test.mjs
```

The archived independent DOM gate and helper are original bytes, with original paths recorded in evidence-manifest.json. To reproduce a browser run in a separate checkout, reconstruct those paths and the before snapshot from the recorded Git baseline. Its local Chrome/Playwright paths are environment-specific. The existing960-case result is authoritative for this frozen snapshot; no duplicate browser run was done during packaging.
