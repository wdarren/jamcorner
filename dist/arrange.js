'use strict';

// One time unit equals one tap. Compound meters divide that pulse in three.
const meters={
 '2/4':{beats:2,div:1},'3/4':{beats:3,div:1},'4/4':{beats:4,div:1},'5/4':{beats:5,div:1},
 '6/8':{beats:2,div:3},'9/8':{beats:3,div:3},'12/8':{beats:4,div:3}
};
const variations={
 Blues:['Shuffle','Slow Blues','Boogie','Chicago','Texas','Blues Rock'],
 Rock:['Classic','Half Time','Punk Rock','Hard Rock','Rock Ballad','Alternative','Southern Rock','Arena'],
 Funk:['Pocket','Funk Rock','Disco','Slap','Funk Fusion'],
 Pop:['Soft Pop','Ballad','Dance Pop','Acoustic','Synth Pop','Modern Pop'],
 Metal:['Double Kick','Breakdown','Thrash','Heavy','Groove'],
 Jazz:['Swing','Bossa Nova','Fusion','Smooth Jazz','Jazz Waltz','Bebop'],
 'R&B':['Neo Soul','Motown','Slow Jam','Gospel','Soul Shuffle'],
 Country:['Country Rock','Train Beat','Bluegrass','Country Ballad','Honky Tonk'],
 Reggae:['One Drop','Roots','Ska','Rocksteady','Steppers'],
 Latin:['Samba','Salsa','Rumba','Latin Rock','Mambo']
};
const meterOf=s=>meters[s.meter]||meters['4/4'];
const pulses=s=>meterOf(s).beats;
const units=s=>pulses(s)*meterOf(s).div;
const variationName=s=>variations[s.style][s.variant||0];
// Tones 0–4 are explicit choices. Auto follows the style on keys and guitar.
const autoTone=5;
function defaultMix(role){
 const bass=role==='Bass';
 return {
  vol:bass?[82,74,49,60]:[80,74,42,60],
  mute:[false,bass,false,!bass],solo:-1,
  tones:[0,0,bass?autoTone:0,autoTone]
 }
}
function readMix(data,role){
 const mix=defaultMix(role);
 for(const i of instruments.keys()){
  const v=data?.vol?.[i],m=data?.mute?.[i],t=data?.tones?.[i];
  if(Number.isInteger(v)&&v>=0&&v<=100)mix.vol[i]=v;
  if(typeof m==='boolean')mix.mute[i]=m;
  if(Number.isInteger(t)&&t>=0&&t<toneNames[i].length)mix.tones[i]=t
 }
 if(Number.isInteger(data?.solo)&&data.solo>=0&&data.solo<instruments.length)mix.solo=data.solo;
 return mix
}
function changeRole(s,role){
 if(s.role===role)return;
 const previous=readMix(s,s.role);
 Object.assign(s,readMix(s.otherMix,role),{role,otherMix:previous})
}
function ensureRhythm(s){
 s.evolve=s.evolve===true;
 if(![0,1,2].includes(s.pocket))s.pocket=0;
 if(![0,1,2].includes(s.space))s.space=1;
 if(![0,1,2].includes(s.complexity))s.complexity=1;
 if(![0,1,2].includes(s.humanize))s.humanize=1;
 if(!Number.isInteger(s.swing)||s.swing<50||s.swing>75)s.swing=null;
 if(typeof s.lockBpm!=='boolean')s.lockBpm=true;
 if(!Object.prototype.hasOwnProperty.call(meters,s.meter))s.meter='4/4';
 if(!Number.isInteger(s.variant)||!variations[s.style]?.[s.variant])s.variant=0;
 s.role=s.role==='Bass'?'Bass':'Guitar';
 Object.assign(s,readMix(s,s.role));
 if(![0,1,2].includes(s.power))s.power=1;
 if(![0,4,8,12].includes(s.fill))s.fill=0;
 if(![0,1,2].includes(s.movement))s.movement=0;
 if(!Array.isArray(s.range)||s.range.length!==2||!s.range.every(Number.isInteger)||s.range[0]<1||s.range[1]<s.range[0]||s.range[1]>s.seq.length)s.range=null;
 return s
}
// Keep the original 4/4 performances. Other meters are written around their own downbeats.
// Attack and release times are in pulses, not seconds.
function baseGroove(st,i,c,next){
 const style=st.style,v=st.variant||0,signature=st.meter||'4/4';
 if(signature==='4/4'&&!v)return classicPattern(style,i,c,next);
 const id=style+v, {beats:N,div}=meterOf(st), trip=div===3;
 const take=signature==='4/4'&&performances[id];
 const drums=[], bass=[], piano=[];
 const root=c.low,third=c.r+c.steps[1],fifth=c.r+(c.steps.find(n=>n>=6&&n<=8)??7),oct=root+12;
 const approach=next.low+(root<next.low?-1:1);
 const shuffled=style==='Blues'||id==='Jazz0', off=trip||shuffled?2/3:.5;
 const fast=trip?1/3:.25, last=1-fast;
 const end=i%4===3,soft=id==='Blues1'||id==='Pop1',jazz=style==='Jazz',metal=style==='Metal';
 const addBass=(t,k,d,vol=1)=>bass.push([t,k,d,vol]);
 const keys=(t,d,vol=1)=>piano.push([t,d,vol]);
 const hit=(t,n,vel)=>{if(t<N&&t>=0)drums.push([t,n,vel])};
 const hash=n=>Math.sin((i%16+1)*53.14+n*91.16+v*72.4);
 if(take){
  const start=(i%8)*4;
  for(const [t,n,vel] of take)if(t>=start-.13&&t<start+3.87)hit(Math.max(0,t-start),n,vel)
 }
 for(let j=0;j<N;j++){
  const first=j===0, final=j===N-1, back=N===5?j===1||j===4:(N===3?j===1:j%2===1);
  const anchor=first||(j===2&&N===4)||(j===3&&N===5);
  const heavy=j===(N<=3?N-1:2);
  const target=first?root:final&&end?approach:j%2?fifth:oct;
  const hat=(t,n,b)=>hit(j+t,n,b);
  // Hand-authored grooves for 2, 3, 4 and 5 pulses, with fills on the fourth bar.
  if(!take){
   if(first&&i%8===0&&!soft&&!jazz)hat(0,55,metal?102:78);
   if(jazz&&v===0){
    hat(0,51,first?108:92);if(trip)hat(1/3,51,56);if(back||final||trip)hat(off,51,68);
    if(back||final)hat(0,44,99);
    if(anchor||first)hat(0,36,49);
    if((i+j)%3===1)hat(off,38,58);
    if(back&&i%2)hat(0,38,65);
   }else if(jazz&&v===1){
    hat(0,42,66);hat(off,42,49);
    if(!back)hat(0,36,70);else hat(off,36,58);
    if((j+i)%2)hat(0,37,90);else if(!first||i%2)hat(off,37,78);
   }else{
    const cymbal=soft?51:metal?(v===1?26:51):id==='Blues2'?51:id==='Rock2'?26:42;
    const disco=id==='Funk2'||id==='Pop2';
    const full=disco||id==='Blues2'||id==='Metal2';
    const half=id==='Metal1'||id==='Rock1'||id==='Blues1';
    const snare=half?heavy:back;
    hat(0,cymbal,first?97:back?77:86);
    if(trip||soft)hat(1/3,cymbal,trip?(soft?53:55):42);
    if(!half||trip||soft||first)hat(off,disco?46:cymbal,disco?79:57);
    if(!trip&&['Funk0','Funk1','Pop2','Jazz2'].includes(id)){
     hat(.25,42,37);hat(.75,42,final?75:52)
    }
    if(snare)hat(0,soft?37:metal||v===2?40:38,metal?117:soft?91:106);
    if(N===3&&final&&!half&&!full&&!soft)hat(0,38,64);
    if((style==='Funk'||id==='Jazz2')&&!back)hat(fast,38,38);
    if(first||full||(!half&&anchor)||(!snare&&!soft&&j===2))hat(0,36,first?107:92);
    if(id==='Metal0'){
     if(first||back||final)hat(trip?1/3:.25,36,84);
     if(!back||end)hat(off,36,99);
     if(!trip&&(j+i)%2===0)hat(.75,36,86)
    }else if(id==='Metal1'){
     if(first||final)hat(off,36,98);
     if(final&&i%2)hat(fast,36,84)
    }else if(id==='Metal2'){
     if(!back||i%2)hat(off,36,96)
    }else if(id==='Funk0'||id==='Jazz2'){
     if(first||j===2)hat(off,36,89);
     if(back&&i%2===0)hat(last,36,72)
    }else if(id==='Funk1'||id==='Rock2'){
     if(!back)hat(off,36,94)
    }else if(!full&&((back&&!final&&!half)||(final&&i%2)))hat(off,36,soft?62:74);

   }
  }
  switch(id){
   case 'Blues0':
    addBass(j,first?root:target,.58,first?1:.78);
    if(!back||final)addBass(j+off,final?approach:fifth,.25,.56);
    if(first||back)keys(j+(first?.02:off),first?.85:.3,.82);
    break;
   case 'Blues1':
    if(first)addBass(j,root,N>2?1.85:1.4);
    else if(heavy&&j>=2)addBass(j,i%2?fifth:root,Math.min(1.36,N-j-.35),.84);
    if(final)addBass(j+off,i%2?approach:fifth,.26,.5);
    if(first)keys(.02,Math.min(N-.18,1.85),.88);
    if(heavy)keys(j+1/3,.58,.65);
    break;
   case 'Blues2': {
    const walk=[root,third,fifth,oct,fifth];
    addBass(j,walk[j],.56,first?.98:.86);
    addBass(j+off,final?approach:walk[j],.235,.59);
    if(!back)keys(j,.33,.83);
    keys(j+off,.25,.64);
    break;
   }
   case 'Rock0':
    addBass(j,first?root:back?root:fifth,off-.065,first?1:.82);
    addBass(j+off,final?approach:root,1-off-.05,.66);
    if(first||anchor)keys(j+.02,1.27,.94);
    if(final)keys(j+off,.28,.45);
    break;
   case 'Rock1':
    if(first)addBass(0,root,N<=2?1.41:1.89);
    if(heavy&&j>=2)addBass(j,i%2?fifth:oct,Math.min(N-j-.1,1.15),.84);
    if(final)addBass(j+off,end?approach:root,1-off-.035,.72);
    if(first)keys(.016,Math.min(N-.16,1.85),.91);
    if(heavy)keys(j+.055,.82,.8);
    break;
   case 'Rock2':
    addBass(j,first||back?root:fifth,trip?.28:.41,1);
    if(trip)addBass(j+1/3,root,.265,.67);
    addBass(j+off,final?approach:root,1-off-.06,.79);
    if(!back)keys(j,.4,.91);else keys(j+off,.25,.72);
    break;
   case 'Funk0':
    if(!back)addBass(j,first?root:fifth,.27,1);
    addBass(j+(back?last:off),final?approach:back?oct:root,.18,.78);
    if(back||final)keys(j+.03,.22,.8);else keys(j+last,.19,.6);
    break;
   case 'Funk1':
    if(!back){addBass(j,root,.38);addBass(j+off,j===2?oct:root,.27,.88)}
    else addBass(j+fast,final?approach:fifth,.24,.67);
    if(back)keys(j+.025,.32,.92);
    else keys(j+last,.15,.71);
    break;
   case 'Funk2':
    addBass(j,root,trip?.28:.37,first?1:.78);
    addBass(j+off,final&&end?approach:oct,.24,.73);
    if(!back||final)keys(j+off,.21,.77);
    break;
   case 'Pop0':
    if(anchor)addBass(j,first?root:fifth,1.12,.98);
    else addBass(j+off,final?approach:root,.27,.65);
    if(first||back)keys(j+(back?off:0),back?.38:.98,.87);
    break;
   case 'Pop1':
    if(first)addBass(0,root,N>=4?1.96:N-.24,.94);
    if(j===2&&N>=4)addBass(j,i%2?fifth:root,N-j-.18,.77);
    if(first)keys(.015,Math.min(2.6,N-.12),.97);
    if(final)keys(j+.03,.85,.66);
    break;
   case 'Pop2':
    if(first)addBass(0,root,.34,.9);
    addBass(j+off,final&&end?fifth:root,1-off-.05,.97);
    keys(j+(back?off:.01),.36,back?.65:.84);
    break;
   case 'Metal0':case 'Metal1':case 'Metal2':
    if(first||heavy)keys(j,v===1?.91:.47,first?.76:.57);
    if(v===2&&back)keys(j+off,.18,.44);
    break;
   case 'Jazz0':
    addBass(j,first?root:final?approach:[root,third,fifth,oct][j],.91,first?.99:.8);
    if(first)keys(0,.48,.74);else if((j+i)%2===1)keys(j+off,.28,.69);
    break;
   case 'Jazz1':
    if(!back)addBass(j,first?root:fifth,Math.min(1.38,N-j-.05),.88);
    else addBass(j+off,final?root:fifth,1-off-.06,.62);
    if(first||back)keys(j+(first?.01:off),first?.61:.37,first?.78:.57);
    if(j===2)keys(j+off,.31,.71);
    break;
   case 'Jazz2':
    if(first||j===2)addBass(j,j?fifth:root,.53,.98);
    if(!back)addBass(j+last,oct,.18,.6);
    else addBass(j+off,final?approach:third,.3,.74);
    if(first||back)keys(j+(first?fast:.02),back?.43:.24,.84);
    break;
  }
 }
 if(metal){
  const kicks=drums.filter(x=>x[1]===36).sort((a,b)=>a[0]-b[0]);
  kicks.forEach(([t,n,vel],k)=>addBass(t,end&&k===kicks.length-1?approach:k%5===3?fifth:root,v===1?.43:.21,vel/106))
 }
 const notes=[];
 for(const [t,n,vel] of drums){
  const at=take||!t?t:Math.min(N-.02,t+(n===38?.01:0)+hash(t*8+n)*.009);
  const strength=take?vel:Math.round(vel+hash(t*3+n)*4);
  const key='d'+n+'_'+(strength<45?0:strength<85?1:2);
  notes.push([0,at,key,1,3,drumMix[n]*(strength/105)**1.2])
 }
 function note(tr,t,k,d,vol){
  const bank=tr===1?[28,31,34,37,40,43,46]:[55,57,59,60,62,64,65];
  const src=bank.reduce((p,q)=>Math.abs(q-k)<Math.abs(p-k)?q:p);
  notes.push([tr,t,(tr===1?'b':'p')+src,2**((k-src)/12),Math.min(d,N-t),vol])
 }
 bass.sort((a,b)=>a[0]-b[0]).forEach(([t,k,d,g],a)=>{
  note(1,t+.006,k,Math.min(d,(bass[a+1]?.[0]??N)-t-.015),g*(1+.031*hash(t*3)))
 });
 for(const [t,d,g] of piano)c.keys.forEach((k,z)=>note(2,t+.009*z,k,d,g*Math.sqrt(3/c.keys.length)));
 return notes
}
// Gains measured on a common eight-bar progression to keep A/B comparisons balanced.
const mixLevels={"Blues0_2/4":[0.7816,0.1336,0.0466],
"Blues0_3/4":[0.7098,0.1437,0.057],
"Blues0_4/4":[0.7148,0.137,0.0598],
"Blues0_5/4":[0.7853,0.1479,0.0638],
"Blues0_6/8":[0.7808,0.1336,0.0466],
"Blues0_9/8":[0.7093,0.1437,0.057],
"Blues0_12/8":[0.7868,0.1457,0.0568],
"Blues1_2/4":[0.8666,0.1306,0.0399],
"Blues1_3/4":[1.0723,0.1296,0.0503],
"Blues1_4/4":[1.2207,0.1381,0.0581],
"Blues1_5/4":[1.25,0.1543,0.065],
"Blues1_6/8":[0.8665,0.1306,0.0399],
"Blues1_9/8":[1.072,0.1296,0.0503],
"Blues1_12/8":[1.2203,0.1381,0.0581],
"Blues2_2/4":[0.6936,0.1313,0.0542],
"Blues2_3/4":[0.7234,0.1345,0.0503],
"Blues2_4/4":[0.7577,0.1368,0.0543],
"Blues2_5/4":[0.7379,0.1376,0.0516],
"Blues2_6/8":[0.6934,0.1313,0.0542],
"Blues2_9/8":[0.7233,0.1345,0.0503],
"Blues2_12/8":[0.7231,0.1368,0.0543],
"Blues3_2/4":[0.8625,0.1135,0.0426],
"Blues3_3/4":[0.6973,0.116,0.0451],
"Blues3_4/4":[0.7691,0.1179,0.0481],
"Blues3_5/4":[0.751,0.1188,0.0502],
"Blues3_6/8":[0.8624,0.1135,0.0426],
"Blues3_9/8":[0.6973,0.116,0.0451],
"Blues3_12/8":[0.7691,0.1179,0.0481],
"Blues4_2/4":[0.6058,0.1191,0.0513],
"Blues4_3/4":[0.6282,0.1195,0.0545],
"Blues4_4/4":[0.6462,0.1206,0.0562],
"Blues4_5/4":[0.6194,0.1208,0.0574],
"Blues4_6/8":[0.6058,0.1191,0.0513],
"Blues4_9/8":[0.6282,0.1195,0.0545],
"Blues4_12/8":[0.6462,0.1206,0.0562],
"Blues5_2/4":[0.7025,0.1248,0.0413],
"Blues5_3/4":[0.6323,0.1248,0.0388],
"Blues5_4/4":[0.6503,0.1248,0.0412],
"Blues5_5/4":[0.6228,0.1241,0.0395],
"Blues5_6/8":[0.702,0.1218,0.041],
"Blues5_9/8":[0.6321,0.1217,0.0386],
"Blues5_12/8":[0.6503,0.1219,0.0409],
"Rock0_2/4":[0.6301,0.1272,0.0387],
"Rock0_3/4":[0.5826,0.1307,0.0473],
"Rock0_4/4":[0.6413,0.1284,0.0428],
"Rock0_5/4":[0.6456,0.1326,0.0439],
"Rock0_6/8":[0.638,0.1214,0.0387],
"Rock0_9/8":[0.5724,0.1254,0.0473],
"Rock0_12/8":[0.6411,0.1265,0.0394],
"Rock1_2/4":[0.6349,0.1124,0.0311],
"Rock1_3/4":[0.7688,0.1161,0.0377],
"Rock1_4/4":[1.0192,0.1245,0.0436],
"Rock1_5/4":[0.9952,0.1395,0.0487],
"Rock1_6/8":[0.6277,0.1162,0.0311],
"Rock1_9/8":[0.774,0.1159,0.0377],
"Rock1_12/8":[0.8794,0.127,0.0436],
"Rock2_2/4":[0.5626,0.1154,0.0504],
"Rock2_3/4":[0.5145,0.1159,0.0471],
"Rock2_4/4":[0.6449,0.1154,0.0502],
"Rock2_5/4":[0.5534,0.1153,0.048],
"Rock2_6/8":[0.5583,0.1296,0.0505],
"Rock2_9/8":[0.5104,0.1298,0.0471],
"Rock2_12/8":[0.5833,0.1289,0.0503],
"Rock3_2/4":[0.5076,0.1176,0.0394],
"Rock3_3/4":[0.4475,0.1193,0.0363],
"Rock3_4/4":[0.5093,0.1196,0.0397],
"Rock3_5/4":[0.47,0.1208,0.0376],
"Rock3_6/8":[0.5083,0.1143,0.0394],
"Rock3_9/8":[0.4477,0.1167,0.0363],
"Rock3_12/8":[0.5097,0.1169,0.0397],
"Rock4_2/4":[0.5727,0.1126,0.0394],
"Rock4_3/4":[0.5658,0.1134,0.0363],
"Rock4_4/4":[0.6251,0.1179,0.0381],
"Rock4_5/4":[0.6103,0.1173,0.0365],
"Rock4_6/8":[0.5727,0.1147,0.0394],
"Rock4_9/8":[0.5686,0.1149,0.0363],
"Rock4_12/8":[0.6278,0.1198,0.0378],
"Rock5_2/4":[0.4949,0.1167,0.0613],
"Rock5_3/4":[0.4758,0.1174,0.0443],
"Rock5_4/4":[0.5318,0.1212,0.0473],
"Rock5_5/4":[0.5083,0.1203,0.0471],
"Rock5_6/8":[0.4949,0.1162,0.0611],
"Rock5_9/8":[0.4733,0.1169,0.0443],
"Rock5_12/8":[0.5295,0.1214,0.0472],
"Rock6_2/4":[0.5735,0.1093,0.0394],
"Rock6_3/4":[0.4728,0.1124,0.0408],
"Rock6_4/4":[0.528,0.115,0.0441],
"Rock6_5/4":[0.533,0.1148,0.0462],
"Rock6_6/8":[0.5734,0.1093,0.0394],
"Rock6_9/8":[0.4728,0.1124,0.0408],
"Rock6_12/8":[0.528,0.115,0.0441],
"Rock7_2/4":[0.5407,0.1097,0.0394],
"Rock7_3/4":[0.5,0.114,0.0363],
"Rock7_4/4":[0.507,0.1154,0.0393],
"Rock7_5/4":[0.5188,0.1156,0.0374],
"Rock7_6/8":[0.5406,0.1088,0.0394],
"Rock7_9/8":[0.4987,0.1133,0.0363],
"Rock7_12/8":[0.5039,0.1144,0.0393],
"Funk0_2/4":[0.5837,0.2007,0.0727],
"Funk0_3/4":[0.5586,0.1838,0.0699],
"Funk0_4/4":[0.7188,0.1664,0.0706],
"Funk0_5/4":[0.6227,0.1896,0.0757],
"Funk0_6/8":[0.5771,0.1986,0.0733],
"Funk0_9/8":[0.5511,0.1834,0.0703],
"Funk0_12/8":[0.5976,0.1993,0.0732],
"Funk1_2/4":[0.5891,0.1645,0.0557],
"Funk1_3/4":[0.5471,0.1477,0.0617],
"Funk1_4/4":[0.6544,0.1639,0.0568],
"Funk1_5/4":[0.584,0.1533,0.0604],
"Funk1_6/8":[0.5902,0.1628,0.056],
"Funk1_9/8":[0.548,0.1475,0.0616],
"Funk1_12/8":[0.6141,0.1637,0.0567],
"Funk2_2/4":[0.6182,0.1464,0.0691],
"Funk2_3/4":[0.6431,0.151,0.0843],
"Funk2_4/4":[0.701,0.1535,0.079],
"Funk2_5/4":[0.655,0.1553,0.0759],
"Funk2_6/8":[0.6181,0.1667,0.0641],
"Funk2_9/8":[0.6427,0.1711,0.0783],
"Funk2_12/8":[0.6436,0.1727,0.0737],
"Funk3_2/4":[0.5382,0.1857,0.0628],
"Funk3_3/4":[0.5899,0.1777,0.0561],
"Funk3_4/4":[0.6531,0.1806,0.0563],
"Funk3_5/4":[0.6054,0.1785,0.0576],
"Funk3_6/8":[0.5399,0.1866,0.0624],
"Funk3_9/8":[0.5906,0.178,0.059],
"Funk3_12/8":[0.6542,0.1846,0.0568],
"Funk4_2/4":[0.6178,0.1826,0.0637],
"Funk4_3/4":[0.5889,0.183,0.0636],
"Funk4_4/4":[0.6022,0.1935,0.0638],
"Funk4_5/4":[0.5661,0.1885,0.0635],
"Funk4_6/8":[0.6186,0.1827,0.0626],
"Funk4_9/8":[0.5884,0.1894,0.0635],
"Funk4_12/8":[0.602,0.1934,0.064],
"Pop0_2/4":[0.7012,0.1339,0.0389],
"Pop0_3/4":[0.6504,0.1554,0.0476],
"Pop0_4/4":[1.25,0.137,0.0451],
"Pop0_5/4":[0.7182,0.1469,0.0526],
"Pop0_6/8":[0.7091,0.1338,0.0397],
"Pop0_9/8":[0.6477,0.1553,0.0477],
"Pop0_12/8":[0.7207,0.1349,0.0481],
"Pop1_2/4":[0.7984,0.129,0.0331],
"Pop1_3/4":[0.8746,0.1436,0.0425],
"Pop1_4/4":[0.8272,0.1376,0.0473],
"Pop1_5/4":[0.9255,0.1475,0.0532],
"Pop1_6/8":[0.7901,0.129,0.0331],
"Pop1_9/8":[0.8806,0.1436,0.0425],
"Pop1_12/8":[0.8243,0.1376,0.0473],
"Pop2_2/4":[0.6309,0.1278,0.0549],
"Pop2_3/4":[0.6576,0.1332,0.0528],
"Pop2_4/4":[0.5896,0.1372,0.055],
"Pop2_5/4":[0.6688,0.138,0.0536],
"Pop2_6/8":[0.6308,0.1503,0.0557],
"Pop2_9/8":[0.6576,0.1602,0.0528],
"Pop2_12/8":[0.6583,0.1666,0.0554],
"Pop3_2/4":[0.8732,0.1147,0.0419],
"Pop3_3/4":[0.6642,0.1163,0.0385],
"Pop3_4/4":[0.7628,0.1179,0.0398],
"Pop3_5/4":[0.7379,0.118,0.0382],
"Pop3_6/8":[0.873,0.1154,0.0419],
"Pop3_9/8":[0.664,0.1169,0.0385],
"Pop3_12/8":[0.7622,0.1183,0.0398],
"Pop4_2/4":[0.5841,0.1184,0.0623],
"Pop4_3/4":[0.5979,0.1201,0.0629],
"Pop4_4/4":[0.5895,0.1213,0.0629],
"Pop4_5/4":[0.5959,0.1217,0.0626],
"Pop4_6/8":[0.5841,0.1169,0.0624],
"Pop4_9/8":[0.5974,0.1179,0.063],
"Pop4_12/8":[0.5894,0.1191,0.063],
"Pop5_2/4":[0.6364,0.1213,0.0393],
"Pop5_3/4":[0.675,0.1311,0.0402],
"Pop5_4/4":[0.7396,0.1341,0.0415],
"Pop5_5/4":[0.6588,0.1295,0.0412],
"Pop5_6/8":[0.6371,0.1187,0.0389],
"Pop5_9/8":[0.6754,0.1312,0.0418],
"Pop5_12/8":[0.7403,0.134,0.0416],
"Metal0_2/4":[0.3418,0.1597,0.0557],
"Metal0_3/4":[0.3316,0.1522,0.0673],
"Metal0_4/4":[0.365,0.189,0.072],
"Metal0_5/4":[0.3646,0.1682,0.0869],
"Metal0_6/8":[0.3781,0.1735,0.0557],
"Metal0_9/8":[0.3619,0.1657,0.0673],
"Metal0_12/8":[0.4033,0.1875,0.0777],
"Metal1_2/4":[0.3862,0.1214,0.0432],
"Metal1_3/4":[0.4708,0.1482,0.0525],
"Metal1_4/4":[0.5454,0.1718,0.0606],
"Metal1_5/4":[0.6099,0.193,0.0677],
"Metal1_6/8":[0.3862,0.1244,0.0432],
"Metal1_9/8":[0.4659,0.1534,0.0525],
"Metal1_12/8":[0.5385,0.1773,0.0606],
"Metal2_2/4":[0.3933,0.1837,0.0531],
"Metal2_3/4":[0.3971,0.1815,0.0642],
"Metal2_4/4":[0.406,0.1879,0.0714],
"Metal2_5/4":[0.4054,0.1867,0.0799],
"Metal2_6/8":[0.3928,0.1825,0.0533],
"Metal2_9/8":[0.3918,0.1818,0.0645],
"Metal2_12/8":[0.402,0.1883,0.0717],
"Metal3_2/4":[0.3936,0.1208,0.0364],
"Metal3_3/4":[0.3942,0.1213,0.0409],
"Metal3_4/4":[0.4488,0.1215,0.0439],
"Metal3_5/4":[0.4171,0.1223,0.0395],
"Metal3_6/8":[0.3885,0.1174,0.0364],
"Metal3_9/8":[0.388,0.1186,0.0409],
"Metal3_12/8":[0.4417,0.119,0.0439],
"Metal4_2/4":[0.3987,0.1267,0.0596],
"Metal4_3/4":[0.3731,0.1268,0.0425],
"Metal4_4/4":[0.4066,0.1284,0.0417],
"Metal4_5/4":[0.3882,0.1288,0.0481],
"Metal4_6/8":[0.4089,0.125,0.0605],
"Metal4_9/8":[0.371,0.1249,0.0427],
"Metal4_12/8":[0.4043,0.1276,0.0424],
"Jazz0_2/4":[1.25,0.1142,0.0621],
"Jazz0_3/4":[1.25,0.1192,0.0684],
"Jazz0_4/4":[0.6718,0.1256,0.0557],
"Jazz0_5/4":[1.25,0.1245,0.0756],
"Jazz0_6/8":[1.25,0.1142,0.0621],
"Jazz0_9/8":[1.25,0.1192,0.0684],
"Jazz0_12/8":[1.25,0.1221,0.073],
"Jazz1_2/4":[0.9403,0.1294,0.0509],
"Jazz1_3/4":[0.9113,0.1254,0.0537],
"Jazz1_4/4":[0.7529,0.1312,0.0569],
"Jazz1_5/4":[0.9239,0.1281,0.0636],
"Jazz1_6/8":[0.9457,0.1338,0.0515],
"Jazz1_9/8":[0.9104,0.1278,0.0537],
"Jazz1_12/8":[0.9421,0.1355,0.0572],
"Jazz2_2/4":[0.5386,0.1587,0.0488],
"Jazz2_3/4":[0.5048,0.1476,0.0597],
"Jazz2_4/4":[0.8667,0.1605,0.0538],
"Jazz2_5/4":[0.5749,0.1763,0.0601],
"Jazz2_6/8":[0.5344,0.1577,0.0506],
"Jazz2_9/8":[0.5003,0.1463,0.062],
"Jazz2_12/8":[0.5555,0.1592,0.055],
"Jazz3_2/4":[0.6012,0.112,0.0364],
"Jazz3_3/4":[0.6257,0.1175,0.0377],
"Jazz3_4/4":[0.7183,0.1224,0.0379],
"Jazz3_5/4":[0.6754,0.1201,0.0372],
"Jazz3_6/8":[0.6022,0.1142,0.0358],
"Jazz3_9/8":[0.6257,0.1193,0.0389],
"Jazz3_12/8":[0.7181,0.1245,0.0375],
"Jazz4_2/4":[0.7334,0.1084,0.0358],
"Jazz4_3/4":[0.656,0.1119,0.0406],
"Jazz4_4/4":[0.7569,0.1127,0.0439],
"Jazz4_5/4":[0.6991,0.1135,0.0385],
"Jazz4_6/8":[0.7332,0.1084,0.0358],
"Jazz4_9/8":[0.6558,0.1119,0.0406],
"Jazz4_12/8":[0.7566,0.1127,0.0439],
"Jazz5_2/4":[0.7357,0.1085,0.0892],
"Jazz5_3/4":[0.658,0.1118,0.0626],
"Jazz5_4/4":[0.7592,0.1127,0.0723],
"Jazz5_5/4":[0.7007,0.1135,0.0697],
"Jazz5_6/8":[0.7355,0.1085,0.0892],
"Jazz5_9/8":[0.6578,0.1118,0.0626],
"Jazz5_12/8":[0.7589,0.1127,0.0723],
"R&B0_2/4":[0.5982,0.1225,0.0413],
"R&B0_3/4":[0.6537,0.1286,0.0412],
"R&B0_4/4":[0.7223,0.1321,0.0432],
"R&B0_5/4":[0.6679,0.1285,0.0427],
"R&B0_6/8":[0.5979,0.1222,0.0422],
"R&B0_9/8":[0.6543,0.1286,0.0428],
"R&B0_12/8":[0.723,0.1321,0.0431],
"R&B1_2/4":[0.6251,0.1178,0.0512],
"R&B1_3/4":[0.5866,0.1202,0.0543],
"R&B1_4/4":[0.587,0.1209,0.0514],
"R&B1_5/4":[0.6044,0.1215,0.053],
"R&B1_6/8":[0.6249,0.1152,0.0513],
"R&B1_9/8":[0.5866,0.1176,0.0546],
"R&B1_12/8":[0.5849,0.1187,0.0513],
"R&B2_2/4":[0.7399,0.1214,0.0451],
"R&B2_3/4":[0.7151,0.1219,0.0495],
"R&B2_4/4":[0.7415,0.1275,0.0522],
"R&B2_5/4":[0.7282,0.1262,0.0454],
"R&B2_6/8":[0.7416,0.1238,0.0451],
"R&B2_9/8":[0.7293,0.1235,0.0495],
"R&B2_12/8":[0.7523,0.1296,0.0519],
"R&B3_2/4":[0.5914,0.1179,0.0519],
"R&B3_3/4":[0.5693,0.1191,0.0437],
"R&B3_4/4":[0.6368,0.123,0.044],
"R&B3_5/4":[0.6152,0.1238,0.0444],
"R&B3_6/8":[0.5913,0.1156,0.0522],
"R&B3_9/8":[0.5694,0.1179,0.0438],
"R&B3_12/8":[0.637,0.1223,0.0439],
"R&B4_2/4":[0.5628,0.1142,0.0613],
"R&B4_3/4":[0.594,0.1197,0.0541],
"R&B4_4/4":[0.5964,0.1202,0.0559],
"R&B4_5/4":[0.6102,0.1207,0.0572],
"R&B4_6/8":[0.5628,0.1142,0.0613],
"R&B4_9/8":[0.5939,0.1197,0.0541],
"R&B4_12/8":[0.5963,0.1202,0.0559],
"Country0_2/4":[0.5863,0.1093,0.0516],
"Country0_3/4":[0.5258,0.1139,0.0414],
"Country0_4/4":[0.5846,0.1156,0.0446],
"Country0_5/4":[0.5466,0.1156,0.0471],
"Country0_6/8":[0.5873,0.1092,0.0513],
"Country0_9/8":[0.528,0.1138,0.0413],
"Country0_12/8":[0.5867,0.1152,0.0445],
"Country1_2/4":[0.6318,0.1089,0.0872],
"Country1_3/4":[0.5963,0.1128,0.1068],
"Country1_4/4":[0.6336,0.1143,0.0712],
"Country1_5/4":[0.611,0.1145,0.0799],
"Country1_6/8":[0.6312,0.1089,0.0872],
"Country1_9/8":[0.5956,0.1123,0.1068],
"Country1_12/8":[0.633,0.114,0.0708],
"Country2_2/4":[0.7019,0.1089,0.0625],
"Country2_3/4":[0.6511,0.1135,0.0625],
"Country2_4/4":[0.7075,0.1153,0.0621],
"Country2_5/4":[0.6752,0.1153,0.0617],
"Country2_6/8":[0.7016,0.1089,0.0635],
"Country2_9/8":[0.6508,0.1135,0.0627],
"Country2_12/8":[0.7072,0.115,0.0619],
"Country3_2/4":[0.7984,0.1181,0.0403],
"Country3_3/4":[0.6988,0.1191,0.0366],
"Country3_4/4":[0.6995,0.123,0.0401],
"Country3_5/4":[0.6697,0.1212,0.038],
"Country3_6/8":[0.7981,0.1181,0.0403],
"Country3_9/8":[0.6986,0.1191,0.0366],
"Country3_12/8":[0.6982,0.1239,0.0401],
"Country4_2/4":[0.5322,0.1124,0.0446],
"Country4_3/4":[0.5466,0.1149,0.0439],
"Country4_4/4":[0.5424,0.1171,0.0438],
"Country4_5/4":[0.548,0.1174,0.044],
"Country4_6/8":[0.5322,0.1124,0.0446],
"Country4_9/8":[0.5466,0.1149,0.0439],
"Country4_12/8":[0.5423,0.1171,0.0438],
"Reggae0_2/4":[0.9927,0.1371,0.0786],
"Reggae0_3/4":[1.2008,0.1347,0.0789],
"Reggae0_4/4":[1.25,0.1355,0.079],
"Reggae0_5/4":[1.25,0.141,0.0795],
"Reggae0_6/8":[0.9923,0.1424,0.0791],
"Reggae0_9/8":[1.2001,0.1389,0.0794],
"Reggae0_12/8":[1.25,0.1392,0.0799],
"Reggae1_2/4":[0.7676,0.1281,0.0642],
"Reggae1_3/4":[0.9391,0.1369,0.0683],
"Reggae1_4/4":[0.9208,0.1421,0.0706],
"Reggae1_5/4":[0.9107,0.1365,0.0725],
"Reggae1_6/8":[0.7742,0.1245,0.0643],
"Reggae1_9/8":[0.9396,0.1332,0.0685],
"Reggae1_12/8":[0.9208,0.1397,0.0711],
"Reggae2_2/4":[0.9768,0.122,0.0786],
"Reggae2_3/4":[0.853,0.1261,0.0789],
"Reggae2_4/4":[0.9767,0.1275,0.079],
"Reggae2_5/4":[0.8984,0.1284,0.0795],
"Reggae2_6/8":[0.9766,0.122,0.0791],
"Reggae2_9/8":[0.853,0.1261,0.0794],
"Reggae2_12/8":[0.9765,0.1275,0.0799],
"Reggae3_2/4":[0.9778,0.1217,0.0786],
"Reggae3_3/4":[0.741,0.1246,0.0789],
"Reggae3_4/4":[0.8498,0.1248,0.079],
"Reggae3_5/4":[0.8095,0.1243,0.0795],
"Reggae3_6/8":[0.9777,0.1206,0.0791],
"Reggae3_9/8":[0.7408,0.1238,0.0794],
"Reggae3_12/8":[0.8498,0.1241,0.0799],
"Reggae4_2/4":[0.6997,0.1174,0.0642],
"Reggae4_3/4":[0.7026,0.1265,0.0683],
"Reggae4_4/4":[0.7034,0.1271,0.0648],
"Reggae4_5/4":[0.7038,0.1279,0.067],
"Reggae4_6/8":[0.6996,0.1162,0.0643],
"Reggae4_9/8":[0.7023,0.1258,0.0685],
"Reggae4_12/8":[0.7032,0.1258,0.0649],
"Latin0_2/4":[0.5446,0.1152,0.0523],
"Latin0_3/4":[0.5101,0.1164,0.055],
"Latin0_4/4":[0.5452,0.1208,0.0515],
"Latin0_5/4":[0.5242,0.1202,0.0499],
"Latin0_6/8":[0.5441,0.1152,0.0513],
"Latin0_9/8":[0.511,0.1159,0.0546],
"Latin0_12/8":[0.5466,0.1209,0.0513],
"Latin1_2/4":[0.6193,0.1121,0.0516],
"Latin1_3/4":[0.7345,0.1195,0.0531],
"Latin1_4/4":[0.7233,0.1237,0.0505],
"Latin1_5/4":[0.6825,0.1227,0.0537],
"Latin1_6/8":[0.6131,0.1125,0.0549],
"Latin1_9/8":[0.7247,0.12,0.0533],
"Latin1_12/8":[0.713,0.1238,0.0526],
"Latin2_2/4":[0.6314,0.1121,0.0523],
"Latin2_3/4":[0.6559,0.1142,0.0509],
"Latin2_4/4":[0.747,0.1189,0.0525],
"Latin2_5/4":[0.7124,0.1192,0.0502],
"Latin2_6/8":[0.6333,0.1125,0.0513],
"Latin2_9/8":[0.6581,0.1141,0.0514],
"Latin2_12/8":[0.7499,0.1193,0.0514],
"Latin3_2/4":[0.5327,0.1152,0.0388],
"Latin3_3/4":[0.4992,0.119,0.0414],
"Latin3_4/4":[0.5681,0.1199,0.0442],
"Latin3_5/4":[0.5374,0.1198,0.0398],
"Latin3_6/8":[0.5276,0.1152,0.0384],
"Latin3_9/8":[0.4983,0.1189,0.0416],
"Latin3_12/8":[0.5661,0.1196,0.0436],
"Latin4_2/4":[0.617,0.1159,0.0641],
"Latin4_3/4":[0.5965,0.1226,0.0574],
"Latin4_4/4":[0.6153,0.1257,0.0576],
"Latin4_5/4":[0.6054,0.1244,0.0581],
"Latin4_6/8":[0.6099,0.1161,0.0619],
"Latin4_9/8":[0.6014,0.1228,0.0578],
"Latin4_12/8":[0.6169,0.1259,0.056]};
function barLevels(st){
 return mixLevels[st.style+(st.variant||0)+'_'+(st.meter||'4/4')]||gains[st.style]||[.68,.14,.055]
}
