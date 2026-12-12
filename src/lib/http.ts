import { NextResponse } from 'next/server';
import { currentUser } from './supabase';
export function problem(message:string,status=400) { return NextResponse.json({error:message},{status}); }
export async function requireUser() {
 const user=await currentUser();
 return user?.id || null;
}
