/* Stable teaching stages: a surface owns its motion; its labels travel with it. */
(()=>{'use strict';const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,owned=new WeakMap();const heights={'disclosure':330,'empty-state':260,'inline-validation':230,'popover-vs-tooltip':275,'modal-vs-drawer':245,'tabs-vs-segmented':260,'switch-vs-checkbox':190,'command-palette':335,'bento-grid':235,'prompt-composer':305,'streaming-text':290,'thinking-disclosure':325,'citation-pill':305,'slash-command':335,'diff-view':315,'undo-toast':300,'suggested-prompts':340,'tool-call-steps':295,'skeleton':215};
const surfaces={'command-palette':['.vx-command-legacy','.vx-command-panel'],'popover-vs-tooltip':['.vx-tooltip','.vx-popover'],'slash-command':['.vx-slash-legacy','.vx-slash-menu'],'citation-pill':['.vx-citation-plain','.vx-cite'],'switch-vs-checkbox':['.vx-checkbox','.vx-switch']};
const layoutTargets={'inline-validation':'.vx-feedback,.vx-validation>.vx-button','bento-grid':'.vx-bento>div','diff-view':'.vx-diff-text>del,.vx-diff-text>ins'};
function kill(root,complete=false){const active=owned.get(root);if(active){for(const entry of active){if(complete&&entry.isFlip)entry.animation.progress(1);entry.animation.kill()}owned.delete(root)}}
function own(root,animation,isFlip=false){const entries=owned.get(root)||[];entries.push({animation,isFlip});owned.set(root,entries);return animation}
function mount({id,root}){if(!heights[id])return;root.dataset.stableTerm=id;const scene=root.querySelector('.vx-demo,.disclosure-card');scene?.classList.add('vx-stable-scene');scene?.style.setProperty('--stable-height',heights[id]+'px');}
function capture({id,root}){const snap={id,root,mode:root.dataset.mode,alphas:[]};if(surfaces[id])snap.alphas=surfaces[id].map(s=>{const e=root.querySelector(s);return{e,opacity:e&&!e.hidden&&getComputedStyle(e).visibility!=='hidden'?parseFloat(getComputedStyle(e).opacity):0}});if(layoutTargets[id])snap.flip=Flip.getState(root.querySelectorAll(layoutTargets[id]),{props:'color,backgroundColor,borderRadius,boxShadow',kill:false});if(id==='modal-vs-drawer'){const stageNode=root.querySelector('.vx-panel-stage'),panel=root.querySelector('.vx-detail-panel').getBoundingClientRect(),stage=stageNode.getBoundingClientRect();snap.panel={x:panel.left-stage.left-stageNode.clientLeft,y:panel.top-stage.top-stageNode.clientTop,w:panel.width,h:panel.height}}if(id==='prompt-composer')snap.composer=[parseFloat(getComputedStyle(root).getPropertyValue('--composer-p'))||0,parseFloat(getComputedStyle(root).getPropertyValue('--composer-input'))||36];if(id==='disclosure')snap.advanced=parseFloat(getComputedStyle(root).getPropertyValue('--advanced-open'))||0;if(id==='thinking-disclosure')snap.thinking=parseFloat(getComputedStyle(root).getPropertyValue('--thinking-open'))||0;if(id==='suggested-prompts')snap.suggestions=parseFloat(getComputedStyle(root).getPropertyValue('--suggest-open'))||0;kill(root,true);return snap}
function tweenVars(root,from,to,animate){if(!animate||reduced()){gsap.set(root,to);return}own(root,gsap.fromTo(root,from,{...to,duration:.28,ease:'power2.inOut',overwrite:true}))}
function swap(o,snap,animate){const index=o.mode==='before'?0:1,selectors=surfaces[o.id],duration=animate&&!reduced()?.2:0;selectors.forEach((s,i)=>{const e=o.root.querySelector(s);if(!e)return;const opacity=snap?.alphas?.[i]?.opacity??(i===index?1:0);e.hidden=false;e.inert=i!==index;e.setAttribute('aria-hidden',String(i!==index));gsap.set(e,{opacity,visibility:opacity>0?'visible':'hidden'});own(o.root,gsap.to(e,{autoAlpha:i===index?1:0,duration,ease:'power1.out',overwrite:true,onComplete:()=>{if(o.root.dataset.mode===o.mode&&i!==index)e.hidden=true}}))})}
function apply(o,snap={},animate=true){const {id,root,mode,value}=o,before=mode==='before';if(surfaces[id])swap(o,snap,animate);
if(id==='modal-vs-drawer'){const stage=root.querySelector('.vx-panel-stage'),w=before?Math.min(260,stage.clientWidth*.86):Math.min(210,stage.clientWidth*.68),h=before?196:stage.clientHeight,x=before?(stage.clientWidth-w)/2:stage.clientWidth-w,y=before?(stage.clientHeight-h)/2:0,start=snap.panel||{x,y,w,h};tweenVars(root,{'--panel-x':start.x+'px','--panel-y':start.y+'px','--panel-w':start.w+'px','--panel-h':start.h+'px'},{'--panel-x':x+'px','--panel-y':y+'px','--panel-w':w+'px','--panel-h':h+'px'},animate)}
if(id==='prompt-composer'){const p=before?0:1,input=before?36:Number(value);tweenVars(root,{'--composer-p':snap.composer?.[0]??p,'--composer-input':(snap.composer?.[1]??input)+'px'},{'--composer-p':p,'--composer-input':input+'px'},animate)}
if(id==='disclosure'){const open=Number(value)?0:1,section=root.querySelector('.advanced-settings');section.hidden=false;section.inert=!open;section.setAttribute('aria-hidden',String(!open));root.querySelector('.advanced-toggle').setAttribute('aria-expanded',String(Boolean(open)));tweenVars(root,{'--advanced-open':snap.advanced??open},{'--advanced-open':open},animate)}
if(id==='thinking-disclosure'){const open=before?1:0;root.querySelector('.vx-thinking-toggle').setAttribute('aria-expanded',String(Boolean(open)));root.querySelector('.vx-thinking ol').inert=!open;root.querySelector('.vx-thinking ol').setAttribute('aria-hidden',String(!open));tweenVars(root,{'--thinking-open':snap.thinking??open},{'--thinking-open':open},animate)}
if(id==='suggested-prompts'){const open=before?0:1,group=root.querySelector('.vx-suggestions');group.hidden=false;group.inert=!open;group.setAttribute('aria-hidden',String(!open));tweenVars(root,{'--suggest-open':snap.suggestions??open},{'--suggest-open':open},animate)}
if(snap.flip&&animate&&!reduced())own(root,Flip.from(snap.flip,{duration:.28,ease:'power2.inOut',scale:false,nested:false,absolute:false,prune:true}),true);
if(id==='empty-state'){const elements=root.querySelectorAll('.vx-empty-content>h3,.vx-empty-content>p,.vx-empty-content>.vx-button');gsap.set(elements,{opacity:before?0:1});if(!before&&animate&&!reduced())own(root,gsap.fromTo(elements,{opacity:0},{opacity:1,duration:.22,ease:'power1.out',overwrite:true}))}
}
function toggleThinking(root){const toggle=root.querySelector('.vx-thinking-toggle'),open=toggle.getAttribute('aria-expanded')!=='true';const from=parseFloat(getComputedStyle(root).getPropertyValue('--thinking-open'))||0;kill(root);toggle.setAttribute('aria-expanded',String(open));const body=root.querySelector('.vx-thinking ol');body.inert=!open;body.setAttribute('aria-hidden',String(!open));tweenVars(root,{'--thinking-open':from},{'--thinking-open':open?1:0},true)}
function toggleAdvanced(root){const button=root.querySelector('.advanced-toggle'),open=button.getAttribute('aria-expanded')!=='true',start=parseFloat(getComputedStyle(root).getPropertyValue('--advanced-open'))||0;kill(root);button.setAttribute('aria-expanded',String(open));const body=root.querySelector('.advanced-settings');body.hidden=false;body.inert=!open;body.setAttribute('aria-hidden',String(!open));tweenVars(root,{'--advanced-open':start},{'--advanced-open':open?1:0},true)}
// Direct user actions share one cancellable owner per surface. Mode previews use the existing layout owner.
function bindInteractions(id,root){
const q=s=>root.querySelector(s),jobs=new Map(),desired=new WeakMap();let alive=true,created=false;
const stop=el=>{jobs.get(el)?.kill();jobs.delete(el)},duration=n=>reduced()?0:n;
function tween(el,vars){stop(el);const done=vars.onComplete;const animation=gsap.to(el,{...vars,overwrite:'auto',onComplete:()=>{jobs.delete(el);if(alive)done?.()}});jobs.set(el,animation);return animation}
function surface(el,open,{x=0,y=-6,scale=.985,delay=0,trigger,focus}={}){
 if(!el||!alive)return;const wasHidden=el.hidden||getComputedStyle(el).visibility==='hidden';desired.set(el,open);stop(el);
 if(trigger)trigger.setAttribute('aria-expanded',String(open));
 el.inert=!open;el.setAttribute('aria-hidden',String(!open));
 if(open){el.hidden=false;if(wasHidden)gsap.set(el,{autoAlpha:0,x,y,scale,transformOrigin:'top left'});}
 if(!open&&wasHidden){el.hidden=true;return;}
 tween(el,{autoAlpha:open?1:0,x:open?0:x,y:open?0:y,scale:open?1:scale,duration:duration(open?.26:.18),delay:duration(open?delay:0),ease:open?'power2.out':'power2.inOut',onComplete:()=>{if(desired.get(el)!==open)return;if(!open)el.hidden=true;}});
 if(open&&focus)focus.focus({preventScroll:true});
}
function empty(next){
 created=next;root.dataset.emptyState=next?'created':'empty';
 const outgoing=q(next?'.vx-empty-content':'.vx-created'),incoming=q(next?'.vx-created':'.vx-empty-content');
 stop(outgoing);stop(incoming);outgoing.inert=true;outgoing.setAttribute('aria-hidden','true');incoming.inert=false;incoming.setAttribute('aria-hidden','false');
 if(incoming.hidden){incoming.hidden=false;gsap.set(incoming,{autoAlpha:0,y:6})}
 tween(outgoing,{autoAlpha:0,y:-6,duration:duration(.13),ease:'power1.out',onComplete:()=>{if(created===next)outgoing.hidden=true}});
 tween(incoming,{autoAlpha:1,y:0,delay:duration(.09),duration:duration(.23),ease:'power2.out'});
 const focus=q(next?'[data-vx=reset-empty]':'[data-vx=create]');focus?.focus({preventScroll:true});
}
function switchState(checked,animate=true){const button=q('.vx-switch'),knob=button?.querySelector('i');if(!knob)return;const vars={x:checked?18:0,duration:animate?duration(.19):0,ease:'power2.out'};tween(knob,vars);tween(button,{backgroundColor:checked?'#3c7850':'#d0dcd2',duration:vars.duration,ease:'power1.out'});}
function panel(open){const panel=q('.vx-detail-panel'),shade=q('.vx-panel-shade'),drawer=root.dataset.mode==='after';
 surface(panel,open,{x:drawer?Math.min(48,panel.offsetWidth||48):0,y:drawer?0:8,scale:drawer?1:.985,trigger:q('[data-vx=open-panel]'),focus:open?q('[data-vx=close-panel]'):null});
 surface(shade,open,{x:0,y:0,scale:1});
}
function popover(open){const other=open&&isOpen('.vx-tooltip');if(open)surface(q('.vx-tooltip'),false,{y:-4,scale:1,trigger:q('[data-vx=tooltip]')});surface(q('.vx-popover'),open,{delay:other?.18:0,trigger:q('[data-vx=popover]')});}
function tooltip(open){const other=open&&isOpen('.vx-popover');if(open)surface(q('.vx-popover'),false,{trigger:q('[data-vx=popover]')});surface(q('.vx-tooltip'),open,{delay:other?.18:0,y:-4,scale:1,trigger:q('[data-vx=tooltip]')});}
function citation(open){surface(q('.vx-citation-card'),open,{trigger:q('[data-vx=citation]')});}
function isOpen(selector){const el=q(selector);return desired.has(el)?desired.get(el):!el.hidden&&getComputedStyle(el).visibility!=='hidden';}
function reset(){
 for(const a of jobs.values())a.kill();jobs.clear();
 for(const el of root.querySelectorAll('.vx-empty-content,.vx-created,.vx-detail-panel,.vx-panel-shade,.vx-popover,.vx-tooltip,.vx-citation-card')){
 desired.delete(el);el.inert=false;el.removeAttribute('aria-hidden');gsap.set(el,{clearProps:'opacity,visibility,transform,transformOrigin'});
 }
 created=false;delete root.dataset.emptyState;
 if(id==='switch-vs-checkbox')switchState(false,false);
}
for(const [trigger,target]of [['[data-vx=popover]','.vx-popover'],['[data-vx=open-panel]','.vx-detail-panel'],['[data-vx=citation]','.vx-citation-card']]){const t=q(trigger),e=q(target);if(t&&e?.id){t.setAttribute('aria-controls',e.id);t.setAttribute('aria-expanded',String(!e.hidden))}}
if(id==='switch-vs-checkbox')switchState(false,false);
return {empty,switchState,panel,popover,tooltip,citation,isOpen,reset,destroy(){reset();alive=false}};
}

window.VocabularyStable={bindInteractions,toggleAdvanced,has:id=>Object.hasOwn(heights,id),mount,capture,apply,toggleThinking,destroy:root=>{kill(root);delete root.dataset.stableTerm}};
})();
