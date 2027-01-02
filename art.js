// Gambar karakter buatan sendiri (SVG). Dipakai untuk avatar pemain dan tiap role.
const AVATAR={cowok:'Cowok',cewek:'Cewek',kucing:'Kucing',robot:'Robot',alien:'Alien',hantu:'Hantu'};
function karakter(id){
  const o=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
  const d=(p,f)=>'<path d="'+p+'" fill="'+f+'"/>';
  const mata=(f='#23163a')=>o(38,48,4,f)+o(62,48,4,f);
  const senyum='<path d="M40 62q10 8 20 0" stroke="#23163a" stroke-width="3" fill="none" stroke-linecap="round"/>';
  const orang=(baju,kulit='#f2bd91')=>d('M18 100q2-28 32-28t32 28z',baju)+o(50,48,27,kulit)+mata()+senyum;
  const g={
    cowok:()=>orang('#3d7be0')+d('M23 45q-2-27 27-27t27 25q-14-2-22-14q-10 14-32 16z','#3a2418'),
    cewek:()=>d('M18 76q-6-62 32-62t32 62z','#6b3322')+orang('#e0518c')+d('M24 42q3-24 26-24t26 24q-18 0-28-12q-8 11-24 12z','#6b3322')+o(73,27,6,'#ffca5c'),
    kucing:()=>d('M22 40L24 10l22 18zM78 40L76 10 54 28z','#e8953c')+orang('#5b4b8a','#e8953c')+d('M46 56h8l-4 5z','#7a2f3f'),
    robot:()=>d('M48 8h4v16h-4z','#9fb3c8')+o(50,9,5,'#ff5a6e')+d('M20 100V80h60v20z','#5f7896')+d('M22 24h56v52H22z','#b7c8da')+mata('#0ac2d6')+d('M36 62h28v6H36z','#23163a'),
    alien:()=>d('M18 100q2-26 32-26t32 26z','#4b3b9a')+d('M50 12c26 0 34 22 28 40S60 80 50 80 28 70 22 52 24 12 50 12z','#7ee081')+'<ellipse cx="37" cy="47" rx="8" ry="11" fill="#132016"/><ellipse cx="63" cy="47" rx="8" ry="11" fill="#132016"/>',
    hantu:()=>d('M20 94V48a30 32 0 0 1 60 0v46l-10-8-10 8-10-8-10 8-10-8z','#eef0ff')+mata()+o(50,65,6,'#23163a'),
    Warga:()=>orang('#8a6a45')+d('M12 34h76l-6 7H18z','#d9a94a')+d('M30 34q2-22 20-22t20 22z','#e8bd62'),
    Werewolf:()=>d('M18 100q4-30 32-30t32 30z','#4a4458')+d('M18 42L20 6l24 20h12L80 6l2 36q2 30-32 42Q16 72 18 42z','#77708a')+d('M34 60q16-14 32 0l-16 20z','#c9c3d6')+mata('#ffd11a')+o(50,58,6,'#23163a')+d('M40 70l4 9 4-8zM52 71l4 8 4-9z','#fff'),
    Seer:()=>orang('#5b2a86')+d('M22 36L50 2l28 34q-28-10-56 0z','#7b3fb5')+o(50,23,5,'#ffca5c')+o(50,86,13,'#8be9ff'),
    Guardian:()=>orang('#7f8ea3')+d('M22 46q0-34 28-34t28 34l-9-12H31z','#b9c6d8')+d('M47 8h6v22h-6z','#d9414e')+d('M58 66h34v14q-3 14-17 20-14-6-17-20z','#3d7be0')+d('M72 71h6v22h-6zM64 78h22v6H64z','#fff'),
    Penyihir:()=>orang('#1f5d4c','#c9dd9a')+d('M12 36h76v6H12z','#221a33')+d('M28 36L58 0l-2 18 16 18z','#332653')+d('M30 30h40v6H30z','#63d297'),
    Pemburu:()=>orang('#4f6b2f')+d('M22 38q6-28 44-24l18 16-18 2q-18-6-44 6z','#6b4a2b')+'<path d="M86 22q20 32 0 66" stroke="#c98b4a" stroke-width="5" fill="none"/><path d="M86 22v66M70 55h28" stroke="#fff" stroke-width="2"/>',
    Cupid:()=>o(14,66,14,'#fff')+o(86,66,14,'#fff')+orang('#ff8fb1')+d('M27 36q8-22 23-18 15-4 23 18-23-10-46 0z','#f4c542')+d('M50 98l-14-13c-6-8 6-16 14-6 8-10 20-2 14 6z','#e02f55'),
    'Kepala Desa':()=>orang('#8c2f39')+d('M26 34l-3-24 15 12L50 4l12 18 15-12-3 24z','#ffca5c')+d('M36 66q14 22 28 0-14 8-28 0z','#e9e4f5'),
    mati:()=>d('M24 92V42a26 28 0 0 1 52 0v50z','#8d93a6')+d('M46 34h8v12h12v8H54v22h-8V54H34v-8h12z','#4a4f63')+d('M10 90h80v8H10z','#3f6b3a')
  };
  return '<svg class="kar" viewBox="0 0 100 100" aria-hidden="true">'+(g[id]||g.cowok)()+'</svg>';
}
