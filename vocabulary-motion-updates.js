/* November motion pass: independent transitions on live vocabulary controls. */
(()=>{'use strict';
const E=VocabularyExtra,M=VocabularyMotion,ids=new Set(['middle-truncation','floating-bar','input-affix','approval-gate']),controllers=new WeakMap(),old={bind:E.bind,update:E.update,run:M.run},reduce=matchMedia('(prefers-reduced-motion:reduce)');
E.bind=(id,o)=>{const cleanup=old.bind(id,o);if(!ids.has(id))return cleanup;const {root,gsap}=o,q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)],listeners=[];let tl,guide,transitioning=false,alive=true,currentMode='after',observer;
const on=(el,e,fn)=>{el.addEventListener(e,fn);listeners.push(()=>el.removeEventListener(e,fn))},show=()=>{if(alive)M.show({id,mode:currentMode,value:+document.querySelector('#parameter').value})},settle=()=>{guide?.kill();M.settle()},done=()=>{transitioning=false;guide=gsap.delayedCall(.08,show)};
let paint=()=>{},animate=()=>{};
if(id==='middle-truncation'){
const names=['firework-studio/launch/hero-motion-final-v12.fig','firework-studio/launch/hero-motion-final-v13.png'];
function setup(){qa('[data-file]').forEach((el,i)=>{if(!el.querySelector('.mu-name-head'))el.innerHTML=`<span class="mu-name-head">${names[i].slice(0,26)}</span><span class="mu-name-dots">…</span><span class="mu-name-tail">${names[i].slice(-15)}</span>`})}
function values(good,value){const n=Math.max(14,Math.round(value));return{head:good?Math.max(42,(n-16)*6.4):Math.max(110,(n-1)*6.4),tail:good?Math.max(114,...qa('.mu-name-tail').map(el=>el.scrollWidth)):0}}
paint=(mode,value)=>{setup();const v=values(mode==='after',value);gsap.set(qa('.mu-name-head'),{width:v.head});gsap.set(qa('.mu-name-tail'),{width:v.tail,opacity:mode==='after'?1:0});};
animate=(mode,value)=>{setup();const v=values(mode==='after',value);tl=gsap.timeline({onComplete:done}).to(qa('.mu-name-head'),{width:v.head,duration:.50,ease:'power2.inOut'},0).to(qa('.mu-name-tail'),{width:v.tail,opacity:mode==='after'?1:0,duration:.50,ease:'power2.inOut'},0)};
}
if(id==='input-affix'){
const field=q('.vu-affix'),input=q('.vu-amount'),prefix=q('.vu-prefix'),suffix=q('.vu-suffix');field.classList.add('mu-affix');
const clean=()=>input.value.replace(/[¥\s]/g,'').replace(/\/.*$/,'');
function numericWidth(text){const c=document.createElement('canvas').getContext('2d');c.font=getComputedStyle(input).font;return c.measureText(text).width}
function target(good){const value=clean();return{prefixX:good?15:11,suffixX:good?field.clientWidth-suffix.offsetWidth-15:23+numericWidth(value),padding:good?40:23}}
paint=(mode)=>{const good=mode==='after';gsap.set([prefix,suffix],{display:'block',opacity:good?1:0});gsap.set(input,{paddingLeft:good?40:11});const v=target(good);gsap.set(prefix,{x:v.prefixX,yPercent:-50});gsap.set(suffix,{x:v.suffixX,yPercent:-50});};
animate=(mode)=>{const good=mode==='after',raw=input.value,number=clean();input.value=number;if(good&&parseFloat(input.style.paddingLeft)<23)gsap.set(input,{paddingLeft:23});gsap.set([prefix,suffix],{display:'block',opacity:1});const v=target(good);tl=gsap.timeline({onComplete:()=>{input.value=raw;paint(mode);done()}}).to(input,{paddingLeft:v.padding,duration:.48,ease:'power2.inOut'},0).to(prefix,{x:v.prefixX,yPercent:-50,duration:.48,ease:'power2.inOut'},0).to(suffix,{x:v.suffixX,yPercent:-50,duration:.48,ease:'power2.inOut'},0)};
}
if(id==='approval-gate'){
const demo=q('.vu-demo'),plain=q('.vu-plain-approval'),card=q('.vu-approval-card'),frame=document.createElement('div');frame.className='mu-approval-frame';plain.before(frame);frame.append(plain,card);demo.classList.add('mu-approval-demo');
const details=[...card.querySelectorAll('dl,.vu-controls')];
paint=mode=>{const good=mode==='after';gsap.set(frame,{height:good?244:136});gsap.set(plain,{autoAlpha:good?0:1,y:good?-8:0});gsap.set(card,{autoAlpha:good?1:0,y:good?0:12});gsap.set(details,{y:good?0:10,opacity:good?1:0});plain.inert=good;card.inert=!good};
animate=mode=>{const good=mode==='after';plain.inert=good;card.inert=!good;tl=gsap.timeline({onComplete:done}).to(frame,{height:good?244:136,duration:.5,ease:'power2.inOut'},0).to(plain,{autoAlpha:good?0:1,y:good?-8:0,duration:.22,ease:'power2.inOut'},good?0:.19).to(card,{autoAlpha:good?1:0,y:good?0:12,duration:.32,ease:'power2.out'},good?.16:0).to(details,{y:good?0:10,opacity:good?1:0,duration:.3,stagger:.045,ease:'power2.out'},good?.21:0)};
const flow=q('.vu-flow'),dot=document.createElement('i');dot.className='mu-flow-dot';flow.append(dot);gsap.set(dot,{opacity:0});
on(q('[data-vu="approval-approve"]'),'click',()=>{if(root.dataset.approvalState!=='executing')return;gsap.fromTo(dot,{x:flow.clientWidth*.49,opacity:1},{x:flow.clientWidth*.98,opacity:0,duration:.65,ease:'power2.inOut',overwrite:true})});
}
if(id==='floating-bar'){
const bar=q('.vu-toolbar');bar.classList.add('mu-toolbar');let was=false;
observer=new MutationObserver(()=>{const visible=bar.classList.contains('vu-visible');if(visible===was)return;was=visible;gsap.to(bar,{opacity:visible?1:0,scale:visible?1:.96,duration:reduce.matches?0:.22,ease:'power2.out',overwrite:'auto'})});observer.observe(bar,{attributes:true,attributeFilter:['class']});
paint=()=>{};animate=()=>{tl=gsap.timeline({onComplete:done}).to({}, {duration:reduce.matches?0:.26})};
}
const controller={update(mode,value){currentMode=mode;if(!transitioning)paint(mode,value)},run(o){settle();tl?.kill();currentMode=o.mode;transitioning=true;
// Preserve measured visual properties while the semantic state is updated.
const targets=id==='middle-truncation'?qa('.mu-name-head,.mu-name-tail'):id==='input-affix'?[q('.vu-amount'),q('.vu-prefix'),q('.vu-suffix')]:id==='approval-gate'?qa('.mu-approval-frame,.vu-plain-approval,.vu-approval-card,.vu-approval-card dl,.vu-approval-card .vu-controls'):[];
const saved=targets.map(el=>[el,el.style.cssText]);o.change();saved.forEach(([el,css])=>el.style.cssText=css);
if(reduce.matches){paint(o.mode,o.value);transitioning=false;show()}else animate(o.mode,o.value)}};
controllers.set(root,controller);
return()=>{alive=false;tl?.kill();guide?.kill();observer?.disconnect();listeners.forEach(f=>f());gsap.killTweensOf(root.querySelectorAll('.mu-flow-dot,.mu-name-head,.mu-name-tail,.mu-toolbar,.vu-amount,.vu-prefix,.vu-suffix,.mu-approval-frame'));controllers.delete(root);cleanup?.()};
};
E.update=(id,o)=>{if(!ids.has(id))return old.update(id,o);if(id==='middle-truncation'){
// Its persistent spans own the visual text; the original copy handler still uses the full source string.
o.root.querySelector('.vu-demo')?.classList.toggle('vu-improved',o.mode==='after');controllers.get(o.root)?.update(o.mode,o.value);return}
old.update(id,o);controllers.get(o.root)?.update(o.mode,o.value)};
M.run=o=>{if(ids.has(o.id)){const c=controllers.get(document.querySelector('#demo'));if(c)return c.run(o)}return old.run(o)};
window.VocabularyMotionUpdates={has:id=>ids.has(id)};
})();
