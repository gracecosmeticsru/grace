# R03 source build evidence

Verified downloaded immutable artifact; no Cloudflare deployment performed.

```json
{
  "source": {
    "checkoutSha": "8d6dfe8bcd1d1a8cfc8b712933a61d0131283406",
    "githubSha": "8d6dfe8bcd1d1a8cfc8b712933a61d0131283406",
    "event": "push",
    "ref": "refs/heads/codex/r03-test-site",
    "pullRequestHeadSha": null,
    "pullRequestBaseSha": null,
    "runId": "46450018036",
    "runAttempt": "1",
    "runnerOS": "Linux",
    "runnerImage": "20261122.23.1",
    "productionSecretsUsed": false,
    "publicArtifactRetest": "NOT RUN - R03"
  },
  "zipSha256": "5a1a88c5735acb699579adb492bcac988ef1a5118d2009ebe0e3a0df218e2887",
  "tarSha256": "d5259d7a2a1fdacd306bc30da2cad839dc99fe3daaa434f5ae42b628b27da2db  grace-build-8d6dfe8bcd1d1a8cfc8b712933a61d0131283406.tar.gz",
  "configSha256": "32788e1b86dfe9bc24d88f42603a2ec2bf2afd8ed74feb9f035db06b0e7b0674",
  "config": {
    "name": "grace-review",
    "workers_dev": true,
    "preview_urls": true,
    "vars": {
      "GRACE_ORDERS_ENABLED": "0",
      "GRACE_ORDER_TEST_MODE": "0"
    }
  },
  "lint": {
    "files": 176,
    "errors": 0,
    "warnings": 16
  },
  "tests": [
    "# tests 164",
    "# pass 163",
    "# fail 0",
    "# skipped 1"
  ],
  "api": [
    "# tests 2",
    "# pass 2",
    "# fail 0",
    "# skipped 0"
  ],
  "checksUrl": "https://github.com/gracecosmeticsru/grace/actions/runs/46450018036",
  "disabledReleaseUrl": "https://github.com/gracecosmeticsru/grace/actions/runs/46450018369",
  "disabledReleaseJob": "SKIPPED",
  "artifactId": 15393782349,
  "publicDeployment": "NOT RUN",
  "warnings": [
    {
      "file": "app/blog/[slug]/page.tsx",
      "line": 15,
      "rule": "@next/next/no-img-element",
      "message": "Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element"
    },
    {
      "file": "app/blog/autumn-skincare/page.tsx",
      "line": 21,
      "rule": "@next/next/no-img-element",
      "message": "Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element"
    },
    {
      "file": "app/blog/autumn-skincare/page.tsx",
      "line": 35,
      "rule": "@next/next/no-img-element",
      "message": "Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element"
    },
    {
      "file": "app/blog/autumn-skincare/page.tsx",
      "line": 40,
      "rule": "@next/next/no-img-element",
      "message": "Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element"
    },
    {
      "file": "components/autumn-editorial-promo.tsx",
      "line": 7,
      "rule": "@next/next/no-img-element",
      "message": "Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element"
    },
    {
      "file": "components/brand-focus.tsx",
      "line": 38,
      "rule": "@next/next/no-img-element",
      "message": "Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element"
    },
    {
      "file": "components/catalog-view.tsx",
      "line": 21,
      "rule": "@typescript-eslint/no-unused-expressions",
      "message": "Expected an assignment or function call and instead saw an expression."
    },
    {
      "file": "components/cdek-pickup-list.tsx",
      "line": 61,
      "rule": "jsx-a11y/role-supports-aria-props",
      "message": "The attribute aria-invalid is not supported by the role button. This role is implicit on the element button."
    },
    {
      "file": "components/hero.tsx",
      "line": 70,
      "rule": "@next/next/no-img-element",
      "message": "Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element"
    },
    {
      "file": "components/journal.tsx",
      "line": 14,
      "rule": "@next/next/no-img-element",
      "message": "Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element"
    },
    {
      "file": "components/product-card.tsx",
      "line": 12,
      "rule": "@next/next/no-img-element",
      "message": "Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element"
    },
    {
      "file": "components/site-footer.tsx",
      "line": 11,
      "rule": "@next/next/no-img-element",
      "message": "Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element"
    },
    {
      "file": "components/store-shell.tsx",
      "line": 55,
      "rule": "@next/next/no-img-element",
      "message": "Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element"
    },
    {
      "file": "components/storefront.tsx",
      "line": 38,
      "rule": "@next/next/no-img-element",
      "message": "Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element"
    },
    {
      "file": "components/variant-product-card.tsx",
      "line": 31,
      "rule": "@next/next/no-img-element",
      "message": "Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element"
    },
    {
      "file": "lib/guest-checkout.ts",
      "line": 121,
      "rule": "@typescript-eslint/no-unused-vars",
      "message": "'_request' is defined but never used."
    }
  ]
}
```
