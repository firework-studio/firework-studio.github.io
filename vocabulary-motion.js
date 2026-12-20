/* Motion and measuring diagrams built for Jianwei; no reference application code. */
(()=>{'use strict';
gsap.registerPlugin(Flip);
const NS='http://www.w3.org/2000/svg',ink='#ef4444',reduce=matchMedia('(prefers-reduced-motion: reduce)'),root=()=>document.querySelector('#demo');let flip,guideTL,layer,ticker,id,mode,value,cleanup=()=>{},ghost=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lang=()=>window.Jianwei?.lang||document.documentElement.lang,words=(zh,en)=>lang().startsWith('en')?en:zh,num=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2});
function visible(e){return e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none'}
function rect(e,pad=0){if(!visible(e))return null;const a=e.getBoundingClientRect(),r=root().getBoundingClientRect();return{x:a.left-r.left-pad,y:a.top-r.top-pad,w:a.width+pad*2,h:a.height+pad*2}}
function all(s){return[...root().querySelectorAll(s)].filter(visible)}
function box(s,p=3){return rect(typeof s==='string'?root().querySelector(s):s,p)}
function union(rects){const r=rects.filter(Boolean);if(!r.length)return null;const x=Math.min(...r.map(a=>a.x)),y=Math.min(...r.map(a=>a.y));return{x,y,w:Math.max(...r.map(a=>a.x+a.w))-x,h:Math.max(...r.map(a=>a.y+a.h))-y}}
function lineRects(el){if(!visible(el))return[];const r=root().getBoundingClientRect(),range=document.createRange(),walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const list=[];while(walker.nextNode()){const n=walker.currentNode;if(!n.textContent.trim())continue;range.selectNodeContents(n);for(const a of range.getClientRects()){if(a.width>1&&a.height>1)list.push({x:a.left-r.left,y:a.top-r.top,w:a.width,h:a.height})}}const lines=[];for(const a of list){const old=lines.find(x=>Math.abs(x.y-a.y)<3);if(old)Object.assign(old,union([old,a]));else lines.push(a)}return lines.sort((a,b)=>a.y-b.y)}
function dashed(r,radius=6){return r&&r.w>0&&r.h>0?`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${Math.min(radius,r.w/2,r.h/2)}" fill="none" stroke="${ink}" stroke-opacity=".65" stroke-width=".9" stroke-dasharray="3.5 2.5"/>`:''}
function fill(r){return r&&r.w>0&&r.h>0?`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${ink}" fill-opacity=".09"/>`:''}
function line(x1,y1,x2,y2,dash=true){return`<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${ink}" stroke-width=".85" stroke-opacity=".65" ${dash?'stroke-dasharray="3.5 2.5"':''}/>`}
const textWidths=new Map(),measureContext=document.createElement('canvas').getContext('2d');measureContext.font='500 10px ui-monospace, SFMono-Regular, Menlo, monospace';function pill(text,x,y){const r=root();if(!textWidths.has(text))textWidths.set(text,measureContext.measureText(text).width+14);const w=Math.min(r.clientWidth-16,textWidths.get(text));x=Math.max(w/2+5,Math.min(r.clientWidth-w/2-5,x));y=Math.max(5,Math.min(r.clientHeight-22,y));return`<g transform="translate(${x-w/2} ${y})"><rect width="${w}" height="18" rx="9" fill="${ink}"/><text x="${w/2}" y="12.25" text-anchor="middle" fill="white" font-size="10" font-weight="500" font-family="ui-monospace,SFMono-Regular,Menlo,monospace">${esc(text)}</text></g>`}
function label(text,r,where='bottom'){if(!r)return'';const scene=root().querySelector('.demo-card,.vx-demo,.radius-outer,.optical-wrap,.travel-wrap,.stagger-list,.press-demo,.origin-stage,.shared-stage'),outer=rect(scene)||r;return pill(text,r.x+r.w/2,where==='top'?outer.y-25:outer.y+outer.h+12)}
function mark(s,text,where='bottom',padding=3){const r=box(s,padding);return dashed(r)+label(text,r,where)}
function gaps(items,axis='y',text){let out='';const rs=items.map(e=>rect(e)).filter(Boolean);for(let i=1;i<rs.length;i++){const a=rs[i-1],b=rs[i];if(axis==='y'){const y=a.y+a.h,h=b.y-y;if(h>0){const r={x:Math.max(a.x,b.x),y,w:Math.min(a.w,b.w),h};out+=fill(r)+line(r.x,y,r.x+r.w,y)+line(r.x,y+h,r.x+r.w,y+h);if(text&&i===1)out+=pill(text,r.x+r.w+23,y+h/2-9)}}else{const x=a.x+a.w,w=b.x-x;if(w>0){const r={x,y:Math.max(a.y,b.y),w,h:Math.min(a.h,b.h)};out+=fill(r)+line(x,r.y,x,r.y+r.h)+line(x+w,r.y,x+w,r.y+r.h)}}}return out}
function corners(r,radius){if(!r)return'';const a=Math.min(radius,r.w/2,r.h/2),x=r.x,y=r.y,w=r.w,h=r.h;return`<path d="M${x} ${y+a}A${a} ${a} 0 0 1 ${x+a} ${y}M${x+w-a} ${y}A${a} ${a} 0 0 1 ${x+w} ${y+a}M${x+w} ${y+h-a}A${a} ${a} 0 0 1 ${x+w-a} ${y+h}M${x+a} ${y+h}A${a} ${a} 0 0 1 ${x} ${y+h-a}" fill="none" stroke="${ink}" stroke-width="1.6"/>`}
function outlineLines(selector){const p=root().querySelector(selector);return lineRects(p).map(r=>line(r.x,r.y+r.h+1,r.x+r.w,r.y+r.h+1)).join('')}
function guides(){const r=root();if(!r||!layer)return;const before=mode==='before',v=num(value),stage=r.getBoundingClientRect();let out='',a,b,rs;
switch(id){
case'keyboard-badge':out=mark('.vu-search',words('快捷键与同一个操作','Shortcut invokes the same action'),'top');break;
case'middle-truncation':out=mark('.vu-file-row',words('保留版本与扩展名','Preserve version and extension'),'top');break;
case'disabled-state':out=mark('[data-vu="disabled-save"]',words('状态与行为一致','State matches behavior'),'top');break;
case'avatar-stack':out=mark('.vu-avatars',words('完整人数可展开','Expand all members'),'top');break;
case'icon-container':out=mark('.vu-icon-box',words('容器统一，图标不拉伸','Consistent box, original proportions'),'top');break;
case'notification-badge':out=mark('.vu-notifications',words('真实数量仍可读取','Real count remains accessible'),'top');break;
case'floating-bar':out=mark('.vu-highlight',words('操作跟随选中内容','Actions follow the selection'),'top');break;
case'hover-reveal':out=mark('.vu-hover-row',words('鼠标、键盘与触摸','Pointer, keyboard and touch'),'top');break;
case'loading-button':out=mark('.vu-loading',words('反馈状态，阻止重复提交','Respond and prevent duplicates'),'top');break;
case'combobox':out=mark(before?'.vu-native':'.vu-combo',words('搜索、选择与键盘导航','Search, choose and navigate'),'top');break;
case'input-affix':out=mark('.vu-affix',words('单位与数值分离','Separate units from the value'),'top');break;
case'split-button':out=mark(r.querySelector('[data-split-outline]')?'[data-split-outline]':before?'.vu-legacy-actions':'.vu-split-wrap',before?words('多个动作并列','Every action competes'):words('主操作与变体分开','Default action and variants'),'top');break;
case'breadcrumb':out=mark(before?'.vu-legacy-path':'.vu-breadcrumb',words('知道当前位置，也能返回','Know your location and go back'),'top');break;
case'context-chips':out=mark('.vu-context-items',words('输入材料清楚可控','Explicit, editable context'),'top');break;
case'approval-gate':out=mark(before?'.vu-plain-approval':'.vu-approval-card',before?words('不知道接下来会执行什么','The execution scope is unclear'):words('确认范围后才执行','Confirm the scope before execution'),'top');break;
case'padding':{a=box('.padding-card',0);b=box('.padding-content',0);if(a&&b){out+=fill({x:a.x,y:a.y,w:a.w,h:Math.max(0,b.y-a.y)})+fill({x:a.x,y:b.y+b.h,w:a.w,h:Math.max(0,a.y+a.h-b.y-b.h)})+fill({x:a.x,y:b.y,w:Math.max(0,b.x-a.x),h:b.h})+fill({x:b.x+b.w,y:b.y,w:Math.max(0,a.x+a.w-b.x-b.w),h:b.h});out+=dashed(b,2)+label(`padding: ${v}px`,a,'top')}break}
case'whitespace':{const items=all('.vx-mini-nav,.vx-white-hero>h3,.vx-white-hero>p,.vx-white-hero>.vx-button');out=before?mark('.vx-white-hero',words('拥挤 · 缺少停顿','tight spacing · no pause')):gaps(items,'y');if(!before){const rs=items.map(e=>rect(e));for(let i=1;i<rs.length;i++){const a=rs[i-1],b=rs[i],h=b.y-a.y-a.h;if(h>0)out+=pill(`${Math.round(h)}px`,Math.max(a.x+a.w,b.x+b.w)+22,a.y+a.h+h/2-9)}}break}
case'divider-vs-space':{if(before){out=all('.vx-divider-group p').map(e=>{const a=rect(e);return line(a.x,a.y+a.h,a.x+a.w,a.y+a.h,false)}).join('')+label(words('重复分割线','repeated dividers'),box('.vx-dividers'))}else out=gaps(all('.vx-divider-group'),'y',`${v}px`)+label(words('减少线条 · 用间距分组','fewer rules · group with space'),box('.vx-dividers'));break}
case'gap':out=gaps(all('.sample-row'),'y',`${v}px`)+label(`gap: ${v}px`,box('.gap-list'));break;
case'lineheight':{const lines=lineRects(r.querySelector('.reading-card p:last-child'));out=before?dashed(union(lines),3):gaps(lines.map(()=>null));if(!before)for(let i=1;i<lines.length;i++){a=lines[i-1];b=lines[i];out+=fill({x:a.x,y:a.y+a.h,w:Math.max(a.w,b.w),h:Math.max(2,b.y-a.y-a.h)})}out+=label(`line-height: ${v}`,box('.reading-card'),'top');break}
case'grouping':out=gaps(all('.setting-group'),'y',`${v}px`)+gaps(all('.setting-group:first-child .setting-item'),'y');break;
case'hierarchy':a=before?union(all('.metric-card p').map(e=>rect(e,3))):box('.metric-value',3);out=dashed(a)+label(before?words('信息等权 · 没有焦点','equal weight · no focal point'):words('主数值优先','value first'),a);break;
case'font-weight':out=mark('.vx-weight-title',`font-weight: ${v}`,'top');break;
case'tracking':out=outlineLines('.vx-tracking-title')+label(`letter-spacing: ${v}px`,box('.vx-tracking-title'));break;
case'numbers':{const amounts=all('.number-value'),rs=[];for(const amount of amounts){const node=amount.firstChild;if(!node)continue;const i=node.textContent.indexOf('.');if(i<0)continue;const range=document.createRange();range.setStart(node,i);range.setEnd(node,i+1);const a=range.getBoundingClientRect(),base=root().getBoundingClientRect();rs.push({x:a.left-base.left+a.width/2,y:a.top-base.top,h:a.height})}for(const a of rs)out+=line(a.x,a.y-5,a.x,a.y+a.h+5);out+=label(before?words('比例数字 · 小数点跳动','proportional · shifting decimals'):words('等宽数字 · 小数点对齐','tabular · aligned decimals'),box('.number-table'));break}
case'text-balance':{rs=lineRects(r.querySelector('.vx-balanced-title'));for(const x of rs)out+=line(x.x+x.w,x.y-1,x.x+x.w,x.y+x.h+2);out+=label(before?'text-wrap: wrap':'text-wrap: balance',box('.vx-balanced-title'),'top');break}
case'line-clamp':{const cards=all('.vx-clamp-item');if(before)out=dashed(box('.vx-clamp-item:last-child .vx-clamped',2),3);else{const rs=cards.map(e=>rect(e));if(rs.length){const y=Math.max(...rs.map(a=>a.y+a.h))+5;out=line(rs[0].x,y,rs.at(-1).x+rs.at(-1).w,y)}}out+=label(before?words('长短不齐 · 推散布局','uneven cards'): `line-clamp: ${v}`,box('.vx-clamp-pair'));break}
case'baseline-alignment':{rs=all('.vx-baseline>b,.vx-baseline>span,.vx-baseline>small').map(e=>rect(e));for(const [i,x]of rs.entries()){const markers=all('.vx-baseline-marker'),marker=markers[i]?.getBoundingClientRect(),y=marker?marker.top-root().getBoundingClientRect().top:x.y+x.h*.83;out+=line(x.x-5,y,x.x+x.w+5,y)}out+=label(before?words('基线分离','separate baselines'):words('同一条基线','shared baseline'),box('.vx-baseline'));break}
case'contrast':out=mark('.contrast-body',`${r.querySelector('#contrast-ratio')?.textContent||''} · ${words('白底对比度','contrast on white')}`,'top',2);break;
case'muted-text':out=mark('.vx-muted-line',before?words('辅助文字抢注意','metadata competes'):words('辅助信息退后','metadata recedes'));break;
case'emphasis':out=all('.action-row button').filter((e,i)=>i<value).map(e=>dashed(rect(e,2),5)).join('')+label(`${v} ${words('个强调操作','primary actions')}`,box('.action-row'));break;
case'semantic-color':out=all('.vx-status b').map(e=>dashed(rect(e,3),18)).join('')+label(before?words('全部同色 · 状态不明','one color · ambiguous states'):words('成功 / 等待 / 异常','success / waiting / error'),box('.vx-semantic'));break;
case'tint-and-shade':out=all('[data-tone]').map(e=>line(...[rect(e)].flatMap(a=>a?[a.x,a.y+a.h+3,a.x+a.w,a.y+a.h+3]:[0,0,0,0]))).join('')+label(before?words('色相分散 · 难成体系','scattered hues'):words('同一色相 · 分配明度','one hue · distinct lightness'),box('.vx-palette'));break;
case'border-radius':{rs=all('.vx-radius-tile,.vx-radius-demo .vx-button,.vx-radius-pill').map(e=>rect(e));out=rs.map(x=>corners(x,Number(value))).join('')+label(`radius: ${v}px`,box('.vx-radius-demo'));break}
case'radius':out=corners(box('.radius-outer',0),24)+corners(box('.radius-inner',0),Number(value))+label(`24 − 8 → ${v}px`,box('.radius-outer'));break;
case'nested-cards':out=before?all('.vx-nested,.vx-nested-inner').map(e=>dashed(rect(e,2),8)).join(''):gaps(all('.vx-nested-inner'),'y');out+=label(before?words('层层围框 · 边界太多','nested boxes · competing boundaries'):words('用留白分组','group with space'),box('.vx-nested'));break;
case'hairline-border':out=label(`border: ${v}px`,box('.vx-hairline'));break;
case'shadow':out=label(before?words('单层重阴影','one heavy shadow'):words('多层柔和阴影 + 细描边','layered soft shadows + a fine ring'),box('.shadow-card'));break;
case'alignment':a=box('.optical-disc',0);b=box('.play-triangle',0);if(a&&b){out=line(a.x+a.w/2,a.y-8,a.x+a.w/2,a.y+a.h+8)+line(a.x-8,a.y+a.h/2,a.x+a.w+8,a.y+a.h/2)+label(`optical offset: +${v}px`,a)}break;
case'scrim':out=label(`scrim: ${v}%`,box('.vx-front-modal'))+line((box('.vx-scrim')?.x||0)+8,(box('.vx-scrim')?.y||0)+12,(box('.vx-front-modal')?.x||0)-4,(box('.vx-front-modal')?.y||0)+12);break;
case'edge-fade':a=box('.vx-edge-scroll',0);if(a){b={x:a.x+a.w-Number(value),y:a.y,w:Number(value),h:a.h};out=fill(b)+line(b.x,b.y,b.x,b.y+b.h)+label(`fade: ${v}px`,a)}break;
case'sticky-header':{a=box('.vx-sticky-bar',0);b=box('.vx-scroll-demo',0);if(a&&b){const top=Math.max(a.y,b.y),bottom=Math.min(a.y+a.h,b.y+b.h);out=bottom>top?dashed({x:a.x,y:top,w:a.w,h:bottom-top},5):line(b.x,b.y,b.x+b.w,b.y);out+=label(before?words('标题滚出视野','header scrolls away'):words('标题固定 · 细线分层','sticky header · subtle seam'),b,'top')}break}
case'easing':out=mark('.travel-track',`${before?'linear':'ease-out'} · ${v}ms`,'bottom',2);break;
case'directional-motion':out=mark('.vx-step-screen',before?words('原地淡入 · 方向不明','fade in place'):words('进入从右 · 返回向右','enter from right · return to right'));break;
case'spring':out=mark('.vx-spring-switch',before?words('匀速滑动 · 生硬停止','linear · abrupt stop'):words('轻微回弹 · 落稳','spring · gentle settle'));break;
case'stagger':out=all('.stagger-tile').map((e,i)=>dashed(rect(e,2),7)+label(`${i*value}ms`,rect(e))).join('');break;
case'press':out=mark('#press-button',`scale(${v}) · ${before?'0':'100'}ms`,'bottom',2);break;
case'origin':{a=box('.sample-menu',2);b=box('#open-menu',0);const x=a?(value?a.x+a.w:a.x+a.w/2):b?.x,y=a?(value?a.y:a.y+a.h/2):b?.y;if(a){out=dashed(a,8)+`<circle cx="${x}" cy="${y}" r="5" fill="${ink}" fill-opacity=".15" stroke="${ink}" stroke-width="1"/>`+label(value?'origin: top right':'origin: center',a)}break}
case'shared':a=box('.scene-card',2);out=dashed(a,8)+label(before?words('直接切换 · 0ms','hard cut · 0ms'):`same object · ${v}ms`,a);if(ghost&&a&&Math.abs(ghost.w-a.w)>5)out+=dashed(ghost,5)+line(ghost.x+ghost.w/2,ghost.y+ghost.h/2,a.x+a.w/2,a.y+a.h/2);break;
case'button-hierarchy':out=all('.vx-hierarchy-row button').map(e=>dashed(rect(e,2),5)).join('')+label(before?words('三个同等强调','equal weight'):words('主操作 / 次操作','primary / secondary'),box('.vx-hierarchy-row'));break;
case'target':out=all('.target-hit').map(e=>dashed(rect(e,0),7)).join('')+label(`20px icon · ${v} × ${v}px target`,box('.target-row'));break;
case'empty-state':a=box(before?'.vx-empty-icon':'.vx-empty-content',2);out=dashed(a)+label(before?words('没有下一步','no next action'):words('说明 + 一个明确操作','context + one clear action'),a);break;
case'inline-validation':a=before?box('.vx-feedback'):union([box('.vx-email'),box('.vx-feedback')]);out=dashed(a,5)+label(before?words('错误远离字段','error far from field'):words('错误贴着对应字段','feedback beside its field'),a);break;
case'skeleton':a=before?box('.vx-load-body'):box('.vx-skeleton-layout');out=dashed(a,7)+label(before?words('等待时整块空白','blank while waiting'):words('按最终结构占位','placeholders preserve layout'),a);break;
case'popover-vs-tooltip':a=box(before?'.vx-tooltip':'.vx-popover');out=dashed(a,6)+label(before?words('操作塞进提示气泡','controls inside a tooltip'):words('可停留、可操作的浮层','persistent interactive popover'),a);break;
case'modal-vs-drawer':out=mark('.vx-detail-panel',before?words('弹窗遮住上下文','modal hides context'):words('抽屉保留列表','drawer keeps context'), 'bottom',2);break;
case'tabs-vs-segmented':out=mark('.vx-tab-controls',before?words('范围选项像第二层导航','range looks like page navigation'):words('页面用标签 · 范围用分段器','tabs for pages · segments for range'));break;
case'switch-vs-checkbox':a=box(before?'.vx-checkbox':'.vx-switch');out=dashed(a,6)+label(before?words('复选：保存后应用','checkbox: apply on save'):words('开关：即时生效','switch: apply immediately'),a);break;
case'command-palette':out=mark(before?'.vx-command-legacy':'.vx-command-panel',before?words('逐层找操作','browse nested actions'):words('搜索 · 选择 · 回车','search · choose · enter'));break;
case'bento-grid':out=mark('.vx-bento-feature',before?words('四块等权','equal-size tiles'):words('按重要性分配空间','size by importance'));break;
case'disclosure':a=box(before?'.advanced-settings':'.advanced-toggle');out=dashed(a,5)+label(before?words('全部字段同时出现','all options up front'):words('必需项优先 · 低频项收起','essentials first · details on demand'),a);break;
case'prompt-composer':out=mark('.vx-composer',before?words('单行输入 + 提交','single line + submit'):words('多行输入 · 工具 · 发送','multiline · tools · send'));break;
case'streaming-text':out=mark('.vx-stream-output',before?words('等待 1.6s，整段出现','1.6s wait, then all at once'):words('0.15s 出首字 · 可停止','first words at .15s · stoppable'));break;
case'thinking-disclosure':out=mark('.vx-thinking',r.querySelector('.vx-thinking-toggle')?.getAttribute('aria-expanded')==='true'?words('过程撑开正文','process pushes content down'):words('过程收为一行','process folded into one row'));break;
case'citation-pill':out=mark(before?'.vx-citation-plain':'.vx-cite',before?words('长链接打断阅读','long URLs interrupt reading'):words('行内标注 · 按需查看来源','inline citation · inspect source'));break;
case'slash-command':out=mark(before?'.vx-slash-legacy':'.vx-slash-menu',before?words('菜单层层找命令','commands buried in menus'):words('在输入位置唤起指令','commands at the cursor'));break;
case'diff-view':out=mark('.vx-diff-text',before?words('整段替换，难比较','replacement without a comparison'):words('同一行标出删改','inline additions and deletions'));break;
case'undo-toast':{const state=r.dataset.archiveState,confirm=state==='confirm',restored=['idle','restoring'].includes(state);out=mark(confirm?'.vx-archive-confirm':restored?'.vx-archive-row':state==='done'?'.vx-archive-empty':'.vx-undo-toast',confirm?words('先确认，打断任务','confirmation interrupts the task'):restored?words('观察恢复原位','item restored'):state==='done'?words('观察已归档','item archived'):`${words('先完成 · 可撤销','done now · undo for')} ${v}s`);break}
case'suggested-prompts':out=mark(before?'.vx-demo>h3':'.vx-suggestions',before?words('空白问候 · 无从开始','a greeting without a next step'):words('可以直接开始的三个问题','three actionable starting points'));break;
case'tool-call-steps':out=mark(before?'.vx-raw-log':'.vx-tool-steps',before?words('原始日志 · 状态难辨','raw logs · unclear status'):words('每个步骤都有状态','one state per step'));break;
}
layer.setAttribute('viewBox',`0 0 ${stage.width} ${stage.height}`);layer.innerHTML=out;layer.dataset.annotationCount=String((out.match(/<(rect|path|g|circle)\b/g)||[]).length);
}
function stopGuides(){guideTL?.kill();if(ticker){gsap.ticker.remove(ticker);ticker=null}if(layer)gsap.set(layer,{autoAlpha:0})}
function show({id:nextId,mode:nextMode,value:nextValue}){id=nextId;mode=nextMode;value=nextValue;if(!layer||!layer.isConnected){layer=document.createElementNS(NS,'svg');layer.classList.add('measurement-layer');layer.setAttribute('aria-hidden','true');root().append(layer);gsap.set(layer,{autoAlpha:0})}guideTL?.kill();if(ticker)gsap.ticker.remove(ticker);ticker=guides;gsap.ticker.add(ticker);guides();guideTL=gsap.timeline({onComplete:()=>{if(ticker){gsap.ticker.remove(ticker);ticker=null}}}).to(layer,{autoAlpha:1,duration:reduce.matches?0:.14,ease:'power2.out'},0).to(layer,{autoAlpha:0,duration:reduce.matches?0:.46,ease:'power2.out'},reduce.matches?1.5:1);}
function run(o){
if(window.VocabularyNumeric?.has(o.id)){const r=root(),snapshot=VocabularyNumeric.capture({...o,root:r});o.change();VocabularyNumeric.apply({...o,root:r},snapshot);o.motion?.();show(o);return}
if(window.VocabularyStable?.has(o.id)){const r=root(),snapshot=VocabularyStable.capture({...o,root:r});o.change();VocabularyStable.apply({...o,root:r},snapshot,true);o.motion?.();show(o);return}
const paddingStart=o.id==='padding'?parseFloat(getComputedStyle(root().querySelector('.padding-card')).paddingTop):0;
if(flip){flip.progress(1);flip.kill();flip=null}o.change();
if(o.id==='padding'&&!reduce.matches)flip=gsap.fromTo(root(),{'--pad':paddingStart+'px'},{'--pad':o.value+'px',duration:.28,ease:'power2.inOut',overwrite:true});
o.motion?.();show(o);
}
function ready(o){const r=root();window.VocabularyStable?.apply({...o,root:r},{},false);r.dataset.initializing='true';const focus=document.activeElement;if(o.id==='prompt-composer'){const input=r.querySelector('textarea');input.value='帮我把这段设计观察整理成三个重点。';input.dispatchEvent(new Event('input',{bubbles:true}))}if(o.id==='command-palette'){r.querySelector('.vx-command-panel').hidden=true;r.querySelector('[data-vx="command-open"]')?.click();}if(['streaming-text','tool-call-steps','undo-toast'].includes(o.id)){const key={'streaming-text':'stream-start','tool-call-steps':'steps-start','undo-toast':'archive'}[o.id];r.querySelector(`[data-vx="${key}"]`)?.click()}r.dataset.initializing='false';if(focus?.isConnected)focus.focus({preventScroll:true})}
function settle(){if(flip){flip.progress(1);flip.kill();flip=null}stopGuides()}
function destroy(){settle();window.VocabularyNumeric?.destroy(root());window.VocabularyStable?.destroy(root());gsap.killTweensOf(root());cleanup();cleanup=()=>{};layer?.remove();layer=null;ghost=null;root()?.classList.remove('has-measurements')}
function mount(o){id=o.id;mode=o.mode;value=o.value;const r=root();r.classList.add('motion-specimen');r.dataset.motionTerm=o.id;window.VocabularyStable?.mount({...o,root:r});let interval;const clean=[];const on=(el,e,fn)=>{el?.addEventListener(e,fn);if(el)clean.push(()=>el.removeEventListener(e,fn))};
if(o.id==='padding'){const card=r.querySelector('.padding-card');if(!card.querySelector('.padding-content')){const content=document.createElement('div');content.className='padding-content';content.append(...card.childNodes);card.append(content)}}
if(o.id==='baseline-alignment'){all('.vx-baseline>b,.vx-baseline>span,.vx-baseline>small').forEach(el=>{const marker=document.createElement('i');marker.className='vx-baseline-marker';el.append(marker)})}
if(o.id==='text-balance'){const title=r.querySelector('.vx-balanced-title'),parts=title.textContent.trim().split(/\s+/);title.textContent='';parts.forEach((word,i)=>{const span=document.createElement('span');span.className='motion-word';span.textContent=word;title.append(span);if(i<parts.length-1)title.append(document.createTextNode(' '))})}
if(o.id==='tracking'){const title=r.querySelector('.vx-tracking-title'),chars=[...title.textContent];title.textContent='';chars.forEach(char=>{const span=document.createElement('span');span.className='motion-letter';span.textContent=char===' '?'\u00a0':char;title.append(span)})}
if(o.id==='numbers'){let i=0;const values=[['¥1,111.11','¥2,880.80','¥3,991.91'],['¥1,888.88','¥2,111.11','¥3,999.99'],['¥1,420.45','¥2,499.66','¥3,920.11']];interval=setInterval(()=>{if(document.hidden||!visible(r))return;const row=values[++i%values.length];r.querySelectorAll('.number-value').forEach((e,j)=>e.textContent=row[j])},650)}
if(o.id==='shared')ghost=box('.scene-card',2);
if(o.id==='sticky-header'&&!reduce.matches){const panel=r.querySelector('.vx-scroll-demo');const loop=()=>{if(document.hidden)return;gsap.fromTo(panel,{scrollTop:0},{scrollTop:84,duration:.52,delay:.42,ease:'power2.inOut',onComplete:()=>gsap.to(panel,{scrollTop:0,duration:.52,delay:1.25,ease:'power2.inOut'})})};loop();interval=setInterval(loop,3400);clean.push(()=>gsap.killTweensOf(panel))}
on(r,'click',e=>{if(r.dataset.initializing==='true'||r.querySelector('.fw28-demo'))return;if(e.target.closest('button,summary')&&!e.target.closest('.measurement-layer')){requestAnimationFrame(()=>{if(r.dataset.motionTerm===o.id)show({id:o.id,mode:r.dataset.mode,value:Number(document.querySelector('#parameter').value)})})}});
if(o.id==='press')on(r.querySelector('#press-button'),'pointerdown',()=>show({id:o.id,mode:r.dataset.mode,value:Number(document.querySelector('#parameter').value)}));
cleanup=()=>{clearInterval(interval);clean.forEach(fn=>fn())};}
window.VocabularyMotion={run,show,mount,ready,destroy,settle,get annotationCount(){return Number(layer?.dataset.annotationCount||0)},get active(){return Boolean(guideTL?.isActive())}};
})();
