/* 출력: PDF(벡터), PNG(300dpi), 인쇄. 외부 라이브러리 없이 A4 한 쪽짜리 PDF를 직접 만든다. */
(function(){
'use strict';const WP=window.WP,PT=595.2756/840,H=841.8898;
const n3=v=>{const s=(Math.round(v*1000)/1000).toString();return s==='-0'?'0':s;};
function ops(c){let s='';for(const k of c){
  if(k[0]==='Z'){s+='h ';continue;}
  for(let i=1;i<k.length;i+=2)s+=n3(k[i]*PT)+' '+n3(H-k[i+1]*PT)+' ';
  s+=(k[0]==='M'?'m ':k[0]==='L'?'l ':'c ');}return s;}
const hex=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');return parseInt(h.slice(0,2),16)/255;};
function content(nodes){let s='1 J 1 j q 0 0 595.276 841.89 re W n\n';for(const m of nodes){if(!m.c.length)continue;const n=m.s&&!(m.w>0)?Object.assign({},m,{s:null}):m;if(!n.f&&!n.s)continue;
  if(n.da)s+=`[${n.da.map(v=>n3(v*PT)).join(' ')}] 0 d `;
  if(n.f)s+=n3(hex(n.f))+' g ';if(n.s)s+=n3(hex(n.s))+' G '+n3(n.w*PT)+' w ';
  s+=ops(n.c)+(n.f&&n.s?'B':n.f?'f':n.s?'S':'n')+'\n';if(n.da)s+='[] 0 d ';}
  return s+'Q';}
async function deflate(u8){if(!window.CompressionStream)return null;const cs=new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate'));return new Uint8Array(await new Response(cs).arrayBuffer());}
const utf16=t=>{let s='<FEFF';for(let i=0;i<t.length;i++)s+=t.charCodeAt(i).toString(16).padStart(4,'0');return s+'>';};
WP.makePDF=async(nodes,title)=>{
  const enc=new TextEncoder(),raw=enc.encode(content(nodes)),z=await deflate(raw).catch(()=>null),data=z||raw,parts=[],off=[];let len=0;
  const add=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length;},obj=(i,s)=>{off[i]=len;add(i+' 0 obj\n'+s+'\nendobj\n');};
  add('%PDF-1.4\n');add(new Uint8Array([37,226,227,207,211,10]));
  obj(1,'<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>');obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');
  obj(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.276 841.89]/Resources<<>>/Contents 4 0 R>>');
  off[4]=len;add(`4 0 obj\n<</Length ${data.length}${z?'/Filter/FlateDecode':''}>>\nstream\n`);add(data);add('\nendstream\nendobj\n');
  obj(5,'<</Title'+utf16(title||'겨울방학 생활계획표')+'/Producer'+utf16('방학 계획표 만들기')+'>>');
  const xr=len;add('xref\n0 6\n0000000000 65535 f \n'+[1,2,3,4,5].map(i=>String(off[i]).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size 6/Root 1 0 R/Info 5 0 R>>\nstartxref\n${xr}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'});
};
WP.paint=(g,nodes,k)=>{g.setTransform(k,0,0,k,0,0);g.lineCap=g.lineJoin='round';
  for(const n of nodes){const p=new Path2D(WP.str(n.c));if(n.f){g.fillStyle=n.f;g.fill(p);}if(n.s&&n.w>0){g.strokeStyle=n.s;g.lineWidth=n.w;g.setLineDash(n.da||[]);g.stroke(p);}}};
WP.makeCanvas=(nodes,width)=>{const c=document.createElement('canvas');c.width=width;c.height=Math.ceil(width*297/210);const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);WP.paint(g,nodes,width/840);return c;};
/* 300dpi 정보(pHYs)를 넣은 PNG */
const crcT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
WP.makePNG=async nodes=>{const c=WP.makeCanvas(nodes,2480),b=await new Promise((ok,no)=>c.toBlob(x=>x?ok(x):no(new Error('그림을 만들지 못했어요')),'image/png'));
  const u=new Uint8Array(await b.arrayBuffer()),ch=new Uint8Array(21),v=new DataView(ch.buffer);v.setUint32(0,9);ch.set([112,72,89,115],4);v.setUint32(8,11811);v.setUint32(12,11811);ch[16]=1;
  let r=0xFFFFFFFF;for(let i=4;i<17;i++)r=crcT[(r^ch[i])&255]^(r>>>8);v.setUint32(17,(r^0xFFFFFFFF)>>>0);
  return new Blob([u.slice(0,33),ch,u.slice(33)],{type:'image/png'});};
WP.pageSVG=nodes=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 1188" stroke-linecap="round" stroke-linejoin="round">${WP.toSVG(nodes)}</svg>`;
WP.printHTML=(nodes,title)=>`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${title.replace(/[<&]/g,'')}</title><style>@page{size:A4 portrait;margin:0}html,body{margin:0;padding:0;background:#fff}svg{display:block;width:210mm;height:296.8mm;overflow:hidden;page-break-after:avoid}</style></head><body>${WP.pageSVG(nodes).replace('<svg ','<svg preserveAspectRatio="xMidYMid meet" ')}</body></html>`;
WP.printNodes=(nodes,title)=>new Promise(ok=>{document.querySelectorAll('iframe.printer').forEach(f=>f.remove());const f=document.createElement('iframe');f.className='printer';f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  f.onload=()=>{const old=document.title;document.title=title;f.contentWindow.focus();f.contentWindow.print();document.title=old;ok();};f.srcdoc=WP.printHTML(nodes,title);document.body.appendChild(f);});
/* 웹 미리보기(클로드 아티팩트)에서는 전용 저장 창을 쓰고, 보통 웹사이트에서는 바로 내려받는다 */
WP.hosted=()=>!!(window.claude&&typeof window.claude.use==='function');
WP.download=async(blob,name)=>{if(WP.hosted()){const d=await window.claude.use('downloads').catch(()=>null);if(d){await d.save({filename:name,data:blob});return;}}
  const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);};
})();
