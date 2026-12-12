import { NextRequest,NextResponse } from 'next/server';import { adminClient } from '@/lib/supabase';import { requireUser,problem } from '@/lib/http';import { headFile } from '@/lib/r2';
export async function POST(_req:NextRequest,ctx:{params:Promise<{id:string}>}){
 const user=await requireUser();if(!user)return problem('Please sign in',401);
 const {id}=await ctx.params;const db=adminClient();
 const {data:file}=await db.from('files').select('id,object_key,size_bytes,mime_type,status').eq('id',id).eq('owner_id',user).single();
 if(!file)return problem('Upload not found',404);
 if(file.status==='ready')return NextResponse.json({ok:true});
 try{
 const head=await headFile(file.object_key);
 if(head.ContentLength!==file.size_bytes||head.ContentType!==file.mime_type)return problem('Uploaded content does not match reservation',422);
 // Virus scanning is not implemented. Production public registration is blocked
 // pending a malware scanning/quarantine service and moderation process.
 const {error}=await db.from('files').update({status:'ready',updated_at:new Date().toISOString()}).eq('id',id).eq('owner_id',user).eq('status','pending');
 if(error)return problem('Could not finalize upload',500);
 return NextResponse.json({ok:true});
 }catch{return problem('Storage object not found or unavailable',422);}
}
