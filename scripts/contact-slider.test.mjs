// Component logic with simulated hooks/clock, not a browser or visual viewport test.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as contactConfig from '../config/contact.ts';
import {loadTs} from './load-ts.mjs';
const {services}=loadTs(new URL('../content/services.ts',import.meta.url));
import {brand} from '../config/brand.ts';
import {mainNavigation} from '../content/navigation.ts';
import sharp from 'sharp';
import {finderQuestions,recommendService} from '../features/home/finder/content.ts';
import {sampleProjects} from '../content/projects.ts';
import {workflow} from '../content/workflow.ts';

function load(file,imports,globals={}){
 const exports={};const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 vm.runInNewContext(js,{exports,URLSearchParams,require:name=>{assert.ok(name in imports,name);return imports[name]},...globals});return exports;
}
const content=load('features/home/slider/content.ts',{'../../../content/services':{services}});
const jsx=(type,props)=>({type,props:props||{}});
const runtime={jsx,jsxs:jsx,Fragment:'fragment'};
function elements(node){return Array.isArray(node)?node.flatMap(elements):node&&typeof node==='object'?[node,...elements(node.props.children)]:[]}
const site={useSite:()=>({t:ar=>ar,lang:'ar',href:path=>path}),Button:'Button'};
function hooks(){
 let slots=[],index=0,dirty=false,Component,tree,pending=[];
 const api={
  useState(initial){const key=index++;if(!(key in slots))slots[key]=typeof initial==='function'?initial():initial;return [slots[key],value=>{const next=typeof value==='function'?value(slots[key]):value;if(!Object.is(next,slots[key])){slots[key]=next;dirty=true}}]},
  useRef(initial){const key=index++;return slots[key]??=( {current:initial})},
  useCallback(fn){index++;return fn},
  useId(){const key=index++;return 'test-id-'+key},
  useEffect(fn,deps){const key=index++;const previous=slots[key];if(!previous||deps.some((value,i)=>!Object.is(value,previous.deps[i])))pending.push(()=>{previous?.cleanup?.();slots[key]={deps,cleanup:fn()}})},
 };
 function flush(){do{dirty=false;index=0;pending=[];tree=Component();for(const effect of pending)effect()}while(dirty);return tree}
 return {api,mount:component=>{Component=component;return flush()},flush,get tree(){return tree},unmount(){for(const slot of slots)slot?.cleanup?.()}};
}
test('contact configuration hides absent data and creates correct, safe protocol links',()=>{
 assert.equal(contactConfig.contactLinks().length,3);
 const actual=contactConfig.contactLinks();assert.equal(actual.find(link=>link.id==='phone').href,'tel:+966571882335');assert.equal(actual.find(link=>link.id==='phone').value,'0571882335');assert.equal(actual.find(link=>link.id==='email').href,'mailto:gharamf787@gmail.com');assert.equal(actual.find(link=>link.id==='whatsapp').href,'https://wa.me/966571882335');
 assert.equal(contactConfig.contactLinks({email:'',phone:'',whatsapp:'',social:{instagram:'',tiktok:'',snapchat:'',x:'',linkedin:'',facebook:''}}).length,0);
 const data={email:'qa@example.test',phone:'+1 (202) 555-0123',whatsapp:'+1 (202) 555-0123',address:{ar:'',en:'',mapUrl:''},social:{instagram:'https://www.instagram.com/example',tiktok:'https://www.tiktok.com/@example',snapchat:'https://www.snapchat.com/add/example',x:'https://x.com/example',linkedin:'https://www.linkedin.com/company/example',facebook:'https://www.facebook.com/example'}};
 const links=contactConfig.contactLinks(data);assert.equal(links.length,9);
 assert.equal(links.find(link=>link.id==='phone').href,'tel:+12025550123');assert.equal(links.find(link=>link.id==='email').href,'mailto:qa@example.test');assert.equal(links.find(link=>link.id==='whatsapp').href,'https://wa.me/12025550123');
 for(const channel of ['instagram','tiktok','snapchat','x','linkedin','facebook'])assert.equal(links.find(link=>link.id===channel).external,true);
 for(const [channel,value] of [['x','javascript:alert(1)'],['instagram','https://instagram.com.evil.test/account'],['phone','bad'],['email','qa@example.test?subject=spam'],['whatsapp','https://other.test/12025550123']])assert.equal(contactConfig.contactHref(channel,value),'');
 for(const channel of ['whatsapp','instagram','tiktok','snapchat','x','linkedin','facebook'])assert.match(fs.readFileSync('public/assets/social/'+channel+'.svg','utf8'),/<svg/);
});
test('hero changes only name and image every 10000 ms, restarts after selection and cleans up',()=>{
 const h=hooks();let now=0,id=0;const timers=new Map(),images=[];
 const document=new EventTarget();document.hidden=false;const media=new EventTarget();media.matches=false;
 const slider=load('features/home/slider/HeroSlider.tsx',{'react':h.api,'react/jsx-runtime':runtime,'lucide-react':{},'../../../config/brand':{brand},'../../../shared/site/Site':site,'./content':content},{document,matchMedia:()=>media,Image:class{set src(value){images.push(value)}},setTimeout:(fn,delay)=>{const key=++id;timers.set(key,{at:now+delay,fn});return key},clearTimeout:key=>timers.delete(key)}).default;
 h.mount(slider);
 const current=()=>elements(h.tree).find(node=>node.props.className==='hero-art is-active');
 function verify(index){const nodes=elements(h.tree),service=content.heroSlides[index];assert.ok(nodes.some(node=>node.type==='h1'&&node.props.children===content.heroCopy.title[0]));assert.ok(nodes.some(node=>node.props.className==='hero-service-name is-active'&&node.props.children===service.ar));assert.ok(elements(current()).some(node=>node.type==='img'&&node.props.src==='/assets/'+service.asset+'.webp'));assert.deepEqual(nodes.filter(node=>node.type==='Button').map(node=>node.props.to),['/project-builder','/services'])}
 function advance(duration){const end=now+duration;while(true){const next=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;now=next[1].at;timers.delete(next[0]);next[1].fn();h.flush()}now=end}
 verify(0);assert.equal(content.HERO_TRANSITION_MS,450);assert.ok(images.includes('/assets/'+content.heroSlides[1].asset+'.webp'));
 advance(9999);verify(0);advance(1);verify(1);
 for(let i=2;i<=12;i++){advance(10000);verify(i%6)}
 advance(9000);verify(0);elements(h.tree).find(node=>node.type==='button'&&node.props['aria-current']==='true').props.onClick();h.flush();advance(9999);verify(0);advance(1);verify(1);
 h.tree.props.onPointerEnter({pointerType:'mouse'});h.flush();advance(12000);verify(1);
 h.tree.props.onPointerLeave();h.flush();advance(10000);verify(2);
 h.tree.props.onPointerDown({pointerType:'touch',target:{closest:()=>true}});h.flush();advance(12000);verify(2);
 h.tree.props.onPointerUp({});h.flush();advance(10000);verify(3);
 document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));h.flush();advance(12000);verify(3);
 document.hidden=false;document.dispatchEvent(new Event('visibilitychange'));h.flush();advance(10000);verify(4);
 media.matches=true;media.dispatchEvent(new Event('change'));h.flush();advance(12000);verify(4);
 h.unmount();assert.equal(timers.size,0);
 h.mount(slider);advance(12000);verify(4);h.unmount();assert.equal(timers.size,0);
});
test('finder validates all three questions and passes a real service to the inquiry form',()=>{
 for(const [goal] of finderQuestions[0].options)for(const [audience] of finderQuestions[1].options)for(const [stage] of finderQuestions[2].options){const slug=recommendService({goal,audience,stage});assert.ok(services.some(service=>service.slug===slug))}
 assert.equal(recommendService({goal:'help',audience:'team',stage:'existing'}),'business-systems');assert.equal(recommendService({goal:'ecommerce',audience:'customers',stage:'new'}),'ecommerce');assert.equal(recommendService({goal:'bad',audience:'team',stage:'new'}),null);assert.equal(recommendService({goal:'websites',audience:'',stage:'new'}),null);
 const h=hooks();const Finder=load('features/home/finder/ServiceFinder.tsx',{'react':h.api,'react/jsx-runtime':runtime,'../../../content/services':{services},'../../../shared/site/Site':site,'./content':{finderQuestions,recommendService}},{requestAnimationFrame:fn=>fn()}).default;
 h.mount(Finder);for(const [key,value] of Object.entries({goal:'ecommerce',audience:'customers',stage:'existing'})){elements(h.tree).find(node=>node.props.id==='finder-'+key).props.onChange({target:{value}});h.flush()}
 elements(h.tree).find(node=>node.type==='form').props.onSubmit({preventDefault(){}});h.flush();assert.ok(elements(h.tree).some(node=>node.type==='Button'&&node.props.to==='/project-builder?service=ecommerce&reference=service-finder'));h.unmount();
});
test('project carousel uses keyboard and touch without activating links during a swipe',()=>{
 const h=hooks();const imported=load('features/home/sections/FeaturedCarousel.tsx',{'react':h.api,'react/jsx-runtime':runtime,'next/link':{default:'Link'},'lucide-react':{},'../../demos/demoMeta':{demoMeta:{store:{},inventory:{},booking:{}}},'../../../lib/project-display':{projectKind:()=>['نموذج تجريبي','Concept demo']},'../../../shared/site/Site':site});
 assert.deepEqual(Array.from(imported.projectWindow(0,3)),[2,0,1]);const projects=sampleProjects.slice(0,3);h.mount(()=>imported.default({projects}));
 const selected=()=>elements(h.tree).find(node=>node.props.className==='featured-card is-featured');
 assert.ok(elements(selected()).some(node=>node.type==='h3'&&node.props.children===projects[1].title));
 elements(h.tree).find(node=>node.props['aria-label']==='المشروع التالي').props.onClick();h.flush();assert.ok(elements(selected()).some(node=>node.type==='h3'&&node.props.children===projects[2].title));
 h.tree.props.onKeyDown({key:'ArrowRight',preventDefault(){}});h.flush();assert.ok(elements(selected()).some(node=>node.type==='h3'&&node.props.children===projects[1].title));
 h.tree.props.onPointerDown({pointerType:'touch',target:{closest:()=>false},clientX:150,clientY:50});h.tree.props.onPointerMove({clientX:60,clientY:52,currentTarget:{setPointerCapture(){}},pointerId:1});h.tree.props.onPointerUp({clientX:60,clientY:52});h.flush();let prevented=false;h.tree.props.onClickCapture({preventDefault:()=>prevented=true,stopPropagation(){}});assert.equal(prevented,true);assert.ok(elements(selected()).some(node=>node.type==='h3'&&node.props.children===projects[0].title));h.unmount();
});
test('contact panel handles Escape, outside pointer, close and direct link activation',()=>{
 for(const action of ['escape','outside','close','link']){
  const h=hooks(),document=new EventTarget();let closed=0,focused=0,opened;
  const trigger={focus:()=>focused++,contains:()=>false};
  const panel=load('shared/site/ContactPopover.tsx',{'react':h.api,'react/jsx-runtime':runtime,'lucide-react':{},'../../config/contact':contactConfig,'./Site':site,'../../features/assistant/AssistantProvider':{useAssistant:()=>({openChat:target=>opened=target})},'./ContactIcon':{default:'ContactIcon'}},{document}).default;
  const tree=h.mount(()=>panel({onClose:()=>closed++,trigger:{current:trigger}}));
  const options=elements(tree).filter(node=>node.type==='a');assert.equal(options.length,3);assert.ok(!elements(tree).some(node=>node.props.name==='assistant'));
  for(const option of options){assert.ok(option.props['aria-label']);assert.equal(option.props.title,option.props['aria-label']);assert.ok(elements(option).some(node=>node.props.className==='contact-tooltip'))}
  if(action==='escape'){const event=new Event('keydown');Object.defineProperty(event,'key',{value:'Escape'});document.dispatchEvent(event)}
  if(action==='outside'){const event=new Event('pointerdown');document.dispatchEvent(event)}
  if(action==='close')elements(tree).find(node=>node.props['aria-label']==='إغلاق وسائل التواصل').props.onClick();
  if(action==='link')elements(tree).find(node=>node.type==='a').props.onClick();
  assert.equal(closed,1,action);assert.equal(focused,1,action);assert.equal(opened,undefined);
  h.unmount();document.dispatchEvent(new Event('pointerdown'));assert.equal(closed,1,'listeners removed');
 }
});
test('header updates aria-expanded when contact panel opens and closes',()=>{
 const h=hooks();const Header=load('shared/site/Header.tsx',{'react':h.api,'react/jsx-runtime':runtime,'lucide-react':{},'next/link':{default:'Link'},'next/navigation':{usePathname:()=>'/work',useSearchParams:()=>new URLSearchParams()},'../../config/brand':{brand},'../../content/navigation':{mainNavigation},'./ContactPopover':{default:'ContactPopover'},'./header/DesktopMenuPanel':{DesktopMenuPanel:'DesktopMenuPanel'},'./header/MobileMenu':{MobileMenu:'MobileMenu',MOBILE_MENU_ID:'me-mobile-navigation'},'./Site':site,'./ThemeToggle':{default:'ThemeToggle'}},{window:{scrollY:0,addEventListener(){},removeEventListener(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){}}).default;
 h.mount(Header);const trigger=()=>elements(h.tree).find(node=>node.props.className==='header-chat');
 assert.equal(trigger().props['aria-expanded'],false);assert.equal(trigger().props['aria-controls'],'contact-options');
 assert.equal(trigger().props['aria-label'],'وسائل التواصل');assert.ok(!elements(trigger()).some(node=>node.type==='span'));
 trigger().props.onClick();h.flush();assert.equal(trigger().props['aria-expanded'],true);
 const panel=elements(h.tree).find(node=>node.type==='ContactPopover');assert.ok(panel);panel.props.onClose();h.flush();assert.equal(trigger().props['aria-expanded'],false);h.unmount();
});
test('robot viewport retains every visible source pixel and preserves proportions',async()=>{
 const Portrait=load('features/assistant/RobotPortrait.tsx',{'react/jsx-runtime':runtime,'../../config/brand':{brand}}).default;
 const svg=Portrait(),[left,top,width,height]=svg.props.viewBox.split(' ').map(Number);
 const {data,info}=await sharp('public'+brand.robot).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(svg.props.children.props.width,info.width);assert.equal(svg.props.children.props.height,info.height);
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>0)assert.ok(x>=left&&x<left+width&&y>=top&&y<top+height,'Nontransparent pixels stay inside viewport');
 const css=fs.readFileSync('shared/site/ContactFooter.css','utf8');assert.ok(css.includes('width:140px'));assert.ok(css.includes('105px'));assert.ok(css.includes('aspect-ratio:'+width+'/'+height));
});
test('unverified or missing company registration QR remains hidden',()=>{
 assert.equal(contactConfig.contact.registration,'');assert.equal(contactConfig.contact.vat,'');assert.equal(contactConfig.registrationQr(),'');
 const configured={...contactConfig.contact,registration:'verified-test-record',qrAsset:'/assets/test-qr.png'};
 assert.equal(contactConfig.registrationQr(configured),'');assert.equal(contactConfig.registrationQr({...configured,qrVerified:true}),'/assets/test-qr.png');
 assert.equal(contactConfig.registrationQr({...configured,qrVerified:true,qrAsset:'/assets/../private.png'}),'');
});
test('middle workflow changes the selected stage with click and RTL keyboard navigation',()=>{
 const h=hooks();const Process=load('features/home/sections/ProcessSummary.tsx',{'react':h.api,'react/jsx-runtime':runtime,'../../../shared/site/Site':site,'../../../content/workflow':{workflow}}).default;
 h.mount(Process);let tabs=elements(h.tree).filter(node=>node.props.role==='tab');assert.equal(tabs.length,4);assert.equal(tabs[0].props['aria-selected'],true);
 tabs[2].props.onClick();h.flush();assert.equal(elements(h.tree).find(node=>node.props.id==='process-panel-2').props['aria-hidden'],false);
 tabs=elements(h.tree).filter(node=>node.props.role==='tab');tabs[2].props.onKeyDown({key:'ArrowRight',preventDefault(){}});h.flush();assert.equal(elements(h.tree).find(node=>node.props.id==='process-panel-1').props['aria-hidden'],false);h.unmount();
});
test('portrait gallery expands selected service and offers its real details link',()=>{
 const h=hooks();const Gallery=load('features/home/middle/ServiceGallery.tsx',{'react':h.api,'react/jsx-runtime':runtime,'next/link':{default:'Link'},'../slider/content':content,'../../../shared/site/Site':site}).default;
 h.mount(Gallery);const tabs=elements(h.tree).filter(node=>node.props.role==='tab');assert.equal(tabs.length,6);tabs[3].props.onClick();h.flush();
 const selected=elements(h.tree).find(node=>node.props.role==='tabpanel'&&!node.props.hidden);assert.equal(selected.props.id,'gallery-panel-business-systems');assert.ok(elements(selected).some(node=>node.props.href==='/services/business-systems'));
 elements(h.tree).find(node=>node.props.id==='gallery-tab-business-systems').props.onKeyDown({key:'End',preventDefault(){}});h.flush();assert.equal(elements(h.tree).find(node=>node.props.role==='tab'&&node.props['aria-selected']).props.id,'gallery-tab-automation-ai');h.unmount();
});
test('middle accordion toggles a labelled, inert answer panel',()=>{
 const h=hooks();const Accordion=load('features/home/middle/MiddleAccordion.tsx',{'react':h.api,'react/jsx-runtime':runtime,'lucide-react':{}}).default;
 h.mount(()=>Accordion({idPrefix:'test-faq',items:[{q:'One?',a:'Answer one'},{q:'Two?',a:'Answer two'}]}));let buttons=elements(h.tree).filter(node=>node.type==='button');assert.equal(buttons[0].props.id,'test-faq-question-0');assert.equal(buttons[0].props['aria-expanded'],true);
 buttons[1].props.onClick();h.flush();let regions=elements(h.tree).filter(node=>node.props.role==='region');assert.equal(regions[0].props.inert,true);assert.equal(regions[1].props.inert,false);assert.equal(regions[1].props['aria-labelledby'],buttons[1].props.id);
 elements(h.tree).filter(node=>node.type==='button')[1].props.onClick();h.flush();assert.ok(elements(h.tree).filter(node=>node.props.role==='region').every(node=>node.props.inert));h.unmount();
});
test('middle reveal observes only off-screen content and stops after the first entry',()=>{
 const h=hooks(),media=new EventTarget();media.matches=false;const visible={dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({top:100})},offscreen={...visible,dataset:{},getBoundingClientRect:()=>({top:1000})};let callback,observed=[],removed=[],disconnected=0;
 const root={querySelectorAll:()=>[visible,offscreen]};h.api.useRef=()=>({current:root});
 const Wrapper=load('features/home/middle/HomeMiddle.tsx',{'react':h.api,'react/jsx-runtime':runtime},{window:{innerHeight:800},matchMedia:()=>media,IntersectionObserver:class{constructor(fn){callback=fn}observe(element){observed.push(element)}unobserve(element){removed.push(element)}disconnect(){disconnected++}}}).default;
 h.mount(()=>Wrapper({children:null}));assert.equal(visible.dataset.middleReveal,undefined);assert.equal(offscreen.dataset.middleReveal,'pending');assert.deepEqual(observed,[offscreen]);
 callback([{target:offscreen,isIntersecting:true}]);assert.equal(offscreen.dataset.middleReveal,undefined);assert.equal(offscreen.dataset.middleSeen,'true');assert.deepEqual(removed,[offscreen]);h.unmount();assert.ok(disconnected>0);
});
