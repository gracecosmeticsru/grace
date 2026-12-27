import {storefrontOrigin} from '@/lib/seo-runtime';
import {robotsText} from '@/lib/seo';

export const dynamic='force-dynamic';

export async function GET(request:Request) {
  return new Response(robotsText(await storefrontOrigin(request)),{
    headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'},
  });
}
