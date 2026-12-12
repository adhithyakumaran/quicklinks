import { Link2 } from 'lucide-react';
import Link from 'next/link';
export function Logo(){return <Link href="/" className="logo"><span className="logoMark"><Link2 size={23}/></span>quicklinks<span style={{color:'#d83176',marginLeft:-8}}>.</span></Link>}
