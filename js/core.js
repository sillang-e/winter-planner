/* 방학 계획표 만들기 - 공통 바탕: 경로 계산, 그림 그리기 도구 모음 */
(function(){
'use strict';
const WP=window.WP=window.WP||{};
WP.PAGE={w:840,h:1188,safe:40};            // 1단위 = 0.25mm, A4 = 210x297mm
const r2=n=>Math.round(n*100)/100;
WP.r2=r2;
/* ---------- 경로 해석: 모든 명령을 M L C Z 절대좌표로 통일 ---------- */
const RE=/([a-zA-Z])|(-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?)/g;
function arc(x1,y1,rx,ry,phi,fa,fs,x2,y2,out){
  rx=Math.abs(rx);ry=Math.abs(ry);
  if(!rx||!ry||(x1===x2&&y1===y2)){out.push(['L',x2,y2]);return;}
  const p=phi*Math.PI/180,cp=Math.cos(p),sp=Math.sin(p),dx=(x1-x2)/2,dy=(y1-y2)/2;
  const X=cp*dx+sp*dy,Y=-sp*dx+cp*dy;
  let l=X*X/(rx*rx)+Y*Y/(ry*ry); if(l>1){l=Math.sqrt(l);rx*=l;ry*=l;}
  const q=Math.max(0,(rx*rx*ry*ry-rx*rx*Y*Y-ry*ry*X*X)/(rx*rx*Y*Y+ry*ry*X*X));
  const k=(fa===fs?-1:1)*Math.sqrt(q),cX=k*rx*Y/ry,cY=-k*ry*X/rx;
  const cx=cp*cX-sp*cY+(x1+x2)/2,cy=sp*cX+cp*cY+(y1+y2)/2;
  const a0=Math.atan2((Y-cY)/ry,(X-cX)/rx);let da=Math.atan2((-Y-cY)/ry,(-X-cX)/rx)-a0;
  if(fs&&da<0)da+=2*Math.PI; if(!fs&&da>0)da-=2*Math.PI;
  const n=Math.max(1,Math.ceil(Math.abs(da)/(Math.PI/2)-1e-6)),d=da/n,t=4/3*Math.tan(d/4);
  let a=a0;const pt=(u,v)=>[cp*rx*u-sp*ry*v+cx,sp*rx*u+cp*ry*v+cy];
  for(let i=0;i<n;i++){const b=a+d,c1=Math.cos(a),s1=Math.sin(a),c2=Math.cos(b),s2=Math.sin(b);
    out.push(['C',...pt(c1-t*s1,s1+t*c1),...pt(c2+t*s2,s2-t*c2),...pt(c2,s2)]);a=b;}
}
function parse(d){
  const tk=[];let m;RE.lastIndex=0;while((m=RE.exec(d)))tk.push(m[1]||+m[2]);
  const o=[];let i=0,cmd='',x=0,y=0,sx=0,sy=0,px=0,py=0,pc='';
  const n=()=>tk[i++];
  while(i<tk.length){
    if(typeof tk[i]==='string')cmd=tk[i++];
    const rel=cmd===cmd.toLowerCase(),U=cmd.toUpperCase(),ox=rel?x:0,oy=rel?y:0;
    if(U==='Z'){o.push(['Z']);x=sx;y=sy;pc='Z';if(typeof tk[i]==='number')cmd='L';continue;}
    if(U==='M'){x=ox+n();y=oy+n();sx=x;sy=y;o.push(['M',x,y]);cmd=rel?'l':'L';}
    else if(U==='L'){x=ox+n();y=oy+n();o.push(['L',x,y]);}
    else if(U==='H'){x=ox+n();o.push(['L',x,y]);}
    else if(U==='V'){y=oy+n();o.push(['L',x,y]);}
    else if(U==='C'){const a=[ox+n(),oy+n(),ox+n(),oy+n(),ox+n(),oy+n()];o.push(['C',...a]);px=a[2];py=a[3];x=a[4];y=a[5];}
    else if(U==='S'){const c1=pc==='C'?[2*x-px,2*y-py]:[x,y],a=[ox+n(),oy+n(),ox+n(),oy+n()];o.push(['C',...c1,...a]);px=a[0];py=a[1];x=a[2];y=a[3];pc='C';continue;}
    else if(U==='Q'||U==='T'){let qx,qy;if(U==='Q'){qx=ox+n();qy=oy+n();}else{qx=pc==='Q'?2*x-px:x;qy=pc==='Q'?2*y-py:y;}
      const ex=ox+n(),ey=oy+n();o.push(['C',x+2/3*(qx-x),y+2/3*(qy-y),ex+2/3*(qx-ex),ey+2/3*(qy-ey),ex,ey]);px=qx;py=qy;x=ex;y=ey;pc='Q';continue;}
    else if(U==='A'){const a=[n(),n(),n(),n(),n()],ex=ox+n(),ey=oy+n();arc(x,y,a[0],a[1],a[2],a[3],a[4],ex,ey,o);x=ex;y=ey;}
    else {i++;}
    pc=U;
  }
  return o;
}
function xf(c,m){ // 행렬 적용
  const [a,b,cc,d,e,f]=m;
  return c.map(s=>{const o=[s[0]];for(let i=1;i<s.length;i+=2)o.push(a*s[i]+cc*s[i+1]+e,b*s[i]+d*s[i+1]+f);return o;});
}
function str(c){let s='';for(const k of c){s+=k[0];for(let i=1;i<k.length;i++)s+=(i>1?' ':'')+r2(k[i]);}return s;}
function bounds(nodes,pad){let a=1e9,b=1e9,c=-1e9,d=-1e9;
  for(const n of nodes){const w=pad&&n.s?n.w/2:0;for(const k of n.c)for(let i=1;i<k.length;i+=2){if(k[i]-w<a)a=k[i]-w;if(k[i]+w>c)c=k[i]+w;if(k[i+1]-w<b)b=k[i+1]-w;if(k[i+1]+w>d)d=k[i+1]+w;}}
  return a>c?{x:0,y:0,w:0,h:0}:{x:a,y:b,w:c-a,h:d-b};}
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const mat=(x,y,s=1,rot=0,sy)=>{const a=rot*Math.PI/180,c=Math.cos(a),n=Math.sin(a);sy=sy===undefined?s:sy;return[c*s,n*s,-n*sy,c*sy,x,y];};
Object.assign(WP,{parse,xf,str,bounds,mul,mat});

/* ---------- 그림 도구: 짧은 이름의 함수로 선화를 쌓는다 ---------- */
let L=[];const W=5;                          // 기본 선 굵기(200칸 기준)
function put(c,f,o){
  o=o||'';const n={c,f:f?'#fff':null,s:'#000',w:W};
  if(o.includes('k')){n.f='#000';n.s=null;n.w=0;}
  if(o.includes('t'))n.w=3.2;
  if(o.includes('b'))n.w=8;
  if(o.includes('n')){n.f='#fff';n.s=null;n.w=0;}
  if(o.includes('o'))n.f=null;
  if(o.includes('d'))n.da=[7,7];
  L.push(n);return n;
}
const pts=t=>t.trim().split(/\s+/).map(q=>{const h=q.endsWith('!');const [x,y]=q.replace('!','').split(',').map(Number);return{x,y,h};});
function smooth(a,closed,T=.17){
  const n=a.length,g=i=>closed?a[(i+n)%n]:a[Math.max(0,Math.min(n-1,i))],o=[['M',a[0].x,a[0].y]];
  for(let i=0;i<(closed?n:n-1);i++){const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);
    const c1=p1.h?[p1.x+(p2.x-p1.x)*.2,p1.y+(p2.y-p1.y)*.2]:[p1.x+(p2.x-p0.x)*T,p1.y+(p2.y-p0.y)*T];
    const c2=p2.h?[p2.x-(p2.x-p1.x)*.2,p2.y-(p2.y-p1.y)*.2]:[p2.x-(p3.x-p1.x)*T,p2.y-(p3.y-p1.y)*T];
    o.push(['C',...c1,...c2,p2.x,p2.y]);}
  if(closed)o.push(['Z']);return o;
}
const D={
  S:(t,o)=>put(smooth(pts(t),true),1,o), s:(t,o)=>put(smooth(pts(t),false),0,o),
  P:(d,o)=>put(parse(d),1,o), p:(d,o)=>put(parse(d),0,o),
  G:(t,o)=>put(parse('M'+t+'Z'),1,o), l:(t,o)=>put(parse('M'+t),0,o),
  E:(x,y,rx,ry,rot=0,o)=>{if(typeof rot==='string'){o=rot;rot=0;}
    return put(xf(parse(`M${-rx} 0A${rx} ${ry} 0 1 1 ${rx} 0A${rx} ${ry} 0 1 1 ${-rx} 0Z`),mat(x,y,1,rot)),1,o);},
  C:(x,y,r,o)=>D.E(x,y,r,r,0,o),
  R:(x,y,w,h,r=0,o)=>{r=Math.min(r,w/2,h/2);return put(parse(r?`M${x+r} ${y}H${x+w-r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h-r}A${r} ${r} 0 0 1 ${x+w-r} ${y+h}H${x+r}A${r} ${r} 0 0 1 ${x} ${y+h-r}V${y+r}A${r} ${r} 0 0 1 ${x+r} ${y}Z`:`M${x} ${y}H${x+w}V${y+h}H${x}Z`),1,o);},
  at:(x,y,s,rot,fn,sy)=>{const o=L;L=[];fn();const m=mat(x,y,s,rot,sy);for(const n of L){n.c=xf(n.c,m);o.push(n);}L=o;},
  mir:(fn,ax=100)=>{fn();const o=L;L=[];fn();for(const n of L){n.c=xf(n.c,[-1,0,0,1,2*ax,0]);o.push(n);}L=o;},
  // 표정 부품
  eye:(x,y,r=5)=>{D.C(x,y,r,'k');D.C(x+r*.3,y-r*.35,r*.36,'n');},
  eyes:(x,y,g,r=5)=>{D.eye(x-g,y,r);D.eye(x+g,y,r);},
  dots:(x,y,g,r=4)=>{D.C(x-g,y,r,'k');D.C(x+g,y,r,'k');},
  shut:(x,y,g,w=7,up=1)=>{for(const k of[-1,1])D.p(`M${x+k*g-w} ${y}q${w} ${-w*1.1*up} ${2*w} 0`,'t');},
  smile:(x,y,w=8,h)=>D.p(`M${x-w} ${y}q${w} ${h||w*1.2} ${2*w} 0`,'t'),
  open:(x,y,w=9,h=11)=>{D.P(`M${x-w} ${y}h${2*w}q0 ${h*1.2} ${-w} ${h*1.2}t${-w} ${-h*1.2}Z`,'t');},
  cheek:(x,y,g,r=5)=>{for(const k of[-1,1])D.E(x+k*g,y,r*1.2,r*.8,'t');},
  star:(x,y,R,r,n=5,rot=-90,o)=>{let d='M';for(let i=0;i<2*n;i++){const a=(rot+i*180/n)*Math.PI/180,q=i%2?r:R;d+=`${x+q*Math.cos(a)} ${y+q*Math.sin(a)}${i<2*n-1?'L':'Z'}`;}return put(parse(d),1,o);},
  heart:(x,y,s,o)=>put(parse(`M${x} ${y+s*.9}C${x-s*1.5} ${y-s*.1} ${x-s*.9} ${y-s*1.1} ${x} ${y-s*.35}C${x+s*.9} ${y-s*1.1} ${x+s*1.5} ${y-s*.1} ${x} ${y+s*.9}Z`),1,o),
  flake:(x,y,r,o)=>{for(let i=0;i<6;i++){const a=i*60*Math.PI/180,c=Math.cos(a),s=Math.sin(a),q=(u,v)=>`${r2(x+u*c-v*s)} ${r2(y+u*s+v*c)}`;D.p(`M${x} ${y}L${q(r,0)}M${q(r*.5,0)}L${q(r*.78,r*.26)}M${q(r*.5,0)}L${q(r*.78,-r*.26)}`,o);}},
  spark:(x,y,r,o)=>put(parse(`M${x} ${y-r}q${r*.18} ${r*.82} ${r} ${r}q${-r*.82} ${r*.18} ${-r} ${r}q${-r*.18} ${-r*.82} ${-r} ${-r}q${r*.82} ${-r*.18} ${r} ${-r}Z`),1,o===undefined?'t':o),
  pix:(rows,x,y,q,grid)=>{ // 도트 그림: 바깥선은 굵게, 칸 사이는 가늘게. #=검정 .=빈칸
    const at2=(i,j)=>(rows[j]||'')[i]||'.';let th='',bk='';
    rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='.')return;const X=x+i*q,Y=y+j*q;put(parse(`M${X} ${Y}h${q}v${q}h${-q}Z`),1,c==='#'?'k':'n');}));
    rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='.')return;const X=x+i*q,Y=y+j*q;
      const a=at2(i+1,j),b=at2(i,j+1);
      if(a==='.')bk+=`M${X+q} ${Y}v${q}`;else if(grid||a!==c)th+=`M${X+q} ${Y}v${q}`; if(b==='.')bk+=`M${X} ${Y+q}h${q}`;else if(grid||b!==c)th+=`M${X} ${Y+q}h${q}`;
      if(at2(i-1,j)==='.')bk+=`M${X} ${Y}v${q}`; if(at2(i,j-1)==='.')bk+=`M${X} ${Y}h${q}`;}));
    if(th)put(parse(th),0,'t');if(bk)put(parse(bk),0,'');},
  note:(x,y,s=1)=>{D.p(`M${x} ${y}v${-34*s}q${16*s} ${4*s} ${14*s} ${18*s}`);D.E(x-7*s,y,8*s,6*s,-15);},
};
WP.D=D;
WP.capture=fn=>{const o=L;L=[];fn();const r=L;L=o;return r;};
/* ---------- 스티커 등록 ---------- */
WP.stickers=[];WP.stk={};WP.cats=[];
WP.category=(id,name,theme)=>{WP.cats.push({id,name,theme});WP._cat=id;};
WP.def=(id,name,tags,fn)=>{if(WP.stk[id])console.error('중복 스티커',id);const s={id,name,tags,cat:WP._cat,fn};WP.stickers.push(s);WP.stk[id]=s;};
WP.art=id=>{const s=WP.stk[id];if(!s)return null;
  if(!s.nodes){s.nodes=WP.capture(s.fn);const b=bounds(s.nodes,true);s.box=b;}return s;};
/* 선 굵기: 크기가 달라도 인쇄했을 때 비슷한 굵기로 보이게 맞춘다 */
WP.lineFor=w=>w<70?2.13*Math.pow(Math.max(14,w)/70,.62):2.7*Math.pow(w/130,.38);
WP.placeArt=(nodes,box,x,y,w,h,flip,lw)=>{ // box 안의 그림을 (x,y,w,h) 자리에 맞춰 펼친다
  const sx=w/box.w,sy=h/box.h,k=(lw||WP.lineFor(Math.max(w,h)))/W;
  const m=flip?[-sx,0,0,sy,x+w+box.x*sx,y-box.y*sy]:[sx,0,0,sy,x-box.x*sx,y-box.y*sy];
  return nodes.map(n=>({c:xf(n.c,m),f:n.f,s:n.s,w:n.w*k,da:n.da&&n.da.map(v=>v*k)}));
};
WP.stickerAt=(id,x,y,w,h,flip,lw)=>{const s=WP.art(id);if(!s)return[];if(!h)h=w*s.box.h/s.box.w;return WP.placeArt(s.nodes,s.box,x,y,w,h,flip,lw);};
/* ---------- 출력 1: SVG ---------- */
WP.toSVG=nodes=>{let o='';for(const n of nodes){
  if(n.clip){o+=`<g clip-path="url(#${n.cid})"><clipPath id="${n.cid}"><path d="${str(n.clip)}"/></clipPath>${WP.toSVG(n.k)}</g>`;continue;}
  o+=`<path d="${str(n.c)}" fill="${n.f||'none'}"`+(n.s?` stroke="${n.s}" stroke-width="${r2(n.w)}"`+(n.da?` stroke-dasharray="${n.da.map(r2).join(' ')}"`:'')+(n.butt?' stroke-linecap="butt"':''):'')+'/>';}
  return o;};
let cid=0;WP.clip=(c,k)=>({clip:c,k,cid:'cp'+(++cid),c:c});
})();
