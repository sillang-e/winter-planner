/* 24시간 원형 생활계획표: 0시가 위쪽, 시계 방향. 하루를 30분 칸 48개로 다룬다. */
(function(){
'use strict';const WP=window.WP,D=WP.D,{S,s,P,p,G,l,E,C,R,at,mir,star,heart,flake,spark}=D,TAU=Math.PI*2;
/* ---------- 시간 계산 ---------- */
const N=48,md=v=>((v%N)+N)%N;let aid=0;
const plan=WP.plan={N,md,
  uid:()=>'a'+Date.now().toString(36)+(aid++).toString(36),
  fmt:(q,h12,bare)=>{q=md(q);const h=q>>1;return `${h12?(bare?'':h<12?'오전 ':'오후 ')+((h+11)%12+1):h}시${q%2?' 30분':''}`;},
  range:(a,b,h12)=>plan.fmt(a,h12)+' ~ '+plan.fmt(b,h12,h12&&(md(a)<24)===(md(b)<24)),
  dur:n=>`${n>>1?(n>>1)+'시간':''}${n>>1&&n%2?' ':''}${n%2?'30분':''}`||'0분',
  sort:a=>a.slice().sort((x,y)=>x.s-y.s),
  slots:a=>{const t=Array(N).fill(null);for(const x of a)for(let i=0;i<x.n;i++)t[md(x.s+i)]=x.id;return t;},
  /* 칸 배열 → 활동 목록. 한 활동이 두 조각으로 나뉘면 뒤쪽 조각은 새 활동이 된다 */
  from:(t,acts)=>{const by={};for(const a of acts)by[a.id]=a;const out=[],used={};
    if(t.every(v=>v&&v===t[0]))return[Object.assign({},by[t[0]],{n:N,s:by[t[0]].s})];
    let i0=0;while(t[md(i0)]===t[md(i0-1)]&&i0<N)i0++;
    for(let k=0;k<N;){const i=md(i0+k),id=t[i];let n=1;while(k+n<N&&t[md(i+n)]===id)n++;if(id){const b=by[id];out.push(Object.assign({},b,{id:used[id]?plan.uid():id,s:i,n}));used[id]=1;}k+=n;}
    return plan.sort(out);},
  /* 시간을 바꾸면 겹치는 이웃이 자동으로 줄어든다 → 중복이 생길 수 없다 */
  put:(acts,a)=>{const n=Math.max(1,Math.min(N,a.n)),all=acts.filter(x=>x.id!==a.id),t=plan.slots(all);for(let i=0;i<n;i++)t[md(a.s+i)]=a.id;
    const r=plan.from(t,all.concat([Object.assign({},a,{s:md(a.s),n})])),ids=new Set(r.map(x=>x.id));return{acts:r,lost:all.filter(x=>!ids.has(x.id))};},
  del:(acts,id)=>acts.filter(a=>a.id!==id),
  gaps:acts=>{const t=plan.slots(acts),g=[];if(t.every(v=>!v))return[{s:0,n:N}];for(let i=0;i<N;i++)if(!t[i]&&t[md(i-1)]){let n=1;while(!t[md(i+n)])n++;g.push({s:i,n});}return g;},
  /* 경계선 끌기: i번 활동의 끝(=다음 활동의 시작)을 to 칸으로 옮긴다. 앞뒤 활동은 최소 30분을 지킨다 */
  drag:(acts,id,edge,to)=>{acts=plan.sort(acts);const a=acts.find(x=>x.id===id);if(!a)return acts;const end=md(a.s+a.n);
    const o=Object.assign({},a),k=acts.indexOf(a);
    if(edge==='e'){const nx=acts[(k+1)%acts.length],touch=nx!==a&&md(nx.s)===end;const room=nx===a?N:md(nx.s-a.s)||N,max=touch?room+nx.n-1:room;
      let n=md(to-a.s);if(n===0)n=max>=N?N:(a.n>N/2?max:1);n=Math.max(1,Math.min(max,n));if(Math.abs(n-a.n)>N/2)return acts;
      const r=acts.filter(x=>x!==a&&x!==nx);o.n=n;r.push(o);if(nx!==a){const m=Object.assign({},nx);if(touch){m.s=md(a.s+n);m.n=nx.n-(n-a.n);}r.push(m);}return plan.sort(r);}
    const pv=acts[(k-1+acts.length)%acts.length];if(pv!==a&&md(pv.s+pv.n)===a.s)return plan.drag(acts,pv.id,'e',to);
    const lim=pv===a?N:md(end-(pv.s+pv.n))||N;let n=md(end-to)||N;n=Math.max(1,Math.min(lim,n));if(Math.abs(n-a.n)>N/2)return acts;o.n=n;o.s=md(end-n);return plan.sort(acts.map(x=>x===a?o:x));},
  /* 예시 시간: 1·2학년은 한 시간 단위로 짧게, 5·6학년은 더 촘촘하게 */
  sample:band=>(band==='1'?[['잠자기','bed',42,20],['아침 식사','toast',14,2],['독서','book',16,4],['친구와 놀기','friends',20,4],['점심 식사','meal',24,2],['공부','pencil',26,4],['눈 놀이','snowman',30,6],['저녁 식사','bibimbap',36,2],['가족과 함께','family',38,2],['씻기','bath',40,2]]
   :band==='5'?[['잠자기','bed',45,17],['아침 식사','toast',14,2],['수학 공부','abacus',16,3],['영어 공부','notebook',19,3],['운동','soccer',22,2],['점심 식사','meal',24,2],['독서','book',26,2],['학원','schoolbag',28,4],['친구와 놀기','friends',32,4],['저녁 식사','bibimbap',36,2],['숙제','todo',38,2],['취미 활동','paint',40,3],['씻기','bath',43,2]]
   :[['잠자기','bed',44,18],['아침 식사','toast',14,2],['공부','pencil',16,4],['운동','soccer',20,3],['점심 식사','meal',23,3],['독서','book',26,3],['친구와 놀기','friends',29,5],['저녁 식사','bibimbap',34,3],['자유 시간','gamepad',37,4],['씻기','bath',41,3]]).map(v=>({id:plan.uid(),name:v[0],icon:v[1],s:v[2],n:v[3]})),
};
WP.acts=[['잠자기','bed'],['아침 식사','toast'],['점심 식사','meal'],['저녁 식사','bibimbap'],['씻기','bath'],['공부','pencil'],['독서','book'],['운동','soccer'],['학원','schoolbag'],['게임','gamepad'],['친구와 놀기','friends'],['휴식','snack'],['일어나기','alarm'],['수학 공부','abacus'],['영어 공부','notebook'],['숙제','todo'],['TV 보기','tv'],['가족과 함께','family'],['취미 활동','paint'],['집안일','housework'],['자유 시간','bigstar'],['악기 연습','piano'],['눈 놀이','snowman'],['산책','puppy']];
/* ---------- 시계 옷(겉모양). 좌표는 시계 반지름 100 기준 ---------- */
const ring=(r,n,dep,o)=>{let d='';for(let i=0;i<n;i++){const a=i*TAU/n,b=a+TAU/n,m=(a+b)/2;d+=(i?'':`M${r*Math.cos(a)} ${r*Math.sin(a)}`)+`Q${(r+dep*2)*Math.cos(m)} ${(r+dep*2)*Math.sin(m)} ${r*Math.cos(b)} ${r*Math.sin(b)}`;}P(d+'Z',o);};
const FC=WP.faces={},fc=(id,name,ext,under,over)=>FC[id]={id,name,ext,under,over};
fc('classic','두 줄',[-107,-107,107,107],()=>{C(0,0,106);C(0,0,102.5,'t');});
fc('simple','동그라미',[-101,-101,101,101],()=>{});
fc('crystal','눈꽃',[-141,-141,141,141],()=>{for(let i=0;i<12;i++)at(0,0,1.1,i*30+15,()=>{if(i%2)P('M-13 -98L-9 -112L0 -120L9 -112L13 -98Z');else{P('M-15 -96L-6 -108L-13 -114L-6 -118L0 -127L6 -118L13 -114L6 -108L15 -96Z');}});C(0,0,105);});
fc('snowman','눈사람',[-134,-230,134,112],()=>{
  s('-92,-40 -112,-58 -126,-78');s('-116,-62 -131,-62');s('92,-40 112,-58 126,-78');s('116,-62 131,-62');mir(()=>E(-46,103,30,9),0);at(0,-14,1,0,()=>{S('0,-190 40,-178 54,-144 38,-112 0,-100 -38,-112 -54,-144 -40,-178');
  P('M-36 -178q36 12 72 0l-5-34q-31-8-62 0Z');P('M-52 -178q52 20 104 0q7 6 1 12q-53 18-106 0q-6-6 1-12Z');p('M-34 -194q34 10 68 0');D.eyes(0,-146,18,5.5);P('M-2 -138l28 6l-28 7Z');s('-17,-122 -8,-116 4,-114','t');D.cheek(0,-131,34,5);});
  C(0,0,104);},()=>at(0,-14,1,0,()=>{P('M-46 -113q46 18 92 0q8 6 3 14q-49 18-98 0q-5-8 3-14Z');P('M38 -118Q76 -122 100 -92L87 -76Q66 -98 34 -101Z');p('M96 -84l8 4M91 -79l6 6','t');}));
fc('globe','스노우볼',[-118,-118,118,172],()=>{C(0,0,116);P('M-84 100h168l22 54q4 16-12 16h-188q-16 0-12-16Z');p('M-97 132H97','t');star(0,152,12,5.5);star(-52,152,8,4);star(52,152,8,4);C(0,0,107);});
fc('planet','행성',[-158,-112,158,112],()=>{at(0,0,1,-16,()=>{E(0,0,156,46);E(0,0,130,31);E(0,0,143,38,0,'t');});C(-128,-72,11);C(-132,-75,3,'t');star(134,80,14,6.5);spark(120,-88,13,'');spark(-118,86,11,'');C(0,0,105);});
fc('bear','곰',[-112,-136,112,112],()=>{mir(()=>{C(-72,-94,34);C(-72,-94,19,'t');},0);C(0,0,107);mir(()=>{},0);},()=>{mir(()=>{at(-92,64,1,38,()=>{E(0,0,19,14);p('M-7 -12v7M0 -14v7M7 -12v7','t');});},0);});
fc('cat','고양이',[-122,-138,122,112],()=>{mir(()=>{P('M-98 -44L-94 -126q3-12 14-5L-26 -92Z');P('M-86 -66L-82 -110L-46 -86Z','t');},0);C(0,0,107);},()=>{mir(()=>p('M-104 34l-16-4M-102 44l-18 2M-98 54l-16 8'),0);});
fc('pixel','게임',[-117,-117,117,117],()=>{const q=9,n=13;let d='';const cell=(i,j)=>Math.hypot(i+.5,j+.5)*q<113;const seg=(o)=>{for(let j=-n;j<n;j++)for(let i=-n;i<n;i++)if(cell(i,j)){const x=i*q,y=j*q;if(!cell(i-1,j))d+=`M${x} ${y}v${q}`;if(!cell(i+1,j))d+=`M${x+q} ${y}v${q}`;if(!cell(i,j-1))d+=`M${x} ${y}h${q}`;if(!cell(i,j+1))d+=`M${x} ${y+q}h${q}`;}};seg();C(0,0,110,'n');p(d);for(const [x,y] of[[-112,-112],[84,-112],[-112,86],[84,86]])D.pix(['.o.o.','ooooo','ooooo','.ooo.','..o..'],x,y,5.4);});
fc('flower','해바라기',[-131,-131,131,131],()=>{for(let i=0;i<18;i++)at(0,0,1,i*20+10,()=>P('M-15 -96Q-15 -122 0 -130Q15 -122 15 -96Z'));C(0,0,105);});
fc('medal','금메달',[-128,-128,128,190],()=>{P('M-62 84L-88 184l34-10l18 16l30-86ZM62 84L88 184l-34-10l-18 16l-30-86Z');p('M-56 100l-20 68M56 100l20 68','t');ring(108,24,9.5);C(0,0,105);});
fc('tangerine','귤',[-111,-140,111,111],()=>{P('M6 -100Q14 -146 74 -138Q72 -100 6 -100Z');p('M12 -104Q34 -124 62 -130','t');P('M-6 -100l-4-26h13l5 26Z');ring(105,30,2.5);C(0,0,103,'t');});
fc('compass','나침반',[-116,-154,116,116],()=>{C(0,-134,18);C(0,-134,10);R(-13,-120,26,14,4);for(let i=0;i<4;i++)at(0,0,1,i*90+45,()=>P('M-24 -100L0 -146L24 -100Z'));C(0,0,111);C(0,0,105,'t');});
fc('cuckoo','오두막',[-132,-172,132,172],()=>{mir(()=>{l('-42 90V136');P('M-54 136q12-10 24 0q4 26-12 36q-16-10-12-36Z');p('M-54 146q12 8 24 0M-53 156q11 8 22 0','t');},0);R(-14,96,28,30,4);
  P('M-116 -40H116V88q0 24-24 24H-92q-24 0-24-24Z');P('M0 -166L132 -46q6 16-8 18L0 -128L-124 -28q-14-2-8-18Z');P('M0 -166L132 -46q6 16-8 18'+'q-3 6-17.7-14.3'.repeat(7)+'q-14.7 20.3-17.7 14.3'.repeat(7)+'q-14-2-8-18Z');P('M-15 -106v-10q0-14 15-14t15 14v10Z');C(0,0,104);});
fc('wreath','리스',[-134,-132,134,150],()=>{const n=26;for(let i=0;i<n;i++)at(0,0,1,i*360/n,()=>P('M-14 -98Q-22 -118 0 -131Q22 -118 14 -98Z'));for(let i=0;i<9;i++)at(0,0,1,i*40+20,()=>C(0,-113,6.5));C(0,0,103);},()=>{at(0,122,1,0,()=>{P('M-4 6L-26 28l14-1l5 0L0 10L8 27l18 1L4 6Z');P('M0 0Q-34 -26 -42 -8Q-40 18 0 4ZM0 0Q34 -26 42 -8Q40 18 0 4Z');C(0,1,9);});});
WP.faceOrder=['simple','snowman','bear','cat','flower','planet','classic','crystal','globe','pixel','medal','tangerine','compass','cuckoo','wreath'];
WP.clockBox=(face,w)=>{const e=(FC[face]||FC.classic).ext;return{w,h:w*(e[3]-e[1])/(e[2]-e[0])};};
WP.clockGeom=o=>{const e=(FC[o.face]||FC.classic).ext,k=o.w/(e[2]-e[0]);return{cx:-e[0]*k,cy:-e[1]*k,R:100*k};};
/* ---------- 칸 안에 글자 앉히기 ---------- */
function inside(x,y,a0,a1,rI,rO,m){const r=Math.hypot(x,y);if(r>rO-m||r<rI+m)return false;const sp=a1-a0;if(sp>=TAU-1e-6)return true;let a=Math.atan2(x,-y);a=((a-a0)%TAU+TAU)%TAU;if(a>sp)return false;
  const d0=a<Math.PI/2?r*Math.sin(a):1e9,d1=(sp-a)<Math.PI/2?r*Math.sin(sp-a):1e9;return Math.min(d0,d1)>=m;}
function fitsBox(cx,cy,w,h,...z){for(const u of[-.5,-.17,.17,.5])for(const v of[-.5,0,.5])if(!inside(cx+u*w,cy+v*h,...z))return false;return true;}
function seat(a,R,o,k){ // 결과: {nodes, small}
  const a0=a.s/48*TAU,sp=a.n/48*TAU,a1=a0+sp,mid=a0+sp/2,rI=.12*R,rO=.845*R,m=.018*R,name=o.labels===false?'':a.name.trim(),icon=o.icons===false?'':a.icon,z=[a0,a1,rI,rO,m],out=[],font=o.font||'round',tw=(t,f)=>WP.textWidth(t,font,f);
  const ic=(x,y,s)=>{const st=WP.art(a.icon);if(!st)return;const q=s/Math.max(st.box.w,st.box.h),w=st.box.w*q,h=st.box.h*q;out.push(...WP.stickerAt(a.icon,x-w/2,y-h/2,w,h,false,Math.max(1,Math.min(2.3,s*.026))));};
  if(!name&&!icon)return{nodes:out};
  if(a.n>=5){let best=null;
    const wd=name.split(/\s+/).filter(Boolean),opts=[name?[name]:[]];if(wd.length>1)opts.push(wd.length>2?[wd.slice(0,Math.ceil(wd.length/2)).join(' '),wd.slice(Math.ceil(wd.length/2)).join(' ')]:wd);if(name.length>5&&wd.length<2)opts.push([name.slice(0,Math.ceil(name.length/2)),name.slice(Math.ceil(name.length/2))]);
    for(const L of opts)for(let f=.108*R;f>=.045*R;f-=.004*R){if(best&&f<best.f*.999&&best.L===L)break;
      const w=Math.max(0,...L.map(t=>tw(t,f))),h=L.length*f*1.12;
      for(const q of icon?[.34,.29,.24,.2,.16]:[0]){const is=q*R,bw=Math.max(w,is),bh=h+is+(is&&L.length?f*.18:0);let ok=null;
        for(let r=.38*R;r<=.72*R;r+=.02*R){const x=r*Math.sin(mid),y=-r*Math.cos(mid);if(fitsBox(x,y,bw,bh,...z)){ok={x,y};if(r>=.5*R)break;}}
        if(ok){const sc=f*3.2+is*.5-(L.length>1?.03*R:0);if(!best||sc>best.sc)best={sc,f,L,is,bh,...ok};break;}}}
    if(best){let y=best.y-best.bh/2;if(best.is){ic(best.x,y+best.is/2,best.is);y+=best.is+best.f*.18;}best.L.forEach((t,i)=>out.push(...WP.label(t,font,best.f,best.x,y+best.f*.56+i*best.f*1.12)));return{nodes:out};}
  }
  // 좁은 칸: 바큇살 방향으로 글자를 눕힌다. 왼쪽 절반은 뒤집어 거꾸로 읽히지 않게 한다
  const tan=Math.tan(Math.min(sp,Math.PI*.9)/2),left=mid>Math.PI;let best=null;
  for(const isz of icon?[.17,.14,.115,.095,0]:[0]){const s0=isz*R;let end=rO-m;
    if(s0){const rc=rO-m-s0*.52;if(!fitsBox(rc*Math.sin(mid),-rc*Math.cos(mid),s0*.94,s0*.94,a0,a1,rI,rO+.01*R,.004*R))continue;end=rc-s0*.66;}
    if(!name){best={s0,f:0};break;}
    const two=name.length>5?(name.includes(' ')?[name.slice(0,name.lastIndexOf(' ')),name.slice(name.lastIndexOf(' ')+1)]:[name.slice(0,Math.ceil(name.length/2)),name.slice(Math.ceil(name.length/2))]):null;
    for(const L of two?[[name],two]:[[name]])for(let f=.082*R;f>=.02*R;f-=.002*R){const hh=f*L.length*.53+m*.55,r0=Math.max(rI+m,hh/tan),w=Math.max(...L.map(t=>tw(t,f)));if(end-r0>=w){const sc=f+(s0?.012*R:0);if(!best||sc>best.sc+1e-6)best={sc,f,L,s0,r:(end+Math.max(r0,end-w-.12*R))/2};break;}}}
  const min=(o.minText||9.4);
  if(!best||(name&&best.f<min))return{nodes:out,small:true,mid};
  if(best.s0){const rc=rO-m-best.s0*.52;ic(rc*Math.sin(mid),-rc*Math.cos(mid),best.s0);}
  if(name){const deg=mid*180/Math.PI-90+(left?180:0);best.L.forEach((t,i)=>{const off=(i-(best.L.length-1)/2)*best.f*1.06*(left?-1:1),x=best.r*Math.sin(mid),y=-best.r*Math.cos(mid);out.push(...WP.label(t,font,best.f,x+off*Math.cos(mid)*1,y+off*Math.sin(mid)*1,{rot:deg}));});}
  return{nodes:out};
}
/* ---------- 시계 전체 ---------- */
WP.clockArt=(o,acts)=>{
  const f=FC[o.face]||FC.classic,{cx,cy,R:Rr}=WP.clockGeom(o),e=f.ext,h=o.w*(e[3]-e[1])/(e[2]-e[0]),k=Rr/100,lw=Math.min(3.4,Math.max(1.6,WP.lineFor(o.w*.55))),out=[];
  const dec=fn=>{if(fn)out.push(...WP.cap(lw,()=>at(cx,cy,k,0,fn)));};dec(f.under);
  out.push(...WP.cap(lw,()=>{C(cx,cy,Rr);C(cx,cy,.86*Rr);
    let th='';for(let i=0;i<48;i++){const a=i/48*TAU,q=i%12===0?0:i%2?.018:.032,x=Math.sin(a),y=-Math.cos(a);if(q)th+=`M${cx+.86*Rr*x} ${cy+.86*Rr*y}L${cx+(.86+q)*Rr*x} ${cy+(.86+q)*Rr*y}`;}p(th,'t');
    const act=o.lines===false?[]:acts,ed=new Set();for(const a of act)if(a.n<48){ed.add(a.s);ed.add(plan.md(a.s+a.n));}
    let d='';for(const q of ed){const a=q/48*TAU;d+=`M${cx} ${cy}L${cx+.86*Rr*Math.sin(a)} ${cy-.86*Rr*Math.cos(a)}`;}if(d)p(d);}));
  const num=[];for(let i=0;i<24;i++){const a=i/24*TAU,big=i%6===0,r=.933*Rr,x=cx+r*Math.sin(a),y=cy-r*Math.cos(a);if(big)num.push(...WP.cap(lw,()=>C(x,y,.068*Rr)));num.push(...WP.label(String(o.h12?(i+11)%12+1:i),'round',(big?.098:.074)*Rr,x,y,{}));}
  out.push(...num);const small=[];
  if(o.lines!==false)for(const a of acts){const r=seat(a,Rr,o,k);out.push(...r.nodes.map(n=>Object.assign({},n,{c:WP.xf(n.c,[1,0,0,1,cx,cy])})));if(r.small&&(o.labels!==false))small.push([a,r.mid]);}
  out.push(...WP.cap(lw,()=>{C(cx,cy,.075*Rr);at(cx,cy,.05*Rr/100,0,()=>star(0,0,86,40),undefined);}));
  let warn='',ext=0;
  if(small.length){const fs=Math.max(11,.05*Rr),cols=o.w>300?3:2,cw=o.w/cols;small.forEach(([a,m],i)=>{const n=String(i+1),r=.72*Rr,x=cx+r*Math.sin(m),y=cy-r*Math.cos(m),lx=(i%cols)*cw,ly=h+fs*1.1+Math.floor(i/cols)*fs*1.5;
      const hw=Math.min(fs*.62,r*Math.tan(a.n/48*Math.PI)*.8);out.push(...WP.cap(1.6,()=>C(x,y,Math.max(5,hw))),...WP.label(n,'round',Math.max(7,hw*1.35),x,y));
      out.push(...WP.cap(1.6,()=>C(lx+fs*.7,ly,fs*.6)),...WP.label(n,'round',fs*.85,lx+fs*.7,ly),...WP.label(a.name,o.font||'round',fs*Math.min(1,(cw-fs*1.8)/Math.max(1,WP.textWidth(a.name,o.font||'round',fs))),lx+fs*1.6,ly,{align:'l'}));});
    ext=fs*1.5*Math.ceil(small.length/cols)+fs*.4;warn='시계가 작아 이름 대신 번호를 썼어요.';}
  dec(f.over);
  return{w:o.w,h,nodes:out,ext,info:warn};
};
/* ---------- 나의 하루 살펴보기: 낱말 규칙으로 나눈다(인공지능 아님) ---------- */
const RULE=[['sleep',/잠|취침|수면|낮잠|꿈나라/],['study',/공부|학원|숙제|독서|책|수학|영어|국어|과학|사회|한자|코딩|학습|문제|일기|방과후|논술/],['move',/운동|축구|농구|야구|배드민턴|줄넘기|태권|수영|자전거|달리기|산책|스키|스케이트|체육|눈 놀이|썰매|등산|탁구|발레|댄스|춤/],['free',/자유|놀|게임|휴식|쉬|취미|TV|티비|영상|유튜브|그림|만들기|음악|피아노|기타|악기|연습|영화|간식|폰|레고/i]];
WP.kindOf=n=>{for(const r of RULE)if(r[1].test(n))return r[0];return'etc';};
WP.review=acts=>{const t={sleep:0,study:0,move:0,free:0,etc:0};for(const a of acts)t[WP.kindOf(a.name)]+=a.n;t.empty=48-Object.values(t).reduce((x,y)=>x+y,0);return t;};
})();
