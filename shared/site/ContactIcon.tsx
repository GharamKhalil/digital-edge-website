import {Mail,Phone,MapPin,MessageCircle} from 'lucide-react';
import type {ContactChannel} from '../../config/contact';
// Brand silhouettes are local Simple Icons SVGs; no third-party image requests at runtime.
export default function ContactIcon({name}:{name:ContactChannel|'assistant'|'address'}){
  if(name==='email')return <Mail size={20} aria-hidden="true"/>;
  if(name==='phone')return <Phone size={20} aria-hidden="true"/>;
  if(name==='address')return <MapPin size={20} aria-hidden="true"/>;
  if(name==='assistant')return <MessageCircle size={20} aria-hidden="true"/>;
  return <span aria-hidden="true" className="contact-brand-icon" style={{maskImage:`url(/assets/social/${name}.svg)`,WebkitMaskImage:`url(/assets/social/${name}.svg)`}}/>;
}
