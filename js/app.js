/* 시작, 단축키, 창, 자동 저장, 완성하기 */
(function(){
'use strict';const WP=window.WP,S=WP.S,ED=WP.ED,UI=WP.UI,A=UI.A,ST=WP.store,$=s=>document.querySelector(s),esc=UI.esc;S.touched={};
/* ---------- 알림과 창 ---------- */
/* 받침에 따라 조사를 고른다 */
const josa=(w,a,b)=>{const c=w.replace(/[^가-힣0-9]+$/,'').slice(-1).charCodeAt(0);return w+'’'+(c>=0xAC00&&c<=0xD7A3?((c-0xAC00)%28?a:b):/[013678]/.test(String.fromCharCode(c))?a:b);};
let tt=0;UI.toast=(m,b,f)=>{const L=Array.isArray(b)?b:b?[[b,f]]:[];const el=$('#toast');el.innerHTML=`<div class="tmsg"><span>${esc(m)}</span>${L.map((x,i)=>`<button data-t="${i}">${esc(x[0])}</button>`).join('')}</div>`;el.querySelectorAll('button').forEach(q=>q.onclick=()=>{el.innerHTML='';L[q.dataset.t][1]();});clearTimeout(tt);tt=setTimeout(()=>el.innerHTML='',L.length?7000:3600);};
let back=null;UI.dialog=(h,style,wide)=>{ED.endEdit();const m=$('#modal');if(m.hidden)back=document.activeElement;m.hidden=false;m.innerHTML=`<div class="box ${wide?'wide':''}" role="dialog" aria-modal="true" style="${style||''}">${h}</div>`;const f=m.querySelector('input[type=text],.big,button:not(.x)');if(f)f.focus({preventScroll:true});};
UI.close=()=>{$('#modal').hidden=true;$('#modal').innerHTML='';S.must=false;if(back&&back.isConnected)back.focus({preventScroll:true});};A.close=UI.close;
let cf=null;UI.confirm=(t,m,y,f,red)=>{cf=f;UI.dialog(`<h2>${t}</h2><p>${m}</p><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" style="padding:6px 20px" data-do="close">그만두기</button><button class="btn ${red?'red':'on'}" style="padding:6px 20px" data-do="cfy">${y}</button></div>`,'width:min(440px,100%)');};A.cfy=()=>cf&&cf();
let bz=0;UI.busy=v=>{clearTimeout(bz);if(v)bz=setTimeout(()=>UI.toast('여는 중'),350);};
/* ---------- 자동 저장 ---------- */
let dirty=false,tm=0,th='',tht=0;const mark=t=>$('#saved').textContent=t;
const save=async()=>{clearTimeout(tm);if(!dirty||!S.wid)return;if(ED.active()&&!document.hidden){tm=setTimeout(save,700);return;}dirty=false;const doc=S.doc;if(Date.now()-tht>20000){try{th=WP.makeCanvas(WP.pageNodes(doc),130).toDataURL('image/png');tht=Date.now();}catch(e){}}
  const ok=await ST.put({id:S.wid,time:Date.now(),doc,thumb:th});ST.ls('last',S.wid);if(!dirty){ST.ls('rescue',null);mark(ok?'저장됨':'저장 안 됨');}};
const touch=()=>{dirty=true;mark('저장 중');clearTimeout(tm);tm=setTimeout(()=>(window.requestIdleCallback||setTimeout)(save),700);};
const rescue=()=>{if(dirty&&S.wid){ST.ls('rescue',{id:S.wid,time:Date.now(),doc:S.doc});ST.ls('last',S.wid);save();}};addEventListener('pagehide',rescue);document.addEventListener('visibilitychange',()=>{if(document.hidden)rescue();});UI.saveNow=async()=>{dirty=true;tht=0;await save();};
const session=v=>{try{if(v)sessionStorage.setItem('wp.on',v);return sessionStorage.getItem('wp.on');}catch(e){return null;}};
const start=(doc,id)=>{S.wid=id||('w'+Date.now().toString(36)+Math.random().toString(36).slice(2,6));S.touched={};S.act=null;th='';tht=0;ED.load(doc);dirty=true;touch();session(S.wid);UI.rail();UI.panel();UI.insp(true);ED.fit();WP.ready(doc).catch(()=>{});};
/* ---------- 첫 화면 ---------- */
UI.gallery=async first=>{const last=first&&(await ST.all())[0];S.eg=S.eg===undefined?true:S.eg;S.band=S.band||'3';S.must=!!first&&!S.wid;const g=t=>`<button class="cell" data-do="begin" data-v="${t.id}"><img data-thumb="${t.id}" alt=""><span>${t.name}</span></button>`;UI.gal=g;UI.dialog(`<div class="mh"><h2>도안</h2>${UI.groupBar('ggrp')}<span class="grow"></span><div class="tabs small">${WP.bands.map(([k,n])=>`<button class="${S.band===k?'on':''}" data-do="band" data-v="${k}">${n}</button>`).join('')}</div><div class="tabs small"><button class="${S.eg?'on':''}" data-do="eg" data-v="1">예시 있음</button><button class="${S.eg?'':'on'}" data-do="eg" data-v="">빈칸</button></div><button class="btn" data-do="openfile">작품 파일 열기</button>${S.must?'':'<button class="x" style="margin:0" data-do="close" aria-label="닫기">×</button>'}</div><div class="mb">
  ${last?`<div class="work" style="max-width:520px;margin-bottom:14px">${last.thumb&&/^data:image\/png;base64,/.test(last.thumb)?`<img src="${esc(last.thumb)}" alt="">`:''}<div class="grow"><b>${last.doc.title?esc(last.doc.title):'하던 작품'}</b><small>${new Date(last.time).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'numeric',minute:'2-digit'})}</small></div><button class="big" style="width:auto;margin:0 0 4px;padding:8px 24px" data-do="openwork" data-v="${esc(last.id)}">이어서 하기</button></div>`:''}
  <div id="galw"></div></div>`,'',true);S.gg='전체';galDraw(10);};
const galDraw=n=>{const L=WP.tplIn(S.gg);$('#galw').innerHTML=`<div class="gal">${L.slice(0,n).map(UI.gal).join('')}</div>${L.length>n?'<button class="btn more" data-do="galmore">더 보기</button>':''}`;UI.fillThumbs();};
A.ggrp=e=>{S.gg=e.dataset.v;document.querySelectorAll('[data-do=ggrp]').forEach(b=>b.classList.toggle('on',b.dataset.v===S.gg));galDraw(10);};
A.galmore=()=>galDraw(99);
A.band=e=>{S.band=e.dataset.v;ST.ls('band',S.band);document.querySelectorAll('[data-do=band]').forEach(b=>b.classList.toggle('on',b.dataset.v===S.band));galDraw($('[data-do=galmore]')?10:99);};
A.eg=e=>{S.eg=!!e.dataset.v;document.querySelectorAll('[data-do=eg]').forEach(b=>b.classList.toggle('on',!!b.dataset.v===S.eg));};
A.begin=async e=>{const id=e.dataset.v;UI.busy(true);await Promise.all(WP.templateFonts.map(WP.loadFont));UI.busy(false);if(S.wid)await UI.saveNow();const d=WP.blankDoc();d.template=id;d.mine=S.doc.mine||[];d.band=S.band||'3';if(S.grade)d.who.grade=S.grade;d.plan=S.eg?WP.plan.sample(d.band):[];d.objs=WP.forBand(WP.makeTemplate(id),d.band);UI.close();S.panel=id==='empty'?'stk':'plan';S.fold={};S.more=null;ED.mode('select');start(d);};
A.newwork=()=>UI.gallery(false);
A.openwork=async e=>{const id=e.dataset.v;if(S.wid&&S.wid!==id)await UI.saveNow();const w=await ST.get(id);if(!w)return UI.toast('작품을 찾지 못했어요.');try{const d=ST.clean(w);await WP.ready(d).catch(()=>{});UI.close();ED.mode('select');start(d,id);UI.toast('열었어요.');}catch(x){UI.toast('열 수 없는 작품이에요.');}};
A.delwork=e=>{const id=e.dataset.v;UI.confirm('삭제할까요?','되돌릴 수 없어요.','삭제',async()=>{await ST.del(id);UI.close();UI.panel();},true);};
A.wipe=()=>UI.confirm('작품을 모두 삭제할까요?','지금 작품도 사라지고, 되돌릴 수 없어요.','모두 삭제',async()=>{clearTimeout(tm);dirty=false;S.wid=null;await ST.wipe();try{sessionStorage.clear();}catch(e){}S.doc=WP.blankDoc();ED.load(S.doc);UI.close();mark('');UI.gallery(true);},true);
/* ---------- 작품 파일 ---------- */
const safe=t=>t.replace(/[\\/:*?"<>|\s.]+/g,'').slice(0,30);
UI.fileName=()=>{const w=S.doc.who,c=(w.grade?safe(w.grade)+'학년':'')+(w.cls?safe(w.cls)+'반':''),n=w.num?safe(w.num).padStart(2,'0'):'';const p=[c,n].filter(Boolean).join('_');return'겨울방학생활계획표_'+(p||safe(S.doc.title)||'나의작품');};
A.savefile=async()=>{try{await WP.download(new Blob([JSON.stringify({app:'vacation-workshop',v:1,saved:new Date().toISOString(),doc:S.doc})],{type:'application/json'}),UI.fileName()+'_작품파일.json');UI.toast('저장했어요.');}catch(e){UI.toast('저장하지 못했어요. 다시 눌러요.');}};
A.openfile=()=>{$('#file').value='';$('#file').click();};
$('#file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const d=ST.clean(JSON.parse(await f.text()));if(S.wid)await UI.saveNow();await WP.ready(d).catch(()=>{});UI.close();ED.mode('select');start(d);UI.toast('열었어요.');}catch(x){console.warn(x);UI.toast('열 수 없어요. 작품 파일이 아니에요.');}});
/* ---------- 완성하기: 인쇄 전 점검 ---------- */
UI.check=()=>{const d=S.doc,out=[],P=WP.PAGE,nm=o=>{const n=UI.nameOf(o);return n.length>16?n.slice(0,15)+'…':n;};ED.renderNow();
  for(const o of d.objs){if(o.type==='bg')continue;const c=ED.built(o.id),b=ED.aabb(o,c&&c.r.ext),tol=o.type==='frame'?6:3;
    if(b.x<P.safe-tol||b.y<P.safe-tol||b.x+b.w>P.w-P.safe+tol||b.y+b.h>P.h-P.safe+tol)out.push({id:o.id,fix:1,m:`‘${josa(nm(o),'이','가')} 종이 가장자리에서 잘려요.`});
    if(c&&c.r.warn)out.push({id:o.id,m:`‘${nm(o)}’ ${c.r.warn}`});if(c&&c.r.info)out.push({id:o.id,info:1,m:c.r.info});
    if(o.type==='text'&&o.size*Math.min(o.sy||1,o.sx||1)<11&&o.text.trim())out.push({id:o.id,m:`‘${josa(nm(o),'이','가')} 너무 작아요.`});}
  const W=d.objs.filter(o=>o.type==='memo'||o.type==='name');for(let i=0;i<W.length;i++)for(let j=i+1;j<W.length;j++){const a=ED.aabb(W[i]),b=ED.aabb(W[j]),x=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),y=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);if(x>0&&y>0&&x*y>.18*Math.min(a.w*a.h,b.w*b.h))out.push({id:W[j].id,m:`‘${josa(nm(W[i]),'과','와')} ‘${josa(nm(W[j]),'이','가')} 겹쳐 있어요.`});}
  if(WP.miss.size)out.push({m:`‘${[...WP.miss].slice(0,5).join(' ')}’ 글자는 인쇄되지 않아요.`});
  const k=d.objs.find(WP.isPlan);if(!k)out.push({info:1,m:'계획표가 없어요.'});else if(d.objs.some(WP.isDay)){const g=WP.plan.gaps(d.plan).reduce((s,x)=>s+x.n,0);if(g)out.push({info:1,m:`빈 시간이 ${WP.plan.dur(g)} 있어요.`});}
  if(d.objs.some(o=>o.type==='name')&&!d.who.name)out.push({info:1,m:'이름을 안 썼어요.'});return out;};
A.finish=async()=>{ED.endEdit();if(S.mode==='draw')ED.mode('select');S.sel.clear();UI.busy(true);try{await WP.ready(S.doc);}catch(e){UI.toast('글꼴을 못 불러왔어요. 새로고침해요.');return;}finally{UI.busy(false);}
  const C=UI.check(),cv=WP.makeCanvas(WP.pageNodes(S.doc),Math.round(700*Math.min(2,devicePixelRatio||1)));
  UI.dialog(`<div class="mh"><h2>완성</h2><button class="x" data-do="close" aria-label="닫기">×</button></div><div class="mb"><div class="fin"><div class="pv" id="pv"></div><div class="sd"><button class="big" data-do="pdf" style="min-height:64px;font-size:20px">PDF로 저장</button><div class="grid2" style="margin-bottom:16px"><button class="btn" data-do="png">그림으로 저장</button><button class="btn" data-do="print">인쇄</button></div>${C.filter(c=>!c.info).length?'':'<div class="chk ok"><span>잘리는 곳이 없어요.</span></div>'}${C.map(c=>`<div class="chk ${c.info?'info':''}"><span>${esc(c.m)}</span>${c.id?`<button class="btn" data-do="${c.fix?'fixin':'goto'}" data-v="${c.id}">${c.fix?'안으로 넣기':'보기'}</button>`:''}</div>`).join('')}<p class="hint" style="margin-top:12px">인쇄할 때 A4, 100%로 골라요.</p></div></div></div>`,'',true);$('#pv').appendChild(cv);};
A.goto=e=>{const id=e.dataset.v;UI.close();ED.select([id]);};
A.fixin=e=>{const o=ED.get(e.dataset.v);let n=o;const P=WP.PAGE,b=ED.aabb(o),k=Math.min(1,(P.w-2*P.safe)/b.w,(P.h-2*P.safe)/b.h);if(k<1){ED.upd(o.id,o.type==='text'?{size:o.size*k}:{w:o.w*k,h:o.h*k});n=ED.get(o.id);}const c=ED.built(o.id),B=ED.aabb(n,c&&c.r.ext);ED.upd(o.id,ED.clampPos(n,B));ED.commit();A.finish();};
const out=async(f)=>{try{await WP.ready(S.doc);await f(WP.pageNodes(S.doc),UI.fileName());UI.saveNow();}catch(e){console.error(e);UI.toast('만들지 못했어요. 다시 눌러요.');}};
A.pdf=()=>out(async(n,f)=>{await WP.download(await WP.makePDF(n,f),f+'.pdf');UI.toast('‘다운로드’ 폴더에 저장했어요.');});
A.png=()=>out(async(n,f)=>{await WP.download(await WP.makePNG(n),f+'.png');UI.toast('‘다운로드’ 폴더에 저장했어요.');});
A.print=()=>WP.hosted()?UI.toast('여기서는 PDF로 저장한 뒤 인쇄해요.'):out((n,f)=>WP.printNodes(n,f));
/* ---------- 도움말 ---------- */
A.help=()=>UI.dialog(`<div class="mh"><h2>도움말</h2><button class="x" data-do="close" aria-label="닫기">×</button></div><div class="mb"><div class="hl">${[['고르기','한 번 눌러요.'],['옮기기','누른 채 끌어요.'],['크기','파란 점을 끌어요.'],['돌리기','노란 점을 끌어요.'],['시간','시계의 빨간 점을 끌어요.'],['글 쓰기','칸을 고르고 ‘고치기’나 ‘펜으로 쓰기’를 눌러요.'],['가려진 그림','같은 곳을 다시 눌러요.'],['여러 개','‘여러 개’를 켜고 하나씩 눌러요.'],['종이 크게','＋를 누르거나 두 손가락을 벌려요.'],['계획표 옮기기','‘고정 풀기’를 먼저 눌러요.'],['계획표 모양','계획표를 누르고 ‘모양’을 눌러요.']].map(([k,v])=>`<b>${k}</b><span>${v}</span>`).join('')}</div></div>`,'width:min(620px,100%);height:auto',true);
/* ---------- 버튼과 입력 ---------- */
Object.assign(A,{multi:()=>{S.multi=!S.multi;$('#bMulti').classList.toggle('on',S.multi);ED.select(S.multi?ED.selObjs().filter(o=>!o.lock).map(o=>o.id):[]);},undo:ED.undo,redo:ED.redo,fit:ED.fit,zoomin:()=>ED.zoom(S.zoom*1.25),zoomout:()=>ED.zoom(S.zoom/1.25),hand:()=>{S.hand=!S.hand;$('#bHand').classList.toggle('on',S.hand);$('#stage').classList.toggle('hand',S.hand);},edit:()=>{const o=ED.selObjs()[0];if(o)ED.startEdit(o,null,false);}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b||b.disabled)return;if(e.target.id==='modal')return;const f=A[b.dataset.do];if(f)f(b,e);});
$('#modal').addEventListener('pointerdown',e=>{if(e.target.id==='modal'&&!S.must)UI.close();});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
  if(d.prop&&(t.type!=='checkbox'&&t.tagName!=='SELECT')){const v=d.num?+t.value:t.value;ED.upd([...S.sel],{[d.prop]:v});}
  else if(d.item!==undefined){const i=+d.item;ED.upd([...S.sel][0],q=>{const a=(q.items||[]).slice();while(a.length<=i)a.push('');a[i]=t.value;return{items:a};});}
  else if(d.who)ED.set({who:Object.assign({},S.doc.who,{[d.who]:t.value})});
  else if(d.aname)ED.set({plan:S.doc.plan.map(a=>a.id===d.aname?Object.assign({},a,{name:t.value}):a)});
  else if(d.pen==='w'){S.pen.w=+t.value;$('#pwv').innerHTML=UI.art([{c:WP.parse('M4 10H176'),f:null,s:'#000',w:S.pen.w}],180,20,180,20,0);}else if(d.pen==='eraser'){S.pen.eraser=+t.value;}
  else if(t.id==='stq'){S.q=t.value;UI.stl();}
  else if(t.id==='wtitle')ED.set({title:t.value});});
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset;
  if(d.prop){if(t.type==='checkbox'){ED.upd([...S.sel],{[d.prop]:t.checked});ED.commit();if(d.prop==='h12'&&S.panel==='plan')UI.panel();}else if(t.tagName==='SELECT'){if(/font/i.test(d.prop))await WP.loadFont(t.value).catch(()=>UI.toast('글꼴을 못 불러왔어요.'));ED.upd([...S.sel],{[d.prop]:t.value});ED.commit();if(d.prop==='kind'||d.prop==='deco')UI.insp(true);}else ED.commit();}
  else if(d.item!==undefined||d.who||t.id==='wtitle')ED.commit();else if(d.aname)ED.commit();
  else if(d.field){const o=ED.selObjs()[0];ED.upd(o.id,{fields:Object.assign({grade:1,cls:1,num:1,name:1},o.fields,{[d.field]:t.checked?1:0})});ED.commit();UI.insp(true);}
  else if(d.as)UI.setTime(d.as,+t.value,+document.querySelector(`[data-ae="${d.as}"]`).value,'s');else if(d.ae)UI.setTime(d.ae,+document.querySelector(`[data-as="${d.ae}"]`).value,+t.value,'e');
  else if(d.pen==='fix')S.pen.fix=t.checked;});
const typing=()=>{const a=document.activeElement;return a&&(a.tagName==='TEXTAREA'||a.tagName==='SELECT'||(a.tagName==='INPUT'&&!['range','checkbox','file'].includes(a.type)));};
document.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;const m=!$('#modal').hidden;if(m){if(e.key==='Escape'&&!S.must)UI.close();if(e.key==='Enter'&&e.target.id==='ownact')A.actown();if(e.key==='Tab'){const L=[...$('#modal').querySelectorAll('button,input,select,textarea')].filter(x=>!x.disabled);if(L.length){const f=L[0],l=L[L.length-1];if(e.shiftKey&&document.activeElement===f){e.preventDefault();l.focus();}else if(!e.shiftKey&&document.activeElement===l){e.preventDefault();f.focus();}}}return;}
  if(typing()){if(e.key==='Escape'||(e.key==='Enter'&&e.target.tagName==='INPUT'))document.activeElement.blur();return;}
  const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase(),go=f=>{e.preventDefault();f();};
  if(c&&!e.altKey){const kk={KeyZ:'z',KeyY:'y',KeyC:'c',KeyV:'v',KeyD:'d',KeyA:'a',KeyG:'g',KeyX:'x',KeyS:'s'}[e.code]||k;
    if(kk==='z')return go(e.shiftKey?ED.redo:ED.undo);if(kk==='y')return go(ED.redo);if(kk==='c'){if(ED.copy())UI.toast('복사했어요.');return;}if(kk==='x')return go(()=>{if(ED.copy())ED.remove();});if(kk==='v')return go(ED.paste);if(kk==='d')return go(ED.dup);if(kk==='s')return go(()=>UI.saveNow().then(()=>UI.toast('저장했어요.')));
    if(kk==='a')return go(()=>{if(S.mode==='select')ED.select(S.doc.objs.filter(o=>!o.lock).map(o=>o.id));});if(kk==='g')return go(e.shiftKey?ED.ungroup:ED.group);if(k==='='||k==='+')return go(A.zoomin);if(k==='-')return go(A.zoomout);if(k==='0')return go(ED.fit);return;}
  if(e.key==='Delete'||e.key==='Backspace')return go(()=>ED.remove());if(e.key==='Escape')return go(()=>S.mode==='draw'?A.enddraw():ED.select([]));
  if(e.key.startsWith('Arrow')&&S.sel.size&&!(document.activeElement&&document.activeElement.type==='range')){const n=e.shiftKey?20:2;return go(()=>ED.nudge(e.key==='ArrowLeft'?-n:e.key==='ArrowRight'?n:0,e.key==='ArrowUp'?-n:e.key==='ArrowDown'?n:0));}
  if(e.key==='Enter'&&S.sel.size===1&&(document.activeElement===document.body||!document.activeElement))return go(A.edit);
  if(e.code==='Space'&&(document.activeElement===document.body||!document.activeElement)){S.space=true;$('#stage').classList.add('hand');e.preventDefault();}});
document.addEventListener('keyup',e=>{if(e.code==='Space'){S.space=false;$('#stage').classList.toggle('hand',!!S.hand);}});
/* 스티커를 끌어다 종이에 놓기 */
let dg=null;document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-drag]');UI._drag=false;if(b&&e.button===0)dg={id:b.dataset.drag,x:e.clientX,y:e.clientY,el:null,touch:e.pointerType==='touch'};});
document.addEventListener('pointermove',e=>{if(!dg)return;if(!dg.el){const dx=e.clientX-dg.x,dy=e.clientY-dg.y;if(Math.hypot(dx,dy)<10)return;dg.el=document.createElement('div');dg.el.style.cssText='position:fixed;pointer-events:none;z-index:50;width:86px;height:86px;margin:-43px 0 0 -43px';dg.el.innerHTML=UI.ico(dg.id,86);document.body.appendChild(dg.el);UI._drag=true;}dg.el.style.left=e.clientX+'px';dg.el.style.top=e.clientY+'px';e.preventDefault();},{passive:false});
const drop=e=>{if(!dg)return;const d=dg;dg=null;if(d.el){d.el.remove();const r=$('#stagewrap').getBoundingClientRect();if(e.type==='pointerup'&&e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom){const p=ED.pt(e);UI.addSt(d.id,p.x,p.y);}setTimeout(()=>UI._drag=false,0);}};document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
/* 펜을 쓰는 동안 손바닥이 버튼을 누르지 않게 한다 */
addEventListener('click',e=>{if(e.pointerType==='touch'&&(S.penDown||performance.now()-(S.penT||-1e9)<700)){e.stopPropagation();e.preventDefault();}},true);addEventListener('pointerdown',e=>{if(e.pointerType==='pen')S.penT=performance.now();},true);
document.addEventListener('dragstart',e=>e.preventDefault());
/* 입력칸을 벗어나며 버튼을 누를 때, 다시 그리기가 클릭을 가로채지 않도록 손을 뗀 뒤로 미룬다 */
let pd=false,pend=false;const again=()=>{if(pd){pend=true;return;}clearTimeout(UI._ag);UI._ag=setTimeout(()=>{if(pd){pend=true;return;}const a=document.activeElement,t=typing();if(['plan','draw','mine','bg'].includes(S.panel)&&$('#modal').hidden&&!(t&&$('#panel').contains(a)))UI.panel();if(!(t&&$('#insp').contains(a)))UI.insp();},0);};UI.again=again;
addEventListener('pointerdown',()=>{pd=true;},true);for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{pd=false;if(pend){pend=false;setTimeout(again,30);}},true);
/* ---------- 편집기 소식 받기 ---------- */
let fk='';const fb=()=>{const el=$('#floatbar'),b=S.mode==='select'&&ED.selBox();if(!b||S.showSafe){el.hidden=true;return;}
  const k=[...S.sel].join()+S.more;const rd=ED.selObjs().every(o=>ED.built(o.id));if(fb.d!==S.doc.objs||fk!==k||!fb.r){fb.d=S.doc.objs;fk=k;fb.r=rd;const h=UI.barHTML();if(fb.h!==h){fb.h=h;el.innerHTML=h;}}
  el.hidden=false;const w=$('#stagewrap').getBoundingClientRect(),s=$('#svg').getBoundingClientRect(),L=ED.selObjs(),u=b.one?ED.aabb(b.one):ED.union(L),x=s.left-w.left+(u.x+u.w/2)*S.zoom,y0=s.top-w.top+u.y*S.zoom,y1=y0+u.h*S.zoom,W=el.offsetWidth,H=el.offsetHeight,left=v=>Math.max(6,Math.min(w.width-W-6,v));
  // 그림을 가리지 않는 곳: 아래 → 위(돌리기 점 위) → 오른쪽 → 왼쪽 → 맨 아래
  let X=left(x-W/2),Y;if(y1+26+H<w.height-62)Y=y1+26;else if(y0-70-H>4)Y=y0-70-H;else{const r=x+u.w*S.zoom/2+30,l=x-u.w*S.zoom/2-30-W;Y=Math.max(8,Math.min(w.height-H-66,(y0+y1)/2-H/2));X=r+W<w.width-4?r:l>4?l:X;if(X===left(x-W/2))Y=w.height-H-62;}el.style.left=X+'px';el.style.top=Y+'px';};
ED.on(w=>{if(w==='ov'){fb();return;}if(w==='zoom'){$('#zoomv').textContent=Math.round(S.zoom*100)+'%';const st=$('#stage');$('#bHand').hidden=1188*S.zoom<st.clientHeight-40&&840*S.zoom<st.clientWidth-20;if($('#bHand').hidden&&S.hand)A.hand();return;}
  if(w==='commit'){$('#bUndo').disabled=S.hi<=0;$('#bRedo').disabled=S.hi>=S.hist.length-1;if(S.wid)touch();if(S.lastPlan&&S.lastPlan!==S.doc.plan)S.touched.plan=true;S.lastPlan=S.doc.plan;again();return;}
  if(w==='load'){$('#bUndo').disabled=$('#bRedo').disabled=true;S.lastPlan=S.doc.plan;return;}
  if(w==='sel'){UI.insp();return;}
  if(w==='mode'){const d=$('#drawbar');d.hidden=S.mode!=='draw';d.innerHTML='<button data-do="enddraw">다 그렸어요</button>';return;}
  if(w==='locked'){UI.toast('고정되어 있어요.','고정 풀기',()=>ED.lock(0));return;}
  if(w==='lockdel'){UI.toast('고정되어 있어요.','그래도 지우기',()=>ED.remove(true));return;}
  if(w==='out'){const o=ED.selObjs()[0];if(o&&UI.check().some(c=>c.id===o.id&&c.fix))UI.toast('가장자리가 잘려요.','안으로 넣기',()=>{ED.selObjs().forEach(q=>ED.upd(q.id,ED.clampPos(q)));ED.commit();});return;}
  if(w.startsWith('time:')){const [t,x,y]=w.slice(5).split('|'),el=$('#timetip');el.hidden=!t;if(t){el.textContent=t;el.style.left=x+'px';el.style.top=y+'px';}}});
addEventListener('error',e=>{if(e.message&&!/ResizeObserver/.test(e.message)){rescue();UI.toast('문제가 생겼어요. 새로고침해요.');}});
/* ---------- 시작 ---------- */
(async()=>{/* 주소 끝에 ?grade=2 를 붙이면 그 학년으로 열린다 */const gr=(/[?&]grade=([1-6])(?!\d)/.exec(location.search)||[])[1];S.grade=gr||'';S.band=gr?(gr<3?'1':gr<5?'3':'5'):['1','3','5'].includes(ST.ls('band'))?ST.ls('band'):'3';ED.init();mark('');UI.rail();UI.insp(true);ED.fit();
  const r=ST.ls('rescue');if(r&&r.doc){const w=await ST.get(r.id);if(!w||w.time<r.time)await ST.put({id:r.id,time:r.time,doc:r.doc,thumb:w?w.thumb:''});ST.ls('rescue',null);}
  const last=session(),w=last?await ST.get(last):null;if(!w)UI.gallery(true); // 글꼴을 받는 동안에도 첫 화면을 먼저 보여 준다
  try{await Promise.all(['hanbit','round'].map(WP.loadFont));}catch(e){mark('글꼴 없음');UI.toast('글꼴을 못 불러왔어요. 새로고침해요.');}
  const lg=WP.textArt({text:'방학 계획표 만들기',font:'hanbit',size:40,style:'solid'});$('#logo').innerHTML=UI.art(lg.nodes.map(n=>Object.assign({},n,{f:'#fff',s:null})),lg.w,lg.h,lg.w*.72,lg.h*.72,2);
  if(w)try{const d=ST.clean(w);await WP.ready(d).catch(()=>{});start(d,last);return;}catch(e){console.warn(e);UI.gallery(true);}
  if(!S.wid)UI.panel();})();
})();
