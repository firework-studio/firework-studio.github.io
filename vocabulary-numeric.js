/* Properties that describe the lesson animate directly; text receives no extra positional tween. */
(()=>{'use strict';const active=new WeakMap(),configs={
 gap:[[':root',['--gap']]],lineheight:[[':root',['--leading']]],grouping:[[':root',['--group-gap']]],
 hierarchy:[[':root',['--metric-size','--metric-weight','--label-size','--meta-size','--label-ink','--meta-ink']]],
 contrast:[[':root',['--contrast-ink']]],emphasis:[['.action-row button',['backgroundColor','color']]],numbers:[],
 radius:[[':root',['--inside-radius']]],shadow:[['.shadow-card',['boxShadow']]],alignment:[[':root',['--optical-x']]],target:[[':root',['--target-size']]],
 whitespace:[['.vx-white-hero',['gap','paddingTop','paddingBottom']]],'divider-vs-space':[['.vx-divider-group+.vx-divider-group',['marginTop','paddingTop','borderTopWidth']],['.vx-divider-group p',['borderBottomWidth','borderBottomColor']]],
 'font-weight':[['.vx-weight-title',['fontWeight']]],tracking:[['.vx-tracking-title',['letterSpacing']]],'text-balance':[],'line-clamp':[['.vx-clamped',['height']]],'baseline-alignment':[],
 'muted-text':[['.vx-muted-line',['color']]],'semantic-color':[['.vx-status',['color']],['.vx-status b',['backgroundColor','color']]],'tint-and-shade':[['[data-tone]',['backgroundColor','color']]],
 'border-radius':[['.vx-radius-card,.vx-radius-tile,.vx-radius-pill,.vx-radius-demo .vx-button',['borderRadius']]],
 'nested-cards':[['.vx-nested,.vx-nested-inner',['padding','borderWidth','borderRadius','backgroundColor','boxShadow','marginTop']]],'hairline-border':[['.vx-hairline',['borderWidth']]],
 scrim:[['.vx-scrim',['backgroundColor']]],'edge-fade':[['.vx-edge-scroll',['maskImage']]]};
const get=(e,p)=>p.startsWith('--')?getComputedStyle(e).getPropertyValue(p):getComputedStyle(e)[p],inline=(e,p)=>p.startsWith('--')?e.style.getPropertyValue(p):e.style[p];
function restore(entries){for(const x of entries)for(const [p,v]of Object.entries(x.inline||{})){if(p.startsWith('--'))v?x.e.style.setProperty(p,v):x.e.style.removeProperty(p);else x.e.style[p]=v} }
function stop(root,complete=false){const a=active.get(root);if(!a)return;if(complete&&a.flip)a.tl.progress(1);a.tl.kill();restore(a.entries);active.delete(root)}
function capture(o){const {id,root}=o,entries=[];for(const [selector,props]of configs[id])for(const e of selector===':root'?[root]:root.querySelectorAll(selector))entries.push({e,props,from:Object.fromEntries(props.map(p=>[p,get(e,p)]))});const flipSelector=id==='text-balance'?'.motion-word':id==='baseline-alignment'?'.vx-baseline>b,.vx-baseline>span,.vx-baseline>small':null;const state=flipSelector?Flip.getState(root.querySelectorAll(flipSelector),{kill:false}):null;stop(root,true);return{entries,state}}
function apply(o,snap){const {id,root}=o;if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;if(snap.state){const tl=Flip.from(snap.state,{duration:id==='baseline-alignment'?.35:.28,ease:'power2.inOut',nested:false,scale:false,prune:true,absolute:false});active.set(root,{tl,entries:[],flip:true});return}const entries=snap.entries.map(x=>({...x,to:Object.fromEntries(x.props.map(p=>[p,get(x.e,p)])),inline:Object.fromEntries(x.props.map(p=>[p,inline(x.e,p)]))}));if(!entries.length)return;for(const x of entries){if(id==='line-clamp'){x.inline.webkitLineClamp=x.e.style.webkitLineClamp;x.e.style.webkitLineClamp='unset'}gsap.set(x.e,x.from)}const tl=gsap.timeline({onComplete:()=>{if(active.get(root)?.tl===tl){restore(entries);active.delete(root)}}});for(const x of entries)tl.to(x.e,{...x.to,duration:['shadow','scrim','tint-and-shade'].includes(id)?.38:.28,ease:'power2.inOut',overwrite:'auto'},0);active.set(root,{tl,entries,flip:false})}
window.VocabularyNumeric={has:id=>Object.hasOwn(configs,id),capture,apply,destroy:root=>stop(root)};
})();
