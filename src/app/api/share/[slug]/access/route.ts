import { NextRequest,NextResponse } from 'next/server';import bcrypt from 'bcryptjs';import { z } from 'zod';
import { adminClient } from '@/lib/supabase';import { problem } from '@/lib/http';import { signView } from '@/lib/r2';
const schema=z.object({password:z.string().max(128).optional(),download:z.boolean().optional()});
export async function POST(req:NextRequest,ctx:{params:Promise<{slug:string}>}){
 const parsed=schema.safeParse(await req.json().catch(()=>({})));if(!parsed.success)return problem('Invalid request');
 const {slug}=await ctx.params;const db=adminClient();
 const {data:f}=await db.from('files').select('id,name,mime_type,object_key,password_hash,allow_download,status').eq('slug',slug).single();
 if(!f||f.status!=='ready')return problem('File unavailable',404);
 if(f.password_hash&&!(await bcrypt.compare(parsed.data.password||'',f.password_hash)))return problem('Password required or incorrect',403);
 const download=!!parsed.data.download;
 if(download&&!f.allow_download)return problem('Downloads disabled',403);
 const {data:ok,error}=await db.rpc('record_file_access',{p_file_id:f.id,p_kind:download?'download':'view'});
 if(error)return problem('Unable to access this file',503);
 if(!ok)return problem('Link expired, disabled, or view limit reached',410);
 try{
 const url=await signView(f.object_key,f.mime_type,f.name,download);
 return NextResponse.json({url,mime:f.mime_type,name:f.name,allowDownload:f.allow_download,expiresIn:Math.min(900,Math.max(60,Number(process.env.R2_SIGNED_URL_TTL)||300))},{headers:{'Cache-Control':'no-store'}});
 }catch{return problem('File storage unavailable',503);}
}
