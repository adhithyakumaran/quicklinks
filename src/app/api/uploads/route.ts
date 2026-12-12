import { NextRequest,NextResponse } from 'next/server';
import { z } from 'zod';
import { adminClient } from '@/lib/supabase';
import { requireUser,problem } from '@/lib/http';
import { MAX_FILE_BYTES,MIME_ALLOWLIST,randomSlug,safeSlug,publicUrl } from '@/lib/config';
import { signUpload } from '@/lib/r2';
const schema=z.object({name:z.string().trim().min(1).max(240),size:z.number().int().positive().max(MAX_FILE_BYTES),mime:z.string().min(1),slug:z.string().optional()});
export async function POST(req:NextRequest){
 try{
 const user=await requireUser(); if(!user)return problem('Please sign in',401);
 const parsed=schema.safeParse(await req.json());if(!parsed.success)return problem('Invalid file metadata');
 const {name,size,mime}=parsed.data; if(!MIME_ALLOWLIST.has(mime))return problem('Unsupported file type');
 const custom=parsed.data.slug?.trim().toLowerCase();if(custom&&!safeSlug(custom))return problem('Custom link must be 3-64 lowercase letters, digits or hyphens');
 const slug=custom||randomSlug();const key=user+'/'+crypto.randomUUID();
 const admin=adminClient();
 const {data,error}=await admin.rpc('reserve_file_upload',{p_owner:user,p_name:name,p_mime:mime,p_size:size,p_key:key,p_slug:slug});
 if(error)return problem(error.code==='23505'?'That link name is already taken':error.message.includes('Storage quota')?'Storage quota exceeded':'Unable to create upload',error.code==='23505'?409:400);
 try{
 const uploadUrl=await signUpload(key,mime,size);
 return NextResponse.json({id:data,slug,shareUrl:publicUrl()+'/s/'+slug,uploadUrl});
 }catch{
 await admin.from('files').delete().eq('id',data).eq('owner_id',user);
 return problem('Storage is not configured',503);
 }
 }catch{return problem('Unable to start upload',500);}
}
