# Bootstrap access evidence, 30 November 2026

[Bootstrap run46454107281](https://github.com/gracecosmeticsru/grace/actions/runs/46454107281) failed before the Wrangler write: the first Cloudflare GET /workers/subdomain returned400. The receipt contains verified artifact/config/lockfile hashes, but no stableUrl or versionId. The fallback active-version read also failed and remains UNKNOWN. Root independently refreshed the Cloudflare Workers list and observed no projects. No deployment retry occurred. Receipt ZIP SHA25643840a4ce8b9c5153fb13a15d38885c311bab6bb4a21a07fc81c54bf39274771 matches artifact15396260734. Control-tip [checks46454107206](https://github.com/gracecosmeticsru/grace/actions/runs/46454107206) succeeded.

```json
{
  "schema": 1,
  "worker": "grace-review",
  "controlSha": "2a2a813a5ef4c68e37d9598bc7cd79506e639628",
  "record": {
    "enabled": true,
    "action": "bootstrap",
    "sourceSha": "8d6dfe8bcd1d1a8cfc8b712933a61d0131283406",
    "runId": 46450018036,
    "runAttempt": 1,
    "artifactId": 15393782349,
    "archiveSha256": "5a1a88c5735acb699579adb492bcac988ef1a5118d2009ebe0e3a0df218e2887",
    "expectedActiveVersion": null
  },
  "status": "FAILED_UNACCEPTED",
  "startedAt": "2026-11-30T15:47:08.886Z",
  "buildSha256": "d5259d7a2a1fdacd306bc30da2cad839dc99fe3daaa434f5ae42b628b27da2db",
  "configSha256": "32788e1b86dfe9bc24d88f42603a2ec2bf2afd8ed74feb9f035db06b0e7b0674",
  "sourceLockfileSha256": "a8ed3541b98f94fcda50dbd412c001cb45b7a35d8ac28f3a674540990f3569b0",
  "uploaderLockfileSha256": "a8ed3541b98f94fcda50dbd412c001cb45b7a35d8ac28f3a674540990f3569b0",
  "error": "Cloudflare read failed (400); no write retried",
  "actualActiveAfterFailure": "UNKNOWN - read failed",
  "finishedAt": "2026-11-30T15:47:14.510Z"
}
```

The separately reviewed [read-only probe46455375002](https://github.com/gracecosmeticsru/grace/actions/runs/46455375002) executed exactly three application GET requests; setup-node toolchain retrieval is separate. A successful diagnostic job does not mean authentication succeeded. Only token-shape booleans, HTTP statuses and numeric API error codes were printed. No credential value/length or raw API message/body was collected. The account-token endpoint is [officially documented](https://developers.cloudflare.com/api/resources/accounts/subresources/tokens/methods/verify/).

```json
{
  "schema": 1,
  "runId": 46455375002,
  "jobId": 141976796778,
  "controlSha": "bf66ffc7ed27dac220191368e3b8e75ce57c7557",
  "diagnosticExecution": "SUCCESS",
  "authentication": "NOT_CONFIRMED",
  "requests": 3,
  "rows": [
    {
      "tokenShape": {
        "present": true,
        "prefixCfat": false,
        "containsWhitespace": false,
        "containsNewline": false
      }
    },
    {
      "endpoint": "account-token-verify",
      "httpStatus": 400,
      "errorCodes": [
        6003
      ]
    },
    {
      "endpoint": "workers-subdomain",
      "httpStatus": 400,
      "errorCodes": [
        9106
      ]
    },
    {
      "endpoint": "review-deployments",
      "httpStatus": 400,
      "errorCodes": [
        9106
      ]
    }
  ]
}
```

Current blocker: GitHub environment credential is not accepted by the three tested endpoints. The exact copy/credential cause has not been established. Root prepared the existing temporary token Roll UI and GitHub Update secret UI, without final execution; the owner must complete the secure replacement. The temporary probe workflow remains for one separately authorized post-replacement read. No bootstrap retry/push or enabled-record change is authorized now. Public R03 gates and R01 A9/R02 A7 remain open.

## Second read-only attempt after owner update

Owner reported replacing the GitHub secret. ROOT_VERIFIED rerun attempt2/job141981063108 returned the same three HTTP400 results. The exact environment-secret update/credential cause remains unconfirmed; no bootstrap retry occurred. The coordinator is checking only secret metadata timestamp and the token-roll UI. The local retry candidate (probe deletion + semantically identical record key reorder) is held, uncommitted and unpublished.

```json
{
  "schema": 1,
  "runId": 46455375002,
  "runAttempt": 2,
  "jobId": 141981063108,
  "controlSha": "bf66ffc7ed27dac220191368e3b8e75ce57c7557",
  "basis": "ROOT_VERIFIED",
  "diagnosticExecution": "SUCCESS",
  "authentication": "NOT_CONFIRMED",
  "requests": 3,
  "rows": [
    {
      "tokenShape": {
        "present": true,
        "prefixCfat": false,
        "containsWhitespace": false,
        "containsNewline": false
      }
    },
    {
      "endpoint": "account-token-verify",
      "httpStatus": 400,
      "errorCodes": [
        6003
      ]
    },
    {
      "endpoint": "workers-subdomain",
      "httpStatus": 400,
      "errorCodes": [
        9106
      ]
    },
    {
      "endpoint": "review-deployments",
      "httpStatus": 400,
      "errorCodes": [
        9106
      ]
    }
  ]
}
```

## Secure handoff checkpoint after the second probe

ROOT_VERIFIED: GitHub environment-secret metadata showed an update at18:58GMT+3; Cloudflare displayed Token rolled successfully. The roll modal has separate Your API Token, Account ID and Example Usage copy controls. The coordinator used only Your API Token Copy to clipboard and checked clipboard booleans: startsWithcfat_=true, whitespace=false. The credential value was not printed or saved. GitHub Edit secret is open with Value focused; owner handoff is Ctrl+V then Update secret. Completion and the next read-only probe are pending. The previous incorrect value and what had been copied previously remain UNKNOWN. This does not establish the currently stored GitHub credential or authentication success. No new push or deployment occurred.

## Third read-only attempt: access confirmed

After the owner saved the rolled token, ROOT_VERIFIED attempt3/job141985072096 returned account-token-verify200 and workers-subdomain200. Review deployments returned404/code10007, the expected absent-Worker precondition. Token-shape cfat prefix true and no whitespace/newline were observed without reading or saving the value. This confirms the tested reads and absence, not deployment/write success. Root authorized exactly one new bootstrap control commit using the original tested artifact.

```json
{
  "schema": 1,
  "runId": 46455375002,
  "runAttempt": 3,
  "jobId": 141985072096,
  "controlSha": "bf66ffc7ed27dac220191368e3b8e75ce57c7557",
  "basis": "ROOT_VERIFIED",
  "diagnosticExecution": "SUCCESS",
  "authentication": "READ_ACCESS_CONFIRMED",
  "worker": "ABSENT",
  "requests": 3,
  "rows": [
    {
      "tokenShape": {
        "present": true,
        "prefixCfat": true,
        "containsWhitespace": false,
        "containsNewline": false
      }
    },
    {
      "endpoint": "account-token-verify",
      "httpStatus": 200,
      "errorCodes": []
    },
    {
      "endpoint": "workers-subdomain",
      "httpStatus": 200,
      "errorCodes": []
    },
    {
      "endpoint": "review-deployments",
      "httpStatus": 404,
      "errorCodes": [
        10007
      ]
    }
  ]
}
```

The temporary probe workflow is removed. The release record is semantically identical to the previous bootstrap record; only expectedActiveVersion:null moves earlier in JSON to explicitly trigger the path-filtered workflow. This is a new control commit because retrying the old run would correctly fail the stale-head guard. Independent static review passed the prepared removal/key-reorder diff. The net source8d6d-to-control diff must contain only record and Markdown documentation. No runtime, uploader, guard, permission or artifact changes. Initial deployment remains UNACCEPTED pending receipt and public QA; on failure read actual state and do not repeat automatically.
