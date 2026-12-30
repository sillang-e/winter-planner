/* 왼쪽 도구 상자: 메뉴 7개. 한 번에 적게 보여 주고 나머지는 ‘더 보기’에 둔다. */
(function(){
'use strict';const WP=window.WP,S=WP.S,ED=WP.ED,ST=WP.store,$=s=>document.querySelector(s),UI=WP.UI={A:{}},A=UI.A;
const esc=UI.esc=t=>String(t===undefined||t===null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COL=['#F2B63E','#7FC1B4','#E88A78','#9CC7DE','#C9B3DE','#F3D98B','#A9D08E','#F0A9B8'];
/* 메뉴 그림: 스티커 선화에 색을 입혀 쓴다 */
const ico=UI.ico=(id,s=34,color)=>{const st=WP.art(id);if(!st)return'';const b=st.box,k=s/Math.max(b.w,b.h),w=b.w*k,h=b.h*k,n=WP.placeArt(st.nodes,b,(s-w)/2,(s-h)/2,w,h,false,Math.max(1,s*.036));if(color){let i=0;for(const q of n)if(q.f==='#fff'&&q.s){i++;if(i%3!==0)q.f=color;}}return`<svg viewBox="-1 -1 ${s+2} ${s+2}" stroke-linecap="round" stroke-linejoin="round">${WP.toSVG(n)}</svg>`;};
const art=UI.art=(nodes,w,h,pw,ph,pad=3)=>`<svg width="${pw}" height="${ph}" viewBox="${-pad} ${-pad} ${w+2*pad} ${h+2*pad}" stroke-linecap="round" stroke-linejoin="round">${WP.toSVG(nodes)}</svg>`;
const MENU=[['tpl','도안','house','#F2B63E'],['plan','시간','alarm','#E88A78'],['text','글','pencil','#F3D98B'],['stk','스티커','snowman','#BFE0EA'],['draw','그리기','paint','#A9D08E'],['bg','테두리','photoframe','#C9B3DE'],['mine','저장','schoolbag','#E88A78']];
UI.rail=()=>{$('#rail').innerHTML=MENU.map(([k,n,i,c])=>`<button data-do="menu" data-v="${k}" class="${S.panel===k?'on':''}" aria-pressed="${S.panel===k}">${ico(i,40,c)}<span>${n}</span></button>`).join('');};
A.menu=e=>UI.open(e.dataset.v);
UI.open=k=>{const was=S.panel;S.panel=k;S.more=null;S.fold={};if(k==='draw'&&S.mode!=='draw')ED.mode('draw');else if(k!=='draw'&&S.mode==='draw')ED.mode('select');UI.rail();UI.panel();UI.insp(true);if(was!==k)$('#panel').scrollTop=0;};
UI.panel=()=>{const f=P[S.panel];if(f){const y=$('#panel').scrollTop;$('#panel').innerHTML=f();$('#panel').scrollTop=y;after[S.panel]&&after[S.panel]();}};
const P={},after={};S.fold={};
/* 먼저 보여 줄 것만 내고, 나머지는 ‘더 보기’를 눌러야 나온다 */
const fold=UI.fold=(k,html)=>S.fold[k]?html():`<button class="btn more" data-do="fold" data-v="${k}">더 보기</button>`;
A.fold=e=>{S.fold[e.dataset.v]=1;UI.panel();UI.insp(true);};
const tabs=(k,L)=>`<div class="tabs">${L.map(([v,n])=>`<button class="${(S[k]||L[0][0])===v?'on':''}" data-do="tab" data-k="${k}" data-v="${v}">${n}</button>`).join('')}</div>`;A.tab=e=>{S[e.dataset.k]=e.dataset.v;S.fold={};UI.panel();$('#panel').scrollTop=0;};
/* ---------- 도안 ---------- */
const thumbs={};/* 첫 화면에서는 고른 학년, 작품을 만드는 동안에는 그 작품의 학년 */
UI.band=()=>$('#galw')?S.band||'3':S.doc.band||'3';const H12=()=>S.doc.objs.some(o=>o.h12);
UI.thumb=async t=>{const B=UI.band(),K=t.id+B;if(thumbs[K])return thumbs[K];await Promise.all(WP.templateFonts.map(WP.loadFont));const d=WP.blankDoc();d.plan=WP.plan.sample(B);d.objs=WP.forBand(WP.makeTemplate(t.id),B);return thumbs[K]=WP.makeCanvas(WP.pageNodes(d),360).toDataURL('image/png');};
const thumbImg=t=>`<img data-thumb="${t.id}" alt="${esc(t.name)} 미리보기" ${thumbs[t.id+UI.band()]?`src="${thumbs[t.id+UI.band()]}"`:''}>`;
UI.fillThumbs=async()=>{for(const im of document.querySelectorAll('img[data-thumb]:not([src])')){const t=WP.templates.find(x=>x.id===im.dataset.thumb);try{const u=await UI.thumb(t);document.querySelectorAll(`img[data-thumb="${t.id}"]`).forEach(x=>x.src=u);}catch(e){console.error(e);}await new Promise(r=>setTimeout(r));}};
const tc=t=>`<button class="cell tplthumb ${S.doc.template===t.id?'on':''}" data-do="tpl" data-v="${t.id}">${thumbImg(t)}<span>${t.name}</span></button>`;
const gb=(d,g)=>`<div class="tabs small">${WP.tplGroups.map(k=>`<button class="${(g||'전체')===k?'on':''}" data-do="${d}" data-v="${k}">${k}</button>`).join('')}</div>`;UI.groupBar=gb;
P.tpl=()=>{const L=WP.tplIn(S.tg||'전체'),n=S.fold.tpl||L.length<=10?99:10;return`<h2>도안</h2>${gb('tgrp',S.tg)}<div class="grid2">${L.slice(0,n).map(tc).join('')}</div>${n>10?'':fold('tpl',()=>'')}`;};A.tgrp=e=>{S.tg=e.dataset.v;S.fold={};UI.panel();$('#panel').scrollTop=0;};after.tpl=UI.fillThumbs;
const userAdded=()=>S.doc.objs.filter(o=>!o.tpl&&(o.u||o.type==='draw')&&!o.role);
A.tpl=e=>{const id=e.dataset.v,mine=userAdded();if(!mine.length)return UI.applyTpl(id,true);
  UI.dialog(`<h2>내가 붙인 그림도 옮길까요?</h2><div class="grid2" style="margin-top:14px"><button class="big" data-do="tplgo" data-v="${id}" data-k="1">옮기기</button><button class="btn" data-do="tplgo" data-v="${id}" data-k="0">빼기</button></div>`,'width:min(420px,100%)');};
A.tplgo=e=>{UI.close();UI.applyTpl(e.dataset.v,e.dataset.k==='1');};
const filled=o=>o.ink||o.body||(o.items||[]).some(Boolean)||!o.tpl;
/* 도안을 바꿔도 학생이 쓴 내용은 새 도안의 같은 자리로 옮긴다 */
UI.carry=(old,id,keep)=>{const objs=WP.forBand(WP.makeTemplate(id),old.band),os=old.objs;
  const ot=os.find(o=>o.role==='title'),nt=objs.find(o=>o.role==='title');if(ot&&nt&&!ot.tpl&&ot.text&&ot.text!==WP.titleOf(old.template)){nt.text=ot.text;delete nt.tpl;WP.fitText(nt,nt.fitW||560);const mx=(nt.fitW||560)*.2;if(nt.h>mx+60)WP.fitText(nt,nt.w*(mx+60)/nt.h);}
  const om=os.filter(o=>o.role==='memo'&&filled(o)),nm=objs.filter(o=>o.role==='memo'),rest=[];
  om.forEach((o,i)=>{const n=nm[i];if(n){for(const k of['title','body','items','count','kind','mode','to','from','rule','ink'])if(o[k]!==undefined)n[k]=o[k];delete n.tpl;}else rest.push(Object.assign({},o,{id:WP.newId(),u:1,tpl:undefined,x:420,y:1000-rest.length*30}));});
  const oc=os.find(WP.isPlan),nc=objs.find(WP.isPlan),inks=Object.assign({},old.inks);if(oc&&nc)for(const k of['labels','icons','lines','ym','h12'])if(oc[k]!==undefined)nc[k]=oc[k];
  for(const o of os)if(o.type==='plan'&&WP.forms[o.form].cell){if(o.ink)inks[WP.inkKey(o)]=o.ink;else delete inks[WP.inkKey(o)];}for(const o of objs)if(o.type==='plan'&&inks[WP.inkKey(o)])o.ink=inks[WP.inkKey(o)];
  const add=keep?os.filter(o=>!o.tpl&&(o.u||o.type==='draw')&&!o.role).map(o=>Object.assign({},o)):[];
  return Object.assign({},old,{template:id,inks,objs:objs.concat(rest,add)});};
WP.titleOf=id=>{const L=WP.makeTemplate(id),t=L.find(o=>o.role==='title');return t?t.text:'';};
UI.applyTpl=async(id,keep)=>{UI.busy(true);try{await Promise.all(WP.templateFonts.map(WP.loadFont));}finally{UI.busy(false);}
  if(S.mode==='draw')ED.mode('select');S.sel.clear();S.cur=null;S.doc=UI.carry(S.doc,id,keep);ED.render();ED.commit();UI.panel();UI.insp(true);UI.toast('도안을 바꿨어요.','되돌리기',ED.undo);};
/* ---------- 시간 ---------- */
const KC={sleep:['잠','#8FB8DE'],study:['공부','#F2B63E'],move:['운동','#8CC48A'],free:['노는 시간','#EE9A88'],etc:['나머지','#C9B9A0']},kc=n=>KC[WP.kindOf(n)][1];
const times=(cur,h=H12())=>Array.from({length:48},(_,i)=>`<option value="${i}" ${i===cur?'selected':''}>${WP.plan.fmt(i,h)}</option>`).join('');
P.plan=()=>{const pl=S.doc.plan,gaps=WP.plan.gaps(pl),full=pl.reduce((a,x)=>a+x.n,0);
  const rows=pl.map(a=>({s:a.s,a})).concat(pl.length?gaps.map(g=>({s:g.s,g})):[]).sort((x,y)=>x.s-y.s),r=WP.review(pl);
  if(!S.doc.objs.some(WP.isDay))return`<h2>시간</h2><p class="hint">하루 계획표를 골라요.</p><div class="grid2">${['circle',...Object.keys(WP.forms).filter(k=>!WP.forms[k].cell)].map(k=>`<button class="cell" style="height:104px" data-do="addday" data-v="${k}">${UI.formPic(k)}<span>${k==='circle'?'동그라미':WP.forms[k].n}</span></button>`).join('')}</div>`;
  return`<h2>시간</h2><button class="big" data-do="actadd">할 일 넣기</button>
  ${rows.map(({a,g})=>g?`<button class="act gapact acth" data-do="gapfill" data-s="${g.s}" data-n="${g.n}"><span><b>빈 시간</b><small>${WP.plan.range(g.s,g.s+g.n,H12())}</small></span><em>${WP.plan.dur(g.n)}</em></button>`:actRow(a)).join('')}
  ${pl.length?`<h3>모두 더하면</h3><div class="rev">${Object.entries(KC).map(([k,[n,c]])=>r[k]?`<span>${n}</span><i style="width:${r[k]/48*100}%;background:${c}"></i><span>${WP.plan.dur(r[k])}</span>`:'').join('')}${full<48?`<span>빈 시간</span><i style="width:${(48-full)/48*100}%;background:#ddd"></i><span>${WP.plan.dur(48-full)}</span>`:''}</div>`:''}
  <div class="grid2" style="margin-top:14px"><button class="btn" data-do="sample">예시 넣기</button><button class="btn" data-do="planclear" ${pl.length?'':'disabled'}>모두 비우기</button></div>`;};
function actRow(a){const op=S.act===a.id,L=iconList(),n=S.fold.ic?L.length:9;return`<div class="act ${op?'open':''}" data-act="${a.id}"><button class="acth" data-do="act" data-v="${a.id}" aria-expanded="${op}"><span style="display:contents">${(a.icon?ico(a.icon,34):'<svg></svg>').replace('<svg','<svg style="background:'+kc(a.name)+'55"')}</span><span class="grow"><b>${esc(a.name)||'이름 없음'}</b><small>${WP.plan.range(a.s,a.s+a.n,H12())}</small></span><em>${WP.plan.dur(a.n)}</em></button>
  ${op?`<div class="actb"><input type="text" data-aname="${a.id}" value="${esc(a.name)}" maxlength="16" aria-label="할 일">
   <div class="row" style="margin-top:8px;flex-wrap:nowrap"><select data-as="${a.id}" aria-label="시작">${times(a.s)}</select><span>~</span><select data-ae="${a.id}" aria-label="끝">${times(WP.plan.md(a.s+a.n))}</select></div>
   <div class="icons" style="margin-top:10px">${[...new Set([a.icon,...L])].filter(Boolean).slice(0,n).map(i=>`<button data-do="aicon" data-v="${i}" class="${a.icon===i?'on':''}" aria-label="${WP.stk[i].name}">${ico(i,36)}</button>`).join('')}<button data-do="aicon" data-v="" class="${a.icon?'':'on'}">없음</button>${S.fold.ic?'':'<button data-do="fold" data-v="ic">더</button>'}</div>
   <div class="grid3" style="margin-top:10px"><button class="btn" data-do="asplit" ${a.n<2?'disabled':''}>나누기</button><button class="btn" data-do="amerge">합치기</button><button class="btn red" data-do="adel">지우기</button></div></div>`:''}</div>`;}
const iconList=n=>{const base=[...new Set(WP.acts.map(a=>a[1]))],ex=['cat','robot','guitar','bicycle','skate','sled','dishes','soap','toothbrush','computer','phone','popcorn','cookie','badminton','basketball','swim','taekwondo','library','calendar','tshirt'];return base.concat(ex.filter(x=>!base.includes(x)));};
const plan=(pl,o)=>{ED.set({plan:pl});ED.commit();UI.panel();if(o)$(`[data-act="${o}"]`)?.scrollIntoView({block:'nearest'});};
const lostMsg=l=>{if(l.length)UI.toast(`‘${l.map(x=>x.name).join(', ')}’ 시간이 덮였어요.`,'되돌리기',ED.undo);};
A.act=e=>{S.act=S.act===e.dataset.v?null:e.dataset.v;S.fold.ic=0;UI.panel();};
A.sample=()=>{const go=()=>{S.act=null;plan(WP.plan.sample(S.doc.band));UI.close();};S.doc.plan.length?UI.confirm('예시로 바꿀까요?','지금 쓴 시간은 사라져요.','바꾸기',go):go();};
A.planclear=()=>{S.act=null;plan([]);UI.toast('비웠어요.','되돌리기',ED.undo);};
A.actadd=()=>pickAct();A.gapfill=e=>pickAct(+e.dataset.s,+e.dataset.n);
const acts=L=>L.map(([a,i])=>`<button class="cell" style="height:88px" data-do="actpick" data-v="${a}" data-i="${i}">${ico(i,46).replace('<svg','<svg width="48" height="48"')}<span>${a}</span></button>`).join('');
function pickAct(s,n){UI.pick={s,n};UI.dialog(`<div class="row" style="flex-wrap:nowrap;margin-bottom:12px"><h2 style="margin:0">할 일</h2><span class="grow"></span><button class="x" data-do="close" aria-label="닫기">×</button></div><div class="grid4" id="acts">${acts(WP.acts.slice(0,12))}</div><button class="btn more" data-do="actmore">더 보기</button><div class="row" style="flex-wrap:nowrap;margin-top:12px"><input type="text" id="ownact" maxlength="16" placeholder="직접 쓰기" class="grow"><button class="btn on" data-do="actown">넣기</button></div>`,'width:min(620px,100%)');}
A.actmore=e=>{$('#acts').innerHTML=acts(WP.acts);e.remove();};
const addAct=(name,icon)=>{const {s,n}=UI.pick||{},pl=S.doc.plan;let a={id:WP.plan.uid(),name,icon};
  if(s!==undefined){a.s=s;a.n=Math.min(n,/잠/.test(name)?20:n<=4?n:2);}else{const g=WP.plan.gaps(pl).sort((x,y)=>y.n-x.n)[0];if(g){a.s=g.s;a.n=Math.min(g.n,/잠/.test(name)?20:2);if(g.n===48){a.s=/잠/.test(name)?42:16;}}else{const L=pl.filter(x=>WP.kindOf(x.name)!=='sleep').sort((x,y)=>y.n-x.n)[0]||pl[0];a.n=Math.max(1,Math.min(2,L.n>>1));a.s=WP.plan.md(L.s+L.n-a.n);UI.toast(`‘${L.name}’ 시간을 나눠 넣었어요.`);}}
  const r=WP.plan.put(pl,a);S.act=a.id;UI.close();plan(r.acts,a.id);lostMsg(r.lost);};
A.actpick=e=>addAct(e.dataset.v,e.dataset.i);A.actown=()=>{const v=$('#ownact').value.trim();if(!v){$('#ownact').focus();return;}const nm=WP.stickers.find(k=>k.name.length>1&&v.replace(/ /g,'').includes(k.name.replace(/ /g,''))),m=WP.acts.find(a=>v.includes(a[0].replace(/ .*/,''))),t=WP.stickers.find(k=>(k.name+' '+k.tags).split(' ').some(w=>w.length>1&&v.includes(w)));addAct(v,nm?nm.id:m?m[1]:t?t.id:'bigstar');};
const cur=()=>S.doc.plan.find(a=>a.id===S.act),setA=p=>{const a=cur();if(!a)return;ED.set({plan:S.doc.plan.map(x=>x===a?Object.assign({},x,p):x)});};
A.aicon=e=>{setA({icon:e.dataset.v});ED.commit();UI.panel();};A.adel=()=>{const a=cur();S.act=null;plan(WP.plan.del(S.doc.plan,a.id));UI.toast(`지웠어요.`,'되돌리기',ED.undo);};
A.asplit=()=>{const a=cur(),h=Math.ceil(a.n/2),b=Object.assign({},a,{id:WP.plan.uid(),s:WP.plan.md(a.s+h),n:a.n-h});plan(WP.plan.sort(S.doc.plan.map(x=>x===a?Object.assign({},a,{n:h}):x).concat([b])),a.id);};
A.amerge=()=>{const pl=WP.plan.sort(S.doc.plan),a=cur(),b=pl[(pl.indexOf(a)+1)%pl.length];if(b===a||WP.plan.md(b.s)!==WP.plan.md(a.s+a.n))return UI.toast('뒤에 붙은 할 일이 없어요.');plan(pl.filter(x=>x!==b).map(x=>x===a?Object.assign({},a,{n:a.n+b.n}):x),a.id);};
/* 시작을 멀리 옮기면 끝 시간도 함께 옮겨서 하루를 통째로 덮어쓰지 않게 한다 */
UI.setTime=(id,s,e,ch)=>{const a=S.doc.plan.find(x=>x.id===id);let n=WP.plan.md(e-s)||48;if(ch==='s'&&n>a.n+8)n=a.n;if(ch==='e'&&n>30&&a.n<=16){n=a.n;s=WP.plan.md(e-n);}const r=WP.plan.put(S.doc.plan,Object.assign({},a,{s,n}));plan(r.acts,id);lostMsg(r.lost);};
A.addday=e=>{const k=e.dataset.v,c=S.doc.objs.find(WP.isPlan);if(c){ED.select([c.id]);UI.A.form(e);UI.panel();return;}if(k==='circle')return A.addclock();ED.add({type:'plan',role:'clock',h12:S.doc.band==='1',form:k,x:420,y:560,w:480,h:560});UI.panel();};
A.addclock=()=>{const w=560;ED.add({type:'clock',h12:S.doc.band==='1',role:'clock',face:'classic',x:420,y:540,w,h:WP.clockBox('classic',w).h});};
/* ---------- 글: 칸과 글자 ---------- */
const TX=[['색칠 글자',{font:'hanbit',style:'outline',size:80,ow:2.2}],['검정 글자',{font:'round',style:'solid',size:58}],['손글씨',{font:'hand',style:'solid',size:40}],['휜 글자',{font:'mong',style:'outline',size:70,curve:'arc',bend:45,ow:2}],['풍선 글자',{font:'mong',style:'balloon',size:78,ow:2.4}],['두 겹 글자',{font:'hanbit',style:'double',size:72,ow:2.6}],['입체 글자',{font:'eraser',style:'block',size:74,ow:2.6}],['물결 글자',{font:'clear',style:'outline',size:70,curve:'wave',bend:45,ow:2}],['리본 글자',{font:'round',style:'outline',size:52,deco:'ribbon',ow:2}],['말풍선 글자',{font:'kid',style:'solid',size:38,deco:'bubble'}],['게임 글자',{font:'pixel',style:'outline',size:60,ow:2.4}]];
const kindCell=([k,n])=>{const o={type:'memo',kind:k,shape:{bubble:'bubble',letter:'letter',blank:'sticky',title:'ribbon',free:'none'}[k]||'round',w:210,h:k==='title'?70:130,title:'제목',titleSize:30,items:[],count:3};if(k==='free'){o.body='글';o.size=34;}return`<button class="cell" style="height:104px" data-do="addmemo" data-v="${k}">${art(WP.memoArt(o).nodes,210,k==='title'?70:130,108,68)}<span>${n}</span></button>`;};
const txCell=([n,o],i)=>{const r=WP.textArt(Object.assign({text:'겨울'},o,{size:60,ow:2.4}));return`<button class="cell" style="height:104px" data-do="addtext" data-v="${i}">${art(r.nodes,r.w,r.h,112,58)}<span>${n}</span></button>`;};
P.text=()=>{const m=(S.tt||'memo')==='memo',t=S.mt===undefined?'목표':S.mt;return`<h2>글</h2>${tabs('tt',[['memo','칸'],['text','글자']])}${m?`<div class="grid2 pick">${WP.memoIdeas.map(v=>`<button class="btn ${t===v?'on':''}" data-do="midea" data-v="${v}">${v}</button>`).join('')}<button class="btn wide ${t===''?'on':''}" data-do="midea" data-v="">직접 쓰기</button></div><div class="grid2" style="margin-top:14px">${WP.memoKinds.slice(0,S.fold.mk?99:4).map(kindCell).join('')}</div>${S.fold.mk?'':fold('mk',()=>'')}<button class="btn wide" style="margin-top:8px" data-do="addname">이름 칸</button>`:`<div class="grid2">${TX.slice(0,S.fold.tx?99:4).map(txCell).join('')}</div>${S.fold.tx?'':fold('tx',()=>'')}`}`;};
A.midea=e=>{S.mt=e.dataset.v;UI.panel();};
A.addtext=async e=>{const o=Object.assign({},TX[e.dataset.v][1]);await WP.loadFont(o.font);const big=o.style!=='solid'||o.size>55,p=ED.spot();const n=Object.assign({type:'text',text:'글자',x:big?420:p.x,y:p.y},o);ED.add(n);ED.renderNow();ED.startEdit(ED.get(n.id),null);};
A.addmemo=e=>{const k=e.dataset.v,t=S.mt===undefined?'목표':S.mt,w=300,h=k==='title'?84:k==='letter'?250:200,p=freeSpot(w,h)||ED.spot(),n={type:'memo',role:'memo',kind:k,shape:{bubble:'bubble',letter:'letter',blank:'sticky',title:'ribbon',free:'none'}[k]||'round',title:t,items:[],body:'',count:3,mode:'all',titleSize:26,x:p.x,y:p.y,w,h};ED.add(n);if(!t&&k!=='blank'&&k!=='free'){ED.renderNow();ED.startEdit(ED.get(n.id),null);}};
A.addname=()=>{const p=ED.spot();ED.add({type:'name',role:'name',style:'tag',x:420,y:p.y,w:470,h:56});};
/* ---------- 스티커: 8묶음, 한 번에 9개 ---------- */
const GR=[['겨울',['winter']],['동물',['animal']],['사람',['people']],['음식',['food']],['놀이',['sports','music','vehicle']],['생활',['study','daily']],['게임·우주',['game','space']],['꾸미기',['deco','nature']]];
const favs=()=>ST.ls('fav')||[],rec=()=>ST.ls('rec')||[];S.cat='겨울';S.q='';S.pg=0;
const cho=t=>[...t].map(c=>{const n=c.charCodeAt(0)-0xAC00;return n>=0&&n<11172?'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(n/588)]:c;}).join('');
UI.search=q=>{q=q.trim().replace(/\s+/g,' ');if(!q)return[];const w=q.split(' '),jam=/^[ㄱ-ㅎ]+$/;return WP.stickers.filter(s=>w.every(x=>jam.test(x)?cho(s.name).includes(x):(s.name+' '+s.tags+' '+WP.cats.find(c=>c.id===s.cat).name).includes(x))).sort((a,b)=>b.name.startsWith(q)-a.name.startsWith(q));};
const svgC={},stSvg=id=>svgC[id]||(svgC[id]=ico(id,76));
const stBtn=id=>`<button class="cell st" data-do="addst" data-drag="${id}" data-v="${id}">${stSvg(id)}<small>${WP.stk[id].name}</small></button>`;
const shBtn=k=>{const v=WP.shapes[k],[w,h]=v.s||[150,150];return`<button class="cell st" data-do="addshape" data-v="${k}">${art(WP.shapeArt(k,w,h,5),w,h,74,60,4)}<small>${v.n}</small></button>`;};
const myBtn=m=>{const o=m.o,r=WP.build(Object.assign({},o,{x:0,y:0}),S.doc),k=Math.min(74/o.w,62/o.h);return`<button class="cell st" data-do="addmy" data-v="${esc(m.id)}">${art(r.nodes,o.w,o.h,o.w*k,o.h*k,2)}<small>${esc(m.name)}</small></button>`;};
const listOf=()=>{const c=S.cat;if(c==='도형')return Object.keys(WP.shapes).filter(k=>k!=='fparch').map(k=>()=>shBtn(k));if(c==='내 그림')return S.doc.mine.map(m=>()=>myBtn(m));const ids=c==='찾기'?UI.search(S.q).map(s=>s.id):c==='최근'?rec():c==='찜'?favs():c==='추천'?UI.reco():WP.stickers.filter(s=>GR.find(g=>g[0]===c)[1].includes(s.cat)).map(s=>s.id);return ids.filter(i=>WP.stk[i]).map(i=>()=>stBtn(i));};
const PG=9,stPage=()=>{const L=listOf(),n=Math.max(1,Math.ceil(L.length/PG));S.pg=Math.min(S.pg,n-1);const nil={'찾기':S.q?'그림이 없어요.':'','내 그림':'그리기에서 만들어요.','찜':'아직 없어요.','최근':'아직 없어요.'}[S.cat]||'';
  return`${L.length?`<div class="sg">${L.slice(S.pg*PG,S.pg*PG+PG).map(f=>f()).join('')}</div>`:nil?`<p class="hint" style="padding:18px 4px">${nil}</p>`:''}${n>1?`<div class="pager"><button class="btn" data-do="pg" data-v="-1" ${S.pg?'':'disabled'} aria-label="앞쪽">◀</button><b>${S.pg+1} / ${n}</b><button class="btn" data-do="pg" data-v="1" ${S.pg<n-1?'':'disabled'} aria-label="뒤쪽">▶</button></div>`:''}`;};
const catB=c=>`<button class="btn ${S.cat===c?'on':''}" data-do="cat" data-v="${c}">${c}</button>`;
P.stk=()=>`<h2>스티커</h2><div class="cats">${GR.map(g=>catB(g[0])).join('')}${catB('도형')}${catB('내 그림')}${catB('찾기')}<button class="btn ${S.fold.st?'on':''}" data-do="stmore">더 보기</button>${S.fold.st?catB('최근')+catB('찜')+catB('추천')+'<button class="btn" data-do="char">캐릭터</button><button class="btn wide" data-do="deco">자동 꾸미기</button>':''}</div>${S.cat==='찾기'?`<input type="search" id="stq" placeholder="눈사람" value="${esc(S.q)}" aria-label="스티커 찾기" style="margin-bottom:8px">`:''}<div id="stl">${stPage()}</div>`;
UI.stl=()=>{S.pg=0;$('#stl').innerHTML=stPage();};
A.pg=e=>{S.pg+=+e.dataset.v;$('#stl').innerHTML=stPage();};A.stmore=()=>{S.fold.st=S.fold.st?0:1;UI.panel();};
A.cat=e=>{S.cat=e.dataset.v;S.pg=0;S.q='';if(S.cat==='추천')UI.reco(true);UI.panel();if(S.cat==='찾기')$('#stq').focus();};
A.fav=()=>{const v=ED.selObjs()[0].sid,L=favs(),on=L.includes(v);ST.ls('fav',on?L.filter(x=>x!==v):[v,...L]);UI.toast(on?'찜을 풀었어요.':'찜했어요.');UI.insp(true);if(S.panel==='stk')UI.panel();};UI.isFav=id=>favs().includes(id);
/* 빈자리에 맞게 조금씩 줄여 가며 놓을 곳을 찾는다 */
const roomy=(w,h,L)=>{for(const m of L){const k=m/Math.max(w,h),p=freeSpot(w*k,h*k);if(p)return Object.assign(p,{k});}const k=L[0]/Math.max(w,h);return Object.assign(ED.spot(),{k});};
UI.addSt=(id,x,y)=>{const b=WP.art(id).box,p=x===undefined?roomy(b.w,b.h,[118,98,80]):{x,y,k:118/Math.max(b.w,b.h)},k=p.k;ED.add({type:'sticker',sid:id,x:p.x,y:p.y,w:b.w*k,h:b.h*k});ST.ls('rec',[id,...rec().filter(r=>r!==id)].slice(0,18));};
A.addst=e=>{if(UI._drag)return;UI.addSt(e.dataset.v);};
A.addmy=e=>{const m=S.doc.mine.find(x=>x.id===e.dataset.v),p=ED.spot();ED.add(Object.assign({},m.o,{id:WP.newId(),x:p.x,y:p.y}));};
A.addshape=e=>{const k=e.dataset.v,[w,h]=WP.shapes[k].s||[150,150],p=freeSpot(w,h)||ED.spot();ED.add({type:'shape',shape:k,x:p.x,y:p.y,w,h,lw:3,fill:true});};
UI.saveMine=()=>{const L=ED.selObjs();let o;if(L.length&&L.every(q=>q.type==='draw'))o=ED.mergeDraw(L);else if(L.length===1&&L[0].type==='char'){o=Object.assign({},L[0]);}else return UI.toast('내가 그린 그림만 넣을 수 있어요.');for(const k of['id','gid','role','tpl','u','lock','auto'])delete o[k];o.id=WP.newId();o.x=o.y=0;o.rot=0;const n=S.doc.mine.length+1;ED.set({mine:[{id:WP.newId(),name:(o.type==='char'?'내 캐릭터 ':'내 그림 ')+n,o},...S.doc.mine]});ED.commit();S.cat='내 그림';S.pg=0;UI.open('stk');UI.toast('‘내 그림’에 넣었어요.');};A.savemine=UI.saveMine;
/* 빈 곳 찾기: 이미 놓인 요소와 겹치지 않는 자리(시계는 동그라미로 계산) */
function blocks(skip){return S.doc.objs.filter(o=>o.type!=='bg'&&o.type!=='frame'&&!(skip&&skip(o))&&!(o.type==='shape'&&o.w>700)).map(o=>{if(o.type==='clock'){const g=WP.clockGeom(o),e=WP.faces[o.face].ext,p=ED.toPage(o,g.cx,g.cy);const sq=['snowman','globe','cuckoo','medal','planet','bear','cat','compass'].includes(o.face);return sq?{b:ED.aabb(o),c:[p.x,p.y,g.R*1.1],sq}:{c:[p.x,p.y,Math.max(e[2],e[3])/100*g.R]};}return{b:ED.aabb(o)};});}
const hitB=(B,x,y,w,h,m)=>B.some(k=>{const c=k.c&&(()=>{const dx=Math.max(Math.abs(k.c[0]-x)-w/2,0),dy=Math.max(Math.abs(k.c[1]-y)-h/2,0);return Math.hypot(dx,dy)<k.c[2]+m;})();if(c)return true;return k.b&&x-w/2<k.b.x+k.b.w+m&&x+w/2>k.b.x-m&&y-h/2<k.b.y+k.b.h+m&&y+h/2>k.b.y-m;});
function freeSpot(w,h){const B=blocks(),L=[];for(let y=66+h/2;y<1122-h/2;y+=22)for(let x=66+w/2;x<774-w/2;x+=22)if(!hitB(B,x,y,w,h,5))L.push({x,y});return L.length?L[Math.floor(Math.random()*L.length)]:null;}
UI.freeSpot=freeSpot;
const theme=()=>(WP.templates.find(t=>t.id===S.doc.template)||{theme:['겨울','장식']}).theme;
const themed=()=>{const T=theme();return WP.stickers.filter(s=>T.some(t=>s.tags.split(' ').includes(t)||(WP.cats.find(c=>c.id===s.cat).theme||[]).includes(t)));};
const pickN=(L,n)=>{L=L.slice();const o=[];while(o.length<n&&L.length)o.push(L.splice(Math.floor(Math.random()*L.length),1)[0]);return o;};
/* 추천: 도안 주제 + 하루 계획에 적은 활동 + 아직 안 쓴 그림 (정해 둔 규칙으로 고른다) */
UI.reco=re=>{if(S.recoL&&!re&&S.recoT===S.doc.template)return S.recoL;const used=new Set(S.doc.objs.map(o=>o.sid)),pl=S.doc.plan.map(a=>a.icon).filter(i=>i&&!used.has(i));S.recoT=S.doc.template;return S.recoL=[...new Set([...pickN(themed().filter(s=>!used.has(s.id)).map(s=>s.id),4),...pickN(pl,1),...pickN(WP.stickers.filter(s=>!used.has(s.id)).map(s=>s.id),2)])].slice(0,6);};
A.deco=()=>{ // 도안에 원래 있던 스티커와 지난번 자동 꾸미기만 바꾼다. 학생이 놓은 것은 건드리지 않는다
  const T=themed(),used=new Set(),nx=()=>{const c=T.filter(s=>!used.has(s.id)),s=(c.length?c:T)[Math.floor(Math.random()*(c.length||T.length))];used.add(s.id);return s.id;};
  let objs=S.doc.objs.filter(o=>!o.auto).map(o=>{if(!(o.type==='sticker'&&o.tpl))return o;const id=nx(),b=WP.art(id).box,m=Math.max(o.w,o.h),k=m/Math.max(b.w,b.h);const n=Object.assign({},o,{sid:id,w:b.w*k,h:b.h*k,flip:Math.random()<.5,rot:Math.round(Math.random()*16-8)});return Object.assign(n,ED.clampPos(n));});
  const keep=S.doc;S.doc=Object.assign({},keep,{objs});let k=0;for(const size of[104,84,64,64,48,48,40,40]){const id=nx(),b=WP.art(id).box,q=size/Math.max(b.w,b.h),w=b.w*q,h=b.h*q,p=freeSpot(w+4,h+4);if(!p)continue;S.doc=Object.assign({},S.doc,{objs:S.doc.objs.concat([{id:WP.newId(),type:'sticker',sid:id,x:p.x,y:p.y,w,h,rot:Math.round(Math.random()*24-12),flip:Math.random()<.5,auto:1}])});k++;}
  S.sel.clear();ED.render();ED.commit();UI.insp();UI.toast('꾸몄어요.',[['다시',A.deco],['되돌리기',ED.undo]]);};
/* ---------- 그리기 ---------- */
const penSvg=k=>{const t={pen:'pen',thick:'pen',thin:'pen',pencil:'pencil',soft:'pen',curve:'pen'}[k]||k,q=t==='line'||t==='dash'||t==='arrow'?[4,26,56,8]:k==='curve'?[4,24,20,6,40,26,56,8]:[4,22,14,8,24,20,34,10,44,22,56,8];if(k==='erase'||k==='erasel')return ico('eraser',30,'#F0A9B8').replace('<svg','<svg width="32" height="32"');return art(WP.strokeNodes({t,w:{thick:6,thin:1.4,pencil:4}[k]||3,p:q}),60,32,58,32,0);};
P.draw=()=>{const p=S.pen,e=p.tool.startsWith('erase'),o=ED.drawInto(),K=Object.entries(WP.PENS),n=S.fold.pen||K.findIndex(k=>k[0]===p.tool)>5?99:6;return`<h2>그리기</h2><div class="grid3">${K.slice(0,n).map(([k,v])=>`<button class="cell ${p.tool===k?'on':''}" style="height:72px;font-size:13px" data-do="pen" data-v="${k}">${penSvg(k)}<span>${v.n}</span></button>`).join('')}</div>
 ${e?`<label class="f"><span>지우개 크기</span><input type="range" min="5" max="60" value="${p.eraser}" data-pen="eraser"></label>`:`<label class="f"><span>굵기</span><input type="range" min="1" max="16" step=".2" value="${p.w}" data-pen="w"></label><div class="pw" id="pwv">${art([{c:WP.parse('M4 10H176'),f:null,s:'#000',w:p.w}],180,20,180,20,0)}</div>`}
 ${n>6?`<h3>손떨림 줄이기</h3><div class="grid3">${['안 함','조금','많이'].map((n,i)=>`<button class="btn ${p.steady===i?'on':''}" data-do="steady" data-v="${i}">${n}</button>`).join('')}</div>`:fold('pen',()=>'')}
 <div class="grid2" style="margin-top:14px"><button class="btn" data-do="drawmine" ${o?'':'disabled'}>스티커로 만들기</button><button class="btn" data-do="newdraw" ${o?'':'disabled'}>새 그림</button><button class="btn red wide" data-do="cleardraw" ${S.doc.objs.some(q=>q.type==='draw')?'':'disabled'}>그림 모두 지우기</button></div>`;};
A.pen=e=>{S.pen.tool=e.dataset.v;const v=WP.PENS[S.pen.tool];if(v.w)S.pen.w=v.w;if(S.mode!=='draw')ED.mode('draw');UI.panel();};A.steady=e=>{S.pen.steady=+e.dataset.v;UI.panel();};
A.newdraw=()=>{S.cur=null;UI.panel();UI.toast('새 그림을 그려요.');};
A.drawmine=()=>{const id=S.cur;S.cur=null;ED.mode('select');ED.select([id]);UI.saveMine();};
A.enddraw=()=>{const id=S.cur;UI.open('stk');if(id&&ED.get(id))ED.select([id]);};
A.cleardraw=()=>{ED.clear('draw');UI.panel();UI.toast('지웠어요.','되돌리기',ED.undo);};
/* ---------- 테두리와 무늬 ---------- */
const FO=['snow','animal','cloud','double','starmoon','ribbon','pixel','forest','space','diary','candy'];
P.bg=()=>{const f=S.doc.objs.find(o=>o.type==='frame'),b=S.doc.objs.find(o=>o.type==='bg'),fr=(S.bt||'fr')==='fr',ks=fr?FO:Object.keys(WP.bgs),n=S.fold.bg?99:8;return`<h2>테두리</h2>${tabs('bt',[['fr','테두리'],['bg','무늬']])}<div class="grid3"><button class="cell ${(fr?f:b)?'':'on'}" style="height:112px" data-do="${fr?'frame':'bgset'}" data-v="">없음</button>${ks.slice(0,n).map(k=>fr?`<button class="cell ${f&&f.fid===k?'on':''}" style="height:112px" data-do="frame" data-v="${k}">${art(WP.frames[k].draw(300,390),300,390,62,80,3)}<span>${WP.frames[k].name}</span></button>`:`<button class="cell ${b&&b.bid===k?'on':''}" style="height:112px" data-do="bgset" data-v="${k}">${art(WP.bgs[k].draw(250,250),250,250,76,76,0)}<span>${WP.bgs[k].name}</span></button>`).join('')}</div>${ks.length>n?fold('bg',()=>''):''}`;};
const one=(type,mk)=>{const at=S.doc.objs.findIndex(o=>o.type===type),r=S.doc.objs.filter(o=>o.type!==type);if(mk){const n=Object.assign({id:WP.newId(),type,rot:0,lock:1,x:420,y:594},mk);if(at>=0)r.splice(Math.min(at,r.length),0,n);else if(type==='bg')r.unshift(n);else r.splice(r[0]&&r[0].type==='bg'?1:0,0,n);}S.sel.clear();ED.set({objs:r});ED.commit();UI.panel();UI.insp();};
A.frame=e=>one('frame',e.dataset.v&&{fid:e.dataset.v,w:760,h:1108});A.bgset=e=>one('bg',e.dataset.v&&{bid:e.dataset.v,w:840,h:1188});A.selobj=e=>ED.select([e.dataset.v]);
/* ---------- 저장 ---------- */
UI.nameOf=o=>o.type==='sticker'?(WP.stk[o.sid]||{}).name:o.type==='text'?o.text.replace(/\n/g,' '):o.type==='memo'?(o.title||'칸'):o.type==='shape'?(WP.shapes[o.shape]||{}).n:{plan:(WP.forms[o.form]||{}).n,clock:'시계',name:'이름 칸',frame:'테두리',bg:'무늬',draw:'그림',char:'캐릭터'}[o.type];
P.mine=()=>`<h2>저장</h2><button class="big" data-do="finish">PDF로 저장</button><div class="grid2"><button class="btn" data-do="savefile">작품 파일 저장</button><button class="btn" data-do="openfile">작품 파일 열기</button><button class="btn wide" data-do="newwork">새로 만들기</button></div>
 <h3>이 컴퓨터에 있는 작품</h3><div id="works"></div>
 ${fold('mine',()=>`<label class="f"><span>작품 이름</span><input type="text" id="wtitle" maxlength="30" value="${esc(S.doc.title)}"></label><h3>지우기</h3><div class="grid2"><button class="btn" data-do="clr" data-v="sticker">스티커만</button><button class="btn" data-do="clr" data-v="draw">그림만</button><button class="btn" data-do="restore">처음 도안으로</button><button class="btn red" data-do="clr" data-v="all">종이 비우기</button><button class="btn red wide" data-do="wipe">이 컴퓨터의 작품 모두 삭제</button></div>`)}`;
after.mine=async()=>{const L=await ST.all(),el=$('#works');if(el)el.innerHTML=L.slice(0,S.fold.mine?99:4).map(w=>`<div class="work"><img src="${/^data:image\/png;base64,/.test(w.thumb||'')?esc(w.thumb):''}" alt=""><div class="grow">${w.doc&&w.doc.title?`<b>${esc(w.doc.title)}</b>`:''}<small>${new Date(w.time).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'numeric',minute:'2-digit'})}</small>${w.id===S.wid?'<small>지금 작품</small>':`<div class="row" style="margin-top:5px"><button class="btn" data-do="openwork" data-v="${esc(w.id)}">열기</button><button class="btn red" data-do="delwork" data-v="${esc(w.id)}">삭제</button></div>`}</div></div>`).join('')||'<p class="hint">아직 없어요.</p>';};
A.clr=e=>{const k=e.dataset.v;if(k==='all')return UI.confirm('종이를 비울까요?','시간은 그대로 남아요.','비우기',()=>{UI.close();ED.clear('all');UI.panel();UI.toast('비웠어요.','되돌리기',ED.undo);},true);ED.clear(k);UI.panel();UI.toast('지웠어요.','되돌리기',ED.undo);};
A.restore=()=>UI.confirm('처음 도안으로 바꿀까요?','시간과 이름은 그대로 남아요.','바꾸기',()=>{UI.close();S.sel.clear();S.cur=null;S.doc=Object.assign({},S.doc,{objs:WP.makeTemplate(S.doc.template)});ED.render();ED.commit();UI.panel();UI.insp();},true);
/* ---------- 캐릭터 만들기 ---------- */
let ch=null,chEdit=null,chTab='body';
A.char=()=>{chEdit=null;ch={body:'penguin',face:'happy',hat:'beanie',glasses:'none',scarf:'knit',outfit:'none',back:'none',prop:'none'};charDlg();};UI.charEdit=o=>{chEdit=o.id;ch=Object.assign({},o.parts);charDlg();};
const chArt=(c,w,h)=>art(WP.charNodes(c).map(n=>Object.assign({},n,{c:WP.xf(n.c,[1,0,0,1,0,32]),w:n.w*.8})),200,260,w,h,4);
const charIn=()=>`<div class="cats" style="margin:0 0 12px;padding:2px 0 6px">${Object.entries(WP.charParts).map(([k,[n]])=>`<button class="chip ${chTab===k?'on':''}" data-do="ctab" data-v="${k}">${n}</button>`).join('')}</div><div class="g">${Object.entries(WP.charParts[chTab][1]).map(([k,[n]])=>`<button class="cell ${ch[chTab]===k?'on':''}" data-do="cpart" data-v="${k}">${chArt(Object.assign({body:ch.body,face:'happy'},chTab==='body'?{}:{[chTab]:k},chTab==='body'?{body:k}:{}),62,76)}<span>${n}</span></button>`).join('')}</div>`;
function charDlg(){UI.dialog(`<div class="mh"><h2>캐릭터</h2><button class="x" data-do="close" aria-label="닫기">×</button></div><div class="mb"><div class="cm"><div class="pv"><div id="cpv">${chArt(ch,230,290)}</div><button class="btn" data-do="crand">섞기</button></div><div class="parts"><div id="cin">${charIn()}</div></div></div></div><div class="row" style="padding:12px 20px;border-top:1px solid var(--line);justify-content:flex-end"><button class="big" style="width:auto;margin:0 0 4px;padding:8px 28px" data-do="cadd">${chEdit?'바꾸기':'붙이기'}</button></div>`,'',true);}
const chRe=()=>{$('#cpv').innerHTML=chArt(ch,230,290);$('#cin').innerHTML=charIn();};
A.ctab=e=>{chTab=e.dataset.v;chRe();};A.cpart=e=>{ch[chTab]=e.dataset.v;chRe();};A.crand=()=>{ch=WP.charRandom();chRe();};
A.cadd=()=>{UI.close();if(chEdit&&ED.get(chEdit)){ED.upd(chEdit,{parts:ch});ED.commit();}else{const p=roomy(200,260,[169,140,112]);ED.add({type:'char',parts:ch,x:p.x,y:p.y,w:200*p.k,h:260*p.k});}};
})();
