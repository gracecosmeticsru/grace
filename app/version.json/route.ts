import {previewVersion} from '@/lib/preview-version';

export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json(previewVersion ?? {error: 'not_found'}, {
    status: previewVersion ? 200 : 404,
    headers: {'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow'},
  });
}
