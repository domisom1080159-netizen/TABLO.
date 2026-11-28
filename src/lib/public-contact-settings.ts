import { createClient } from '@supabase/supabase-js';

export async function getPublicContactSettings():Promise<{contactEmail:string;copyrightEmail:string}> {
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return {contactEmail:'',copyrightEmail:''};
 const db=createClient(url,key);
 const {data}=await db.from('site_settings').select('key,value').in('key',['contact_email','copyright_email']);
 const settings=new Map((data||[]).map(row=>[row.key,typeof row.value==='string'?row.value:'']));
 return {contactEmail:settings.get('contact_email')||'',copyrightEmail:settings.get('copyright_email')||''};
}
