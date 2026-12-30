/* 동그라미가 아닌 계획표: 줄·연필·아파트·다이어리·메모지·길·기차는 하루 계획을, 일주일·달력은 칸에 쓴 글을 보여 준다 */
(function(){
'use strict';const WP=window.WP,D=WP.D,{P,p,l,E,C,R,at,mir,star,heart}=D,cap=WP.cap,md=v=>((v%48)+48)%48;
const F=WP.forms={list:{n:'줄',g:'세로'},pencil:{n:'연필',g:'세로'},building:{n:'아파트',g:'세로'},diary:{n:'다이어리',g:'세로'},cards:{n:'메모지',g:'칸'},road:{n:'길',g:'길'},train:{n:'기차',g:'길'},week:{n:'일주일',g:'칸',cell:'week'},month:{n:'달력',g:'칸',cell:'month'}};
const tm=WP.clockText=(q,h12)=>{q=md(q);const h=q>>1;return(h12?(h+11)%12+1:h)+':'+(q%2?'30':'00');};
/* 하루는 잠에서 깬 때부터 시작한다. 가장 긴 잠은 맨 뒤로 보내고, 빈 시간도 한 칸으로 남긴다 */
const dayOrder=WP.dayOrder=acts=>{if(!acts.length)return[];let z=null;for(const a of acts)if(WP.kindOf(a.name)==='sleep'&&(!z||a.n>z.n))z=a;
  const s0=z?md(z.s+z.n):Math.min(...acts.map(a=>a.s)),L=acts.map(a=>({s:a.s,n:a.n,a})).concat(WP.plan.gaps(acts).map(g=>({s:g.s,n:g.n,a:null})));return L.sort((x,y)=>md(x.s-s0)-md(y.s-s0));};
const BLANK=[14,16,20,24,28,32,36,40,44].map((s,i,a)=>({s,n:(i<8?a[i+1]:62)-s,a:null}));       // 계획이 비었을 때 손으로 쓸 칸
const ic=(id,x,y,s)=>{const t=WP.art(id);if(!t||s<8)return[];const k=s/Math.max(t.box.w,t.box.h),w=t.box.w*k,h=t.box.h*k;return WP.stickerAt(id,x-w/2,y-h/2,w,h,false,Math.max(1,Math.min(2.3,s*.03)));};
/* 이름을 W×H 안에 한 줄 또는 두 줄로 앉힌다 */
const fit=(t,font,W,H,max)=>{const two=t.includes(' ')?[t.slice(0,t.lastIndexOf(' ')),t.slice(t.lastIndexOf(' ')+1)]:t.length>4?[t.slice(0,Math.ceil(t.length/2)),t.slice(Math.ceil(t.length/2))]:null;let b=null;
  for(const L of two?[[t],two]:[[t]]){const f=Math.min(max,H/(L.length*1.12),W/Math.max(.01,...L.map(q=>WP.textWidth(q,font,1))));if(!b||f>b.f*1.12)b={f,L};}return b;};
const put=(t,font,x,y,W,H,max,al)=>{if(!t)return{n:[],f:99};const b=fit(t,font,W,H,max);return{f:b.f,n:[].concat(...b.L.map((s,i)=>WP.label(s,font,b.f,x,y+(i-(b.L.length-1)/2)*b.f*1.12,{align:al||'c'})))};};
function rowsOf(L,H,min){const w=L.map(r=>1+Math.min(r.n,8)*.2),T=w.reduce((a,b)=>a+b,0);let y=0;return L.map((r,i)=>{const h=H*w[i]/T;const o=Object.assign({y,h},r);y+=h;return o;});}
WP.planArt=(o,doc)=>{const w=o.w,h=o.h,f=F[o.form]||F.list,out=[],zones=[],font=o.font||'round',lab=o.labels!==false,ico=o.icons!==false,lw=2.7;let warn='',tiny=99;
  const add=(q,...n)=>{for(const x of n)out.push(...x);},name=(r,x,y,W,H,mx,al)=>{if(!r.a||!lab)return;const q=put(r.a.name.trim(),font,x,y,W,H,mx,al);tiny=Math.min(tiny,q.f);out.push(...q.n);},zone=(r,x,y,W,H)=>zones.push({k:'act',id:r.a&&r.a.id,s:r.s,n:r.n,x,y,w:W,h:H});
  const day=o.lines===false||!doc.plan.length?(o.form==='train'?BLANK.concat(BLANK.slice(0,2)):BLANK):dayOrder(doc.plan),blank=o.lines===false||!doc.plan.length;
  const pbg=o.form==='pencil'||o.form==='building',time=(q,x,y,s,al)=>blank?cap(1.6,()=>{P(`M${x-56} ${y-s*.8}h62v${s*1.6}h-62Z`,'n');p(`M${x-50} ${y+s*.55}h50`);}).concat(WP.label(':','round',s,x-25,y)):WP.label(tm(q,o.h12),'round',s,x,y,{align:al||'r',halo:pbg?7:0});
  if(o.form==='list'||o.form==='pencil'||o.form==='building'||!F[o.form]){
    const pen=o.form==='pencil',bl=o.form==='building',tw=Math.min(74,w*.2),top=pen?h*.085:bl?h*.12:0,bot=pen?h*.13:bl?h*.035:0,x0=tw+(bl?16:0),W=w-x0-(bl?16:0),Rw=rowsOf(day,h-top-bot);
    if(pen)add(0,cap(lw,()=>{const n=top*.52;P(`M${x0} ${n+2}V${n*.7}Q${x0} 0 ${x0+n*.7} 0H${x0+W-n*.7}Q${x0+W} 0 ${x0+W} ${n*.7}V${n+2}Z`);R(x0-4,n,W+8,top-n,4);p(`M${x0-4} ${n+(top-n)*.36}h${W+8}M${x0-4} ${n+(top-n)*.68}h${W+8}`,'t');
      const y=h-bot,q=W/4;P(`M${x0} ${y}L${x0+W/2} ${h}L${x0+W} ${y}Z`);const k=.3;P(`M${x0+W/2*(1-k)} ${h-bot*k}q${W*k*.25} ${-bot*.09} ${W*k*.5} 0t${W*k*.5} 0L${x0+W/2} ${h}Z`,'k');R(x0,top,W,y-top);let d=`M${x0} ${y}`;for(let i=0;i<4;i++)d+=`q${q/2} ${bot*.17} ${q} 0`;P(d+'Z','n');p(d);}));
    if(bl)add(0,cap(lw,()=>{const y=top,b=h-bot;R(x0+W*.68,y*.2,W*.12,y*.7,2);P(`M${x0-12} ${y}L${x0+W*.12} ${y*.42}H${x0+W*.88}L${x0+W+12} ${y}Z`);let d=`M${x0+W*.12} ${y*.42}H${x0+W*.88}L${x0+W*.96} ${y*.74}`;const n=6,q=W*.92/n;for(let i=0;i<n;i++)d+=`q${-q/2} ${i%2?y*.3:y*.16} ${-q} 0`;P(d+'Z');R(x0,y,W,b-y);R(tw*.2,b,w-tw*.2,bot,3);}));
    if(!pen&&!bl)add(0,cap(lw,()=>p(`M${x0-1} 0V${h}`)));
    Rw.forEach((r,i)=>{const y=top+r.y,g=pen||bl?0:Math.min(5,r.h*.08),cy=y+r.h/2,is=Math.min(r.h*(bl?.62:.74),58),bx=x0+(pen||bl?0:14),bw=x0+W-bx;
      if(pen||bl){if(i)add(0,cap(lw,()=>p(`M${x0} ${y}h${W}`)));}else add(0,cap(lw,()=>{C(x0-1,cy,5);R(bx,y+g,bw,r.h-2*g,Math.min(12,r.h*.25));}));
      let ix=bx+Math.max(is*.72,Math.min(r.h*.42,44))+6;
      if(bl){const s=Math.min(r.h*.78,70);add(0,cap(2.2,()=>{R(bx+12,cy-s/2,s,s,4);R(bx+W-12-s*.7,cy-s/2,s*.7,s,4);p(`M${bx+W-12-s*.35} ${cy-s/2}v${s}M${bx+W-12-s*.7} ${cy}h${s*.7}`,'t');}));ix=bx+12+s/2;if(r.a&&ico)add(0,ic(r.a.icon,ix,cy,s*.76));const a=bx+24+s,b=bx+W-24-s*.7;name(r,(a+b)/2,cy,b-a,r.h*.72,30);}
      else{const hi=r.a&&ico&&r.a.icon;if(hi)add(0,ic(r.a.icon,ix,cy,is));const a=ix+is*.6+8;pen?name(r,(a+x0+W-10)/2,cy,x0+W-18-a,r.h*.74,30):name(r,a,cy,bx+bw-12-a,r.h*.74,30,'l');}
      add(0,time(r.s,tw-(pen||bl?8:14),pen||bl?y+Math.min(11,r.h*.3)+(bl?2:0):cy,Math.min(20,r.h*.5,tw*.3)));zone(r,0,y,w,r.h);if(r.h<16)warn='칸이 좁아요.';});
  }
  if(o.form==='diary'){ // 시간 눈금이 있는 두 쪽짜리. 칸 높이가 실제 시간 길이와 같다
    let z=null;for(const r of day)if(r.a&&WP.kindOf(r.a.name)==='sleep'&&(!z||r.n>z.n))z=r;const s0=blank?12:Math.floor((z?md(z.s+z.n):day[0].s)/2)*2,len=blank?36:Math.min(48,Math.max(12,Math.ceil((z?48-z.n+(md(z.s+z.n)-s0):48)/4)*4)),half=len/2,ft=z?Math.min(44,h*.08):0,gap=18,cw=(w-gap)/2,H=h-ft-12,u=(H-14)/half,tw=Math.min(46,cw*.2);
    for(const c of[0,1]){const x=c*(cw+gap);add(0,cap(lw,()=>{R(x,0,cw,H,10);p(`M${x+tw} 0V${H}`,'t');for(let i=1;i<half;i++)if(i%2===0){p(`M${x} ${7+i*u}h${cw}`,'t');}}));const dn=[];for(let i=1;i<half;i+=2)dn.push(`M${x+tw} ${7+i*u}H${x+cw}`);out.push({c:WP.parse(dn.join('')),f:null,s:'#000',w:1.1,da:[.1,6]});
      for(let i=0;i<half;i+=2)add(0,WP.label(String(o.h12?((md(s0+c*half+i)>>1)+11)%12+1:md(s0+c*half+i)>>1),'round',Math.min(19,u*.95),x+tw/2,7+(i+1)*u));}
    if(!blank)for(const r of day){if(r===z)continue;const a=md(r.s-s0);for(const c of[0,1]){const b0=Math.max(a,c*half),b1=Math.min(a+r.n,(c+1)*half);if(b1<=b0)continue;const x=c*(cw+gap)+tw,y=7+(b0-c*half)*u,hh=(b1-b0)*u;zone(r,x,y,cw-tw,hh);if(!r.a)continue;add(0,cap(lw,()=>R(x+6,y+1.5,cw-tw-13,hh-3,Math.min(9,hh*.25))));
        const is=Math.min(hh*.8,46,(cw-tw)*.24),hi=ico&&r.a.icon&&b1-b0>=1;if(hi)add(0,ic(r.a.icon,x+14+is*.55,y+hh/2,is));const tx=x+16+(hi?is*1.15:0);name(r,tx,y+hh/2,x+cw-tw-14-tx,hh*.82,25,'l');}}
    add(0,cap(lw,()=>{for(let i=0;i<4;i++){const y=H*(i+.5)/4;for(const d of[-9,9]){P(`M${cw-7} ${y+d-3}q${gap/2+7} -9 ${gap+14} 0v5q${-gap/2-7} -9 ${-gap-14} 0Z`);}}}));
    if(z){const y=h-ft;add(0,cap(lw,()=>R(0,y,w,ft,ft*.4)));if(ico)add(0,ic(z.a.icon||'moon',ft*1.05,y+ft/2,ft*.78));if(lab)add(0,WP.label(z.a.name,font,ft*.48,ft*1.9,y+ft/2,{align:'l'}));add(0,WP.label(`${tm(z.s,o.h12)} ~ ${tm(z.s+z.n,o.h12)}`,'round',ft*.46,w-ft*.6,y+ft/2,{align:'r'}));zone(z,0,y,w,ft);}
  }
  if(o.form==='cards'){const n=day.length,cols=n<=4?2:n<=12?3:4,rw=Math.ceil(n/cols),cw=w/cols,ch=h/rw,m=Math.min(9,cw*.05),sh=['sticky','round','torn','rect','spiral','double'];
    day.forEach((r,i)=>{const k=n-Math.floor(i/cols)*cols<cols?(cols-n%cols)*cw/2:0,x=(i%cols)*cw+m+k,y=Math.floor(i/cols)*ch+m,W=cw-2*m,H=ch-2*m,bx=WP.boxShapes[sh[(i*5+Math.floor(i/cols))%6]],s=[].concat(bx.draw(W,H,lw)),nn=bx.inset(W,H);for(const q of s)out.push(Object.assign({},q,{c:WP.xf(q.c,[1,0,0,1,x,y])}));
      const y0=y+nn[0]*.8,H2=H-nn[0]*.8-nn[2]*.8,is=Math.min(H2*.44,W*.4),t=Math.min(17,H2*.17);if(r.a&&ico)add(0,ic(r.a.icon,x+W/2,y0+is*.54,is));name(r,x+W/2,y0+H2*.63,W-20,H2*.24,24);if(!blank)add(0,WP.label(`${tm(r.s,o.h12)}~${tm(r.s+r.n,o.h12)}`,'round',t,x+W/2,y0+H2*.89));zone(r,x,y,W,H);});}
  if(o.form==='road'){const n=day.length,cols=n<=6?2:n<=12?3:4,rw=Math.ceil(n/cols),rh=h/rw,cw=w/cols,rr=Math.min(rh*.455,cw*.43),th=Math.min(rr*.95,rh*.42),X=i=>{const y=Math.floor(i/cols),c=i%cols;return[(y%2?cols-1-c:c)*cw+cw/2,y*rh+rh/2];};
    let d='';for(let y=0;y<rw;y++){const c=y*rh+rh/2,a=y%2?w-cw/2:cw/2,last=y===rw-1,b=last?X(n-1)[0]:y%2?cw/2:w-cw/2;d+=(y?'':`M${a} ${c}`)+`L${b} ${c}`;if(!last){const s=y%2?-1:1;d+=`C${b+s*(cw/2-th*.15)} ${c} ${b+s*(cw/2-th*.15)} ${c+rh} ${b} ${c+rh}`;}}
    const c=WP.parse(d);out.push({c,f:null,s:'#000',w:th},{c,f:null,s:'#fff',w:th-2*lw},{c,f:null,s:'#000',w:1.6,da:[9,9]});
    day.forEach((r,i)=>{const [x,y]=X(i);add(0,cap(lw,()=>C(x,y,rr)));const a=rr*(ico?.62:.2);if(r.a&&ico)add(0,ic(r.a.icon,x,y-rr*.34,rr*.86));name(r,x,y+(ico?rr*.32:-rr*.05),rr*1.55,rr*.44,24);if(!blank)add(0,WP.label(tm(r.s,o.h12),'round',Math.min(18,rr*.27),x,y+rr*.7));else if(0)a;zone(r,x-rr,y-rr,rr*2,rr*2);});}
  if(o.form==='train'){const n=day.length+1,cols=n<=6?2:n<=15?3:4,rw=Math.ceil(n/cols),rh=h/rw,cw=w/cols;
    for(let y=0;y<rw;y++){const Y=(y+1)*rh-rh*.07;add(0,cap(lw,()=>{p(`M0 ${Y}H${w}`);let d='';for(let x=10;x<w;x+=22)d+=`M${x} ${Y}l-6 ${rh*.05}`;p(d,'t');}));}
    for(let i=0;i<n;i++){const c=i%cols,y=Math.floor(i/cols)*rh,x=c*cw+7,W=cw-14,b=y+rh*.8,t=y+rh*.13,wr=Math.min(rh*.1,W*.09);
      if(i%cols||i)add(0,cap(lw,()=>{if(c)p(`M${x-14} ${b-rh*.08}h14`,'b');}));
      if(!i){add(0,cap(lw,()=>{const m=x+W*.4;P(`M${m} ${b}V${y+rh*.38}H${x+W*.18}Q${x} ${y+rh*.4} ${x} ${b-rh*.12}V${b}Z`);P(`M${x+W*.13} ${y+rh*.38}V${y+rh*.2}h${W*.13}v${rh*.18}Z`);R(x+W*.1,y+rh*.14,W*.19,rh*.07,3);R(m,t,W*.6,b-t,6);R(m-8,t-rh*.03,W*.6+14,rh*.08,5);const q=Math.min(W*.4,rh*.36);R(m+W*.3-q/2,t+rh*.13,q,q,6);C(x+W*.17,y+rh*.58,Math.min(rh*.09,W*.09));for(const k of[.15,.36,.58,.82]){C(x+W*k,b+1,wr);C(x+W*k,b+1,wr*.35);}P(`M${x} ${b-rh*.08}l-6 ${rh*.1}h${W*.1}v${-rh*.1}Z`);}));
        add(0,ic('penguin',x+W*.7,t+rh*.13+Math.min(W*.4,rh*.36)/2,Math.min(W*.4,rh*.36)*.84));continue;}
      const r=day[i-1];add(0,cap(lw,()=>{R(x,t+rh*.03,W,b-t-rh*.03,7);R(x-4,t-rh*.02,W+8,rh*.08,5);for(const k of[.2,.8]){C(x+W*k,b+1,wr);C(x+W*k,b+1,wr*.35);}}));const q=b-t-rh*.1;if(r.a&&ico)add(0,ic(r.a.icon,x+W/2,t+rh*.08+q*.27,Math.min(q*.45,W*.5)));name(r,x+W/2,t+rh*.08+q*.65,W-14,q*.31,26);if(!blank)add(0,WP.label(tm(r.s,o.h12),'round',Math.min(18,q*.18),x+W/2,t+rh*.08+q*.91));zone(r,x,t,W,b-t);}}
  const cells=doc[f.cell]||{},cf=o.cellFont||'hand',cell=(key,x,y,W,H,al)=>{zones.push({k:'cell',i:key,x,y,w:W,h:H});const t=(cells[key]||'').trim();if(!t)return;let s=Math.min(26,H*.7),L;for(;;){L=WP.wrap(t,cf,s,W-10);if(L.length*s*1.15<=H-4||s<=10)break;s-=1;}if(L.length*s*1.15>H)warn='글이 길어서 칸을 넘쳐요.';L.forEach((q,j)=>add(0,WP.label(q,cf,s,x+W/2,y+H/2+(j-(L.length-1)/2)*s*1.15)));};
  if(o.form==='week'){const hd=Math.min(48,h*.09),lx=Math.min(74,w*.13),cw=(w-lx)/3,rh=(h-hd)/7;
    add(0,cap(lw,()=>{R(0,0,w,h,14);P(`M0 ${hd}V14Q0 0 14 0H${w-14}Q${w} 0 ${w} 14V${hd}Z`);let d='';for(let i=1;i<7;i++)d+=`M0 ${hd+i*rh}H${w}`;for(let i=0;i<3;i++)d+=`M${lx+i*cw} 0V${h}`;p(d,'t');}));
    ['아침','낮','저녁'].forEach((t,i)=>{add(0,ic(['sun','cloud','moon'][i],lx+(i+.5)*cw-hd*.85,hd/2,hd*.7),WP.label(t,font,hd*.5,lx+(i+.5)*cw+hd*.25,hd/2));});
    [...'월화수목금토일'].forEach((t,i)=>{const y=hd+(i+.5)*rh;add(0,cap(lw,()=>C(lx/2,y,Math.min(lx*.36,rh*.36))),WP.label(t,font,Math.min(lx*.4,rh*.42),lx/2,y));for(let j=0;j<3;j++)cell(`${i}-${j}`,lx+j*cw,hd+i*rh,cw,rh);});}
  if(o.form==='month'){const [Y,M]=(o.ym||WP.ymNext()).split('-').map(Number),f0=new Date(Y,M-1,1).getDay(),dn=new Date(Y,M,0).getDate(),rw=Math.ceil((f0+dn)/7),hh=Math.min(70,h*.12),hd=Math.min(34,h*.06),cw=w/7,rh=(h-hh-hd)/rw;
    add(0,cap(lw,()=>{R(0,hh*.45,w,h-hh*.45,14);p(`M0 ${hh}H${w}M0 ${hh+hd}H${w}`);let d='';for(let i=1;i<7;i++)d+=`M${i*cw} ${hh}V${h}`;for(let i=1;i<rw;i++)d+=`M0 ${hh+hd+i*rh}H${w}`;p(d,'t');for(const x of[.12,.3,.7,.88]){P(`M${w*x-5} ${hh*.7}V${hh*.18}q5 -8 10 0V${hh*.7}Z`);}}));
    const t=WP.textArt({text:M+'월',font:'hanbit',size:hh*.62,style:'outline',ow:1.8});add(0,cap(lw,()=>R(w/2-t.w/2-14,hh*.12,t.w+28,hh*.78,10)));for(const q of t.nodes)out.push(Object.assign({},q,{c:WP.xf(q.c,[1,0,0,1,w/2-t.w/2,hh*.51-t.h/2])}));
    [...'일월화수목금토'].forEach((q,i)=>add(0,WP.label(q,font,hd*.6,(i+.5)*cw,hh+hd/2)));const ns=Math.min(17,rh*.24);
    for(let i=1;i<=dn;i++){const c=(f0+i-1)%7,r=Math.floor((f0+i-1)/7),x=c*cw,y=hh+hd+r*rh;add(0,WP.label(String(i),'round',ns,x+7,y+ns*.75,{align:'l'}));cell(`${Y}-${M}-${i}`,x+2,y+ns*1.15,cw-4,rh-ns*1.25);}}
  if(tiny<9.4&&!warn)warn='글자가 너무 작아요. 크게 늘려요.';
  return{w,h,nodes:out,warn,zones};};
WP.ymNext=()=>{const d=new Date(),m=d.getMonth()+1;return m>=3?(m<8?`${d.getFullYear()}-${Math.max(m,7)}`:m===8?`${d.getFullYear()}-8`:`${d.getFullYear()+1}-1`):`${d.getFullYear()}-${m}`;};
/* 펜 글씨는 표마다(달력은 달마다) 따로 보관한다 */
WP.inkKey=o=>o.form==='month'?'month:'+(o.ym||WP.ymNext()):o.form;
WP.isDay=o=>o.type==='clock'||(o.type==='plan'&&!(F[o.form]||F.list).cell);WP.isPlan=o=>o.type==='clock'||o.type==='plan';
/* 동그라미 ↔ 다른 모양으로 바꿀 때 알맞은 크기 */
WP.toForm=(o,form)=>{const cx=o.x,cy=o.y;if(form==='circle'){const b=WP.clockBox('simple',100),w=Math.max(260,Math.min(o.w,o.h*100/b.h,660));return{type:'clock',face:'simple',form:undefined,ink:undefined,w,h:WP.clockBox('simple',w).h,x:cx,y:cy};}
  let w=o.w,h=o.h;if(o.type==='clock'){w=Math.min(o.w,600);h=Math.min(o.h,620);w=Math.max(w,300);h=Math.max(h,340);}return{type:'plan',form,ink:undefined,w,h,x:cx,y:cy};};
})();
