/* 도안: 시작점일 뿐이다. 여기서 만든 모든 요소는 학생이 옮기고, 바꾸고, 지울 수 있다. */
(function(){
'use strict';const WP=window.WP;let L;
const add=o=>{L.push(o);return o;};
const T={
 title:(text,x,y,fit,o)=>add(Object.assign({type:'text',role:'title',text,x,y,fit,font:'hanbit',style:'outline',size:80,ow:2},o)),
 text:(text,x,y,size,o)=>add(Object.assign({type:'text',text,x,y,size,font:'round',style:'solid'},o)),
 clock:(face,x,y,w,o)=>add(Object.assign({type:'clock',role:'clock',face,x,y,w,h:WP.clockBox(face,w).h,lock:1},o)),
 plan:(form,x,y,w,h,o)=>add(Object.assign({type:'plan',role:'clock',form,x,y,w,h,lock:1},o)),
 name:(style,x,y,w,h,o)=>add(Object.assign({type:'name',role:'name',style,x,y,w,h},o)),
 memo:(kind,shape,title,x,y,w,h,o)=>add(Object.assign({type:'memo',role:'memo',kind,shape,title,x,y,w,h,items:[],body:'',count:3,mode:'all',titleSize:26},o)),
 frame:fid=>add({type:'frame',fid,x:420,y:594,w:760,h:1108,lock:1}), bg:bid=>add({type:'bg',bid,x:420,y:594,w:840,h:1188,lock:1}),
 st:(sid,x,y,w,rot=0,flip=false)=>{const b=WP.art(sid).box;return add({type:'sticker',sid,x,y,w,h:w*b.h/b.w,rot,flip});},
 shape:(shape,x,y,w,h,o)=>add(Object.assign({type:'shape',shape,x,y,w,h,lw:3,fill:true},o)),
};
const {title,text,clock,plan,name,memo,frame,bg,st,shape}=T,TT=WP.templates=[];
const def=(id,n,theme,fn)=>TT.push({id,name:n,theme,fn});
def('classic','눈꽃',['겨울','동물'],()=>{
 frame('snow');title('겨울방학 생활계획표',420,142,640,{font:'hanbit',curve:'arc',bend:14});name('line',420,226,470,34);clock('classic',420,520,540);
 st('snowman',133,300,112,-4);st('mitten',704,292,100,8);st('flake',118,470,58,10);st('flake',728,486,46,-8);st('snowduck',126,736,104);st('penguin',712,730,104,4);
 memo('num','snow','목표',250,948,316,244);memo('check','round','약속',590,948,316,244,{titleDeco:'tag'});});
def('snowman','눈사람',['겨울','간식'],()=>{
 bg('snowfall');title('겨울방학 생활계획표',420,92,690,{font:'mong',style:'outline'});clock('snowman',420,526,600);
 text('방학이다!',168,238,34,{deco:'bubble',role:'extra',rot:-5});st('icicle',690,214,140,0);st('pine',96,420,104);st('snowduck',738,424,100,0,true);
 st('snowballs',134,806,116);st('sled',706,800,140,3);
 memo('num','round','하고 싶은 일',224,1010,356,190,{titleDeco:'star'});memo('check','sticky','약속',610,1006,348,198);name('line',420,1128,440,30);});
def('globe','스노우볼',['겨울','장식'],()=>{
 frame('cloud');title('겨울방학 생활계획표',420,138,640,{font:'hanbit',style:'outline'});clock('globe',420,522,540);
 st('sparkles',146,254,92);st('sparkles',700,262,92,0,true);st('boy',134,750,122);st('girl',710,750,122);
 name('ribbon',420,882,520,60);memo('bucket','cloud','하고 싶은 일',256,1012,322,186,{count:3});memo('lines','cloud','목표',586,1012,322,186,{count:2});});
def('space','우주',['우주'],()=>{
 bg('stars');title('겨울방학 생활계획표',420,118,560,{font:'eraser',style:'block',curve:'arc',bend:16});clock('planet',420,498,752);
 st('rocket',142,268,118,-6);st('ufo',700,262,128,8);st('astronaut',126,730,136,-8);st('alien',716,744,120,6);name('ticket',420,802,390,70);
 memo('check','quest','목표',222,984,330,224,{titleFont:'round'});memo('draw','round','가고 싶은 곳',592,970,360,196,{titleFont:'round',rot:2});st('shootstar',710,1094,92,0);st('satellite',462,1106,92,0);});
def('game','게임',['게임'],()=>{
 frame('pixel');title('겨울방학 생활계획표',420,134,610,{font:'pixel',style:'outline',ow:3});for(let i=0;i<3;i++)st('pixheart',108+i*50,212,44);name('quest',510,212,400,56,{font:'pixel'});
 clock('pixel',338,520,510,{font:'round'});st('pixhero',684,346,112);st('sword',690,498,104);st('pixmon',684,640,118);st('chest',684,776,126);
 memo('check','quest','약속',250,948,322,238,{titleFont:'pixel',count:4});memo('rank','quest','하고 싶은 일',592,966,318,202,{titleFont:'pixel'});});
def('animal','동물',['동물'],()=>{
 frame('animal');title('겨울방학 생활계획표',420,140,620,{font:'mong',style:'outline'});name('line',420,222,460,34);clock('bear',420,534,540);
 st('rabbit',138,330,92,-4);st('fox',706,320,112,4);st('squirrel',126,722,108,-3);st('cat',712,726,112,3,true);
 memo('lines','bubble','하고 싶은 일',258,920,330,190,{});memo('num','cloud','읽을 책',590,960,326,240);st('puppy',146,1058,86);st('hamster',300,1060,78);});
def('village','오두막',['겨울','자연'],()=>{
 frame('forest');title('겨울방학 생활계획표',420,150,610,{font:'clear',style:'outline'});clock('cuckoo',420,534,512);
 st('cabin',138,452,136);st('streetlamp',714,430,96);st('pine',118,656,92);st('snowfamily',712,656,142);st('moon',142,276,76);st('flake',700,276,56);
 memo('lines','sign','목표',190,910,238,204,{count:2});memo('check','sign','약속',650,910,238,204,{count:2});name('tag',420,1040,420,46);});
def('diary','다이어리',['장식','취미'],()=>{
 frame('diary');title('겨울방학 생활계획표',424,136,560,{font:'mong',style:'outline',rot:-2});name('line',424,208,470,32);plan('diary',424,520,620,560);st('tape',690,196,130,14);
 memo('num','sticky','목표',222,966,236,254,{rot:-2});memo('check','torn','약속',474,964,220,244);st('cat',666,908,112);st('bungeo',664,1034,118,-6);});
def('sports','운동',['운동','취미'],()=>{
 shape('rect',420,130,732,150,{lw:3.4,lock:1});shape('zigzag',420,192,704,18,{lw:2.4,lock:1});title('겨울방학 생활계획표',420,120,640,{font:'eraser',style:'outline'});frame('double');
 clock('medal',420,548,520);st('soccer',142,320,122);st('basketball',704,320,122);st('skateboard',146,560,138,-6);st('badminton',704,548,118);st('dumbbell',144,776,112);st('trophy',704,764,112);
 memo('check','ticket','목표',246,980,340,196,{});memo('num','ticket','하고 싶은 일',594,980,340,196,{});name('line',420,1106,470,30);});
def('snack','간식',['간식','음식'],()=>{
 title('겨울방학 생활계획표',420,142,600,{font:'mong',style:'outline',curve:'wave',bend:26});clock('tangerine',420,526,530);
 st('bungeo',150,268,140,-10);st('cocoa',700,262,112,4);st('sweetpotato',146,742,132,-4);st('hotteok',698,750,126,4);frame('ribbon');
 memo('rank','scroll','먹고 싶은 것',266,968,322,268,{count:5});memo('lines','parch','약속',594,926,316,186);name('tag',594,1056,316,50);});
def('treasure','보물 지도',['모험','탈것'],()=>{
 shape('fparch',420,594,760,1108,{lock:1});title('겨울방학 생활계획표',420,134,540,{font:'eraser',style:'outline',deco:'ribbon',fitAll:660});clock('compass',446,508,512);
 st('pirate',138,330,118,-3);st('ship',136,690,140);st('key',712,316,82,10);st('castle',708,734,122);add({type:'draw',x:440,y:822,w:470,h:70,bw:470,bh:70,strokes:[{t:'dash',w:4,p:[0,40,110,10]},{t:'dash',w:4,p:[118,10,230,60]},{t:'dash',w:4,p:[238,60,350,18]},{t:'dash',w:4,p:[358,18,440,50]},{t:'pen',w:6,p:[446,34,470,66]},{t:'pen',w:6,p:[470,34,446,66]}]});
 memo('check','scroll','가고 싶은 곳',262,980,330,238);memo('lines','parch','약속',596,942,310,186,{count:3});name('line',596,1070,300,30);st('chest',428,1068,0.1);L.pop();});
def('xmas','크리스마스',['크리스마스','겨울'],()=>{
 frame('candy');title('겨울방학 생활계획표',420,138,640,{font:'hanbit',style:'double'});clock('wreath',420,520,540);
 st('santa',138,300,116,-4);st('deer',704,300,112,4);st('sock',132,730,92,-6);st('gift',708,740,104,4);
 memo('num','snow','하고 싶은 일',252,948,322,236);memo('lines','letter','약속',592,948,326,236,{count:3});name('line',420,214,420,32);});
def('note','공책',['공부','생활'],()=>{
 shape('fspiral',420,602,740,1072,{lock:1});title('겨울방학 생활계획표',420,150,650,{font:'round',style:'outline'});name('line',420,226,470,34);plan('list',270,668,400,800);
 memo('num','round','목표',626,392,262,250);memo('check','round','약속',626,674,262,250);st('bookstack',630,884,120);st('pencil',560,1010,92,6);st('scissors',694,1010,92);});
def('pencil','연필',['공부','취미'],()=>{
 title('겨울방학 생활계획표',420,102,690,{font:'eraser',style:'outline'});name('tag',420,174,440,52);plan('pencil',244,652,372,880);
 memo('num','cloud','목표',616,368,300,262);memo('lines','spiral','약속',616,640,290,220,{rot:2});st('paint',546,828,118);st('crayon',692,850,112,8);st('dino',616,1010,150);});
def('house','아파트',['겨울','생활'],()=>{
 bg('snowfall');title('겨울방학 생활계획표',420,96,640,{font:'clear',style:'outline'});name('line',420,166,460,32);plan('building',286,640,440,900);
 st('moon',666,262,92);memo('check','snow','약속',650,440,228,230);memo('num','sign','목표',650,682,230,220,{titleSize:24});st('pine',604,884,104);st('snowman',710,900,112);st('sledkid',650,1036,190);});
def('road','길',['탈것','겨울'],()=>{
 frame('starmoon');title('겨울방학 생활계획표',420,132,620,{font:'clear',style:'outline',curve:'arc',bend:12});name('line',420,216,460,32);plan('road',420,528,650,570);
 memo('num','cloud','하고 싶은 일',246,966,310,236);memo('lines','round','목표',586,930,304,166);st('car',504,1056,112);st('bicycle',658,1056,112);});
def('train','기차',['탈것','겨울'],()=>{
 frame('double');title('겨울방학 생활계획표',420,120,670,{font:'eraser',style:'outline'});name('ribbon',420,192,470,50);plan('train',420,514,680,560);
 memo('check','ticket','약속',246,928,316,204);memo('lines','sign','가고 싶은 곳',588,930,320,204);st('mountain',166,1080,92);st('oak',300,1078,92);st('pine',420,1076,78);st('house',544,1078,92);st('oak',672,1078,88);});
def('cards','메모지',['장식','간식'],()=>{
 frame('ribbon');title('겨울방학 생활계획표',420,140,600,{font:'mong',style:'outline'});name('line',420,212,460,32);plan('cards',420,560,640,640);
 memo('num','sticky','하고 싶은 일',230,1000,280,204);memo('check','sticky','약속',530,1000,280,204);st('hearts',726,1020,72);});
def('week','일주일',['취미','겨울'],()=>{
 frame('snow');title('겨울방학 생활계획표',420,140,620,{font:'hanbit',style:'outline'});name('line',420,216,460,32);plan('week',420,546,650,604);
 memo('num','snow','목표',248,976,306,226);st('snowfamily',508,970,150);st('skate',668,936,110);st('cocoa',668,1046,90);});
def('month','달력',['겨울','생활'],()=>{
 frame('forest');title('겨울방학 생활계획표',420,140,640,{font:'hanbit',style:'outline'});name('line',420,206,460,32);plan('month',420,524,650,590);
 memo('num','cloud','하고 싶은 일',250,944,320,214);memo('lines','round','약속',590,914,300,156);st('polarbear',520,1034,96);st('penguin',654,1034,76);});
def('free','시계만',['겨울','장식'],()=>{title('겨울방학 생활계획표',420,120,620,{});name('line',420,206,470,34);clock('simple',420,584,660);});
def('empty','빈 종이',['겨울','장식'],()=>{});
const ORD=['classic','diary','pencil','road','month','snowman','note','train','week','house','animal','globe','space','game','cards','village','sports','snack','treasure','xmas','free','empty'];TT.sort((a,b)=>ORD.indexOf(a.id)-ORD.indexOf(b.id));
/* 도안 → 객체 목록. 제목은 정해진 너비에 맞춰 크기를 정한다 */
WP.boxShapes.fparch=WP.boxShapes.parch;
WP.shapes.fparch={n:'양피지',s:[260,200],box:'parch'};
let n=0;WP.newId=()=>'o'+Date.now().toString(36)+(n++).toString(36);
WP.fitText=(o,W)=>{const r=WP.textArt(o);o.size=Math.max(14,Math.min(150,o.size*W/r.w));const q=WP.textArt(o);o.w=q.w;o.h=q.h;return o;};
WP.tplGroups=['전체','동그라미','세로','길','칸'];const GQ={note:'세로',pencil:'세로',house:'세로',diary:'세로',road:'길',train:'길',cards:'칸',week:'칸',month:'칸',empty:'빈 종이'};WP.tplIn=g=>TT.filter(t=>g==='전체'||(GQ[t.id]||'동그라미')===g||(t.id==='empty'&&g==='전체'));
/* 학년에 맞추기: 1·2학년은 13시를 1시로 쓰고 글 칸을 두 줄로 넓힌다. 5·6학년은 줄을 하나 늘린다 */
WP.bands=[['1','1·2학년'],['3','3·4학년'],['5','5·6학년']];
WP.forBand=(objs,band)=>{for(const o of objs){if(band==='1'&&WP.isPlan(o))o.h12=true;if(o.type==='memo'&&['num','check','bucket','rank','lines'].includes(o.kind)){const n=o.count||3;if(band==='1'){o.count=2;o.size=36;}else if(band==='5'&&n===3&&o.h>=215)o.count=4;}}return objs;};
WP.makeTemplate=id=>{const t=TT.find(x=>x.id===id)||TT[0];L=[];t.fn();const out=L;L=null;for(const o of out){o.id=WP.newId();o.tpl=1;o.rot=o.rot||0;if(o.type==='text'){if(o.fit){o.fitW=o.fitAll||o.fit;WP.fitText(o,o.fitW);delete o.fit;delete o.fitAll;}else{const r=WP.textArt(o);o.w=r.w;o.h=r.h;}}}return out;};
WP.templateFonts=['round','hanbit','mong','clear','eraser','hand','pixel'];
WP.blankDoc=()=>({v:1,template:'empty',band:'3',plan:[],week:{},month:{},inks:{},who:{grade:'',cls:'',num:'',name:''},objs:[],mine:[],title:''});
})();
