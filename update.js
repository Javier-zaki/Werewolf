// Notifikasi update otomatis: membandingkan isi file di server dengan yang sedang dipakai.
(()=>{
const FILES=['/index.html','/art.js','/rolling.js','/voice.js','/update.js'];
async function sidik(){
  let teks='';
  for(const f of FILES){const r=await fetch(f,{cache:'no-store'});if(!r.ok)throw 0;teks+=await r.text()}
  let h=5381;for(let i=0;i<teks.length;i++)h=(h*33^teks.charCodeAt(i))>>>0;
  return String(h);
}
let awal,tampil=false;
async function cek(){
  if(tampil)return;
  try{
    const baru=await sidik();
    if(!awal){
      // Saat dibuka: bandingkan dengan versi yang terakhir dipasang di HP ini
      awal=localStorage.wwBuild||baru;localStorage.wwBuild=awal;
    }
    // Jangan ganggu di tengah permainan
    if(baru!==awal&&!['night','day'].includes(document.body.dataset.phase))dialog(baru);
  }catch(e){}
}
function dialog(baru){
  tampil=true;
  const d=document.createElement('div');d.id='upd';
  d.innerHTML='<div><img src="/icon-192.png" alt=""><b>Update tersedia</b><p>Versi baru Werewolf sudah siap.</p><progress max="100" value="0" hidden></progress><button class="go">Update sekarang</button><button>Nanti</button></div>';
  document.body.append(d);
  const [ok,nanti]=d.querySelectorAll('button'),bar=d.querySelector('progress'),p=d.querySelector('p');
  nanti.onclick=()=>d.remove();
  ok.onclick=()=>{
    ok.hidden=nanti.hidden=true;bar.hidden=false;
    let n=0;
    const t=setInterval(()=>{
      bar.value=n+=2;p.textContent=(n<70?'Mengunduh… ':'Memasang… ')+n+'%';
      if(n>=100){clearInterval(t);p.textContent='Selesai!';localStorage.wwBuild=baru;setTimeout(()=>location.reload(),500)}
    },50);
  };
}
const s=document.createElement('style');
s.textContent='#upd{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:1.5rem;background:#0009;backdrop-filter:blur(8px)}'
 +'#upd>div{width:min(20rem,100%);text-align:center;background:#2c2c40f2;border-radius:1.6rem;padding:1.4rem;animation:naik .4s cubic-bezier(.2,1.3,.4,1)}'
 +'#upd img{width:5rem;border-radius:1.2rem;display:block;margin:0 auto .6rem}#upd progress{width:100%;height:.6rem;accent-color:#0a84ff}'
 +'@keyframes naik{from{opacity:0;transform:translateY(3rem) scale(.9)}}';
document.head.append(s);
cek();setInterval(cek,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)cek()});
})();
