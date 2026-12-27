import {storefrontOrigin} from '@/lib/seo-runtime';
import {sitemapXml} from '@/lib/seo';
import {sitemapPaths} from '@/lib/sitemap-paths';

export const dynamic='force-dynamic';

export async function GET(request:Request) {
  const origin=await storefrontOrigin(request);
  if (!origin) return new Response(null,{status:404,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  return new Response(sitemapXml(origin,sitemapPaths()),{
    headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=300'},
  });
}
