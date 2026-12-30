/* 편집기 핵심: 작품 상태, 화면 그리기, 선택·이동·크기·회전, 손그림, 되돌리기 */
(function(){
'use strict';const WP=window.WP,PW=840,PH=1188,SF=40,$=s=>document.querySelector(s);
const S=WP.S={doc:WP.blankDoc(),sel:new Set(),mode:'select',panel:'tpl',zoom:.5,hist:[],hi:-1,cur:null,clip:null,hand:false,
  pen:{tool:'pen',w:3.2,steady:1,fix:true,eraser:16}};
const ED=WP.ED={};const listeners=[];ED.on=f=>listeners.push(f);const emit=w=>listeners.forEach(f=>f(w));
let svg,lay,ov,stage,pageEl;const NS='http://www.w3.org/2000/svg',cache=new Map();let fontVer=0;
/* ---------- 상태 바꾸기 ---------- */
ED.set=(patch)=>{S.doc=Object.assign({},S.doc,patch);ED.render();};
ED.get=id=>S.doc.objs.find(o=>o.id===id);
ED.selObjs=()=>S.doc.objs.filter(o=>S.sel.has(o.id));
const TK=['text','font','size','style','ow','bold','sp','lead','align','curve','bend','deco','sx','sy'];
const measure=o=>{if(o.type!=='text')return o;const r=WP.textArt(o);o.w=r.w;o.h=r.h;return o;};
ED.measure=measure;
ED.upd=(id,patch)=>{const ids=Array.isArray(id)?new Set(id):new Set([id]);ED.set({objs:S.doc.objs.map(o=>{if(!ids.has(o.id))return o;const p=typeof patch==='function'?patch(o):patch;if(!p)return o;const n=Object.assign({},o,p);if(n.tpl&&Object.keys(p).some(k=>k!=='lock'))delete n.tpl;
  if(n.type==='text'&&TK.some(k=>k in p)){measure(n);if(n.w>760&&!('size' in p)&&!('sx' in p)){n.size*=760/n.w;measure(n);}}
  if(n.type==='clock'&&('face' in p)&&!('type' in p)){const g=WP.clockGeom(o),e=WP.faces[n.face].ext;n.w=Math.min(760,g.R/100*(e[2]-e[0]));const b=WP.clockBox(n.face,n.w);if(b.h>1060){n.w*=1060/b.h;}n.h=WP.clockBox(n.face,n.w).h;const a=aabb(n);Object.assign(n,clampPos(n,a));}
  return n;})});};
ED.commit=()=>{if(S.hist[S.hi]===S.doc)return;S.hist=S.hist.slice(0,S.hi+1);S.hist.push(S.doc);if(S.hist.length>120)S.hist.shift();S.hi=S.hist.length-1;emit('commit');};
ED.undo=()=>{ED.endEdit&&ED.endEdit();if(S.hi<=0)return;S.hi--;S.doc=S.hist[S.hi];prune();ED.render();emit('sel');emit('commit');};
ED.redo=()=>{ED.endEdit&&ED.endEdit();if(S.hi>=S.hist.length-1)return;S.hi++;S.doc=S.hist[S.hi];prune();ED.render();emit('sel');emit('commit');};
const prune=()=>{const a=new Set(S.doc.objs.map(o=>o.id));for(const i of[...S.sel])if(!a.has(i))S.sel.delete(i);if(S.cur&&!a.has(S.cur))S.cur=null;};
ED.load=doc=>{doc=WP.newFonts(doc);S.doc=doc;S.hist=[doc];S.hi=0;S.sel.clear();S.cur=null;cache.forEach(c=>c.el.remove());cache.clear();ED.render();emit('sel');emit('load');};
ED.select=(ids,add)=>{const g=new Set();if(!add)S.sel.clear();for(const i of ids||[]){const o=ED.get(i);if(!o)continue;S.sel.add(i);if(o.gid)g.add(o.gid);}if(g.size)for(const o of S.doc.objs)if(g.has(o.gid))S.sel.add(o.id);ED.renderOv();emit('sel');};
/* ---------- 기하 ---------- */
const rad=d=>(d||0)*Math.PI/180;
function aabb(o,ext){const a=rad(o.rot),c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),w=o.w*c+o.h*s,h=o.w*s+o.h*c;const r={x:o.x-w/2,y:o.y-h/2,w,h};if(ext)r.h+=ext;return r;}
ED.aabb=aabb;
const union=L=>{let x=1e9,y=1e9,X=-1e9,Y=-1e9;for(const o of L){const b=aabb(o);x=Math.min(x,b.x);y=Math.min(y,b.y);X=Math.max(X,b.x+b.w);Y=Math.max(Y,b.y+b.h);}return{x,y,w:X-x,h:Y-y};};
ED.union=union;
function shiftIn(b){let dx=0,dy=0;const ax=(v,l,lo,hi)=>l>hi-lo?(l>=(hi+lo)?0:(v<0?-v:v+l>hi+lo?hi+lo-v-l:0)):v<lo?lo-v:v+l>hi?hi-v-l:0;dx=ax(b.x,b.w,SF,PW-SF);dy=ax(b.y,b.h,SF,PH-SF);return[dx,dy];}
const clampPos=(o,b)=>{const [dx,dy]=shiftIn(b||aabb(o));return{x:o.x+dx,y:o.y+dy};};ED.clampPos=clampPos;
const toLocal=(o,x,y)=>{const a=-rad(o.rot),dx=x-o.x,dy=y-o.y;return{x:dx*Math.cos(a)-dy*Math.sin(a)+o.w/2,y:dx*Math.sin(a)+dy*Math.cos(a)+o.h/2};};
const toPage=(o,x,y)=>{const a=rad(o.rot),dx=x-o.w/2,dy=y-o.h/2;return{x:o.x+dx*Math.cos(a)-dy*Math.sin(a),y:o.y+dx*Math.sin(a)+dy*Math.cos(a)};};
ED.toLocal=toLocal;ED.toPage=toPage;
/* ---------- 화면 그리기: 바뀐 요소만 다시 그린다 ---------- */
const LIGHT=new Set(['x','y','rot','lock','gid','tpl','auto','u']);
function same(a,b){if(a===b)return true;for(const k in a)if(!LIGHT.has(k)&&a[k]!==b[k])return false;for(const k in b)if(!(k in a)&&!LIGHT.has(k))return false;return true;}
ED.built=id=>cache.get(id);
/* 그림 조각을 하나씩 견주어 달라진 조각만 바꾼다. 약한 크롬북에서 그래픽 부담을 줄인다 */
const elOf=s=>{const g=document.createElementNS(NS,'g');g.innerHTML=s;return g.firstChild;};
function patch(c,nodes){const A=c.parts||[],B=nodes.map(n=>WP.toSVG([n])).filter(Boolean),el=c.el;c.parts=B;if(!A.length||el.childNodes.length!==A.length){el.innerHTML=B.join('');return;}
  let i=0,a=A.length,b=B.length;while(i<a&&i<b&&A[i]===B[i])i++;while(a>i&&b>i&&A[a-1]===B[b-1]){a--;b--;}
  const K=[...el.childNodes].slice(i,a),end=el.childNodes[a]||null;for(let j=i;j<b;j++){const o=K[j-i];if(!o)el.insertBefore(elOf(B[j]),end);else if(A[j]!==B[j])el.replaceChild(elOf(B[j]),o);}for(let j=b-i;j<K.length;j++)K[j].remove();}
ED.active=()=>!!act;
let raf=0;ED.render=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;ED.renderNow();});};
ED.renderNow=()=>{if(!lay)return;const d=S.doc,seen=new Set();let prev=null;
  for(const o of d.objs){seen.add(o.id);let c=cache.get(o.id);
    if(!c){c={el:document.createElementNS(NS,'g')};c.el.setAttribute('data-id',o.id);cache.set(o.id,c);}
    const dep=o.type==='clock'?d.plan:o.type==='name'?d.who:o.type==='plan'?(o.form==='week'?d.week:o.form==='month'?d.month:d.plan):null;
    if(!c.o||c.dep!==dep||c.fv!==fontVer||!same(c.o,o)){try{c.r=WP.build(o,d);}catch(e){console.error(e);c.r={nodes:[],w:o.w,h:o.h};}patch(c,c.r.nodes);c.dep=dep;c.fv=fontVer;}
    c.o=o;const m=WP.objMat(o,c.r.w,c.r.h);c.el.setAttribute('transform','matrix('+m.map(v=>Math.round(v*1e4)/1e4).join(' ')+')');
    const want=prev?prev.nextSibling:lay.firstChild;if(want!==c.el)lay.insertBefore(c.el,want);prev=c.el;}
  for(const [k,c] of cache)if(!seen.has(k)){c.el.remove();cache.delete(k);}
  ED.renderOv();};
WP.onFont=()=>{clearTimeout(ED._ft);ED._ft=setTimeout(()=>{fontVer++;const ch=S.doc.objs.some(o=>o.type==='text');if(ch){const at=S.hist[S.hi]===S.doc,objs=S.doc.objs.map(o=>{if(o.type!=='text')return o;const n=measure(Object.assign({},o));return n.w===o.w&&n.h===o.h?o:n;});S.doc=Object.assign({},S.doc,{objs});if(at)S.hist[S.hi]=S.doc;}ED.render();emit('font');},30);};
/* ---------- 선택 표시와 손잡이 ---------- */
const HS=[['nw',0,0],['n',.5,0],['ne',1,0],['e',1,.5],['se',1,1],['s',.5,1],['sw',0,1],['w',0,.5]];
let guides=[],marq=null,live=null;
const free=o=>['memo','name','shape','text','draw','frame','plan'].includes(o.type);
ED.selBox=()=>{const L=ED.selObjs();if(!L.length)return null;if(L.length===1){const o=L[0];return{x:o.x,y:o.y,w:o.w,h:o.h,rot:o.rot||0,one:o};}const u=union(L);return{x:u.x+u.w/2,y:u.y+u.h/2,w:u.w,h:u.h,rot:0};};
ED.renderOv=()=>{if(!ov)return;const z=S.zoom,k=1/z,L=ED.selObjs();let h='';
  // 시간 선을 끄는 동안에는 잡은 점만 그린다. 전체 테두리와 다른 점은 손을 떼면 다시 나온다
  if(act&&act.k==='clock'&&act.to!==undefined&&L[0]){const o=L[0],g=WP.clockGeom(o),t=act.to/48*Math.PI*2;ov.innerHTML=`<g transform="translate(${o.x} ${o.y}) rotate(${o.rot||0}) scale(${o.flip?-1:1} 1) translate(${-o.w/2} ${-o.h/2})"><circle cx="${g.cx+.86*g.R*Math.sin(t)}" cy="${g.cy-.86*g.R*Math.cos(t)}" r="${13*k}" fill="#C9412F" stroke="#fff" stroke-width="${2.2*k}"/></g>`;return;}
  if(S.showSafe||S.out)h+=`<rect x="${SF}" y="${SF}" width="${PW-2*SF}" height="${PH-2*SF}" fill="none" stroke="${S.out?'#C9412F':'#3F7F78'}" stroke-width="${1.4*k}" stroke-dasharray="${6*k} ${5*k}"/>`;
  if(S.mode==='select'){
    if(L.length>1)for(const o of L)h+=`<rect transform="translate(${o.x} ${o.y}) rotate(${o.rot||0})" x="${-o.w/2}" y="${-o.h/2}" width="${o.w}" height="${o.h}" fill="none" stroke="#2F7FB8" stroke-width="${1*k}" stroke-dasharray="${3*k} ${3*k}"/>`;
    const b=ED.selBox();if(b){const lock=L.some(o=>o.lock),sz=Math.min(b.w,b.h)*z,p=(sz<90?14:8)*k,hr=Math.max(15,Math.min(24,sz*.3))*k,w=b.w+2*p,hh=b.h+2*p;
      h+=`<g transform="translate(${b.x} ${b.y}) rotate(${b.rot})"><rect x="${-w/2}" y="${-hh/2}" width="${w}" height="${hh}" fill="none" stroke="${lock?'#B07A12':'#1D6FA8'}" stroke-width="${2*k}" ${lock?`stroke-dasharray="${7*k} ${4*k}"`:''}/>`;
      if(!lock){const small=sz<96;for(const [n,u,v] of HS){const mid=n.length===1;if(mid&&(!b.one||!free(b.one)||small))continue;const x=(u-.5)*w,y=(v-.5)*hh,r=(mid?8:11)*k;
          h+=`<g data-h="${n}" style="cursor:${cur(n,b.rot)}"><circle cx="${x}" cy="${y}" r="${mid?15*k:hr}" fill="transparent"/>`+(mid?`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" rx="${1.5*k}" fill="#fff" stroke="#1D6FA8" stroke-width="${2*k}"/>`:`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#1D6FA8" stroke-width="${2*k}"/>`)+'</g>';}
        const top=-hh/2-34*k;h+=`<g data-h="rot" style="cursor:grab"><path d="M0 ${-hh/2}V${top}" stroke="#1D6FA8" stroke-width="${2*k}"/><circle cx="0" cy="${top}" r="${24*k}" fill="transparent"/><circle cx="0" cy="${top}" r="${14*k}" fill="#E7A92F" stroke="#fff" stroke-width="${2*k}"/><path d="M${-6*k} ${top+1.5*k}a${6*k} ${6*k} 0 1 1 ${6*k} ${5.4*k}" fill="none" stroke="#1F2A33" stroke-width="${1.7*k}"/></g>`;}
      h+='</g>';
      if(b.one&&b.one.type==='clock'&&b.one.lines!==false){const o=b.one,g=WP.clockGeom(o),acts=S.doc.plan;h+=`<g transform="translate(${o.x} ${o.y}) rotate(${o.rot||0}) scale(${o.flip?-1:1} 1) translate(${-o.w/2} ${-o.h/2})">`;
        const ed=new Map();for(const a of acts)if(a.n<48){const e=WP.plan.md(a.s+a.n);ed.set(e,[a.id,'e']);if(!ed.has(a.s))ed.set(a.s,[a.id,'s']);}
        for(const [q,[id,e]] of ed){const t=q/48*Math.PI*2,x=g.cx+.86*g.R*Math.sin(t),y=g.cy-.86*g.R*Math.cos(t);h+=`<g data-c="${id}|${e}" style="cursor:grab"><circle cx="${x}" cy="${y}" r="${15*k}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${10.5*k}" fill="#C9412F" stroke="#fff" stroke-width="${2.2*k}"/></g>`;}
        h+='</g>';}
    }}
  for(const g of guides)h+=g.v!==undefined?`<path d="M${g.v} 0V${PH}" stroke="#D6336C" stroke-width="${1.3*k}"/>`:`<path d="M0 ${g.h}H${PW}" stroke="#D6336C" stroke-width="${1.3*k}"/>`;
  if(marq)h+=`<rect x="${marq.x}" y="${marq.y}" width="${marq.w}" height="${marq.h}" fill="#2F7FB822" stroke="#2F7FB8" stroke-width="${1.4*k}"/>`;
  if(live)h+=live;
  ov.innerHTML=h;emit('ov');};
function cur(n,rot){const i=['n','ne','e','se','s','sw','w','nw'].indexOf(n),a=(i+Math.round((rot||0)/45)+16)%4;return['ns-resize','nesw-resize','ew-resize','nwse-resize'][a];}
/* ---------- 어떤 요소를 눌렀나 ---------- */
function near(o,x,y,t){const sx=o.w/o.bw,sy=o.h/o.bh;for(const s of o.strokes){const q=s.p,r=t+s.w/2;for(let i=0;i<q.length-2||i===0;i+=2){const x1=q[i]*sx,y1=q[i+1]*sy,x2=(q[i+2]===undefined?q[i]:q[i+2])*sx,y2=(q[i+3]===undefined?q[i+1]:q[i+3])*sy;if(segD(x,y,x1,y1,x2,y2)<r)return true;}}return false;}
const segD=(x,y,a,b,c,d)=>{const vx=c-a,vy=d-b,l=vx*vx+vy*vy,t=l?Math.max(0,Math.min(1,((x-a)*vx+(y-b)*vy)/l)):0;return Math.hypot(x-a-t*vx,y-b-t*vy);};
ED.hits=(x,y)=>{const t=10/S.zoom,R=[];for(let i=S.doc.objs.length-1;i>=0;i--){const o=S.doc.objs[i];if(o.type==='bg')continue;const p=toLocal(o,x,y),w=o.w,h=o.h;
  if(p.x<-t||p.y<-t||p.x>w+t||p.y>h+t)continue;
  if(o.type==='frame'){if(!(p.x>36&&p.y>36&&p.x<w-36&&p.y<h-36))R.push(o);continue;}
  if(o.type==='draw'&&!o.fill){if(near(o,o.flip?w-p.x:p.x,p.y,t)||(S.sel.has(o.id)&&p.x>0&&p.y>0&&p.x<w&&p.y<h))R.push(o);continue;}
  if(o.type==='shape'&&o.fill===false&&!(WP.shapes[o.shape]||{}).line&&!S.sel.has(o.id)){const m=Math.max(t*1.6,Math.min(w,h)*.16);if(p.x>m&&p.y>m&&p.x<w-m&&p.y<h-m)continue;}
  if(o.type==='clock'){const g=WP.clockGeom(o);if(Math.hypot(p.x-g.cx,p.y-g.cy)>g.R*1.05){const c=cache.get(o.id);const pt=svg.createSVGPoint();pt.x=p.x;pt.y=p.y;let ok=false;for(const e of c.el.children)if(e.getAttribute('fill')!=='none'&&e.isPointInFill(pt)){ok=true;break;}if(!ok)continue;}}
  R.push(o);}return R;};ED.hit=(x,y)=>ED.hits(x,y)[0]||null;
/* ---------- 맞춤 보조선 ---------- */
function snap(b,skip){const t=6/S.zoom,X=[[PW/2],[SF],[PW-SF]],Y=[[PH/2],[SF],[PH-SF]];for(const o of S.doc.objs){if(skip.has(o.id)||o.type==='frame'||o.type==='bg')continue;const a=aabb(o);X.push([a.x+a.w/2],[a.x],[a.x+a.w]);Y.push([a.y+a.h/2],[a.y],[a.y+a.h]);}
  const f=(L,ps)=>{let best=null;for(const [v] of L)for(const p of ps){const d=v-p;if(Math.abs(d)<t&&(!best||Math.abs(d)<Math.abs(best.d)))best={d,v};}return best;};
  const x=f(X,[b.x+b.w/2,b.x,b.x+b.w]),y=f(Y,[b.y+b.h/2,b.y,b.y+b.h]);guides=[];if(x)guides.push({v:x.v});if(y)guides.push({h:y.v});return[x?x.d:0,y?y.d:0];}
/* ---------- 마우스·터치·펜 ---------- */
let act=null;const touches=new Map();let pinch=null;
const pt=e=>{const r=svg.getBoundingClientRect();return{x:(e.clientX-r.left)/S.zoom,y:(e.clientY-r.top)/S.zoom};};ED.pt=pt;
/* 펜을 쓰는 동안(뗀 뒤 1.5초까지) 종이에 닿은 손바닥과 손가락은 무시한다. 손바닥이 먼저 닿았다면 하던 일을 물린다 */
const now=()=>performance.now();let pid=null,ptype='';
ED.palm=e=>e.pointerType==='touch'&&(S.penDown||now()-(S.penT||-1e9)<1500||e.width>70||e.height>70);
const seePen=e=>{if(e.pointerType==='pen')S.penT=now();};
function down(e){
  if(e.target.closest('.floatbar,.inline,.stagebar'))return;
  if(e.pointerType==='pen'){S.penDown=true;S.penT=now();if(act&&ptype==='touch')cancelAct();touches.clear();pinch=null;}
  if(ED.palm(e)){e.preventDefault();return;}
  if(act&&e.pointerType!=='touch')return;
  pid=e.pointerId;ptype=e.pointerType;
  if(e.pointerType==='touch'){touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===2){cancelAct();startPinch();return;}if(touches.size>2)return;}
  if(e.button===2)return;ED.endEdit();if(document.activeElement&&document.activeElement!==document.body&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))document.activeElement.blur();
  try{stage.setPointerCapture(e.pointerId);}catch(_){}
  const p=pt(e);
  if(S.hand||S.space||e.button===1){act={k:'pan',x:e.clientX,y:e.clientY,l:stage.scrollLeft,t:stage.scrollTop};e.preventDefault();return;}
  if(S.mode==='draw'){e.preventDefault();drawDown(p,e);return;}
  const cs=[...ov.querySelectorAll('[data-c]')];let hd=e.target.closest('[data-h]'),cd=null;
  if(cs.length){let b=26;for(const q of cs){const u=q.lastElementChild.getBoundingClientRect(),d=Math.hypot(u.x+u.width/2-e.clientX,u.y+u.height/2-e.clientY);if(d<b){b=d;cd=q;}}}
  if(cd){const [id,edge]=cd.dataset.c.split('|');act={k:'clock',o:ED.selObjs()[0],id,edge,plan:S.doc.plan};return;}
  if(hd){const b=ED.selBox();act={k:hd.dataset.h==='rot'?'rot':'size',h:hd.dataset.h,b,L:ED.selObjs(),p};S.showSafe=true;return;}
  const L0=ED.hits(p.x,p.y),cy=S.cyc&&Math.hypot(S.cyc.x-p.x,S.cyc.y-p.y)*S.zoom<16,o=(cy&&L0.find(q=>S.sel.has(q.id)))||L0[0],multi=e.shiftKey||e.ctrlKey||e.metaKey||S.multi;
  if(!o){S.cyc=null;if(!multi)ED.select([]);act={k:'marq',p,add:multi,base:new Set(S.sel)};return;}
  if(multi&&o.lock){act={k:'marq',p,add:true,base:new Set(S.sel)};return;}
  const was=S.sel.has(o.id);
  if(multi){if(was){S.sel.delete(o.id);if(o.gid)for(const q of S.doc.objs)if(q.gid===o.gid)S.sel.delete(q.id);ED.renderOv();emit('sel');return;}ED.select([o.id],true);}
  else if(!was){if(o.lock){act={k:'marq',p,tap:o,base:new Set(),add:false};return;}ED.select([o.id]);}
  act={k:'move',p,L:ED.selObjs().filter(q=>!q.lock),lockd:ED.selObjs().some(q=>q.lock),tap:was&&S.sel.size>=1?o:null,moved:false};
}
function move(e){
  seePen(e);if(act&&e.pointerId!==pid&&!pinch)return;if(e.pointerType==='touch'&&ED.palm(e)&&!act)return;
  if(e.pointerType==='touch'&&touches.has(e.pointerId)){touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch){doPinch();return;}}
  if(S.mode==='draw'&&!act){eraserCursor(pt(e));return;}
  if(!act)return;const p=pt(e);
  if(act.k==='pan'){stage.scrollLeft=act.l-(e.clientX-act.x);stage.scrollTop=act.t-(e.clientY-act.y);return;}
  if(act.k==='draw'||act.k==='erase'){drawMove(e);return;}
  if(act.k==='marq'){const w=p.x-act.p.x,h=p.y-act.p.y;if(!marq&&Math.hypot(w,h)*S.zoom<5)return;marq={x:Math.min(p.x,act.p.x),y:Math.min(p.y,act.p.y),w:Math.abs(w),h:Math.abs(h)};
    const s=new Set(act.add?act.base:[]);for(const o of S.doc.objs){if(o.type==='bg'||o.type==='frame'||o.lock)continue;const b=aabb(o);if(b.x<marq.x+marq.w&&b.x+b.w>marq.x&&b.y<marq.y+marq.h&&b.y+b.h>marq.y&&(b.x>marq.x-b.w*.5&&b.y>marq.y-b.h*.5&&b.x+b.w<marq.x+marq.w+b.w*.5&&b.y+b.h<marq.y+marq.h+b.h*.5))s.add(o.id);}
    S.sel=s;ED.renderOv();return;}
  if(act.k==='move'){let dx=p.x-act.p.x,dy=p.y-act.p.y;if(!act.moved&&Math.hypot(dx,dy)*S.zoom<4)return;if(!act.L.length){if(!act.moved){act.moved=true;emit('locked');}return;}act.moved=true;
    const u=union(act.L),ids=new Set(act.L.map(o=>o.id));S.showSafe=true;let b={x:u.x+dx,y:u.y+dy,w:u.w,h:u.h};if(!e.altKey){const [sx,sy]=snap(b,ids);dx+=sx;dy+=sy;b={x:u.x+dx,y:u.y+dy,w:u.w,h:u.h};}const [cx,cy]=shiftIn(b);dx+=cx;dy+=cy;
    const by=new Map(act.L.map(o=>[o.id,o]));ED.upd([...ids],o=>({x:by.get(o.id).x+dx,y:by.get(o.id).y+dy}));return;}
  if(act.k==='rot'){const b=act.b;let a=Math.atan2(p.x-b.x,-(p.y-b.y))*180/Math.PI;let d=a-(b.one?0:0);const base=b.rot;let r=b.one?a:a;if(e.shiftKey)r=Math.round(r/15)*15;else for(const q of[-180,-90,-45,0,45,90,180])if(Math.abs(r-q)<4)r=q;const del=r-base;
    const by=new Map(act.L.map(o=>[o.id,o]));ED.upd([...by.keys()],o=>{const s=by.get(o.id);if(b.one)return{rot:norm(r)};const c=Math.cos(rad(del)),n=Math.sin(rad(del)),x=s.x-b.x,y=s.y-b.y;return{rot:norm((s.rot||0)+del),x:b.x+x*c-y*n,y:b.y+x*n+y*c};});checkOut();return;}
  if(act.k==='size'){resize(p,e);checkOut();return;}
  if(act.k==='clock'){const o=ED.get(act.o.id);if(!o)return;const q=toLocal(o,p.x,p.y),g=WP.clockGeom(o);if(o.flip)q.x=o.w-q.x;let a=Math.atan2(q.x-g.cx,-(q.y-g.cy));if(a<0)a+=Math.PI*2;const to=Math.round(a/(Math.PI*2)*48)%48;if(act.to===to)return;act.to=to;const pl=WP.plan.drag(act.plan,act.id,act.edge,to);
    if(JSON.stringify(pl)!==JSON.stringify(S.doc.plan))ED.set({plan:pl});else ED.render();emit('time:'+WP.plan.fmt(to,S.doc.objs.some(o=>o.h12))+'|'+e.clientX+'|'+e.clientY);return;}
}
const norm=r=>{r=((r+180)%360+360)%360-180;return Math.round(r*10)/10;};
function resize(p,e){const {b,h}=act,a=rad(b.rot),c=Math.cos(a),s=Math.sin(a),lx=(p.x-b.x)*c+(p.y-b.y)*s,ly=-(p.x-b.x)*s+(p.y-b.y)*c,ex=h.includes('e')?1:h.includes('w')?-1:0,ey=h.includes('s')?1:h.includes('n')?-1:0;
  const fx=-ex*b.w/2,fy=-ey*b.h/2;let w=ex?Math.max(12,(lx-fx)*ex):b.w,hh=ey?Math.max(12,(ly-fy)*ey):b.h;const one=b.one,corner=ex&&ey,box=one&&['memo','name','shape','frame','plan'].includes(one.type)&&!(e.shiftKey)&&!(one.type==='shape'&&(WP.shapes[one.shape]||{}).a);
  if(corner&&!box){const k=Math.max(.05,((lx-fx)*ex*b.w+(ly-fy)*ey*b.h)/(b.w*b.w+b.h*b.h)),m=Math.max(k,16/Math.max(b.w,b.h));w=b.w*m;hh=b.h*m;}
  if(one){const lim=one.type==='memo'?[70,44]:one.type==='name'?[90,22]:one.type==='clock'?[150,0]:one.type==='plan'?[240,200]:[10,8];w=Math.max(lim[0],Math.min(PW*1.02,w));hh=Math.max(lim[1],Math.min(PH*1.02,hh));if(corner&&!box){const k=Math.min(w/b.w,hh/b.h);const mm=Math.max(k,lim[0]/b.w);w=b.w*mm;hh=b.h*mm;}}
  const nx=fx+ex*w/2,ny=fy+ey*hh/2,X=b.x+nx*c-ny*s,Y=b.y+nx*s+ny*c;
  if(one){const q={x:X,y:Y};if(one.type==='text'){if(corner){q.size=Math.max(8,Math.min(260,one.size*w/b.w));q.ow=Math.max(1.2,Math.min(6,(one.ow||2.4)*Math.pow(w/b.w,.5)));}else if(ex)q.sx=Math.max(.3,Math.min(3,(one.sx||1)*w/b.w));else q.sy=Math.max(.3,Math.min(3,(one.sy||1)*hh/b.h));}else{q.w=w;q.h=hh;}
    ED.upd(one.id,q);return;}
  const k=w/b.w,ax=b.x+fx,ay=b.y+fy,by=new Map(act.L.map(o=>[o.id,o]));ED.upd([...by.keys()],o=>{const z=by.get(o.id),q={x:ax+(z.x-ax)*k,y:ay+(z.y-ay)*k};if(z.type==='text')q.size=z.size*k;else{q.w=z.w*k;q.h=z.h*k;}return q;});}
function checkOut(){const L=ED.selObjs();S.out=L.some(o=>{const b=aabb(o);return o.type!=='bg'&&(b.x<SF-2||b.y<SF-2||b.x+b.w>PW-SF+2||b.y+b.h>PH-SF+2);});}
function up(e){seePen(e);if(e.pointerType==='pen')S.penDown=false;touches.delete(e.pointerId);if(act&&!pinch&&e.pointerId!==pid)return;if(pinch){if(touches.size<2)pinch=null;act=null;return;}if(!act)return;const a=act;act=null;guides=[];S.showSafe=false;const o1=S.out;S.out=false;
  if(a.k==='draw'||a.k==='erase'){drawUp(a);return;}
  if(a.k==='marq'){const had=marq;marq=null;if(!had&&a.tap)ED.select([a.tap.id]);else ED.select([...S.sel]);return;}
  if(a.k==='move'&&!a.moved&&a.tap&&e.type!=='pointercancel'){ED.renderOv();const p=pt(e);emit('time:');
    // 같은 곳을 다시 누르면 아래에 가려진 것을 고른다. 가려진 것이 없으면 글을 고친다
    const L=ED.hits(p.x,p.y).filter(q=>q.type!=='frame'&&(q.id===a.tap.id||!(q.type==='shape'&&q.lock))),i=L.findIndex(q=>q.id===a.tap.id),rest=L.filter(q=>q.id!==a.tap.id&&!WP.isPlan(q)),wr=['text','memo','name','clock','plan'].includes(a.tap.type);
    if((wr?rest:L).length>(wr?0:1)&&S.sel.size===1){const nx=wr?L.slice(i+1).concat(L.slice(0,i)).find(q=>!WP.isPlan(q)):L[(i+1)%L.length];S.cyc={x:p.x,y:p.y};ED.select([nx.id]);return;}
    ED.startEdit&&ED.startEdit(a.tap,p,true);return;}
  emit('time:');ED.commit();ED.renderOv();emit('sel');if(o1&&(a.k==='size'||a.k==='rot'))emit('out');}
function cancelAct(){if(!act)return;const a=act;act=null;guides=[];marq=null;live=null;if(a.k!=='marq'&&a.k!=='pan'&&a.k!=='draw'&&S.hist[S.hi]){S.doc=S.hist[S.hi];}S.showSafe=S.out=false;ED.render();}
function startPinch(){const [a,b]=[...touches.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:S.zoom,x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
function doPinch(){const [a,b]=[...touches.values()];if(!b)return;const d=Math.hypot(a.x-b.x,a.y-b.y),x=(a.x+b.x)/2,y=(a.y+b.y)/2;stage.scrollLeft-=x-pinch.x;stage.scrollTop-=y-pinch.y;pinch.x=x;pinch.y=y;ED.zoom(pinch.z*d/pinch.d,x,y);}
/* ---------- 확대·축소 ---------- */
ED.zoom=(z,cx,cy)=>{z=Math.max(.25,Math.min(4,z));const r=stage.getBoundingClientRect();cx=cx===undefined?r.left+r.width/2:cx;cy=cy===undefined?r.top+r.height/2:cy;const s=svg.getBoundingClientRect(),px=(cx-s.left)/S.zoom,py=(cy-s.top)/S.zoom;S.zoom=z;layout();const q=svg.getBoundingClientRect();stage.scrollLeft+=q.left+px*z-cx;stage.scrollTop+=q.top+py*z-cy;ED.renderOv();emit('zoom');};
ED.fit=()=>{const r=stage.getBoundingClientRect();S.zoom=Math.max(.25,Math.min((r.height-74)/PH,(r.width-60)/PW));layout();stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2;stage.scrollTop=(stage.scrollHeight-stage.clientHeight)/2;ED.renderOv();emit('zoom');};
function layout(){const z=S.zoom,w=PW*z,h=PH*z;svg.setAttribute('width',w);svg.setAttribute('height',h);const r=stage.getBoundingClientRect(),mx=Math.max(70,(r.width-w)/2),my=z*PH<r.height-60?Math.max(24,(r.height-46-h)/2):60;pageEl.style.width=w+'px';pageEl.style.height=h+'px';pageEl.style.margin=`${my}px ${mx}px ${my+(z*PH<r.height-60?46:60)}px`;}
ED.layout=()=>{layout();ED.renderOv();};
/* ---------- 손그림 ---------- */
const PENS=WP.PENS={pen:{n:'펜',w:3.2},thick:{n:'굵은 펜',w:7},thin:{n:'가는 펜',w:1.7},pencil:{n:'연필',w:4},erase:{n:'지우개'},erasel:{n:'선 지우개'},soft:{n:'부드러운 펜',w:3.6},curve:{n:'곡선 펜',w:3.2},line:{n:'직선',w:3.2},dash:{n:'점선',w:3.2},arrow:{n:'화살표',w:3.2}};
const isE=()=>S.pen.tool==='erase'||S.pen.tool==='erasel',isL=t=>t==='line'||t==='dash'||t==='arrow';
function eraserCursor(p){if(!isE()){if(live){live=null;ED.renderOv();}return;}live=`<circle cx="${p.x}" cy="${p.y}" r="${S.pen.eraser}" fill="#fff8" stroke="#C9412F" stroke-width="${1.6/S.zoom}"/>`;ED.renderOv();}
ED.drawInto=()=>{const o=S.cur&&ED.get(S.cur);return o&&o.type==='draw'&&!o.lock&&!o.rot&&!o.flip&&Math.abs(o.w-o.bw)<.5&&Math.abs(o.h-o.bh)<.5?o:null;};
function drawDown(p,e){if(isE()){act={k:'erase',last:p,ch:false};erase(p,p);eraserCursor(p);return;}act={k:'draw',id:e.pointerId,p:[p.x,p.y],s:p,raw:p};liveStroke();}
function drawMove(e){const ev=e.getCoalescedEvents?e.getCoalescedEvents():[e],L=ev.length?ev:[e];
  if(act.k==='erase'){for(const c of L){const p=pt(c);erase(act.last,p);act.last=p;}eraserCursor(act.last);return;}
  const t=S.pen.tool;if(isL(t)){let p=pt(e);const q=act.p;if(e.shiftKey){const a=Math.round(Math.atan2(p.y-q[1],p.x-q[0])/(Math.PI/12))*Math.PI/12,d=Math.hypot(p.x-q[0],p.y-q[1]);p={x:q[0]+d*Math.cos(a),y:q[1]+d*Math.sin(a)};}act.p=[q[0],q[1],p.x,p.y];liveStroke();return;}
  for(const c of L){act.raw=pt(c);follow(act,act.raw,lagOf(t));}liveStroke();}
/* 손떨림 줄이기: 줄에 매달린 붓처럼 조금 늦게 따라간다. 손의 빠르기가 아니라 움직인 거리로 계산해 천천히 그려도 빨리 그려도 모양이 같다 */
const lagOf=t=>(t==='soft'?13:[0,4,10][S.pen.steady])/Math.max(.6,S.zoom);
function follow(a,p,lag){const q=a.p,st=2/Math.max(.6,S.zoom);let x0=a.hand?a.hand.x:q[0],y0=a.hand?a.hand.y:q[1];const d=Math.hypot(p.x-x0,p.y-y0),n=Math.max(1,Math.ceil(d/st)),k=lag?1-Math.exp(-Math.max(d/n,.01)/lag):1;for(let i=1;i<=n;i++){const hx=x0+(p.x-x0)*i/n,hy=y0+(p.y-y0)*i/n;a.s={x:a.s.x+(hx-a.s.x)*k,y:a.s.y+(hy-a.s.y)*k};const m=q.length;if(Math.hypot(a.s.x-q[m-2],a.s.y-q[m-1])>.7*st)q.push(a.s.x,a.s.y);}a.hand=p;}
function liveStroke(){const t={t:kind(),w:S.pen.w,p:act.p};live=WP.toSVG(WP.strokeNodes(t));ED.renderOv();}
const kind=()=>{const t=S.pen.tool;return isL(t)||t==='pencil'?t:'pen';};
function rdp(q,e){const n=q.length/2;if(n<3)return q;const keep=new Uint8Array(n);keep[0]=keep[n-1]=1;const st=[[0,n-1]];while(st.length){const [a,b]=st.pop();let m=0,k=-1;for(let i=a+1;i<b;i++){const d=segD(q[2*i],q[2*i+1],q[2*a],q[2*a+1],q[2*b],q[2*b+1]);if(d>m){m=d;k=i;}}if(m>e&&k>0){keep[k]=1;st.push([a,k],[k,b]);}}const o=[];for(let i=0;i<n;i++)if(keep[i])o.push(q[2*i],q[2*i+1]);return o;}
function relax(q,t){for(let j=0;j<t;j++){const o=q.slice();for(let i=2;i<q.length-2;i+=2){o[i]=(q[i-2]+2*q[i]+q[i+2])/4;o[i+1]=(q[i-1]+2*q[i+1]+q[i+3])/4;}q=o;}return q;}
function drawUp(a){live=null;if(a.k==='erase'){if(a.ch){const gone=S.doc.objs.filter(o=>o.type==='draw'&&!o.strokes.length).map(o=>o.id);ED.set({objs:S.doc.objs.filter(o=>!gone.includes(o.id)).map(o=>o.type==='draw'&&o._d?pack(o):o)});prune();ED.commit();}ED.renderOv();return;}
  let q=a.p;const t=S.pen.tool;if(!isL(t)){if(a.hand){const st=2/Math.max(.6,S.zoom);for(let i=0;i<60;i++){const dx=a.raw.x-a.s.x,dy=a.raw.y-a.s.y,d=Math.hypot(dx,dy);if(d<st)break;a.s={x:a.s.x+dx*st/d,y:a.s.y+dy*st/d};q.push(a.s.x,a.s.y);}q.push(a.raw.x,a.raw.y);}if(q.length>6){if(t==='curve')q=rdp(relax(q,6),4.5);else{if(S.pen.fix)q=relax(q,t==='soft'?5:2);q=rdp(q,t==='pencil'?.5:.55);}}}
  else if(q.length<4||Math.hypot(q[2]-q[0],q[3]-q[1])<3){ED.renderOv();return;}
  ED.addStroke({t:kind(),w:S.pen.w,p:q});}
ED.addStroke=s=>{const o=ED.drawInto();if(o){const x=o.x-o.w/2,y=o.y-o.h/2,L=o.strokes.map(t=>Object.assign({},t,{p:t.p.map((v,i)=>v+(i%2?y:x))}));ED.set({objs:S.doc.objs.map(k=>k===o?Object.assign({},o,boxOf(L.concat([s]))):k)});}
  else{const n=Object.assign({id:WP.newId(),type:'draw',rot:0,u:1,fill:false},boxOf([s]));S.cur=n.id;ED.set({objs:S.doc.objs.concat([n])});}ED.commit();};
function boxOf(L){let x=1e9,y=1e9,X=-1e9,Y=-1e9;for(const s of L){const m=s.w/2+(s.t==='arrow'?s.w*2:0)+1;for(let i=0;i<s.p.length;i+=2){x=Math.min(x,s.p[i]-m);X=Math.max(X,s.p[i]+m);y=Math.min(y,s.p[i+1]-m);Y=Math.max(Y,s.p[i+1]+m);}}const w=Math.max(4,X-x),h=Math.max(4,Y-y),r=v=>Math.round(v*10)/10;return{x:x+w/2,y:y+h/2,w,h,bw:w,bh:h,strokes:L.map(s=>({t:s.t,w:s.w,p:s.p.map((v,i)=>r(v-(i%2?y:x)))}))};}
ED.boxOf=boxOf;
/* 지운 뒤 그림 상자를 남은 획에 맞게 줄인다(기울인 그림도 제자리 유지) */
function pack(o){const n=Object.assign({},o);delete n._d;const b=boxOf(o.strokes),sx=o.w/o.bw,sy=o.h/o.bh,cx=b.x*sx-o.w/2,cy=b.y*sy-o.h/2,a=rad(o.rot),f=o.flip?-1:1;n.strokes=b.strokes;n.bw=b.bw;n.bh=b.bh;n.w=b.bw*sx;n.h=b.bh*sy;n.x=o.x+cx*f*Math.cos(a)-cy*Math.sin(a);n.y=o.y+cx*f*Math.sin(a)+cy*Math.cos(a);return n;}
/* 부분 지우개는 손그림의 획만 자른다. 시계·글상자·스티커는 절대 건드리지 않는다 */
function erase(p0,p1){const R=S.pen.eraser,whole=S.pen.tool==='erasel';let ch=false;const objs=S.doc.objs.map(o=>{if(o.type!=='draw'||o.lock)return o;const a=aabb(o);if(Math.max(p0.x,p1.x)<a.x-R||Math.min(p0.x,p1.x)>a.x+a.w+R||Math.max(p0.y,p1.y)<a.y-R||Math.min(p0.y,p1.y)>a.y+a.h+R)return o;
    const sx=o.w/o.bw,sy=o.h/o.bh,loc=q=>{const l=toLocal(o,q.x,q.y);if(o.flip)l.x=o.w-l.x;return[l.x/sx,l.y/sy];},[ax,ay]=loc(p0),[bx,by]=loc(p1),r=R/Math.sqrt(sx*sy);let hit=false;const out=[];
    for(const s of o.strokes){const q=dense(s),n=q.length/2,ins=[];let any=false;for(let i=0;i<n;i++){const d=segD(q[2*i],q[2*i+1],ax,ay,bx,by)<r+s.w*.25;ins.push(d);any=any||d;}
      if(!any){out.push(s);continue;}hit=true;if(whole)continue;
      for(let i=0;i<n;){if(ins[i]){i++;continue;}let j=i;while(j<n&&!ins[j])j++;if(j-i>=2){let c=q.slice(2*i,2*j);const t=isL(s.t)?(s.t==='arrow'&&j<n?'line':s.t):s.t;if(isL(s.t))c=[c[0],c[1],c[c.length-2],c[c.length-1]];else c=rdp(c,.35);out.push({t,w:s.w,p:c});}i=j;}}
    if(!hit)return o;ch=true;return Object.assign({},o,{strokes:out,_d:1});});if(ch){act&&(act.ch=true);S.doc=Object.assign({},S.doc,{objs});ED.render();}}
function dense(s){const q=s.p,o=[];const n=q.length/2;if(n<2)return q.concat(q);const C=isL(s.t)?[['M',q[0],q[1]],['L',q[q.length-2],q[q.length-1]]]:WP.strokePath(q);let x=C[0][1],y=C[0][2];o.push(x,y);for(let i=1;i<C.length;i++){const c=C[i];if(c[0]==='L'){const k=Math.max(1,Math.ceil(Math.hypot(c[1]-x,c[2]-y)/2.5));for(let j=1;j<=k;j++)o.push(x+(c[1]-x)*j/k,y+(c[2]-y)*j/k);x=c[1];y=c[2];}
    else{const k=Math.max(1,Math.ceil(Math.hypot(c[5]-x,c[6]-y)/2.5));for(let j=1;j<=k;j++){const t=j/k,u=1-t;o.push(u*u*u*x+3*u*u*t*c[1]+3*u*t*t*c[3]+t*t*t*c[5],u*u*u*y+3*u*u*t*c[2]+3*u*t*t*c[4]+t*t*t*c[6]);}x=c[5];y=c[6];}}return o;}
/* ---------- 요소 명령 ---------- */
const reid=L=>{const g={};return L.map(o=>{const n=Object.assign({},o,{id:WP.newId(),u:1});delete n.tpl;delete n.role;if(o.role==='clock')n.role='clock';if(o.gid)n.gid=g[o.gid]||(g[o.gid]=WP.newId());return n;});};
ED.add=(L,at)=>{L=Array.isArray(L)?L:[L];for(const o of L){o.id=o.id||WP.newId();o.rot=o.rot||0;o.u=1;measure(o);Object.assign(o,clampPos(o));}ED.set({objs:S.doc.objs.concat(L)});if(S.mode==='draw')ED.mode('select');ED.select(L.map(o=>o.id));ED.commit();return L;};
ED.spot=(w,h)=>{const n=(S.nth=(S.nth||0)+1),r=stage.getBoundingClientRect(),s=svg.getBoundingClientRect(),cx=Math.max(80,Math.min(PW-80,(r.left+r.width/2-s.left)/S.zoom)),cy=Math.max(80,Math.min(PH-80,(r.top+r.height/2-s.top)/S.zoom));return{x:cx+((n*47)%120)-60,y:cy+((n*71)%120)-60};};
ED.remove=(force)=>{const L=ED.selObjs();if(!L.length)return;if(!force&&L.some(o=>o.lock)){emit('lockdel');return;}ED.set({objs:S.doc.objs.filter(o=>!S.sel.has(o.id))});S.sel.clear();ED.commit();emit('sel');};
ED.dup=()=>{const L=ED.selObjs();if(!L.length)return;const n=reid(L).map(o=>Object.assign(o,{x:o.x+24,y:o.y+24,lock:0}));ED.add(n);};
ED.copy=()=>{const L=ED.selObjs();if(L.length){S.clip=L;S.pasteN=0;}return L.length;};ED.paste=()=>{if(!S.clip)return 0;S.pasteN++;ED.add(reid(S.clip).map(o=>Object.assign(o,{x:o.x+24*S.pasteN,y:o.y+24*S.pasteN,lock:0})));return 1;};
const mk=new WeakMap();function mask(o){const c=cache.get(o.id);if(!c||!c.r)return null;let m=mk.get(o);if(m&&m.r===c.r)return m;const cv=document.createElement('canvas');cv.width=210;cv.height=297;const g=cv.getContext('2d',{willReadFrequently:true}),M=WP.objMat(o,c.r.w,c.r.h);g.lineCap=g.lineJoin='round';g.setTransform(...M.map(v=>v/4));
  for(const n of c.r.nodes){const p=new Path2D(WP.str(n.c));if(n.f){g.fillStyle=n.f;g.fill(p);}if(n.s&&n.w>0){g.strokeStyle=n.s;g.lineWidth=n.w;g.stroke(p);}}const d=g.getImageData(0,0,210,297).data,a=new Uint8Array(62370);for(let i=0;i<62370;i++)a[i]=d[i*4+3]>110?1+(d[i*4]>>1):0;m={r:c.r,a};mk.set(o,m);return m;} // 0=빈 곳, 1~128=밝기
const meet=(p,q)=>!(p.x>q.x+q.w||q.x>p.x+p.w||p.y>q.y+q.h||q.y>p.y+p.h);
/* 순서를 바꾸면 눈에 보이게 달라지는가: 둘 다 칠해진 곳의 밝기가 다르고, 더 위에 있는 그림(up)에 가려지지 않은 점을 센다 */
ED.overlap=(a,b,up)=>{const p=aabb(a),q=aabb(b);if(!meet(p,q))return false;const A=mask(a),B=mask(b);if(!A||!B)return false;const x0=Math.max(0,Math.floor(Math.max(p.x,q.x)/4)),x1=Math.min(209,Math.ceil(Math.min(p.x+p.w,q.x+q.w)/4)),y0=Math.max(0,Math.floor(Math.max(p.y,q.y)/4)),y1=Math.min(296,Math.ceil(Math.min(p.y+p.h,q.y+q.h)/4)),C=(up||[]).filter(o=>meet(aabb(o),p)&&meet(aabb(o),q)).map(mask).filter(Boolean);let n=0;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*210+x;if(A.a[i]&&B.a[i]&&Math.abs(A.a[i]-B.a[i])>45&&!C.some(c=>c.a[i])&&++n>5)return true;}return false;};
/* 겹쳐 있는 것 가운데 바로 위(1)나 바로 아래(-1)에 있는 것의 자리 */
ED.nextOver=d=>{const a=S.doc.objs,I=a.map((o,i)=>S.sel.has(o.id)?i:-1).filter(i=>i>=0);if(!I.length)return-1;const lim=d>0?I[0]:I[I.length-1];for(let j=lim+d;j>=0&&j<a.length;j+=d){const o=a[j];if(S.sel.has(o.id)||o.type==='bg')continue;if(I.some(i=>(d>0?i<j:i>j)&&ED.overlap(a[i],o,a.slice((d>0?j:i)+1).filter(q=>!S.sel.has(q.id)))))return j;}return-1;};
ED.order=w=>{const d=w==='up'?1:-1,j=ED.nextOver(d);if(j<0)return false;const a=S.doc.objs,T=a[j],m=a.filter(o=>S.sel.has(o.id)),r=a.filter(o=>!S.sel.has(o.id)),k=r.indexOf(T);r.splice(d>0?k+1:k,0,...m);ED.set({objs:r});ED.commit();emit('sel');return true;};
ED.scale=k=>{const b=ED.selBox();if(!b)return;const L=ED.selObjs().filter(o=>!o.lock);for(const o of L){const s=Math.min(o.w,o.h)*k;if((k<1&&s<12)||(k>1&&Math.max(o.w,o.h)*k>1100))return;}ED.upd(L.map(o=>o.id),o=>Object.assign({x:b.x+(o.x-b.x)*k,y:b.y+(o.y-b.y)*k},o.type==='text'?{size:o.size*k}:{w:o.w*k,h:o.h*k}));const U=union(ED.selObjs()),[dx,dy]=shiftIn(U);if(dx||dy)ED.upd(L.map(o=>o.id),o=>({x:o.x+dx,y:o.y+dy}));ED.commit();};
ED.turn=d=>{ED.upd(ED.selObjs().filter(o=>!o.lock).map(o=>o.id),o=>({rot:norm((o.rot||0)+d)}));ED.commit();};
ED.lock=v=>{ED.upd([...S.sel],{lock:v?1:0});ED.commit();emit('sel');};
ED.group=()=>{if(S.sel.size<2)return;const g=WP.newId();const a=S.doc.objs,top=a.map(o=>S.sel.has(o.id)).lastIndexOf(true),m=a.filter(o=>S.sel.has(o.id)).map(o=>Object.assign({},o,{gid:g}));const r=[];a.forEach((o,i)=>{if(!S.sel.has(o.id))r.push(o);if(i===top)r.push(...m);});ED.set({objs:r});ED.commit();emit('sel');};
ED.ungroup=()=>{ED.upd([...S.sel],{gid:undefined});ED.commit();emit('sel');};
ED.flip=()=>{ED.upd(ED.selObjs().filter(o=>!o.lock).map(o=>o.id),o=>({flip:!o.flip}));ED.commit();};
ED.nudge=(dx,dy)=>{const L=ED.selObjs().filter(o=>!o.lock);if(!L.length)return;const u=union(L),[cx,cy]=shiftIn({x:u.x+dx,y:u.y+dy,w:u.w,h:u.h});ED.upd(L.map(o=>o.id),o=>({x:o.x+dx+cx,y:o.y+dy+cy}));clearTimeout(ED._n);ED._n=setTimeout(ED.commit,350);};
ED.align=w=>{const L=ED.selObjs().filter(o=>!o.lock);if(!L.length)return;const one=L.length===1,u=one?{x:SF,y:SF,w:PW-2*SF,h:PH-2*SF}:union(L),P={};
  if(w==='dx'||w==='dy'){if(L.length<3)return;const k=w==='dx'?'x':'y',d=w==='dx'?'w':'h',q=L.map(o=>({o,b:aabb(o)})).sort((a,b)=>a.b[k]-b.b[k]),tot=q.reduce((s,a)=>s+a.b[d],0),gap=(u[d]-tot)/(q.length-1);let c=u[k];for(const a of q){P[a.o.id]={[k]:a.o[k]+c-a.b[k]};c+=a.b[d]+gap;}}
  else for(const o of L){const b=aabb(o);P[o.id]=w==='l'?{x:o.x+u.x-b.x}:w==='r'?{x:o.x+u.x+u.w-b.x-b.w}:w==='c'?{x:o.x+u.x+u.w/2-b.x-b.w/2}:w==='t'?{y:o.y+u.y-b.y}:w==='b'?{y:o.y+u.y+u.h-b.y-b.h}:{y:o.y+u.y+u.h/2-b.y-b.h/2};}
  ED.upd(Object.keys(P),o=>P[o.id]);ED.commit();};
ED.clear=k=>{const f={all:()=>false,sticker:o=>o.type!=='sticker'&&o.type!=='char',draw:o=>o.type!=='draw'}[k];ED.set({objs:S.doc.objs.filter(f)});S.sel.clear();S.cur=null;ED.commit();emit('sel');};
ED.mode=m=>{S.mode=m;live=null;stage.classList.toggle('drawing',m==='draw');if(m==='draw'){S.sel.clear();}ED.renderOv();emit('mode');emit('sel');};
/* 여러 그림을 하나로 합친 스티커 재료 만들기 */
ED.mergeDraw=L=>{const all=[];for(const o of L){const sx=o.w/o.bw,sy=o.h/o.bh,k=Math.sqrt(sx*sy);for(const s of o.strokes){const p=[];for(let i=0;i<s.p.length;i+=2){let x=s.p[i]*sx;if(o.flip)x=o.w-x;const q=toPage(o,x,s.p[i+1]*sy);p.push(q.x,q.y);}all.push({t:s.t,w:s.w*k,p});}}return Object.assign({type:'draw',rot:0,fill:L.some(o=>o.fill)},boxOf(all));};
/* ---------- 시작 ---------- */
ED.init=()=>{stage=$('#stage');pageEl=$('#page');svg=$('#svg');lay=$('#layer');ov=$('#over');
  stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',move);stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',e=>{if(e.pointerType==='pen')S.penDown=false;touches.delete(e.pointerId);if(act&&e.pointerId!==pid)return;if(touches.size<2)pinch=null;cancelAct();});
  stage.addEventListener('pointerleave',()=>{if(!act&&live){live=null;ED.renderOv();}});
  stage.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();ED.zoom(S.zoom*Math.exp(-e.deltaY*.0022),e.clientX,e.clientY);}},{passive:false});
  stage.addEventListener('contextmenu',e=>e.preventDefault());stage.addEventListener('scroll',()=>emit('ov'));
  new ResizeObserver(()=>{layout();ED.renderOv();}).observe(stage);};
})();
