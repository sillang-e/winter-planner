/* 글자: 모든 글자를 윤곽선(벡터)으로 그린다. 화면·PDF·PNG가 같은 윤곽선을 쓰므로 글꼴이 깨지지 않는다. */
(function(){
'use strict';const WP=window.WP,F=WP.fonts={};
WP.fontList=[['round','둥근'],['hanbit','한빛'],['hand','손글씨'],['mong','몽글'],['clear','맑은'],['eraser','지우개'],['kid','꾸러기'],['pixel','게임']];
/* 예전 작품에 적힌 글꼴 이름을 새 글꼴로 바꾼다 */
const OLD={tong:'hanbit',jua:'round',gowun:'round',dohyeon:'clear',black:'eraser',gaegu:'hand',pen:'kid'};
WP.newFonts=doc=>{let ch=0;const objs=(doc.objs||[]).map(o=>{let n=o;for(const k of['font','titleFont','cellFont'])if(o[k]&&OLD[o[k]]){if(n===o)n=Object.assign({},o);n[k]=OLD[o[k]];ch=1;}return n;});return ch?Object.assign({},doc,{objs}):doc;};
const wait={};
WP.fontData=(k,d)=>{d.c={};F[k]=d;};
WP.loadFont=k=>wait[k]||(wait[k]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=(WP.base||'')+'js/fonts/'+k+'.js';
  s.onload=()=>{ok(k);WP.onFont&&WP.onFont(k);};s.onerror=()=>{wait[k]=null;no(new Error('글꼴을 불러오지 못했어요: '+k));};document.head.appendChild(s);}));
WP.miss=new Set();
function glyph(k,ch){
  let f=F[k];if(!f){WP.loadFont(k).catch(()=>{});f=F.round;if(!f)return null;}
  let c=f.c[ch];if(c)return c;
  let g=f.g[ch],src=f;
  if(!g){src=F.round;g=src&&src.g[ch];if(!g){const n=ch.codePointAt(0);
    if(n>=0xAC00&&n<=0xD7A3){if(F.rest){src=F.rest;g=src.g[ch];}else{WP.loadFont('rest').catch(()=>{});return{adv:.92,c:[]};}}
    else{if(ch.trim()&&n!==0xFE0F&&n!==0x200D)WP.miss.add(ch);return f.c[ch]={adv:0,c:[]};}}}
  if(!g)return null;
  const s=1/src.u;c={adv:g[0]*s,c:WP.xf(WP.parse(g[1]),[s,0,0,-s,0,0])};f.c[ch]=c;return c;
}
WP.glyph=glyph;
const mids={};
function mid(k){ // 글자의 시각적 가운데(기준선에서 위로)
  if(mids[k])return mids[k];const g=F[k]&&glyph(k,'한');if(!g)return .36;const b=WP.bounds([{c:g.c}]);return mids[k]=-(b.y+b.h/2);}
WP.textWidth=(t,k,size,sp=0)=>{let w=0;for(const ch of t){const g=glyph(k,ch);w+=(g?g.adv:.9)*size+sp*size;}return Math.max(0,w-(t?sp*size:0));};
/* 줄바꿈: 띄어쓰기를 먼저 살피고, 한 낱말이 너무 길면 글자 단위로 나눈다 */
WP.wrap=(text,k,size,maxW,sp=0)=>{const out=[];for(const para of String(text).split('\n')){let line='';
  for(const word of para.split(/(\s+)/)){if(!word)continue;const t=line+word;
    if(WP.textWidth(t.trimEnd(),k,size,sp)<=maxW){line=t;continue;}
    if(line.trim()){out.push(line.trimEnd());line='';}
    if(!word.trim())continue;
    if(WP.textWidth(word,k,size,sp)<=maxW){line=word;continue;}
    for(const ch of word){if(line&&WP.textWidth(line+ch,k,size,sp)>maxW){out.push(line);line='';}line+=ch;}}
  out.push(line.trimEnd());}return out;};
/* 한 줄 글자를 한 덩어리 경로로 */
WP.line=(t,k,size,x,y,align='c',sp=0,rot=0)=>{ // y=글자 가운데 높이
  const w=WP.textWidth(t,k,size,sp),b=mid(k)*size;let cx=align==='c'?-w/2:align==='r'?-w:0;const out=[],R=WP.mat(x,y,1,rot);
  for(const ch of t){const g=glyph(k,ch);if(!g)continue;for(const s of WP.xf(g.c,WP.mul(R,[size,0,0,size,cx,b])))out.push(s);cx+=(g.adv+sp)*size;}
  return out;};
WP.solid=(c,bold=0)=>({c,f:'#000',s:bold?'#000':null,w:bold});
WP.label=(t,k,size,x,y,o={})=>{const c=WP.line(t,k,size,x,y,o.align||'c',o.sp||0,o.rot||0);
  if(o.halo)return[{c,f:'#fff',s:'#fff',w:o.halo},WP.solid(c,o.bold)];return[WP.solid(c,o.bold)];};
/* 글자 모양 꾸밈 */
WP.styles=[['outline','색칠'],['solid','검정'],['balloon','풍선'],['double','두 겹'],['block','입체']];
WP.styled=(cs,style,size,ow,bold,k)=>{ // cs: 글자마다의 경로 배열
  const all=[].concat(...cs),e=(bold||0)*size*.035,out=[],bk=w=>({c:all,f:'#000',s:'#000',w}),wh=w=>({c:all,f:'#fff',s:'#fff',w});
  if(style==='solid')return[WP.solid(all,e*2)];
  if(style==='outline'){out.push(bk(2*(e+ow)),wh(2*e));}
  if(style==='balloon'){const p=e+size*.008;out.push(bk(2*(p+ow)),wh(2*p));
    if(cs.length<60)for(const c of cs){const b=WP.bounds([{c}]);if(!b.w)continue;}}
  if(style==='double'){const g=size*.075;out.push(bk(2*(e+2*ow+g)),wh(2*(e+ow+g)),bk(2*(e+ow)),wh(2*e));}
  if(style==='block'){const n=5,d=size*.022,sh=[];for(let i=n;i>0;i--)sh.push(WP.xf(all,[1,0,0,1,i*d,i*d]));const s=[].concat(...sh);
    out.push({c:s,f:'#000',s:'#000',w:2*(e+ow)},{c:s,f:'#fff',s:'#fff',w:2*e},bk(2*(e+ow)),wh(2*e));}
  return out;};
/* 글자 객체 */
WP.textArt=o=>{
  const k=o.font||'round',size=o.size||48,sp=(o.sp||0)/100+({outline:.035,balloon:.08,block:.15,double:.13}[o.style]||0),lead=(o.lead||120)/100,lines=String(o.text||'').split('\n'),W=Math.max(...lines.map(t=>WP.textWidth(t,k,size,sp)),size*.5);
  const cs=[],b=mid(k)*size,curve=o.curve||'none',amt=o.bend===undefined?40:o.bend;
  lines.forEach((t,i)=>{const w=WP.textWidth(t,k,size,sp),al=o.align||'c';let x=al==='c'?-w/2:al==='r'?W/2-w:-W/2;const y0=(i-(lines.length-1)/2)*size*lead;
    for(const ch of t){const g=glyph(k,ch);if(!g)continue;const a=g.adv*size,mx=x+a/2;let m;
      if(curve==='arc'&&amt){const th=amt/100*Math.PI,R=W/th,q=mx/R,rr=R-y0;m=WP.mul(WP.mat(rr*Math.sin(q),R-rr*Math.cos(q),1,q*180/Math.PI),[size,0,0,size,-a/2,b]);}
      else if(curve==='wave'){const f=2*Math.PI/Math.max(W*.66,size*3),A=size*amt/130;const y=y0+A*Math.sin(mx*f),r=Math.atan(A*f*Math.cos(mx*f))*180/Math.PI*.7;m=WP.mul(WP.mat(mx,y,1,r),[size,0,0,size,-a/2,b]);}
      else if(curve==='step'){let idx=cs.length;m=WP.mul(WP.mat(mx,y0+(idx%2?1:-1)*size*amt/500,1,(idx%2?1:-1)*amt/8),[size,0,0,size,-a/2,b]);}
      else m=[size,0,0,size,x,y0+b];
      if(g.c.length)cs.push(WP.xf(g.c,m));x+=a+sp*size;}});
  let nodes=WP.styled(cs,o.style||'solid',size,o.ow||2.4,o.bold||0,k);
  let bb=WP.bounds(nodes,true);if(!bb.w)bb={x:-size/2,y:-size/2,w:size,h:size};
  if(o.deco&&o.deco!=='none'){const px=size*.45,py=size*.28,probe=WP.boxShapes[o.deco];
    const iw=bb.w+px*2,ih=bb.h+py*2,ins=probe.inset(iw*1.15,ih*1.3),w=iw+ins[1]+ins[3],h=ih+ins[0]+ins[2];
    const box=probe.draw(w,h,2.6).map(n=>Object.assign({},n,{c:WP.xf(n.c,[1,0,0,1,bb.x-px-ins[3],bb.y-py-ins[0]])}));nodes=box.concat(nodes);bb=WP.bounds(nodes,true);}
  const sx=o.sx||1,sy=o.sy||1,m=[sx,0,0,sy,-bb.x*sx,-bb.y*sy];
  return{w:bb.w*sx,h:bb.h*sy,nodes:nodes.map(n=>Object.assign({},n,{c:WP.xf(n.c,m),w:n.w*(sx+sy)/2}))};
};
})();
