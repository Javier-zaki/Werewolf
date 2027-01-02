// Karakter bergaya anime, digambar sendiri (SVG). Dipakai untuk avatar pemain dan tiap role.
const AVATAR={cowok:'Cowok',cewek:'Cewek',kucing:'Kucing',robot:'Robot',alien:'Alien',hantu:'Hantu'};
const P=(d,f,x='')=>'<path d="'+d+'" fill="'+f+'" '+x+'/>';
const E=(x,y,rx,ry,f,x2='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" '+x2+'/>';
const G=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
const RAMBUT={
  pendek:'M24 46C18 16 38 6 54 9C74 8 84 24 76 48L72 32L67 42L62 27L52 40L50 28L38 42L37 31L30 40L28 52Z',
  panjang:'M25 54C16 14 42 7 52 9C78 8 84 30 75 56L70 34C62 36 55 30 52 22C48 33 38 40 30 40Z',
  poni:'M25 50C18 14 40 8 50 9C72 7 84 22 75 50L70 38L64 40L60 30L54 40L48 31L42 40L37 32L30 42Z',
  liar:'M22 52L14 30L27 30L24 10L40 17L50 2L60 16L78 8L73 27L88 30L78 52L72 33L66 44L59 28L52 43L45 29L37 44L34 32L28 45Z'
};
// o: latar, rambut, model, mata, baju, kulit, belakang (di balik kepala), depan (aksesori)
function orang(o){
  const kulit=o.kulit||'#ffe0cc';
  const mata=x=>E(x,50,5.2,6.4,'#fff')+E(x,50.8,4.2,5.6,o.mata)+E(x,52,2,3,'#140c22')+E(x-1.6,48,1.6,1.9,'#fff')+E(x+1.7,54,.8,.9,'#fff')+G('M'+(x-6.5)+' 46Q'+x+' 40.5 '+(x+6.5)+' 44.5','#1c1230',2.2);
  return '<rect width="100" height="100" rx="24" fill="'+o.latar+'"/>'+E(72,22,26,26,'#fff','opacity=".12"')
    +(o.belakang||'')
    +(o.model==='panjang'||o.model==='poni'?P('M24 40C14 70 20 86 12 96H88C80 86 86 70 76 40C70 8 30 8 24 40Z',o.rambut):'')
    +P('M44 66h12v16H44z','#f2c3ad')
    +P('M14 100C18 82 32 77 43 76L50 85L57 76C68 77 82 82 86 100Z',o.baju)
    +G('M43 77L50 86L57 77','#ffffffaa',1.6)
    +P('M28 40C28 58 39 69 50 75C61 69 72 58 72 40C72 12 28 12 28 40Z',kulit)
    +mata(39)+mata(61)
    +G('M33 39Q39 36 45 39M55 39Q61 36 67 39','#3a2748',1.3)
    +G('M50 58l-1.5 3','#d9967f',1.1)+G('M45 66Q50 69 55 65','#a8485a',1.5)
    +E(33,60,4,2,'#ff7f92','opacity=".45"')+E(67,60,4,2,'#ff7f92','opacity=".45"')
    +P(RAMBUT[o.model],o.rambut)
    +G('M36 18Q48 12 60 16','#ffffff66',2.6)
    +(o.depan||'');
}
const telinga=(c,d)=>P('M22 34L22 2L44 18Z',c)+P('M78 34L78 2L56 18Z',c)+P('M26 24L26 10L37 18Z',d)+P('M74 24L74 10L63 18Z',d);
const KARAKTER={
  Warga:{latar:'#9a7a4a',rambut:'#5a3a22',model:'pendek',mata:'#8a5a20',baju:'#a8794a',depan:P('M8 30Q50 14 92 30Q50 24 8 30Z','#e8c066')+P('M30 24Q32 2 50 3Q68 2 70 24Q50 18 30 24Z','#f3d27c')},
  Werewolf:{latar:'#7a1730',rambut:'#c9c8da',model:'liar',mata:'#ffc400',baju:'#17101f',belakang:telinga('#c9c8da','#6b2740'),depan:P('M46 66.5l2 5 2-5zM52 66l1.8 4.5 2-5z','#fff')+G('M64 56l6 8M68 54l5 7','#b3364a',1.2)},
  Seer:{latar:'#5b2d9e',rambut:'#b9a6ff',model:'panjang',mata:'#d04cff',baju:'#2c1760',depan:G('M30 30Q50 40 70 30','#ffd45e',1.4)+E(50,35,3,4,'#8ff0ff')+E(50,92,11,11,'#8ff0ff','opacity=".85"')+E(46,88,3,3,'#fff')},
  Guardian:{latar:'#2f6f9f',rambut:'#e9c46a',model:'pendek',mata:'#1f9bd8',baju:'#aebbd0',depan:P('M12 100L16 78L34 84L30 100ZM88 100L84 78L66 84L70 100Z','#d8e0ee')+P('M62 70h30v12q-2 12-15 18q-13-6-15-18z','#3d6fe0')+P('M74 74h6v7h7v6h-7v8h-6v-8h-7v-6h7z','#ffe08a')},
  Penyihir:{latar:'#1f7a62',rambut:'#3a2358',model:'poni',mata:'#27c27a',baju:'#1b1230',depan:P('M6 32Q50 16 94 32Q50 26 6 32Z','#241542')+P('M28 26L62 0L60 13L72 26Q50 20 28 26Z','#33205e')+G('M32 24Q50 19 68 24','#63e0a0',3)},
  Pemburu:{latar:'#50702f',rambut:'#8a3d22',model:'pendek',mata:'#5c8f1e',baju:'#34451f',depan:G('M28 34Q50 26 72 34','#c0392b',4)+G('M88 20Q104 55 88 92','#c98b4a',3.5)+G('M88 20V92','#eee',1)},
  Cupid:{latar:'#f06f95',rambut:'#ffe08a',model:'poni',mata:'#ff4f86',baju:'#fff',belakang:P('M30 70Q2 40 4 74Q8 92 30 86ZM70 70Q98 40 96 74Q92 92 70 86Z','#fff'),depan:E(50,7,17,4,'none','stroke="#ffd45e" stroke-width="2.5"')+P('M50 99l-8-8c-3-5 4-9 8-3c4-6 11-2 8 3z','#ff3b6b')},
  'Kepala Desa':{latar:'#8c2f45',rambut:'#d7d9e6',model:'pendek',mata:'#c27a12',baju:'#5c1526',depan:P('M30 20L27 2L40 11L50 0L60 11L73 2L70 20Q50 14 30 20Z','#ffcd52')+G('M30 84L50 96L70 84','#ffcd52',3)}
};
// Avatar pemain: gaya ilustrasi indie (garis tinta tebal + efek bergerak, SMIL).
const T='#17121f';
const O='stroke="'+T+'" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const C=(x,y,r,f,x2='',isi='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+x2+'>'+isi+'</circle>';
const A=(attr,val,dur)=>'<animate attributeName="'+attr+'" values="'+val+'" dur="'+dur+'s" repeatCount="indefinite"/>';
const M=(type,val,dur,isi)=>'<g>'+isi+'<animateTransform attributeName="transform" type="'+type+'" values="'+val+'" dur="'+dur+'s" repeatCount="indefinite"/></g>';
const bg=(a,b)=>'<rect width="100" height="100" rx="24" fill="'+a+'"/>'+C(50,46,36,b);
const titik=(arr,f)=>arr.map(([x,y,r],i)=>C(x,y,r,f,'',A('opacity','0.1;1;0.1',1.6+i*.5))).join('');
const kedip=(x,y,rx,ry,f)=>E(x,y,rx,ry,f,'').replace('/>','>'+A('ry',ry+';'+ry+';0.6;'+ry+';'+ry,4)+'</ellipse>');
const mt=(x,y)=>kedip(x,y,3.6,5,T)+C(x-1.2,y-1.8,1.3,'#fff');
const pipi=E(33,62,4.5,2.6,'#ff6f7d','opacity=".55"')+E(67,62,4.5,2.6,'#ff6f7d','opacity=".55"');
const muka=f=>P('M28 44C28 22 72 22 72 44C72 64 62 74 50 74C38 74 28 64 28 44Z',f,O);
const AV={
  cowok:()=>bg('#243b6b','#33548f')+titik([[14,20,1.6],[86,30,1.2],[80,14,2]],'#ffe9a8')
    +P('M12 100C14 80 30 74 50 74C70 74 86 80 88 100Z','#e8573f',O)+G('M42 80v14M58 80v14','#ffe9d0',2.4)
    +muka('#ffd3b0')+mt(40,50)+mt(60,50)+pipi+G('M44 63Q52 68 58 61',T,2.4)
    +P('M25 48C18 18 40 12 52 16C60 6 82 16 76 48L68 32C58 40 42 38 36 30L31 38Z','#2b2238',O)
    +P('M23 31C26 8 74 8 77 31Q50 22 23 31Z','#f2b93b',O)+P('M22 30Q50 19 78 30L77 37Q50 27 23 37Z','#d9962a',O),
  cewek:()=>bg('#6b2a55','#95406f')+M('translate','0 0;-3 5;0 0',5,P('M12 24q8-6 9 2q-6 7-9-2Z','#ffb3c7')+P('M84 58q9-3 7 5q-8 4-7-5Z','#ffb3c7'))
    +P('M22 82C14 50 20 14 50 14C80 14 86 50 78 82Q66 74 50 78Q34 74 22 82Z','#3a1f3d',O)
    +P('M14 100C16 82 32 75 50 75C68 75 84 82 86 100Z','#f6e7d2',O)+G('M40 78L50 88L60 78','#c8436b',3)
    +muka('#ffd9bd')+mt(40,51)+mt(60,51)+G('M34 45l-3-2M66 45l3-2',T,2)+pipi+P('M45 63Q50 70 55 63Z','#b3364a',O)
    +P('M27 46C24 20 50 16 54 20C70 18 78 30 73 48C64 42 58 34 56 28C48 40 36 42 27 46Z','#3a1f3d',O)
    +M('rotate','-8 72 26;10 72 26;-8 72 26',3,[0,72,144,216,288].map(d=>E(72,20,4,6,'#ffd45e',O.replace('2.6','1.6')+' transform="rotate('+d+' 72 26)"')).join('')+C(72,26,3,'#e8573f')),
  kucing:()=>bg('#3f2a5c','#5b3d7e')+M('rotate','-6 78 90;14 78 90;-6 78 90',2.4,G('M74 94Q98 86 88 62',T,11)+G('M74 94Q98 86 88 62','#f0953f',6.5))
    +P('M22 100C22 74 78 74 78 100Z','#f0953f',O)
    +P('M20 48L18 12L40 27Q50 24 60 27L82 12L80 48C82 66 68 76 50 76C32 76 18 66 20 48Z','#f0953f',O)
    +P('M24 31L23 19L34 27ZM76 31L77 19L66 27Z','#ff9fb0')+G('M44 29l2 8M50 28v10M56 29l-2 8','#b8621f',3)
    +E(50,64,17,10,'#ffe8c9')+[37,63].map(x=>kedip(x,50,6,7,'#ffe45e')+E(x,50,1.6,5.5,T)+C(x-2,47,1.4,'#fff')).join('')
    +P('M46 59h8l-4 4Z','#d9546b',O)+G('M43 66q3.5 4 7 0q3.5 4 7 0',T,1.8)+G('M14 58l16 3M14 68l16-3M86 58l-16 3M86 68l-16-3','#fff',1.2)
    +P('M34 77Q50 85 66 77',"none",'stroke="#e8573f" stroke-width="5"')+C(50,85,4.5,'#ffd45e',O),
  robot:()=>bg('#0f3b47','#16606b')+G('M6 22h12v10M94 70H82v14','#49f2d0',1.4)+titik([[18,32,2.2],[82,70,2.2],[86,20,1.6]],'#49f2d0')
    +P('M18 100V88Q22 76 40 76H60Q78 76 82 88V100Z','#8d9ab5',O)+C(50,90,5,'#49f2d0',O,A('r','3.5;6;3.5',1.4))
    +G('M50 24V12',T,3)+C(50,10,4.5,'#ff5d5d',O,A('fill','#ff5d5d;#ffd45e;#ff5d5d',1.2))
    +'<rect x="13" y="38" width="12" height="22" rx="5" fill="#e8573f" '+O+'/><rect x="75" y="38" width="12" height="22" rx="5" fill="#e8573f" '+O+'/>'
    +'<rect x="22" y="23" width="56" height="52" rx="16" fill="#e4e9f2" '+O+'/><rect x="29" y="33" width="42" height="32" rx="10" fill="#101726" '+O+'/>'
    +kedip(40,46,4.5,6,'#49f2d0')+kedip(60,46,4.5,6,'#49f2d0')+G('M40 57h4l3-3 5 6 3-3h5','#49f2d0',2)
    +'<rect x="32" y="35" width="36" height="2" fill="#49f2d0" opacity=".35">'+A('y','35;61;35',2.8)+'</rect>',
  alien:()=>bg('#1d1640','#34246b')+titik([[12,18,1.4],[88,24,1.8],[16,66,1.2],[86,74,1.4]],'#fff')
    +M('rotate','0 50 46;360 50 46',9,C(50,6,4,'#ff8fd0',O))
    +P('M22 100C24 80 36 74 50 74C64 74 76 80 78 100Z','#5a47b8',O)+C(50,88,4,'#ffe45e',O)
    +G('M36 24Q28 10 18 14M64 24Q72 10 82 14',T,3)+C(18,14,4.5,'#b6ff6e',O,A('r','3.5;5.5;3.5',1.5))+C(82,14,4.5,'#b6ff6e',O,A('r','5.5;3.5;5.5',1.5))
    +P('M50 20C76 20 86 36 80 52C74 66 60 76 50 76C40 76 26 66 20 52C14 36 24 20 50 20Z','#7fe0a0',O)
    +[[36,-1],[64,1]].map(([x,a])=>E(x,50,9,12,T,'transform="rotate('+(-a*28)+' '+x+' 50)"')+C(x-2,45,3,'#fff')+C(x+3,55,1.4,'#b6ff6e')).join('')
    +C(50,30,4,'#fff',O)+C(50,30,1.8,T)+G('M45 66q5 4 10 0',T,2.2),
  hantu:()=>bg('#14202e','#1f3444')+C(68,28,15,'#f4e6b8')+C(74,23,13,'#1f3444')
    +G('M0 84q25-9 50 0t50 0','#3d6170',5)+titik([[15,30,2],[84,56,2.4],[22,70,1.6]],'#ffd86b')
    +M('translate','0 0;0 -5;0 0',3,
      P('M24 58C20 28 34 16 50 16C68 16 78 32 76 56C76 68 84 74 90 72C86 86 74 86 70 82C66 94 56 92 52 84C46 94 36 92 34 82C28 90 16 88 14 80C22 80 25 70 24 58Z','#bfe8dc',O)
      +G('M31 46Q32 26 46 23','#fff',3.5)+P('M42 17q-2-12 12-12q-8 5-2 12Z','#bfe8dc',O)
      +kedip(40,45,5.5,8,T)+kedip(61,45,5.5,8,T)+C(38.5,41,1.8,'#ffd86b')+C(59.5,41,1.8,'#ffd86b')
      +E(50.5,61,4,5.5,T)+E(31,57,5,3,'#ff8f8f','opacity=".6"')+E(70,57,5,3,'#ff8f8f','opacity=".6"')
      +G('M27 72l7-4M30 75l2-9','#4f8c85',1.8))
    +C(82,64,10,'#ffb347','opacity=".3"',A('r','8;13;8',1.3))+P('M82 55q9 10 0 17q-9-7 0-17Z','#ffb347',O)+C(82,67,2.6,'#fff2b0'),
};
// Robot: desain anime asli, dihaluskan + animasi
let nRobot=0;
AV.robot=()=>{
  const id='rb'+(++nRobot);
  const grad=(n,a,b)=>'<linearGradient id="'+id+n+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
  const u=n=>'url(#'+id+n+')';
  const kilat=(d,dur)=>'<g>'+G(d,'#00e5ff44',3.6)+G(d,'#35eaff',1.6)+G(d,'#fff',.6)+A('opacity','0;1;0.2;1;0;0',dur)+'</g>';
  const badan=orang({latar:'none',rambut:u('r'),model:'pendek',mata:u('m'),baju:u('b'),kulit:u('k')});
  return '<defs>'+grad('l','#5fd3e0','#1d5f7a')+grad('r','#f4f8ff','#9fb0cc')+grad('m','#0a5f86','#5ff4ff')+grad('b','#6d7a9c','#353d55')+grad('k','#ffeadb','#fdd3bb')+grad('h','#4a557a','#1c2238')+'</defs>'
    +'<rect width="100" height="100" rx="24" fill="'+u('l')+'"/>'
    +C(50,44,34,'none','stroke="#bdfaff" stroke-width=".8" opacity=".4"',A('r','32;39;32',4)+A('opacity','.5;.1;.5',4))
    +titik([[13,22,1.3],[88,28,1],[84,12,1.5],[10,70,1]],'#dffcff')
    +M('translate','0 0;0 -1.2;0 0',3.6,
      badan
      +G('M24 40C24 2 76 2 76 40',u('h'),4)+G('M30 20Q50 6 70 20','#9fb4e8',1)
      +[24,76].map(x=>E(x,50,7,11,u('h'))+E(x,50,3.8,7,'none','stroke="#35eaff" stroke-width="1.4"')+C(x,50,2,'#aefaff','',A('r','1.2;2.8;1.2',1.4))).join('')
      +[39,61].map(x=>'<ellipse cx="'+x+'" cy="51" rx="6" ry="7" fill="#35eaff" opacity=".2">'+A('opacity','.05;.35;.05',2)+'</ellipse>').join('')
      +G('M31 58h7v6h4','#00e0ff',1.1)+C(42,64,1.2,'#fff','',A('opacity','.2;1;.2',1))
      +G('M36 86l8 5v9M64 86l-8 5v9','#35eaff',1)+C(50,93,3,'#aefaff','',A('r','2.2;3.8;2.2',1.4)))
    +kilat('M20 45L12 41L15 37L6 31',2.2)+kilat('M80 56L89 60L85 65L95 72',2.9);
};
// Robot & kucing: desain anime asli, diperhalus + animasi (napas, kedip, cahaya).
const halus=(attr,val,dur)=>'<animate attributeName="'+attr+'" values="'+val+'" dur="'+dur+'s" calcMode="spline" keySplines="'+val.split(';').slice(1).map(()=>'.4 0 .6 1').join(';')+'" repeatCount="indefinite"/>';
const kelopak=(x,f)=>'<ellipse cx="'+x+'" cy="50" rx="6.8" ry="7.6" fill="'+f+'" opacity="0"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.93;.95;.97;1" dur="4s" repeatCount="indefinite"/></ellipse>'
  +'<g opacity="0">'+G('M'+(x-6)+' 51q6 3 12 0','#1c1230',2)+'<animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.93;.95;.97;1" dur="4s" repeatCount="indefinite"/></g>';
const napas=s=>{const k=(s.match(/M28 40C28 58[^"]*" fill="([^"]+)"/)||[])[1]||'#ffe0cc';const i=s.indexOf('/>')+2;return s.slice(0,i)+M('translate','0 0;0 1.4;0 0',3.6,s.slice(i)+kelopak(39,k)+kelopak(61,k))};
const kilat=(d,w,dur)=>'<g>'+G(d,'#00e0ff44',w*3.5)+G(d,'#00e0ff',w*1.4)+G(d,'#fff',w*.5)+halus('opacity','1;.35;1;.6;1',dur)+'</g>';
AV.robot=()=>napas(orang({latar:'#3aa8b8',rambut:'#cfd9e8',model:'pendek',mata:'#00c8e0',baju:'#56627e',
  depan:[39,61].map(x=>C(x,50.5,7,'#00e0ff','opacity=".2"',halus('opacity','.08;.38;.08',2.4))).join('')
    +G('M24 40C24 2 76 2 76 40','#2c3550',4)+G('M28 30C33 12 52 7 62 12','#ffffff55',1.2)
    +[24,76].map(x=>E(x,50,7,11,'#2c3550')+E(x,50,4.5,8,'#465277')+C(x,50,2.4,'#00e0ff','',halus('r','1.6;3;1.6',1.8))).join('')
    +kilat('M31 58h7v6',.9,1.6)+kilat('M30 86l8 5-4 2 7 7',.9,2.1)+kilat('M70 86l-8 5 4 2-7 7',.9,1.9)}));
AV.kucing=()=>napas(orang({latar:'#e59a45',rambut:'#f3c37a',model:'poni',mata:'#2fa56a',baju:'#513a78',
  belakang:M('rotate','0 50 40;0 50 40;-4 50 40;3 50 40;0 50 40;0 50 40',3.2,telinga('#f3c37a','#ff9fb0')),
  depan:G('M34 24Q44 15 58 18','#fff3d8aa',1.4)}));
// 14 avatar tambahan. [nama, latar, rambut, model, mata, baju, kulit, belakang, depan]
const goyang=(isi,x,y,d)=>M('rotate','-5 '+x+' '+y+';5 '+x+' '+y+';-5 '+x+' '+y,d,isi);
const nyala=(x,y,r,f,d)=>C(x,y,r,f,'',halus('opacity','.2;1;.2',d));
const sayap=(f,g)=>goyang(P('M28 78Q0 40 4 82Q14 98 30 90ZM72 78Q100 40 96 82Q86 98 70 90Z',f,g),50,80,2);
const topeng=(d,f)=>P(d,f,O);
const BARU={
  ninja:['Ninja','#1f2b3a','#1b1b24','liar','#ff4d5a','#222838',0,'',topeng('M28 55Q50 62 72 55Q66 72 50 77Q34 72 28 55Z','#222838')+G('M28 33Q50 27 72 33','#d9303f',7)+goyang(G('M74 32q14 0 20 10M74 34q8 8 10 18','#d9303f',4),74,33,1.6)],
  vampir:['Vampir','#3a0f24','#15101c','pendek','#ff2b4e','#1a1020','#ece6f4',P('M12 96L18 48L44 78ZM88 96L82 48L56 78Z','#a31c3d',O),P('M45 66l2 6 2-6zM51 66l2 6 2-6z','#fff')+goyang(P('M80 18q5-7 8 0q4-4 9 0q-6 1-8 7q-4-6-9-7Z','#120a14'),86,20,1)],
  bajak:['Bajak Laut','#175a70','#6b3a1e','panjang','#c98a1a','#7a2230',0,'',P('M18 30Q50 -8 82 30Q50 20 18 30Z','#1d1a22',O)+C(50,16,4,'#fff')+E(61,50,8,7,'#14101a')+G('M30 36L72 56','#14101a',2)+goyang(C(27,64,4,'none','stroke="#ffd45e" stroke-width="2"'),27,58,1.8)],
  astro:['Astronot','#0d1030','#8a5a3a','poni','#3d8bff','#e4e9f2',0,'',C(50,45,37,'#9fd8ff22','stroke="#e4e9f2" stroke-width="5"')+G('M25 30Q32 16 46 13','#fff',3)+nyala(9,14,2,'#fff',1.5)+nyala(91,26,1.6,'#fff',2.2)+nyala(50,91,4,'#ff5d5d',1)],
  samurai:['Samurai','#8a2f22','#1c1a26','pendek','#c27a12','#233a5e',0,goyang(G('M76 82L96 14','#d8e0ee',4),76,82,3),C(50,9,7,'#1c1a26',O)+G('M28 33Q50 26 72 33','#f4f0e8',5)+C(50,29,2.6,'#d9303f')],
  rubah:['Rubah','#2b4a7a','#ff8a3d','liar','#ffd21a','#f4f0e8',0,goyang(P('M70 92Q104 88 92 48Q84 62 76 66Z','#ff8a3d',O)+P('M92 48q-1 10-8 14q8 2 11-1Z','#fff'),72,90,2.4)+telinga('#ff8a3d','#3a1f1a'),G('M30 58l7 2M70 58l-7 2','#d9303f',2.5)],
  kelinci:['Kelinci','#5a8fd0','#f4eefc','panjang','#e0457b','#ff9fc0',0,goyang(E(36,13,8,19,'#f4eefc',O)+E(36,13,3.5,13,'#ff9fb0'),36,30,2)+goyang(E(64,13,8,19,'#f4eefc',O)+E(64,13,3.5,13,'#ff9fb0'),64,30,2.6),P('M47 60h6l-3 3Z','#e0457b')],
  panda:['Panda','#4d8f5a','#f6f6f2','pendek','#5a3a22','#22222a',0,C(27,20,12,'#1d1d24',O)+C(73,20,12,'#1d1d24',O),[39,61].map(x=>C(x,51,9,'none','stroke="#1d1d24" stroke-width="4"')).join('')+goyang(G('M82 96V70','#7bd05a',4)+E(88,72,7,3,'#7bd05a'),82,96,2)],
  iblis:['Iblis','#2a0b16','#d9303f','liar','#ffb000','#1a0d14',0,sayap('#6b1230',O),P('M32 26Q16 18 20 2Q26 16 42 17ZM68 26Q84 18 80 2Q74 16 58 17Z','#ffd0c0',O)+nyala(14,40,3,'#ff7a1a',.9)+nyala(87,34,3,'#ff7a1a',1.4)],
  malaikat:['Malaikat','#8ec5f0','#ffe9a0','panjang','#2f8fe0','#fff',0,sayap('#fff',O),M('translate','0 0;0 -2;0 0',2,E(50,8,18,4.5,'none','stroke="#ffd45e" stroke-width="3"'))+nyala(16,20,2.4,'#fff',1.3)],
  zombie:['Zombie','#33422a','#4a5a3a','liar','#c9e81a','#5a4a66','#b5d39a','',G('M55 24l12 12M58 30l5-5M62 34l5-5M30 58l8 6','#3a4a2a',1.8)+goyang(G('M74 22l10-12','#aab',3)+C(85,9,3.5,'#aab'),74,22,1.4)],
  koboi:['Koboi','#c47a3a','#7a4a22','pendek','#3a7a9a','#3f5f8a',0,'',P('M10 31Q50 18 90 31Q50 42 10 31Z','#8a5428',O)+P('M30 28Q30 3 42 8Q50 13 58 8Q70 3 70 28Q50 34 30 28Z','#8a5428',O)+P('M34 76L50 92L66 76Q50 82 34 76Z','#d9303f',O)+nyala(50,27,2.5,'#ffd45e',1.6)],
  putri:['Putri','#7a4ab8','#ffd76a','panjang','#8a4fe0','#ff8fc8',0,'',P('M34 18L32 3L42 11L50 0L58 11L68 3L66 18Q50 13 34 18Z','#ffd45e',O)+nyala(50,11,3,'#5fe8ff',1.2)+nyala(16,30,2.4,'#fff',1.7)+nyala(85,56,2,'#fff',1.1)],
  gamer:['Gamer','#14182c','#3ad0c0','poni','#ff4fd8','#2a2148',0,'',G('M24 42C22 0 78 0 76 42','#ff4fd8',5)+[24,76].map(x=>E(x,50,7,11,'#231c3c',O)+nyala(x,50,3,'#49f2d0',1)).join('')+G('M24 57Q28 70 42 68','#231c3c',2.5)+C(43,68,3,'#231c3c')],
};
for(const [id,[nama,latar,rambut,model,mata,baju,kulit,belakang,depan]] of Object.entries(BARU)){
  AVATAR[id]=nama;
  AV[id]=()=>napas(orang({latar,rambut,model,mata,baju,kulit:kulit||undefined,belakang,depan}));
}
function gambarVektor(id){
  const isi=id==='mati'
    ?'<rect width="100" height="100" rx="24" fill="#3a3d4e"/>'+P('M26 90V42a24 26 0 0 1 48 0v48z','#a6abbd')+P('M46 34h8v12h12v8H54v24h-8V54H34v-8h12z','#4a4f63')+P('M8 88h84v12H8z','#2f4d2c')
    :KARAKTER[id]?orang(KARAKTER[id]):(AV[id]||AV.cowok)();
  return '<svg class="kar" viewBox="0 0 100 100" aria-hidden="true">'+isi+'</svg>';
}

// Kalau ada file ilustrasi di folder utama (mis. werewolf.jpg), itu yang dipakai. Kalau tidak, pakai vektor.
const FOTO={Warga:'warga',Werewolf:'werewolf',Seer:'seer',Guardian:'guardian',Penyihir:'penyihir',Pemburu:'pemburu',Cupid:'cupid','Kepala Desa':'kepala-desa'};
const TANPA_FOTO=new Set();
function pakaiVektor(img){TANPA_FOTO.add(img.dataset.role);img.outerHTML=gambarVektor(img.dataset.role)}
function karakter(id){
  if(!FOTO[id]||TANPA_FOTO.has(id))return gambarVektor(id);
  return '<img class="kar" style="object-fit:cover;object-position:top;border-radius:22%" src="/'+FOTO[id]+'.jpg" data-role="'+id+'" onerror="pakaiVektor(this)" alt="">';
}
