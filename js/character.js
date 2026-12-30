/* 나만의 캐릭터: 몸 → 옷 → 목도리 → 머리 → 표정 → 안경 → 모자 → 소품 순서로 겹쳐 그린다 */
(function(){
'use strict';const WP=window.WP,D=WP.D,{S,s,P,p,G,l,E,C,R,at,mir,eye,dots,shut,star,heart,flake,spark}=D;
const HEAD=()=>S('100,42 144,54 158,92 140,130 100,140 60,130 42,92 56,54'),BODY=()=>S('100,128 134,136 146,176 136,212 100,218 64,212 54,176 66,136');
const nose=()=>E(100,103,6.5,4.8,0,'k'),feet=()=>mir(()=>E(76,217,20,9)),arms=()=>mir(()=>S('66,150 48,160 40,178 50,188 64,178 72,164'));
const M={
 bear:{n:'곰',back:()=>mir(()=>{C(58,56,18);C(58,56,9,'t');}),head:HEAD,mark:()=>{E(100,110,22,16,0,'t');nose();}},
 cat:{n:'고양이',back:()=>{S('138,198 168,196 184,172 178,146 188,138 176,130 164,144 168,170 156,182 140,182');},head:()=>{P('M48 78L44 32q2-7 10-2l24 20q22-6 44 0l24-20q8-5 10 2l-4 46q6 54-52 60q-58-6-52-60Z');mir(()=>l('54 60L53 42L68 53','t'));},mark:()=>{nose();mir(()=>p('M58 104l-20-4M58 111l-18 4','t'));}},
 rabbit:{n:'토끼',back:()=>mir(()=>{S('78,52 64,26 66,-8 82,-10 94,20 96,48');S('80,40 74,20 74,2 82,4 88,24','t');}),head:HEAD,mark:()=>nose()},
 dog:{n:'강아지',back:()=>{S('140,190 162,184 176,164 186,170 176,194 146,206');},head:()=>{HEAD();mir(()=>S('62,56 40,54 24,78 26,110 42,120 56,104 62,80'));},mark:()=>{E(100,110,22,15,0,'t');E(100,102,9,6.5,0,'k');}},
 penguin:{n:'펭귄',back:()=>{},head:()=>{HEAD();P('M100 72q-14-16-32-8q-16 12-10 36q8 32 42 34q34-2 42-34q6-24-10-36q-18-8-32 8Z');},mark:()=>P('M90 100q10-7 20 0q-3 9-10 10q-7-1-10-10Z')},
 fox:{n:'여우',back:()=>{S('136,204 164,202 188,176 186,142 170,126 160,148 158,172 138,184');p('M163 138q8 7 21 0','t');},head:()=>{P('M48 86L40 30q0-8 9-4l28 22q23-5 46 0l28-22q9-4 9 4l-8 56q2 24-52 54q-54-30-52-54Z');P('M48 88q30-8 52 22q22-30 52-22q2 22-52 52q-54-30-52-52Z','t');},mark:()=>E(100,112,7.5,5.5,0,'k')},
 dino:{n:'공룡',back:()=>{P('M138 196q34 4 48-28q10 44-44 48Z');mir(()=>{},100);P('M58 60L52 38L72 46L80 22L96 38L112 20L122 42L144 32L142 60Z');},head:HEAD,mark:()=>{dots(100,102,6,2);C(62,72,4,'t');C(72,62,3,'t');C(138,72,4,'t');}},
 snowman:{n:'눈사람',back:()=>{},head:()=>C(100,92,50),mark:()=>P('M97 99l24 5l-24 6q-4-5 0-11Z'),arms:()=>{s('60,164 40,154 26,136');s('36,150 24,152');s('140,164 160,154 174,136');s('164,150 176,152');},body:()=>S('100,128 140,140 152,178 138,212 100,218 62,212 48,178 60,140')},
 robot:{n:'로봇',back:()=>{l('100 44V24');C(100,20,8);mir(()=>R(36,78,12,28,4));},head:()=>{R(46,44,108,90,20);R(56,64,88,58,14);},mark:()=>{},body:()=>{R(60,136,80,74,12);},arms:()=>mir(()=>{S('62,150 46,158 40,178 52,184 64,170');C(46,182,9);}),feet:()=>mir(()=>R(62,206,30,16,6))},
 kid:{n:'남자아이',back:()=>mir(()=>C(46,96,9)),head:()=>{HEAD();P('M44 86q-6-54 56-56q62 2 56 56q-10-6-14-22q-14 8-30-2q-20 14-44 4q-8 8-10 18q-6 4-14 2Z');},mark:()=>{}},
 girl:{n:'여자아이',back:()=>{P('M44 80q-4-52 56-54q60 2 56 54q4 40 12 62q-22 10-30-8H62q-8 18-30 8q8-22 12-62Z');},head:()=>{HEAD();P('M43 88q-6-56 57-58q63 2 57 58q-16-4-24-26q-24 16-60 8q-10 16-30 18Z');},mark:()=>{}},
 alien:{n:'외계인',back:()=>mir(()=>{s('82,48 70,26 56,20');C(52,18,8);}),head:()=>S('100,38 154,52 170,90 140,126 100,140 60,126 30,90 46,52'),mark:()=>{}},
};
const ey=(f)=>{f(80);f(120);};
const X={
 happy:['방긋',()=>{ey(x=>eye(x,90,6.5));D.smile(100,114,8,8);}],laugh:['활짝',()=>{shut(100,92,20,9);D.open(100,113,11,11);}],wink:['찡긋',()=>{eye(80,90,6.5);p('M112 92q8-9 16 0','t');D.smile(100,114,9,9);}],
 sleepy:['졸려',()=>{shut(100,90,20,8,-1);C(108,118,5,'t');}],wow:['깜짝',()=>{ey(x=>{C(x,90,10,'t');C(x,90,5,'k');});E(100,120,6,8,0,'t');}],love:['하트 눈',()=>{ey(x=>heart(x,91,10,''));D.open(100,114,9,9);}],
 starry:['별 눈',()=>{ey(x=>star(x,90,12,5.5,5,-90,''));D.open(100,114,9,9);}],shy:['부끄',()=>{dots(100,92,20,5);p('M94 117q3-4 6 0t6 0','t');mir(()=>p('M62 104l4-6M68 106l4-6M74 107l4-6','t'));}],
 grumpy:['으쌰',()=>{ey(x=>eye(x,93,6));p('M68 80l18 6M132 80l-18 6','');p('M91 119h18','');}],tongue:['메롱',()=>{eye(80,90,6.5);p('M112 86l12 5l-12 5','t');p('M90 113q10 6 20 0','t');P('M98 116v7q5 7 10 0v-9Z','t');}],
};
const H={none:['없음',()=>{}],
 beanie:['털모자',()=>{C(100,2,11);P('M52 58q0-52 48-52t48 52Z');R(44,48,112,20,10);p('M62 48v20M80 48v20M100 48v20M120 48v20M138 48v20','t');}],
 santa:['산타 모자',()=>{P('M54 58q2-46 46-52q40-2 62 36q6 14 0 22q-10-16-24-18q4 8 4 12Z');C(162,68,11);S('48,56 100,42 152,56 154,68 100,58 46,68');}],
 crown:['왕관',()=>{P('M64 56L56 16L80 34L100 6L120 34L144 16L136 56q-36 12-72 0Z');C(56,14,5);C(100,4,6);C(144,14,5);G('100 32L107 42L100 52L93 42Z');}],
 wizard:['마법사 모자',()=>{P('M62 54q14-54 58-66q-6 14 2 28q10 20 16 38Z');E(100,56,66,13);p('M66 46q34 14 70 0','');star(98,24,9,4,5,-90,'t');}],
 cap:['야구 모자',()=>{P('M52 58q0-44 48-44t48 44q-48-12-96 0Z');P('M94 50q50-6 84 14q-2 10-18 8q-30-12-62-8Z');C(100,14,5);p('M100 18v28','t');}],
 bow:['리본 핀',()=>{at(138,46,.36,18,()=>{mir(()=>P('M90 84Q50 26 16 38q-14 34 0 80q36 8 74-18Z'));R(80,70,40,42,12);});}],
 muff:['귀마개',()=>{p('M42 88q-4-60 58-60t58 60','b');mir(()=>{C(42,94,16);C(42,94,8,'t');});}],
 party:['고깔 모자',()=>{P('M100 -20L132 50q-32 12-64 0Z');C(100,-20,8);p('M88 8l22 12M78 28l44 14','');C(100,34,0.01,'n');}],
 chef:['요리사 모자',()=>{P('M66 54q-28-8-20-30q10-16 28-8q8-18 26-18t26 18q18-8 28 8q8 22-20 30q-34 8-68 0Z');p('M84 30v14M100 28v16M116 30v14','t');}],
 astro:['헤드폰',()=>{P('M40 92q-4-70 60-70t60 70h-12q4-56-48-56t-48 56Z');mir(()=>R(34,80,20,36,9));}],
};
const F={none:['없음',()=>{}],
 knit:['털목도리',()=>{P('M58 128q42 22 84 0q8 8 4 18q-46 22-92 0q-4-10 4-18Z');P('M112 146l10 40q-10 7-24 4l-8-38Z');p('M100 190l2 9M109 189l2 9M118 186l3 9M96 172q14 2 22-3M74 138l-2 14M92 142v14M126 138l3 13','t');}],
 bowtie:['나비넥타이',()=>{mir(()=>P('M96 142L68 128q-6 16 0 32Z'));R(91,134,18,18,6);}],bell:['방울 목걸이',()=>{P('M60 130q40 18 80 0l2 9q-42 18-84 0Z');C(100,152,10);p('M92 153h16M100 153v6','t');}],
 medal:['금메달',()=>{p('M70 132L100 168L130 132');C(100,176,15);star(100,176,9,4,5,-90,'t');}],ruff:['주름 칼라',()=>{let d='M54 132';for(let i=0;i<7;i++)d+=`q6.5 ${24+(3-Math.abs(3-i))*2} 13 0`;P(d+'q-46 18-91 0Z');}]};
const GL={none:['없음',()=>{}],round:['동그란 안경',()=>{ey(x=>{const n=C(x,91,15);n.f=null;});p('M95 89q5-4 10 0M65 88L48 84M135 88L152 84','');}],square:['네모 안경',()=>{ey(x=>{R(x-16,79,32,24,5).f=null;});p('M96 88h8M64 86L48 83M136 86L152 83');}],
 sun:['선글라스',()=>{ey(x=>P(`M${x-17} 80h34q2 24-16 24q-18 0-18-24Z`));p('M97 84h6M63 84L46 82M137 84L154 82M70 98l12-14M112 98l12-14','');}],star:['별 안경',()=>{ey(x=>star(x,91,20,11,5,-90,''));p('M96 88h8');}],goggle:['고글',()=>{P('M58 76h84q10 14 0 30q-24 4-34-8h-16q-10 12-34 8q-10-16 0-30Z');p('M54 84L44 80M146 84L156 80M68 98l12-16M80 100l12-16','');}]};
const O={none:['없음',()=>{}],
 tee:['별 티셔츠',()=>{P('M68 136q32 14 64 0l12 32l-2 26q-42 10-84 0l-2-26Z');star(100,172,15,7);}],
 padding:['패딩 점퍼',()=>{P('M66 136q34 14 68 0q16 34 8 66q-42 12-84 0q-8-32 8-66Z');p('M100 142V208M58 160q42 10 84 0M55 182q45 12 90 0','');}],
 overall:['멜빵바지',()=>{P('M56 172h20v-20h48v20h20l-2 38q-42 12-84 0Z');p('M76 154L70 134M124 154L130 134M100 188v24');R(88,160,24,16,4,'t');}],
 dress:['원피스',()=>{P('M70 136q30 12 60 0l24 66q-54 16-108 0Z');p('M50 194q50 16 100 0','t');C(100,154,3.5,'t');C(100,168,3.5,'t');}],
 hanbok:['한복',()=>{P('M64 150h72l22 54q-58 16-116 0Z');p('M80 172l-8 34M100 172v38M120 172l8 34','t');P('M66 134q34 12 68 0l10 32q-44 12-88 0Z');p('M84 136l18 30M116 136l-18 22');P('M98 156q-22-14-22-2q2 10 22 2ZM98 156l6 44h12l-12-44Z');}],
 dobok:['태권도복',()=>{P('M66 136q34 14 68 0l10 34l-2 38q-42 10-84 0l-2-38Z');p('M80 138l22 34M120 138L98 172');P('M54 176q46 12 92 0v13q-46 12-92 0Z');P('M96 182l-10 28l10 3l6-26l8 24l10-4l-12-26Z');}],
 space:['우주복',()=>{P('M66 136q34 12 68 0q14 36 6 70q-40 12-80 0q-8-34 6-70Z');R(80,156,40,26,5);C(90,169,4,'t');C(103,169,4,'t');p('M113 162v14','t');p('M60 196q40 10 80 0','');}]};
const BK={cape:['망토',()=>{P('M66 134Q38 176 28 216q18-6 26 2q14-10 24 0q12-8 22 0q10-8 22 0q10-10 24 0q8-8 26-2Q162 176 134 134Z');}],wing:['날개',()=>mir(()=>{S('68,150 34,112 8,116 8,142 34,166 66,172');p('M58 150Q36 134 20 132M60 162Q42 154 26 150','t');})],bag:['책가방',()=>mir(()=>{R(38,140,30,60,10);})]};
const pr=(id,w,dx=0,dy=0)=>()=>{const n=WP.stickerAt(id,150-w/2+dx,176-w/2+dy,w,undefined,false,5);for(const k of n){const q=D.p('M0 0');q.c=k.c;q.f=k.f;q.s=k.s;q.w=Math.max(3,k.w);}};
const PR={none:['없음',()=>{}],book:['책',pr('book',58)],bungeo:['붕어빵',pr('bungeo',60)],cocoa:['핫초코',pr('cocoa',50)],pencil:['연필',pr('pencil',58,2,-10)],gamepad:['게임 패드',pr('gamepad',62)],soccer:['축구공',pr('soccer',50)],wand:['마법봉',pr('wand',64,8,-14)],flag:['깃발',pr('flag',56,14,-26)],snowball:['눈덩이',()=>{C(152,176,19);s('140,172 144,164 152,161','t');}],heart:['하트',()=>heart(152,176,22)],guitar:['기타',pr('guitar',84,-10,-4)],balloons:['풍선',pr('balloons',70,16,-60)]};
WP.charParts={body:['몸',Object.fromEntries(Object.entries(M).map(([k,v])=>[k,[v.n]]))],face:['표정',X],hat:['모자',H],glasses:['안경',GL],scarf:['목',F],outfit:['옷',O],back:['등 뒤',Object.assign({none:['없음',()=>{}]},BK)],prop:['소품',PR]};
WP.charBox={x:0,y:-32,w:200,h:260};
WP.charNodes=c=>WP.capture(()=>{const m=M[c.body]||M.bear;(BK[c.back]||[,()=>{}])[1]();(m.feet||feet)();
  (m.body||BODY)();if(c.body==='bear'||c.body==='penguin'||c.body==='dino')if(!c.outfit||c.outfit==='none')E(100,178,26,26,0,'t');
  (O[c.outfit]||O.none)[1]();(m.arms||arms)();m.back();m.head();(F[c.scarf]||F.none)[1]();m.mark();(X[c.face]||X.happy)[1]();if(c.face!=='shy'&&c.body!=='robot')D.cheek(100,108,40,6);(GL[c.glasses]||GL.none)[1]();(H[c.hat]||H.none)[1]();(PR[c.prop]||PR.none)[1]();if(c.prop&&c.prop!=='none'&&c.prop!=='snowball')E(134,184,10,8);});
WP.charRandom=()=>{const r=k=>{const a=Object.keys(WP.charParts[k][1]);return a[Math.floor(Math.random()*a.length)];};return{body:r('body'),face:r('face'),hat:r('hat'),glasses:Math.random()<.35?r('glasses'):'none',scarf:r('scarf'),outfit:r('outfit'),back:Math.random()<.3?r('back'):'none',prop:r('prop')};};
/* ---------- 객체 → 그림 ---------- */
WP.build=(o,doc)=>{let r;const w=o.w,h=o.h;
  switch(o.type){
    case'sticker':{const st=WP.art(o.sid);r={nodes:st?WP.placeArt(st.nodes,st.box,0,0,w,h,o.flip,o.lw?o.lw*WP.lineFor(Math.max(w,h)):0):[]};break;}
    case'char':r={nodes:WP.placeArt(WP.charNodes(o.parts),WP.charBox,0,0,w,h,o.flip)};break;
    case'text':r=WP.textArt(o);break;
    case'clock':r=WP.clockArt(o,doc.plan);break;case'plan':r=WP.planArt(o,doc);break;
    case'memo':r=WP.memoArt(o);break;
    case'name':r=WP.nameArt(o,doc.who);break;
    case'shape':r={nodes:WP.shapeArt(o.shape,w,h,o.lw||3,o.fill!==false)};break;
    case'frame':r={nodes:(WP.frames[o.fid]||WP.frames.double).draw(w,h)};break;
    case'bg':r={nodes:(WP.bgs[o.bid]||WP.bgs.dots).draw(w,h)};break;
    case'draw':r=WP.drawArt(o);break;
    default:r={nodes:[]};}
  if(o.ink&&(o.type==='memo'||o.type==='name'||o.type==='plan')){const sx=w/o.ink.w,sy=h/o.ink.h;r.nodes=r.nodes.concat(...o.ink.s.map(s=>WP.strokeNodes(s,sx,sy)));}
  if(o.flip&&o.type!=='sticker'&&o.type!=='char'){const W=r.w||w;r.nodes=r.nodes.map(n=>Object.assign({},n,{c:WP.xf(n.c,[-1,0,0,1,W,0])}));}
  r.w=r.w||w;r.h=r.h||h;return r;};
WP.objMat=(o,w,h)=>{const a=(o.rot||0)*Math.PI/180,c=Math.cos(a),n=Math.sin(a),x=-w/2,y=-h/2;return[c,n,-n,c,o.x+c*x-n*y,o.y+n*x+c*y];};
WP.pageNodes=doc=>{const out=[];for(const o of doc.objs){if(o.hidden)continue;const r=WP.build(o,doc),m=WP.objMat(o,r.w,r.h);for(const n of r.nodes)if(n.c.length)out.push(Object.assign({},n,{c:WP.xf(n.c,m)}));}return out;};
WP.fontsOf=doc=>{const f=new Set(['round','round','round']);for(const o of doc.objs){if(o.font)f.add(o.font);if(o.titleFont)f.add(o.titleFont);if(o.type==='memo'||o.type==='plan')f.add(o.type==='plan'?'hand':o.font||'hand');if(o.form==='month')f.add('hanbit');}return[...f];};
WP.ready=async doc=>{await Promise.all(WP.fontsOf(doc).map(WP.loadFont));WP.miss.clear();WP.pageNodes(doc);if(needRest(doc))await WP.loadFont('rest');};
function needRest(doc){const t=JSON.stringify([doc.who,doc.week,doc.month,doc.plan.map(a=>a.name),doc.objs.map(o=>[o.text,o.title,o.body,o.items,o.to,o.from])]);const b=WP.fonts.round;for(const ch of t){const n=ch.charCodeAt(0);if(n>=0xAC00&&n<=0xD7A3&&!b.g[ch])return true;}return false;}
})();
