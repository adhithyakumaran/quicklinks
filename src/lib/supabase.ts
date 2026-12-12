import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { env } from './config';

export async function authClient() {
  const jar = await cookies();
  return createServerClient(env('NEXT_PUBLIC_SUPABASE_URL'),env('NEXT_PUBLIC_SUPABASE_ANON_KEY'),{
    cookies: {
      getAll() { return jar.getAll(); },
      setAll(values) { try { values.forEach(({name,value,options}) => jar.set(name,value,options)); } catch { /* server component may be read only */ } }
    }
  });
}
export function adminClient() {
  return createClient(env('NEXT_PUBLIC_SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'),{
    auth: { autoRefreshToken:false,persistSession:false }
  });
}
export async function currentUser() {
  const supabase = await authClient();
  const { data, error } = await supabase.auth.getUser();
  return error ? null : data.user;
}
