import { NextRequest,NextResponse } from 'next/server';import { authClient } from '@/lib/supabase';
export async function GET(req:NextRequest){
 const code=new URL(req.url).searchParams.get('code');
 if(code){const supabase=await authClient();const {error}=await supabase.auth.exchangeCodeForSession(code);if(!error)return NextResponse.redirect(new URL('/dashboard',req.url));}
 return NextResponse.redirect(new URL('/login?error=auth',req.url));
}
