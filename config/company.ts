import {contact,contactLinks} from './contact';
// الهوية القانونية مستقلة عن الاسم التسويقي. بيانات التواصل تُعدّل فقط في contact.ts.
export const company = { name:'Manufacturing Edge Company', parentUrl:'https://www.manufacturingedge.sa/', email:contact.email, phone:contact.phone, whatsapp:contact.whatsapp, social:contactLinks().filter(link=>!['email','phone','whatsapp'].includes(link.id)).map(link=>({name:link.label[1],url:link.href})), registration:contact.registration, vat:contact.vat };
