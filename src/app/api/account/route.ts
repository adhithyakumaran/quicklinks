import { NextResponse } from 'next/server';import { requireUser,problem } from '@/lib/http';import { adminClient } from '@/lib/supabase';
export async function GET(){const id=await requireUser();if(!id)return problem('Sign in required',401);const {data}=await adminClient().auth.admin.getUserById(id);return NextResponse.json({email:data.user?.email||null});}
