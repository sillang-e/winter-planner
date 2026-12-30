/* 작성 항목(목표·다짐·버킷리스트…), 이름표, 직접 그린 그림 */
(function(){
'use strict';const WP=window.WP,D=WP.D,{P,p,C,R,at,star,heart}=D;
WP.memoKinds=[['lines','줄'],['num','번호'],['check','체크'],['blank','빈칸'],['draw','그림칸'],['bubble','말풍선'],['rank','순위'],['bucket','별 목록'],['text','긴 글'],['letter','편지'],['title','제목만'],['free','글만']];
WP.memoIdeas=['목표','약속','하고 싶은 일','읽을 책','가고 싶은 곳','먹고 싶은 것'];
WP.isList=k=>k==='num'||k==='check'||k==='bucket'||k==='rank';
WP.memoArt=o=>{
  const w=o.w,h=o.h,lw=2.6,out=WP.box(o.shape||'round',w,h,lw),ins=(WP.boxShapes[o.shape]||WP.boxShapes.round).inset(w,h),x0=ins[3],y0=ins[0],iw=Math.max(20,w-ins[1]-ins[3]),ih=Math.max(16,h-ins[0]-ins[2]);
  const tf=o.titleFont||'round',bf=o.font||'hand',mode=o.mode||'all',kind=o.kind;let y=y0,warn='';const zones=[],Z=(k,x,yy,ww,hh,i)=>zones.push({k,x,y:yy,w:ww,h:hh,i});
  const rule=(a,b,yy)=>{const L=o.rule||'dash';if(L==='none')return;const n={c:WP.parse(`M${a} ${yy}H${b}`),f:null,s:'#000',w:1.2};if(L==='dash')n.da=[.1,5.5],n.w=1.7;out.push(n);};
  /* 제목 */
  if(kind!=='free'&&kind!=='blank'&&o.showTitle!==false){let ts=Math.min(o.titleSize||24,kind==='title'?ih*.8:ih*.42);const t=mode==='empty'?'':(o.title||'');const dec=o.titleDeco||'plain';
    const pad=dec==='plain'?0:ts*.55;if(t){const tw=WP.textWidth(t,tf,ts);if(tw>iw-pad*2)ts*=(iw-pad*2)/tw;if(ts<11){warn='제목이 길어서 글자가 아주 작아졌어요.';}}
    const bh=ts*(dec==='plain'?1.2:1.5),ty=kind==='title'?y0+ih/2:y+bh/2,tw=t?WP.textWidth(t,tf,ts):iw*.6,al=o.titleAlign||'c',tx=al==='l'?x0+pad:x0+iw/2;
    const bx=al==='l'?x0:x0+iw/2-tw/2-pad;Z('title',x0,ty-bh/2,iw,bh);
    if(dec==='tag'&&(t||mode==='empty'))out.push(...WP.cap(2.2,()=>R(bx,ty-bh/2,tw+pad*2,bh,bh*.3)));
    if(dec==='under')out.push(...WP.cap(2.2,()=>{let d=`M${bx} ${ty+ts*.68}`;const n=Math.max(3,Math.round((tw+pad*2)/16)),q=(tw+pad*2)/n;for(let i=0;i<n;i++)d+=`q${q/2} ${i%2?4:-4} ${q} 0`;p(d);}));
    if(dec==='star')out.push(...WP.cap(2.2,()=>{const a=al==='l'?x0+pad*.8:x0+iw/2-tw/2-ts*.5;star(a-(al==='l'?ts*.1:0),ty,ts*.4,ts*.18);if(al!=='l')star(x0+iw/2+tw/2+ts*.5,ty,ts*.4,ts*.18);}));
    if(t){const c=WP.line(t,tf,ts,al==='l'?x0+(dec==='plain'?0:pad+(dec==='star'?ts*.4:0)):tx,ty,al==='l'?'l':'c');out.push(...(o.titleStyle==='outline'?WP.styled([c],'outline',ts,1.5,0):[WP.solid(c)]));}
    else if(dec!=='tag'&&mode==='empty')rule(x0+iw*.15,x0+iw*.85,ty+ts*.5);
    y+=bh+Math.min(12,ih*.05);}
  if(kind==='title')return{w,h,nodes:out,warn,zones};
  const bh=y0+ih-y,write=mode==='all',n=Math.max(1,o.count||3);if(bh<8)return{w,h,zones,nodes:out,warn:warn||'칸이 좁아서 내용이 보이지 않아요.'};
  let bs=o.size||26;
  const fitText=(t,W,H,max,min=10.5)=>{let f=max,L;for(;;){L=WP.wrap(t,bf,f,W);if(L.length*f*1.22<=H+1||f<=min)break;f=Math.max(min,f-1);}return{f,L,over:L.length*f*1.22>H+2};};
  if(WP.isList(kind)){const cols=kind==='bucket'&&iw>300&&n>3?2:(o.cols||1),rows=Math.ceil(n/cols),rh=bh/rows,cw=iw/cols;if(rh<13)warn='줄이 너무 촘촘해요. 칸을 키우거나 줄 수를 줄여요.';
    for(let i=0;i<n;i++){const cx=x0+(i%cols)*cw,cy=y+rh*(Math.floor(i/cols)+.5),b=Math.min(rh*.72,26,cw*.2),bx=cx+b/2+1;
      out.push(...WP.cap(2,()=>{if(kind==='check')R(bx-b*.42,cy-b*.42,b*.84,b*.84,3);else if(kind==='bucket')(i%2?heart(bx,cy,b*.42):star(bx,cy,b*.54,b*.25));else if(kind==='rank'&&i<3){P(`M${bx-b*.5} ${cy+b*.42}L${bx-b*.55} ${cy-b*.34}L${bx-b*.2} ${cy-b*.06}L${bx} ${cy-b*.5}L${bx+b*.2} ${cy-b*.06}L${bx+b*.55} ${cy-b*.34}L${bx+b*.5} ${cy+b*.42}Z`);}else C(bx,cy,b*.46);}));
      if(kind==='num'||kind==='rank')out.push(...WP.label(String(i+1),'round',b*(kind==='rank'&&i<3?.5:.62),bx,cy+(kind==='rank'&&i<3?b*.17:0)));
      Z('item',cx+b+6,cy-rh/2,cw-b-10,rh,i);const lx=cx+b+8,W=cw-b-12-(cols>1&&i%cols===0?10:0),t=write?((o.items||[])[i]||'').trim():'';
      if(t){const q=fitText(t,W,rh*.98,Math.min(bs,rh*.8));if(q.over)warn='‘'+t.slice(0,8)+'…’ 글이 길어서 칸을 넘쳐요.';q.L.forEach((s,j)=>out.push(...WP.label(s,bf,q.f,lx,cy+(j-(q.L.length-1)/2)*q.f*1.12,{align:'l'})));if(q.L.length===1)rule(lx,lx+W,cy+Math.min(rh*.45,q.f*.66));}
      else rule(lx,lx+W,cy+Math.min(rh*.42,b*.5));}
    return{w,h,nodes:out,warn,zones};}
  if(kind==='draw'){out.push(...WP.cap(1.8,()=>R(x0,y,iw,bh,6,'d')));return{w,h,nodes:out,warn,zones};}
  if(kind==='blank'){Z('body',x0,y0,iw,ih);if(write&&o.body){const q=fitText(o.body,iw,ih,bs);if(q.over)warn='글이 길어서 칸을 넘쳐요.';const top=y0+ih/2-(q.L.length-1)*q.f*.61;q.L.forEach((s,j)=>out.push(...WP.label(s,bf,q.f,x0+iw/2,top+j*q.f*1.22)));}return{w,h,nodes:out,warn,zones};}
  let top=y,H=bh;if(kind==='letter'){const f=Math.min(bs,bh*.2);Z('to',x0,y,iw*.7,f*1.3);Z('from',x0+iw*.3,y+bh-f*1.3,iw*.7,f*1.3);Z('body',x0,y+f*1.35,iw,bh-f*2.6);}else Z('body',x0,y,iw,bh);
  if(kind==='letter'){const f=Math.min(bs,bh*.2);out.push(...WP.label(mode==='empty'?'':(o.to||'○○에게'),bf,f,x0+4,y+f*.6,{align:'l'}));out.push(...WP.label(mode==='empty'?'':(o.from||'○○가'),bf,f,x0+iw-4,y+bh-f*.55,{align:'r'}));top+=f*1.35;H-=f*2.6;}
  const body=write?(o.body||''):'',ruled=kind==='lines'||kind==='letter',al=o.align||(kind==='bubble'||kind==='free'?'c':'l');
  if(ruled){const rh=H/n;if(rh<13)warn='줄이 너무 촘촘해요. 칸을 키우거나 줄 수를 줄여요.';let f=Math.min(bs,rh*.82),L=[];if(body){for(;;){L=WP.wrap(body,bf,f,iw-6);if(L.length<=n||f<=10.5)break;f=Math.max(10.5,f-1);}if(L.length>n)warn='글이 길어서 줄이 모자라요. 줄 수를 늘려요.';}
    for(let i=0;i<n;i++){rule(x0,x0+iw,top+rh*(i+1)-2);if(L[i])out.push(...WP.label(L[i],bf,f,x0+3,top+rh*(i+1)-2-f*.56,{align:'l'}));}return{w,h,nodes:out,warn,zones};}
  if(body){const q=fitText(body,iw,H,bs);if(q.over)warn='글이 길어서 칸을 넘쳐요.';const tp=kind==='text'?top+q.f*.62:top+H/2-(q.L.length-1)*q.f*.61;q.L.forEach((s,j)=>out.push(...WP.label(s,bf,q.f,al==='c'?x0+iw/2:x0+2,tp+j*q.f*1.22,{align:al})));}
  return{w,h,nodes:out,warn,zones};
};
/* ---------- 이름표 ---------- */
WP.nameStyles=[['line','한 줄'],['tag','이름표'],['ribbon','리본'],['ticket','입장권'],['cloud','구름'],['sign','팻말'],['quest','게임']];
WP.nameArt=(o,who)=>{const map={line:null,tag:'double',ribbon:'ribbon',ticket:'ticket',cloud:'cloud',sign:'sign',quest:'quest'},bx=map[o.style],w=o.w,h=o.h,out=bx?WP.box(bx,w,h,2.4):[],q={tag:[.18,20,.18,20],ribbon:[.06,Math.min(60,w*.13)+8,Math.min(.3,24/h),Math.min(60,w*.13)+8],ticket:[.14,56,.14,20],cloud:[.2,30,.2,30],sign:[.08,36,.34,18],quest:[.24,26,.24,26]}[o.style],ins=q?[q[0]*h,q[1],q[2]*h,q[3]]:[2,2,2,2],iw=w-ins[1]-ins[3],ih=h-ins[0]-ins[2],f=o.font||'round';
  const F=o.fields||{grade:1,cls:1,num:1,name:1},seg=[];if(F.grade)seg.push([who.grade,'학년',1.5]);if(F.cls)seg.push([who.cls,'반',1.5]);if(F.num)seg.push([who.num,'번',1.5]);if(F.name)seg.push([who.name,'이름',4.4,1]);
  const width=s=>{let t=0;for(const [v,u,b,pre] of seg)t+=WP.textWidth(u,f,s)+Math.max(b*s,v?WP.textWidth(v,f,s)+s*.4:0)+s*(pre?.75:.45);return t-s*.45;};
  let s=ih*.62;const W=width(s);if(W>iw)s*=iw/W;let x=ins[3]+(iw-width(s))/2;const y=ins[0]+ih/2;
  for(const [v,u,b,pre] of seg){const uw=WP.textWidth(u,f,s),bw=Math.max(b*s,v?WP.textWidth(v,f,s)+s*.4:0);if(pre){out.push(...WP.label(u,f,s,x,y,{align:'l'}));x+=uw+s*.3;}
    out.push({c:WP.parse(`M${x} ${y+s*.62}h${bw}`),f:null,s:'#000',w:1.8});if(v)out.push(...WP.label(v,f,s,x+bw/2,y));x+=bw;if(!pre){out.push(...WP.label(u,f,s,x+s*.05,y,{align:'l'}));x+=uw+s*.45;}}
  return{w,h,nodes:out,warn:s<11?'이름표 글자가 너무 작아요.':''};};
/* ---------- 직접 그린 그림 ---------- */
const jit=(i,q)=>Math.sin(i*12.9898+q*78.233)*.5;
WP.strokePath=(q,sx=1,sy=1,dx=0,dy=0)=>{const n=q.length/2,X=i=>q[2*i]*sx+dx,Y=i=>q[2*i+1]*sy+dy;if(n===1)return[['M',X(0),Y(0)],['L',X(0)+.01,Y(0)]];const o=[['M',X(0),Y(0)]];if(n===2){o.push(['L',X(1),Y(1)]);return o;}
  for(let i=0;i<n-1;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+2),T=1/6;o.push(['C',X(i)+(X(i+1)-X(a))*T,Y(i)+(Y(i+1)-Y(a))*T,X(i+1)-(X(b)-X(i))*T,Y(i+1)-(Y(b)-Y(i))*T,X(i+1),Y(i+1)]);}return o;};
WP.strokeNodes=(t,sx=1,sy=1)=>{const k=Math.sqrt(sx*sy),w=t.w*k,q=t.p,n=q.length;
  if(t.t==='line'||t.t==='dash'||t.t==='arrow'){const a=[q[0]*sx,q[1]*sy,q[n-2]*sx,q[n-1]*sy];let d=`M${a[0]} ${a[1]}L${a[2]} ${a[3]}`;const r={c:WP.parse(d),f:null,s:'#000',w};if(t.t==='dash')r.da=[w*2.6,w*2.4];const o=[r];
    if(t.t==='arrow'){const g=Math.atan2(a[3]-a[1],a[2]-a[0]),L=Math.max(14,w*4.5);o.push({c:WP.parse(`M${a[2]-L*Math.cos(g-.5)} ${a[3]-L*Math.sin(g-.5)}L${a[2]} ${a[3]}L${a[2]-L*Math.cos(g+.5)} ${a[3]-L*Math.sin(g+.5)}`),f:null,s:'#000',w});}return o;}
  if(t.t==='pencil'){const o=[];for(let j=0;j<3;j++){const z=q.map((v,i)=>v+jit(i,j)*t.w*.75);o.push({c:WP.strokePath(z,sx,sy),f:null,s:'#000',w:Math.max(.7,w*.34)});}return o;}
  return[{c:WP.strokePath(q,sx,sy),f:null,s:'#000',w}];};
const closed=t=>{const q=t.p,n=q.length;if(n<12||t.t==='line'||t.t==='dash'||t.t==='arrow')return false;let L=0;for(let i=2;i<n;i+=2)L+=Math.hypot(q[i]-q[i-2],q[i+1]-q[i-1]);return Math.hypot(q[0]-q[n-2],q[1]-q[n-1])<Math.max(12,L*.13);};
WP.drawArt=o=>{const sx=o.w/o.bw,sy=o.h/o.bh,out=[];for(const t of o.strokes){if(o.fill&&closed(t))out.push({c:WP.strokePath(t.p,sx,sy).concat([['Z']]),f:'#fff',s:null,w:0});out.push(...WP.strokeNodes(t,sx,sy));}return{w:o.w,h:o.h,nodes:out};};
})();
