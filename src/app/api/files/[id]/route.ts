import { NextRequest,NextResponse } from 'next/server';import { z } from 'zod';import bcrypt from 'bcryptjs';import { requireUser,problem } from '@/lib/http';import { adminClient } from '@/lib/supabase';import { deleteFile } from '@/lib/r2';import { safeSlug } from '@/lib/config';
const schema=z.object({name:z.string().trim().min(1).max(240).optional(),slug:z.string().trim().toLowerCase().refine(safeSlug).optional(),password:z.string().max(128).nullable().optional(),expires_at:z.string().datetime().nullable().optional(),max_views:z.number().int().positive().nullable().optional(),is_active:z.boolean().optional(),allow_download:z.boolean().optional()});
export async function PATCH(req:NextRequest,ctx:{params:Promise<{id:string}>}){
 const user=await requireUser();if(!user)return problem('Sign in required',401);
 const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return problem('Invalid settings');
 const {id}=await ctx.params;const db=adminClient();
 const changes:Record<string,unknown>={...parsed.data,updated_at:new Date().toISOString()};
 if(parsed.data.password!==undefined){changes.password_hash=parsed.data.password?await bcrypt.hash(parsed.data.password,12):null;delete changes.password;}
 const {data,error}=await db.from('files').update(changes).eq('id',id).eq('owner_id',user).select('id,slug').maybeSingle();
 if(error)return problem(error.code==='23505'?'Link name already taken':'Could not update file',error.code==='23505'?409:400);
 if(!data)return problem('File not found',404);
 return NextResponse.json({file:data});
}
export async function DELETE(_req:NextRequest,ctx:{params:Promise<{id:string}>}){
 const user=await requireUser();if(!user)return problem('Sign in required',401);
 const {id}=await ctx.params;const db=adminClient();
 const {data:file}=await db.from('files').select('id,object_key').eq('id',id).eq('owner_id',user).single();
 if(!file)return problem('File not found',404);
 const {error}=await db.from('files').update({is_active:false,status:'quarantined'}).eq('id',id).eq('owner_id',user);
 if(error)return problem('Cannot disable file',500);
 try{await deleteFile(file.object_key);}catch{return problem('File disabled; object cleanup needs retry',503);}
 const result=await db.from('files').delete().eq('id',id).eq('owner_id',user);
 if(result.error)return problem('Object deleted; metadata cleanup needs retry',503);
 return NextResponse.json({ok:true});
}
