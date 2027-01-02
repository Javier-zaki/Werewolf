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
  cowok:{latar:'#3f6fd8',rambut:'#1f2340',model:'pendek',mata:'#3d8bff',baju:'#1d2b52'},
  cewek:{latar:'#e0679b',rambut:'#7a3550',model:'panjang',mata:'#c0427a',baju:'#fff0f5',depan:E(72,28,4,4,'#ffd45e')},
  kucing:{latar:'#e59a45',rambut:'#f3c37a',model:'poni',mata:'#2fa56a',baju:'#513a78',belakang:telinga('#f3c37a','#ff9fb0')},
  robot:{latar:'#3aa8b8',rambut:'#cfd9e8',model:'pendek',mata:'#00c8e0',baju:'#56627e',depan:E(24,50,6,10,'#2c3550')+E(76,50,6,10,'#2c3550')+G('M24 40C24 2 76 2 76 40','#2c3550',3)+G('M31 58h7v6','#00e0ff',1)},
  alien:{latar:'#4b3a9c',rambut:'#55e0a8',model:'liar',mata:'#a13cff',baju:'#241c52',kulit:'#d5f5dc',depan:G('M40 12Q32 0 24 6M60 12Q68 0 76 6','#55e0a8',2)+E(24,6,3,3,'#fff')+E(76,6,3,3,'#fff')},
  hantu:{latar:'#5d6691',rambut:'#eef0ff',model:'panjang',mata:'#8a93c8',baju:'#dfe3ff',kulit:'#eef0fb',depan:E(16,30,5,6,'#9ff3ff','opacity=".8"')+E(85,60,4,5,'#9ff3ff','opacity=".7"')},
  Warga:{latar:'#9a7a4a',rambut:'#5a3a22',model:'pendek',mata:'#8a5a20',baju:'#a8794a',depan:P('M8 30Q50 14 92 30Q50 24 8 30Z','#e8c066')+P('M30 24Q32 2 50 3Q68 2 70 24Q50 18 30 24Z','#f3d27c')},
  Werewolf:{latar:'#7a1730',rambut:'#c9c8da',model:'liar',mata:'#ffc400',baju:'#17101f',belakang:telinga('#c9c8da','#6b2740'),depan:P('M46 66.5l2 5 2-5zM52 66l1.8 4.5 2-5z','#fff')+G('M64 56l6 8M68 54l5 7','#b3364a',1.2)},
  Seer:{latar:'#5b2d9e',rambut:'#b9a6ff',model:'panjang',mata:'#d04cff',baju:'#2c1760',depan:G('M30 30Q50 40 70 30','#ffd45e',1.4)+E(50,35,3,4,'#8ff0ff')+E(50,92,11,11,'#8ff0ff','opacity=".85"')+E(46,88,3,3,'#fff')},
  Guardian:{latar:'#2f6f9f',rambut:'#e9c46a',model:'pendek',mata:'#1f9bd8',baju:'#aebbd0',depan:P('M12 100L16 78L34 84L30 100ZM88 100L84 78L66 84L70 100Z','#d8e0ee')+P('M62 70h30v12q-2 12-15 18q-13-6-15-18z','#3d6fe0')+P('M74 74h6v7h7v6h-7v8h-6v-8h-7v-6h7z','#ffe08a')},
  Penyihir:{latar:'#1f7a62',rambut:'#3a2358',model:'poni',mata:'#27c27a',baju:'#1b1230',depan:P('M6 32Q50 16 94 32Q50 26 6 32Z','#241542')+P('M28 26L62 0L60 13L72 26Q50 20 28 26Z','#33205e')+G('M32 24Q50 19 68 24','#63e0a0',3)},
  Pemburu:{latar:'#50702f',rambut:'#8a3d22',model:'pendek',mata:'#5c8f1e',baju:'#34451f',depan:G('M28 34Q50 26 72 34','#c0392b',4)+G('M88 20Q104 55 88 92','#c98b4a',3.5)+G('M88 20V92','#eee',1)},
  Cupid:{latar:'#f06f95',rambut:'#ffe08a',model:'poni',mata:'#ff4f86',baju:'#fff',belakang:P('M30 70Q2 40 4 74Q8 92 30 86ZM70 70Q98 40 96 74Q92 92 70 86Z','#fff'),depan:E(50,7,17,4,'none','stroke="#ffd45e" stroke-width="2.5"')+P('M50 99l-8-8c-3-5 4-9 8-3c4-6 11-2 8 3z','#ff3b6b')},
  'Kepala Desa':{latar:'#8c2f45',rambut:'#d7d9e6',model:'pendek',mata:'#c27a12',baju:'#5c1526',depan:P('M30 20L27 2L40 11L50 0L60 11L73 2L70 20Q50 14 30 20Z','#ffcd52')+G('M30 84L50 96L70 84','#ffcd52',3)}
};
function gambarVektor(id){
  const isi=id==='mati'
    ?'<rect width="100" height="100" rx="24" fill="#3a3d4e"/>'+P('M26 90V42a24 26 0 0 1 48 0v48z','#a6abbd')+P('M46 34h8v12h12v8H54v24h-8V54H34v-8h12z','#4a4f63')+P('M8 88h84v12H8z','#2f4d2c')
    :orang(KARAKTER[id]||KARAKTER.cowok);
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
