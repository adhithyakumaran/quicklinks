import { NextResponse } from 'next/server';import { requireUser,problem } from '@/lib/http';import { adminClient } from '@/lib/supabase';import { FREE_QUOTA_BYTES } from '@/lib/config';
export async function GET(){
 const user=await requireUser();if(!user)return problem('Sign in required',401);
 const db=adminClient();const {data,error}=await db.from('files').select('id,name,mime_type,size_bytes,slug,created_at,updated_at,expires_at,max_views,views,downloads,is_active,allow_download,status').eq('owner_id',user).order('created_at',{ascending:false}).limit(500);
 if(error)return problem('Unable to load files',500);
 return NextResponse.json({files:data||[],usedBytes:(data||[]).reduce((a,f)=>a+Number(f.size_bytes),0),quotaBytes:FREE_QUOTA_BYTES});
}
