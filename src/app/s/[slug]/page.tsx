import {adminClient} from '@/lib/supabase';import {notFound} from 'next/navigation';import {Logo} from '@/components/logo';import ShareViewer from '@/components/share-viewer';import {Metadata} from 'next';
export async function generateMetadata():Promise<Metadata>{return {title:'Shared file',robots:{index:false,follow:false},description:'A file shared with QuickLinks',openGraph:{title:'Shared with QuickLinks',description:'Open this secure shared file'}}}
export default async function Share({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const {data:f}=await adminClient().from('files').select('name,mime_type,size_bytes,password_hash,status,allow_download,slug,is_active,expires_at,max_views,views').eq('slug',slug).maybeSingle();
 if(!f||f.status!=='ready')notFound();
 const expired=(!f.is_active)||(f.expires_at&&new Date(f.expires_at).getTime()<=Date.now())||(f.max_views!==null&&f.views>=f.max_views);
 return <><div className="container nav"><Logo/><span className="muted">Secure file sharing</span></div><main className="viewer"><span className="pill">Shared with QuickLinks</span><h1>{f.name}</h1><p className="muted">{(f.size_bytes/1024/1024).toFixed(2)} MB · {f.mime_type}</p>{expired?<div className="panel"><h2>This link is no longer available</h2><p className="muted">It may have expired, reached its view limit, or been disabled.</p></div>:<ShareViewer slug={slug} protectedFile={!!f.password_hash} allowDownload={f.allow_download}/>}</main></>;
}
