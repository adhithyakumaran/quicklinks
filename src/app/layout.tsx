import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: {default:'QuickLinks — Share anything, beautifully',template:'%s | QuickLinks'},description:'Upload, share and track your files with beautiful, secure links.', robots:{index:true,follow:true} };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
