// Read-only HTTP checks for the current configuration; UI behavior needs a browser.
import assert from 'node:assert/strict';
const origin=process.argv[2]||'http://127.0.0.1:5180';
assert.ok(['localhost','127.0.0.1'].includes(new URL(origin).hostname));
const links=new Set();
for(const lang of ['ar','en']){
 const response=await fetch(origin+'/?lang='+lang);assert.equal(response.status,200);const html=await response.text();
 const footer=html.match(/<footer class="digital-footer"[\s\S]*?<\/footer>/)?.[0];assert.ok(footer);
 assert.ok(footer.includes('digital-edge-logo-horizontal-web.webp'));assert.ok(!footer.includes('footer-registration'),'No unconfigured legal/QR card');
 for(const value of ['tel:+966578450649','mailto:digitaledge.sa2026@gmail.com','https://wa.me/966578450649','+966 57 845 0649'])assert.ok(footer.includes(value),value);
 assert.ok(!footer.includes('footer-socials'),'Unconfigured social accounts stay hidden');
 assert.equal((footer.match(/<h2>/g)||[]).length,3,'Identity plus three titled columns');
 assert.equal((footer.match(/href="\/services\//g)||[]).length,5,'Five actual featured service pages');
 assert.ok(footer.includes(lang==='ar'?'نطوّر أفكارك إلى حلول رقمية':'We turn your ideas into digital solutions'));
 assert.ok(html.includes('aria-controls="contact-options" aria-expanded="false"'),'Contact trigger initially closed');
 assert.ok(html.includes(lang==='ar'?'aria-label="وسائل التواصل"':'aria-label="Contact channels"'),'Icon-only accessible label');
 assert.ok(html.includes(lang==='ar'?'كيف أساعدك؟':'How can I help?'),'Robot caption');
 assert.ok(!html.includes('class="assistant-hide"'),'No external dismiss button');
 for(const match of footer.matchAll(/href="(\/[^"#]*)"/g))links.add(match[1].replaceAll('&amp;','&'));
}
for(const href of links)assert.equal((await fetch(origin+href)).status,200,href);
for(const channel of ['whatsapp','instagram','tiktok','snapchat','x','linkedin','facebook']){
 const response=await fetch(origin+'/assets/social/'+channel+'.svg');assert.equal(response.status,200,channel);assert.match(await response.text(),/<svg/);
}
console.log(`Built HTTP: bilingual footer, 5 services, ${links.size} internal links, 7 brand icons, empty-data hiding and contact trigger passed. No browser interaction claimed.`);
