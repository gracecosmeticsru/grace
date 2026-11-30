type PreviewVersion = {
  schema: number;
  kind: string;
  task: string;
  sourceSha: string;
  repository: string;
  runId: string;
  runAttempt: string;
  commitUrl: string;
  runUrl: string;
};

declare const __GRACE_PREVIEW__: PreviewVersion | null;

// The identity is compiled into the tested artifact, never read from hosting secrets.
export const previewVersion = typeof __GRACE_PREVIEW__ === 'undefined' ? null : __GRACE_PREVIEW__;
