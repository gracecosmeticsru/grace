import {env} from 'cloudflare:workers';
import {headers} from 'next/headers';
import {previewVersion} from './preview-version';
import {publishedOrigin} from './seo';

export async function storefrontOrigin(request?:Request) {
  const host=(request?.headers ?? await headers()).get('host');
  return publishedOrigin(env,host,Boolean(previewVersion));
}
