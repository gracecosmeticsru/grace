# Candidate A actual deployment, 30 November 2026

[Release46458229728](https://github.com/gracecosmeticsru/grace/actions/runs/46458229728), control e71a7bbbe72d28411ed49c0466c588d310c04386, created and activated grace-review version34d78e9a-f389-409b-a235-a687cff39a7b from the original successful source8d6d/run46450018036 artifact. The immediate version-URL read returned404, so the job correctly ended FAILED_UNACCEPTED. The failure handler read back the same actual active version. No deploy retry or other write followed.

Later bounded read-only GETs to stable and immutable version /version.json both returned200 with exact source/run/attempt. The early404 no longer reproduced; the precise cause is not established. These readbacks do not change the historical job result or make the candidate accepted. Public functional QA, credential rotation, two versions, failure/stale controls and rollback remain open.

Receipt artifact15396364583 ZIP SHA256 bb14e83722eb952b78737ae745f3bd9df26343edf83885c545560733fe80185c was independently compared with its GitHub digest locally. Logs report362 uploaded assets, gzip644.86KiB and Worker Startup Time17ms. Startup time is not per-request CPU or proof that every SSR path fits Workers Free.

```json
{
  "schema": 1,
  "worker": "grace-review",
  "controlSha": "e71a7bbbe72d28411ed49c0466c588d310c04386",
  "record": {
    "enabled": true,
    "action": "bootstrap",
    "expectedActiveVersion": null,
    "sourceSha": "8d6dfe8bcd1d1a8cfc8b712933a61d0131283406",
    "runId": 46450018036,
    "runAttempt": 1,
    "artifactId": 15393782349,
    "archiveSha256": "5a1a88c5735acb699579adb492bcac988ef1a5118d2009ebe0e3a0df218e2887"
  },
  "status": "FAILED_UNACCEPTED",
  "startedAt": "2026-11-30T16:08:37.064Z",
  "buildSha256": "d5259d7a2a1fdacd306bc30da2cad839dc99fe3daaa434f5ae42b628b27da2db",
  "configSha256": "32788e1b86dfe9bc24d88f42603a2ec2bf2afd8ed74feb9f035db06b0e7b0674",
  "sourceLockfileSha256": "a8ed3541b98f94fcda50dbd412c001cb45b7a35d8ac28f3a674540990f3569b0",
  "uploaderLockfileSha256": "a8ed3541b98f94fcda50dbd412c001cb45b7a35d8ac28f3a674540990f3569b0",
  "stableUrl": "https://grace-review.minerschine.workers.dev",
  "activeBefore": null,
  "versionId": "34d78e9a-f389-409b-a235-a687cff39a7b",
  "versionUrl": "https://34d78e9a-grace-review.minerschine.workers.dev",
  "activeAfter": "34d78e9a-f389-409b-a235-a687cff39a7b",
  "error": "Public version read failed (404)",
  "actualActiveAfterFailure": "34d78e9a-f389-409b-a235-a687cff39a7b",
  "finishedAt": "2026-11-30T16:09:03.779Z"
}
```

Public read-only readback:

```json
{
  "at": "2026-11-30T16:10:31.772Z",
  "rows": [
    {
      "url": "https://grace-review.minerschine.workers.dev/version.json",
      "status": 200,
      "contentType": "application/json",
      "robots": "noindex, nofollow",
      "server": "cloudflare",
      "body": {
        "schema": 1,
        "kind": "grace-test-site",
        "task": "TASK-20261130-006",
        "sourceSha": "8d6dfe8bcd1d1a8cfc8b712933a61d0131283406",
        "repository": "gracecosmeticsru/grace",
        "runId": "46450018036",
        "runAttempt": "1",
        "commitUrl": "https://github.com/gracecosmeticsru/grace/commit/8d6dfe8bcd1d1a8cfc8b712933a61d0131283406",
        "runUrl": "https://github.com/gracecosmeticsru/grace/actions/runs/46450018036"
      }
    },
    {
      "url": "https://34d78e9a-grace-review.minerschine.workers.dev/version.json",
      "status": 200,
      "contentType": "application/json",
      "robots": "noindex",
      "server": "cloudflare",
      "body": {
        "schema": 1,
        "kind": "grace-test-site",
        "task": "TASK-20261130-006",
        "sourceSha": "8d6dfe8bcd1d1a8cfc8b712933a61d0131283406",
        "repository": "gracecosmeticsru/grace",
        "runId": "46450018036",
        "runAttempt": "1",
        "commitUrl": "https://github.com/gracecosmeticsru/grace/commit/8d6dfe8bcd1d1a8cfc8b712933a61d0131283406",
        "runUrl": "https://github.com/gracecosmeticsru/grace/actions/runs/46450018036"
      }
    }
  ]
}
```
