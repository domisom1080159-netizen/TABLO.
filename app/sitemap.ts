import type { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';

export const revalidate=3600;
export default async function sitemap():Promise<MetadataRoute.Sitemap> {
  const configured=process.env.NEXT_PUBLIC_SITE_URL||(process.env.VERCEL_URL?`https://${process.env.VERCEL_URL}`:'');
  if(!configured)return [];
  const base=configured.replace(/\/$/,'');
  const paths=['','/updates','/help','/terms','/privacy','/copyright'];
  const staticEntries:MetadataRoute.Sitemap=paths.map(path=>({url:`${base}${path}`,changeFrequency:path===''?'daily':'weekly',priority:path===''?1:0.5}));
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!url||!key)return staticEntries;
  const db=createClient(url,key);
  const {data:profiles}=await db.from('profiles').select('id,created_at').order('created_at',{ascending:false}).limit(5000);
  const memberEntries:MetadataRoute.Sitemap=(profiles||[]).map(profile=>({url:`${base}/members/${profile.id}`,lastModified:profile.created_at,changeFrequency:'weekly',priority:0.3}));
  return [...staticEntries,...songEntries,...memberEntries];
}
