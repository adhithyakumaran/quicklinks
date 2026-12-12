import { NextRequest,NextResponse } from 'next/server';import { z } from 'zod';import { adminClient } from '@/lib/supabase';import { problem } from '@/lib/http';
const schema=z.object({reason:z.enum(['malware','phishing','copyright','abuse','other']),details:z.string().max(1000).optional()});
export async function POST(req:NextRequest,ctx:{params:Promise<{slug:string}>}){
 const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return problem('Invalid report');
 const {slug}=await ctx.params;const db=adminClient();const {data:f}=await db.from('files').select('id').eq('slug',slug).maybeSingle();
 if(!f)return problem('File not found',404);
 const {error}=await db.from('abuse_reports').insert({file_id:f.id,reason:parsed.data.reason,details:parsed.data.details||''});
 if(error)return problem('Reports are not configured',503);return NextResponse.json({ok:true});
}
