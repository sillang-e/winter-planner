/* 상자 모양, 도형, 테두리, 배경 무늬 */
(function(){
'use strict';const WP=window.WP,D=WP.D,{S,s,P,p,G,l,E,C,R,at,mir,star,heart,flake,spark}=D;
const cap=(lw,fn)=>{const n=WP.capture(fn);for(const k of n){k.w*=lw/5;if(k.da)k.da=k.da.map(v=>v*lw/3);}return n;};WP.cap=cap;
const B=WP.boxShapes={},def=(id,name,inset,draw)=>B[id]={name,inset:typeof inset==='function'?inset:()=>inset,draw:(w,h,lw=2.6)=>cap(lw,()=>draw(w,h))};
// 울퉁불퉁 테두리: 사각형 둘레를 따라 둥근 물결을 만든다
function scallop(x,y,w,h,q,dep,o){const nx=Math.max(2,Math.round(w/q)),ny=Math.max(2,Math.round(h/q)),a=w/nx,b=h/ny;let d=`M${x} ${y}`;
  for(let i=0;i<nx;i++)d+=`q${a/2} ${-dep} ${a} 0`;for(let i=0;i<ny;i++)d+=`q${dep} ${b/2} 0 ${b}`;for(let i=0;i<nx;i++)d+=`q${-a/2} ${dep} ${-a} 0`;for(let i=0;i<ny;i++)d+=`q${-dep} ${-b/2} 0 ${-b}`;P(d+'Z',o);}
const seed=n=>{let x=n*9301+49297;return()=>(x=(x*9301+49297)%233280)/233280;};
def('rect','네모',[12,14,12,14],(w,h)=>R(0,0,w,h));
def('round','둥근 네모',[14,16,14,16],(w,h)=>R(0,0,w,h,Math.min(26,h*.3)));
def('dash','점선',[14,16,14,16],(w,h)=>R(0,0,w,h,Math.min(18,h*.25),'d'));
def('double','두 줄',[20,22,20,22],(w,h)=>{R(0,0,w,h,8);R(8,8,w-16,h-16,4,'t');});
def('cloud','구름',(w,h)=>{const q=Math.min(26,h*.16);return[q+8,q+12,q+8,q+12];},(w,h)=>{const q=Math.min(26,h*.16);scallop(q*.7,q*.7,w-q*1.4,h-q*1.4,Math.max(34,Math.min(w,h)*.24),q*1.35);});
def('ribbon','리본',(w,h)=>[10,Math.min(60,w*.13)+10,Math.min(20,h*.2)+8,Math.min(60,w*.13)+10],(w,h)=>{const t=Math.min(60,w*.13),e=Math.min(20,h*.2),f=t*.55;
  for(const k of[0,1])at(k?w:0,0,1,0,()=>{const g=k?-1:1;P(`M0 ${e}H${g*(t+f)}V${h}H0L${g*t*.45} ${(h+e)/2}Z`);P(`M${g*t} ${h-e}L${g*(t+f)} ${h}V${h-e}Z`,'k');});R(t,0,w-2*t,h-e,3);});
def('sticky','메모지',[30,14,16,14],(w,h)=>{const c=Math.min(34,h*.2);P(`M0 12H${w}V${h-c}L${w-c} ${h}H0Z`);P(`M${w} ${h-c}Q${w-c*.8} ${h-c*.9} ${w-c} ${h}Z`);at(w/2,12,1,-3,()=>{const t=Math.min(70,w*.3);P(`M${-t/2} -11l5 5l-5 5l5 5l-5 7H${t/2}l-5-6l5-5l-5-5l5-6Z`);});});
def('torn','찢어진 종이',[16,16,24,16],(w,h)=>{const r=seed(7),n=Math.max(8,Math.round(w/16));let d=`M0 0H${w}V${h-14}`;for(let i=1;i<n;i++)d+=`L${w-w*i/n} ${h-(i%2?1:12)-r()*5}`;P(d+`L0 ${h-12}Z`);p(`M8 10V${h-26}`,'t');});
def('spiral','공책',[36,16,14,16],(w,h)=>{R(0,12,w,h-12,10);const n=Math.max(4,Math.round(w/30)),q=w/n;for(let i=0;i<n;i++){const x=q*(i+.5);C(x,26,3.6,'t');P(`M${x-3} 25q-7-24 4-24t5 22`,'o');}});
def('parch','옛날 종이',[22,24,22,24],(w,h)=>{const r=seed(3),e=(n,L,f)=>{let a=[];for(let i=1;i<n;i++)a.push(f(L*i/n,(r()-.5)*7));return a;};const nx=Math.round(w/38)+2,ny=Math.round(h/38)+2;
  const q=[[4,4],...e(nx,w,(t,j)=>[t,5+j]),[w-4,4],...e(ny,h,(t,j)=>[w-5+j,t]),[w-4,h-4],...e(nx,w,(t,j)=>[w-t,h-5+j]),[4,h-4],...e(ny,h,(t,j)=>[5+j,h-t])];S(q.map(v=>v.join(',')).join(' '));
  p(`M${w*.12} ${h-15}l9-7l3 8M${w-16} ${h*.2}l-9 6l7 5M14 ${h*.6}l8 5l-7 5`,'t');});
def('scroll','두루마리',(w,h)=>[Math.min(30,h*.2)+8,26,Math.min(30,h*.2)+8,26],(w,h)=>{const q=Math.min(30,h*.2);R(12,q*.5,w-24,h-q);for(const y of[0,h-q]){R(0,y,w,q,q/2);C(q/2,y+q/2,q*.22,'t');C(w-q/2,y+q/2,q*.22,'t');}});
def('frame','액자',[30,30,30,30],(w,h)=>{R(0,0,w,h,4);R(20,20,w-40,h-40,3);l(`0 0L20 20M${w} 0L${w-20} 20M0 ${h}L20 ${h-20}M${w} ${h}L${w-20} ${h-20}`);const n=Math.max(1,Math.round((w-60)/46));for(let i=0;i<n;i++)for(const y of[10,h-10])star(30+(w-60)*(i+.5)/n,y,6,2.8,5,-90,'t');});
def('quest','게임',[24,24,22,24],(w,h)=>{const q=8,z=(o,c)=>{const a=o,b=o+c;P(`M${b} ${a}H${w-b}V${b}H${w-a}V${h-b}H${w-b}V${h-a}H${b}V${h-b}H${a}V${b}H${b}Z`);};z(0,q);z(9,6);for(const [x,y] of[[17,17],[w-24,17],[17,h-24],[w-24,h-24]])R(x,y,7,7,0,'k');});
def('snow','눈',[36,18,16,18],(w,h)=>{R(3,14,w-6,h-14,8);const n=Math.max(4,Math.round(w/44)),q=w/n;let d=`M0 18Q0 2 16 4`;for(let i=0;i<n;i++)d+=`Q${16+(w-32)*(i+.5)/n} ${i%2?-3:1} ${16+(w-32)*(i+1)/n} 4`;d+=`Q${w} 2 ${w} 18`;for(let i=0;i<n;i++)d+=`q${-q*.1} ${i%2?22:14} ${-q*.5} ${i%2?20:13}t${-q*.5} ${i%2?-20:-13}`;P(d+'Z');flake(w-22,h-20,12,'t');});
def('letter','편지지',[26,24,22,24],(w,h)=>{R(0,0,w,h,5);R(10,10,w-20,h-20,3,'d');heart(w-26,24,9,'t');heart(24,h-22,7,'t');});
def('bubble','말풍선',(w,h)=>[14,20,Math.min(34,h*.22)+10,20],(w,h)=>{const t=Math.min(34,h*.22),H=h-t,r=Math.min(36,H*.45);P(`M${r} 0H${w-r}Q${w} 0 ${w} ${r}V${H-r}Q${w} ${H} ${w-r} ${H}H${w*.34}Q${w*.27} ${h-3} ${w*.14} ${h}Q${w*.21} ${H+t*.5} ${w*.2} ${H}H${r}Q0 ${H} 0 ${H-r}V${r}Q0 0 ${r} 0Z`);});
def('burst','뾰족 말풍선',(w,h)=>[h*.2,w*.15,h*.2,w*.15],(w,h)=>{const n=Math.max(10,Math.min(18,Math.round((w+h)/34))),r=seed(11);let d='';for(let i=0;i<2*n;i++){const a=i*Math.PI/n-1.3,q=i%2?.76+r()*.05:.94+r()*.06;d+=(i?'L':'M')+(w/2+w/2*q*Math.cos(a))+' '+(h/2+h/2*q*Math.sin(a));}P(d+'Z');});
def('heartbox','하트',(w,h)=>[h*.24,w*.17,h*.3,w*.17],(w,h)=>P(`M${w/2} ${h}C${w*-.16} ${h*.62} ${-w*.06} ${h*.02} ${w*.28} ${h*.01}Q${w*.43} ${h*.01} ${w/2} ${h*.17}Q${w*.57} ${h*.01} ${w*.72} ${h*.01}C${w*1.06} ${h*.02} ${w*1.16} ${h*.62} ${w/2} ${h}Z`));
def('sign','팻말',(w,h)=>[14,40,Math.min(46,h*.28)+8,20],(w,h)=>{const t=Math.min(46,h*.28),H=h-t;R(w*.2,H-8,16,t+8,2);R(w*.7,H-8,16,t+8,2);P(`M4 4H${w-28}L${w} ${H/2}L${w-28} ${H}H4L0 ${H*.6}L6 ${H*.4}Z`);C(16,H/2,3.4,'t');C(w-34,H/2,3.4,'t');});
def('ticket','입장권',[16,60,16,26],(w,h)=>{const c=Math.min(14,h*.14);P(`M0 0H${w}V${h/2-c}A${c} ${c} 0 0 0 ${w} ${h/2+c}V${h}H0V${h/2+c}A${c} ${c} 0 0 0 0 ${h/2-c}Z`);p(`M${w-48} 6V${h-6}`,'d');star(w-25,h/2,13,6);});
def('none','없음',[4,6,4,6],()=>{});
WP.boxOrder=Object.keys(B);
WP.box=(k,w,h,lw)=>(B[k]||B.rect).draw(w,h,lw);
/* ---------- 도형 ---------- */
const poly=(n,rot=-90)=>(w,h)=>{let a=[];for(let i=0;i<n;i++){const t=(rot+i*360/n)*Math.PI/180;a.push([Math.cos(t),Math.sin(t)]);}const X=a.map(v=>v[0]),Y=a.map(v=>v[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);G(a.map(v=>`${(v[0]-x0)/(x1-x0)*w} ${(v[1]-y0)/(y1-y0)*h}`).join('L'));};
const bx=k=>(w,h)=>{const n=B[k].draw(w,h,5);const o=WP.capture(()=>{});return n;};
WP.shapes={
 circle:{n:'원',a:1,f:(w,h)=>E(w/2,h/2,w/2,h/2)},ellipse:{n:'타원',s:[180,110],f:(w,h)=>E(w/2,h/2,w/2,h/2)},square:{n:'정사각형',a:1,f:(w,h)=>R(0,0,w,h)},rect:{n:'직사각형',s:[190,110],f:(w,h)=>R(0,0,w,h)},
 round:{n:'둥근 사각형',s:[190,110],f:(w,h)=>R(0,0,w,h,Math.min(w,h)*.22)},tri:{n:'삼각형',f:poly(3)},penta:{n:'오각형',f:poly(5)},hexa:{n:'육각형',s:[160,140],f:poly(6,0)},
 star:{n:'별',f:(w,h)=>{const n=WP.capture(()=>star(0,0,100,46))[0],b=WP.bounds([n]);D.P(WP.str(WP.xf(n.c,[w/b.w,0,0,h/b.h,-b.x*w/b.w,-b.y*h/b.h])));}},
 heart:{n:'하트',f:(w,h)=>P(`M${w/2} ${h}C${-w*.2} ${h*.55} ${-w*.05} 0 ${w*.27} 0Q${w*.43} 0 ${w/2} ${h*.22}Q${w*.57} 0 ${w*.73} 0C${w*1.05} 0 ${w*1.2} ${h*.55} ${w/2} ${h}Z`)},
 cloud:{n:'구름',s:[200,130],f:(w,h)=>P(`M${w*.2} ${h}C${-w*.06} ${h} ${-w*.05} ${h*.52} ${w*.16} ${h*.5}C${w*.12} ${h*.1} ${w*.42} ${-h*.04} ${w*.52} ${h*.22}C${w*.68} ${h*.02} ${w*.88} ${h*.18} ${w*.84} ${h*.46}C${w*1.05} ${h*.5} ${w*1.04} ${h} ${w*.8} ${h}Z`)},
 bubble:{n:'말풍선',s:[210,140],box:'bubble'},burst:{n:'뾰족 말풍선',s:[210,150],box:'burst'},ribbon:{n:'리본',s:[260,80],box:'ribbon'},
 think:{n:'생각 풍선',s:[200,150],f:(w,h)=>{scallop(w*.1,h*.09,w*.8,h*.58,w*.24,h*.13);E(w*.26,h*.86,w*.05,h*.045);E(w*.17,h*.96,w*.03,h*.03);}},
 moon:{n:'달',s:[120,150],f:(w,h)=>P(`M${w*.75} 0C${-w*.25} ${h*.02} ${-w*.25} ${h*.98} ${w*.75} ${h}C${w*.92} ${h} ${w} ${h*.93} ${w} ${h*.88}C${w*.35} ${h*.85} ${w*.35} ${h*.15} ${w} ${h*.12}C${w} ${h*.07} ${w*.92} 0 ${w*.75} 0Z`)},
 line:{n:'직선',s:[220,24],line:1,f:(w,h)=>l(`0 ${h/2}H${w}`)},dash:{n:'점선',s:[220,24],line:1,f:(w,h)=>{const n=p(`M0 ${h/2}H${w}`);n.da=[14,12];}},
 arrow:{n:'화살표',s:[220,60],line:1,f:(w,h)=>{const a=Math.min(34,w*.3);p(`M0 ${h/2}H${w-3}M${w-a} ${h*.08}L${w-2} ${h/2}L${w-a} ${h*.92}`);}},
 barrow:{n:'굵은 화살표',s:[200,100],f:(w,h)=>P(`M0 ${h*.28}H${w*.6}V0L${w} ${h/2}L${w*.6} ${h}V${h*.72}H0Z`)},
 wave:{n:'물결선',s:[240,36],line:1,f:(w,h)=>{const n=Math.max(2,Math.round(w/50)),q=w/n;let d=`M0 ${h/2}`;for(let i=0;i<n;i++)d+=`c${q*.25} ${-h*.62} ${q*.25} ${-h*.62} ${q/2} 0s${q*.25} ${h*.62} ${q/2} 0`;p(d);}},
 zigzag:{n:'지그재그',s:[240,36],line:1,f:(w,h)=>{const n=Math.max(3,Math.round(w/34)),q=w/n;let d=`M0 ${h}`;for(let i=0;i<n;i++)d+=`l${q/2} ${-h}l${q/2} ${h}`;p(d);}},
 fscallop:{n:'물결 액자',s:[260,200],f:(w,h)=>{scallop(10,10,w-20,h-20,34,14);R(24,24,w-48,h-48,8,'t');}},
 fphoto:{n:'사진 액자',s:[200,230],f:(w,h)=>{R(0,0,w,h,4);R(w*.08,w*.08,w*.84,h-w*.36,2);}},
 fstar:{n:'별 액자',s:[260,200],f:(w,h)=>{R(10,10,w-20,h-20,14);for(const [x,y] of[[14,14],[w-14,14],[14,h-14],[w-14,h-14]])star(x,y,17,8);}},
 fcorner:{n:'모서리 액자',s:[260,200],f:(w,h)=>{const c=26;P(`M${c} 0H${w-c}A${c} ${c} 0 0 0 ${w} ${c}V${h-c}A${c} ${c} 0 0 0 ${w-c} ${h}H${c}A${c} ${c} 0 0 0 0 ${h-c}V${c}A${c} ${c} 0 0 0 ${c} 0Z`);P(`M${c+4} 10H${w-c-4}Q${w-c+2} ${c-2} ${w-10} ${c+4}V${h-c-4}Q${w-c+2} ${h-c+2} ${w-c-4} ${h-10}H${c+4}Q${c-2} ${h-c+2} 10 ${h-c-4}V${c+4}Q${c-2} ${c-2} ${c+4} 10Z`,'t');}},
};
for(const k of['spiral','frame','scroll','quest','ticket','sign'])WP.shapes['f'+k]={n:B[k].name,s:[260,200],box:k};
WP.shapeArt=(k,w,h,lw,fill)=>{const q=WP.shapes[k]||WP.shapes.circle,n=q.box?B[q.box].draw(w,h,lw):cap(lw,()=>q.f(w,h));if(fill===false)for(const x of n)if(x.f==='#fff')x.f=null;return n;};
/* ---------- 테두리 ---------- */
const FR=WP.frames={},fr=(id,name,f)=>FR[id]={name,draw:(w,h)=>{const n=cap(3,()=>f(w,h));for(const k of n){if(k.f==='#fff'){const b=WP.bounds([k]);if(b.w>w*.7&&b.h>h*.5)k.f=null;}}return n;}};
const st=(id,x,y,w,rot=0,lw=5)=>{const n=WP.stickerAt(id,-w/2,0,w,0,false,lw),b=WP.bounds(n);const m=WP.mul(WP.mat(x,y,1,rot),[1,0,0,1,0,-b.y-b.h/2]);for(const k of n)Object.assign(D.p('M0 0'),{c:WP.xf(k.c,m),f:k.f,s:k.s,w:k.w});};
const side=(w,h,m,step,f)=>{const nx=Math.max(1,Math.round((w-2*m)/step)),ny=Math.max(1,Math.round((h-2*m)/step));let i=0;
  for(let a=0;a<=nx;a++){const x=m+(w-2*m)*a/nx;f(x,0,i++,'t');}for(let a=1;a<ny;a++)f(w,m+(h-2*m)*a/ny,i++,'r');for(let a=nx;a>=0;a--)f(m+(w-2*m)*a/nx,h,i++,'b');for(let a=ny-1;a>0;a--)f(0,m+(h-2*m)*a/ny,i++,'l');};
fr('snow','눈꽃',(w,h)=>{R(12,12,w-24,h-24,20);R(21,21,w-42,h-42,13,'t');side(w,h,12,56,(x,y,i)=>{const X=Math.min(w-16,Math.max(16,x)),Y=Math.min(h-16,Math.max(16,y));if((x<20||x>w-20)&&(y<5||y>h-5))return;i%2?C(X,Y,5.5):(C(X,Y,14,'n'),flake(X,Y,14));});for(const [x,y] of[[28,28],[w-28,28],[28,h-28],[w-28,h-28]]){C(x,y,30,'n');at(x,y,.32,0,()=>{for(let i=0;i<6;i++)at(0,0,1,i*60,()=>P('M-8 -20V-52L-24 -66L-15 -75L-8 -68V-84L0 -94L8 -84V-68L15 -75L24 -66L8 -52V-20Z'));star(0,0,34,20,6,-60);});}});
fr('starmoon','별과 달',(w,h)=>{R(14,14,w-28,h-28,10,'t');side(w,h,60,72,(x,y,i)=>{const X=Math.min(w-16,Math.max(16,x)),Y=Math.min(h-16,Math.max(16,y));i%3===0?star(X,Y,15,7):i%3===1?C(X,Y,4.5):spark(X,Y,14,'');});for(const [x,y,k] of[[26,26,0],[w-26,26,1],[26,h-26,1],[w-26,h-26,0]])k?star(x,y,27,13):at(x,y,.27,0,()=>P('M26 -88q-96 4-104 88q6 86 96 90q46-2 64-40q-74 20-92-46q-6-58 36-92Z'));});
fr('forest','숲',(w,h)=>{R(8,8,w-16,h-16,12);let d=`M4 34Q0 2 30 6`;const n=Math.round(w/70);for(let i=0;i<n;i++)d+=`Q${30+(w-60)*(i+.5)/n} ${-4} ${30+(w-60)*(i+1)/n} 6`;d+=`Q${w} 2 ${w-4} 34`;for(let i=0;i<n;i++){const q=(w-8)/n;d+=`q${-q*.1} ${i%2?20:8} ${-q*.5} ${i%2?18:7}t${-q*.5} ${i%2?-18:-7}`;}P(d+'Z');
  const m=Math.round(w/58);for(let i=0;i<m;i++){const x=(i+.5)*w/m,k=.36+[.16,0,.1,.22,.05][i%5]*(Math.abs(i-(m-1)/2)>m*.28?1.2:.2);at(x,h-12,k,0,()=>{R(-10,-16,20,20,2);P('M0 -78L48 -14H-48Z');P('M0 -112L40 -50H-40Z');P('M0 -146L30 -88H-30Z');});}
  let g=`M4 ${h-4}V${h-20}`;const q=(w-8)/6;for(let i=0;i<6;i++)g+=`q${q/2} ${i%2?-14:-6} ${q} 0`;P(g+`V${h-4}Z`);for(let i=0;i<9;i++){C(8,90+i*(h-260)/8,i%2?4:7);C(w-8,120+i*(h-290)/8,i%2?7:4);}});
fr('cloud','구름',(w,h)=>{scallop(20,20,w-40,h-40,58,30);scallop(28,28,w-56,h-56,58,24,'t');});
fr('animal','동물',(w,h)=>{R(10,10,w-20,h-20,26);R(18,18,w-36,h-36,20,'d');const hd=(x,y,k,t,r)=>at(x,y,k,r,()=>{if(t==='bear'){C(-24,-24,12);C(24,-24,12);C(0,0,34);E(0,9,13,9);C(0,5,4,'k');}if(t==='cat'){P('M-30 -8L-28 -42L-10 -30H10L28 -42L30 -8q2 38-30 40q-32-2-30-40Z');C(0,6,3,'k');p('M-18 8h-16M18 8h16M-17 14l-14 4M17 14l14 4','t');}if(t==='rabbit'){E(-14,-46,10,24,-8);E(14,-46,10,24,8);C(0,0,32);C(0,7,3.4,'k');}if(t==='chick'){p('M0 -32q-6-12 2-16');C(0,0,32);G('-8 6L8 6L0 15');}if(t==='penguin'){C(0,0,33);P('M0 -14q-26-20-26 10q4 26 26 28q22-2 26-28q0-30-26-10Z');G('-7 6L7 6L0 14');}if(t==='fox'){P('M-30 -8L-32 -44L-10 -28H10L32 -44L30 -8L0 32Z');P('M-30 -8Q-10 -8 0 10Q10 -8 30 -8L0 32Z');C(0,27,4,'k');}D.dots(0,-3,12,3.6);});
  hd(34,36,.78,'bear',-12);hd(w-34,36,.78,'cat',12);hd(34,h-34,.78,'penguin',-10);hd(w-34,h-34,.78,'rabbit',10);hd(20,h*.5,.5,'fox',0);hd(w-20,h*.5,.5,'chick',0);const paw=(x,y,r)=>at(x,y,.52,r,()=>{E(0,6,11,9);for(const [a,b] of[[-14,-5],[-5,-13],[5,-13],[14,-5]])E(a,b,4.2,5.5);});for(let i=1;i<8;i++)if(i!==4)for(const x of[14,w-14]){C(x,h*i/8,13,'n');paw(x,h*i/8,i%2?-14:14);}for(let i=1;i<7;i++)for(const y of[14,h-14]){C(w*i/7,y,13,'n');paw(w*i/7,y,i%2?76:104);}});
fr('pixel','게임',(w,h)=>{const q=12,z=(o)=>P(`M${o+2*q} ${o}H${w-o-2*q}V${o+q}H${w-o-q}V${o+2*q}H${w-o}V${h-o-2*q}H${w-o-q}V${h-o-q}H${w-o-2*q}V${h-o}H${o+2*q}V${h-o-q}H${o+q}V${h-o-2*q}H${o}V${o+2*q}H${o+q}V${o+q}H${o+2*q}Z`);z(4);z(22);const nx=Math.floor((w-120)/24),ny=Math.floor((h-120)/24);for(let i=0;i<nx;i++)if(i%2===0)for(const y of[8,h-20])R(60+(w-120)*(i+.5)/nx-6,y,12,12,0,'t');for(let i=0;i<ny;i++)if(i%2===0)for(const x of[8,w-20])R(x,60+(h-120)*(i+.5)/ny-6,12,12,0,'t');
  for(const [x,y] of[[2,2],[w-58,2],[2,h-54],[w-58,h-54]]){D.pix(['.oo.oo.','ooooooo','ooooooo','.ooooo.','..ooo..','...o...'],x,y,8);}});
fr('space','우주',(w,h)=>{R(14,14,w-28,h-28,24);side(w,h,90,84,(x,y,i)=>{const X=Math.min(w-14,Math.max(14,x)),Y=Math.min(h-14,Math.max(14,y));C(X,Y,13,'n');i%3===0?spark(X,Y,13,''):i%3===1?star(X,Y,12,5.5):C(X,Y,5);});C(38,38,36,'n');C(w-38,38,36,'n');C(38,h-38,36,'n');C(w-38,h-38,36,'n');st('planet',38,36,72);st('rocket',w-36,38,56);st('ufo',36,h-36,62);st('shootstar',w-38,h-36,68);});
fr('ribbon','리본',(w,h)=>{R(12,12,w-24,h-24,6);R(24,24,w-48,h-48,4,'d');for(const [x,y,r] of[[43,41,-45],[w-43,41,45]]){st('bow',x,y,74,r);}st('bow',w/2,27,58);for(const [x,y] of[[18,h-18],[w-18,h-18]]){heart(x,y,20);}for(let i=1;i<6;i++)if(i!==3){heart(w*i/6,h-14,8);heart(w*i/6,14,8);}for(let i=1;i<8;i++){heart(14,h*i/8,8);heart(w-14,h*i/8,8);}});
fr('diary','다이어리',(w,h)=>{R(20,4,w-26,h-8,18);R(34,14,w-50,h-28,12,'d');const n=22;for(let i=0;i<n;i++){const y=34+(h-68)*i/(n-1);C(32,y,5);P(`M32 ${y-3}Q6 ${y-15} 4 ${y}Q6 ${y+10} 32 ${y+4}Z`);}for(let i=0;i<4;i++)P(`M${w-8} ${90+i*92}h8q0 0 0 6v52q0 6 0 6h-8Z`);});
fr('candy','사탕',(w,h)=>{R(8,8,w-16,h-16,22);R(26,26,w-52,h-52,8);const nx=Math.round((w-60)/26),ny=Math.round((h-60)/26);for(let i=0;i<nx;i++){const x=34+(w-68)*i/nx;p(`M${x} 26L${x+12} 8M${x} ${h-8}L${x+12} ${h-26}`);}for(let i=0;i<ny;i++){const y=38+(h-68)*i/ny;p(`M8 ${y}L26 ${y-10}M${w-26} ${y}L${w-8} ${y-10}`);}for(const [x,y] of[[20,20],[w-20,20],[20,h-20],[w-20,h-20]]){C(x,y,22);star(x,y,14,6.5);}});
fr('double','두 줄',(w,h)=>{R(2,2,w-4,h-4,10,'b');R(14,14,w-28,h-28,5,'t');});
/* ---------- 배경 무늬(가늘고 옅게: 글과 시계는 흰 바탕이라 가려지지 않는다) ---------- */
const BG=WP.bgs={},bg=(id,name,f)=>BG[id]={name,draw:(w,h)=>{const n=WP.capture(()=>f(w,h));for(const k of n){if(k.f)k.f='#fff';k.w=k.g?1:k.w<4?.8:1.1;if(k.g)k.s='#b5b5b5';}return n;}};
const tile=(w,h,q,f)=>{let i=0;for(let y=q*.55,r=0;y<h-q*.3;y+=q*.86,r++)for(let x=q*(r%2?1:.5);x<w-q*.2;x+=q)f(x,y,i++,r);};
bg('snowfall','함박눈',(w,h)=>tile(w,h,62,(x,y,i)=>C(x+((i*37)%17)-8,y+((i*53)%19)-9,[4,8,5.5,11,3.5][i%5])));
bg('flakes','눈꽃',(w,h)=>tile(w,h,92,(x,y,i)=>i%2?flake(x,y,20,'t'):C(x,y,4.5)));
bg('stars','별',(w,h)=>tile(w,h,78,(x,y,i)=>i%3?star(x,y,i%3===1?12:8,i%3===1?5.5:3.6,5,-90+(i*13)%30):spark(x,y,11)));
bg('hearts','하트',(w,h)=>tile(w,h,74,(x,y,i)=>at(x,y,1,(i%3-1)*14,()=>heart(0,0,i%2?11:7.5))));
bg('clouds','구름',(w,h)=>tile(w,h,128,(x,y,i)=>P(`M${x-24} ${y+12}q-16-2-14-14t15-10q3-15 18-14t17 10q14-3 16 8q10 3 8 11t-13 9Z`)));
bg('trees','나무',(w,h)=>tile(w,h,84,(x,y,i)=>i%3===2?C(x,y,4):(P(`M${x-3} ${y+14}h6v8h-6Z`),P(`M${x} ${y-20}L${x+15} ${y+14}H${x-15}Z`))));
bg('dots','점',(w,h)=>tile(w,h,44,(x,y)=>C(x,y,5)));
const gl=(d)=>{const n=p(d);n.g=1;};
bg('grid','모눈',(w,h)=>{let d='';for(let x=20;x<w;x+=20)d+=`M${x} 0V${h}`;for(let y=20;y<h;y+=20)d+=`M0 ${y}H${w}`;gl(d);});
bg('check','체크',(w,h)=>{let d='';for(let x=40;x<w;x+=60)d+=`M${x} 0V${h}M${x+8} 0V${h}`;for(let y=40;y<h;y+=60)d+=`M0 ${y}H${w}M0 ${y+8}H${w}`;gl(d);});
bg('stripe','빗금',(w,h)=>{let d='';for(let x=-h;x<w;x+=34){const a=Math.max(0,x),b=Math.min(w,x+h);if(b>a)d+=`M${a} ${a-x}L${b} ${b-x}`;}gl(d);});
})();
