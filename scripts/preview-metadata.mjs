const repository = 'gracecosmeticsru/grace';

export function previewMetadata(env, checkoutSha) {
  if (env.GRACE_PREVIEW_BUILD !== '1') return null;
  if (env.GITHUB_ACTIONS !== 'true' || env.GITHUB_REPOSITORY !== repository ||
      !/^[a-f0-9]{40}$/.test(checkoutSha) || env.GITHUB_SHA !== checkoutSha ||
      !/^[1-9]\d*$/.test(env.GITHUB_RUN_ID ?? '') || !/^[1-9]\d*$/.test(env.GITHUB_RUN_ATTEMPT ?? '')) {
    throw new Error('Preview requires the exact GitHub checkout and run identity.');
  }
  return {
    schema: 1,
    kind: 'grace-test-site',
    task: 'TASK-20261130-006',
    sourceSha: checkoutSha,
    repository,
    runId: env.GITHUB_RUN_ID,
    runAttempt: env.GITHUB_RUN_ATTEMPT,
    commitUrl: `https://github.com/${repository}/commit/${checkoutSha}`,
    runUrl: `https://github.com/${repository}/actions/runs/${env.GITHUB_RUN_ID}`,
  };
}
