// Voice chat antar pemain (WebRTC lewat PeerJS). Suara langsung antar HP, tidak lewat Redis.
(()=>{
let v=null,peer=null,mic=null,aktif=false,bisu=false,timer,kode='';
const panggilan=new Map(); // id -> {call, audio}

// Deteksi siapa yang bicara dari keras-lemahnya suara
let ctx,ukurSaya,pantau,terakhir=0;
const buf=new Uint8Array(512);
function pengukur(stream){
  const a=ctx.createAnalyser();a.fftSize=512;ctx.createMediaStreamSource(stream).connect(a);return a;
}
function keras(a){
  if(!a)return false;
  a.getByteTimeDomainData(buf);
  let t=0;for(const x of buf)t+=(x-128)**2;
  return Math.sqrt(t/buf.length)>4; // ambang suara; naikkan kalau terlalu peka
}
const lama=new Map(); // nama -> kapan terakhir bersuara
function cekBicara(){
  if(!v)return;
  const kini=Date.now();
  for(const o of v.players){
    const id=idDari(v.code,o.name),p=panggilan.get(id);
    const bersuara=o.name===saya().name?punyaMic&&!!mic.getAudioTracks()[0]?.enabled&&keras(ukurSaya):!!p?.audio&&!p.audio.muted&&keras(p.ukur);
    if(bersuara){lama.set(o.name,kini);terakhir=kini}
  }
  // garis tetap sebentar supaya tidak kedip di sela kata
  for(const el of document.querySelectorAll('[data-nama]')){
    const nama=el.dataset.nama;
    el.classList.toggle('bicara',kini-lama.get(nama)<400);
    // tanda speaker: diri sendiri, atau teman yang suaranya sudah tersambung
    el.classList.toggle('spk',nama===saya().name||tersambung(panggilan.get(idDari(v.code,nama))));
  }
  window.kecilkanMusik?.(kini-terakhir<2000);
}
// Server TURN: Metered + ExpressTURN sebagai cadangan. Isi password masing-masing di antara tanda kutip.
const PASS_METERED='ywHkUrXN8OWvBwLW';
const PASS_EXPRESS='Jy+K1MFOF6VxS9p4MreKyUjTfEU=';
const server=[{urls:'stun:stun.l.google.com:19302'}];
if(PASS_METERED)server.push({urls:['turn:global.relay.metered.ca:80','turns:global.relay.metered.ca:443?transport=tcp'],
  username:'f66241925499bfd0743ac03c',credential:PASS_METERED});
if(PASS_EXPRESS)server.push({urls:['turn:free.expressturn.com:3478','turn:free.expressturn.com:3478?transport=tcp'],
  username:'000000002114310771',credential:PASS_EXPRESS});
const opsi=server.length>1?{config:{iceServers:server}}:undefined;
// Kalau browser menahan suara, putar lagi pada ketukan berikutnya
addEventListener('click',()=>{for(const p of panggilan.values())if(p.audio?.paused)p.audio.play().catch(()=>{});ctx?.resume()});
const idDari=(code,nama)=>{let h=5381;for(const c of nama.toLowerCase())h=(h*33^c.codePointAt(0))>>>0;return 'ww27-'+code+'-'+h.toString(36)};

// mic = suara yang dikirim (sunyi dulu), punyaMic = sudah pakai mic asli
let punyaMic=false;
const bar=document.createElement('div');
bar.style.cssText='position:fixed;left:.8rem;bottom:calc(4.5rem + env(safe-area-inset-bottom));z-index:8;display:flex;gap:.5rem';
const tombol=()=>{const b=document.createElement('button');b.style.cssText='width:auto;margin:0;padding:.6rem 1rem;border-radius:2rem;background:#2c2c40ee;box-shadow:0 .4rem 1rem #0007';bar.append(b);return b};
const spk=tombol(),btn=tombol();
bar.hidden=true;document.body.append(bar);
const css=document.createElement('style');css.textContent='[hidden]{display:none!important}[data-nama]{position:relative}[data-nama].spk::after{content:"🔊";position:absolute;top:.2rem;right:.3rem;font-size:.9rem}';document.head.append(css);

const saya=()=>v?.players[v.me];
// Boleh bicara: lobby, siang (kalau masih hidup), dan setelah game selesai
const bolehBicara=()=>!!v&&(v.phase==='lobby'||v.phase==='end'||(v.phase==='day'&&saya().alive));

const tersambung=p=>!!p?.audio&&['connected','completed'].includes(p.call.peerConnection?.iceConnectionState);
function atur(){
  bar.hidden=!v;
  if(!v)return;
  if(punyaMic)mic.getAudioTracks().forEach(t=>{t.enabled=bolehBicara()&&!bisu});
  // Suara yang masuk juga disaring: malam senyap, pemain mati tidak terdengar saat game
  for(const [id,p] of panggilan){
    const o=v.players.find(x=>idDari(v.code,x.name)===id);
    if(p.audio)p.audio.muted=!o||v.phase==='night'||(v.phase==='day'&&!o.alive);
  }
  const semua=[...panggilan.values()],n=semua.filter(tersambung).length;
  const tahan=semua.some(p=>p.audio?.srcObject&&p.audio.paused);
  spk.textContent=!aktif?'🔈 Speaker mati':tahan?'👆 Ketuk layar':semua.length&&!n?'⏳ Menyambung…':'🔊 Speaker ('+n+')';
  btn.textContent=!bolehBicara()?(v.phase==='night'?'🌙 Mic mati (malam)':'💀 Mic mati'):punyaMic&&!bisu?'🎙️ Mic nyala':'🔇 Mic mati';
}
function terima(call){
  const id=call.peer,p={call,audio:null};
  panggilan.get(id)?.call.close();panggilan.set(id,p);
  call.on('stream',s=>{if(!p.audio){p.audio=document.createElement('audio');p.audio.autoplay=true;p.audio.setAttribute('playsinline','');document.body.append(p.audio)}p.audio.srcObject=s;p.audio.play().catch(()=>{});try{p.ukur=pengukur(s)}catch(e){}atur()});
  const hapus=()=>{if(p.audio){p.audio.srcObject=null;p.audio.remove()}if(panggilan.get(id)===p){panggilan.delete(id);atur()}};
  call.on('close',hapus);call.on('error',hapus);
  // Sambungan gagal: buang supaya dicoba ulang
  call.on('iceStateChanged',s=>{if(s==='failed'){call.close();hapus()}atur()});
  // Panggilan yang tidak tersambung dalam 12 detik dibuang, nanti dicoba lagi
  setTimeout(()=>{if(!p.audio){call.close();hapus()}},12000);
}
// Dari tiap pasangan pemain, satu pihak saja yang memanggil
function hubungi(){
  if(!peer?.open||!v)return;
  const aku=idDari(v.code,saya().name);
  for(const o of v.players){
    const id=idDari(v.code,o.name);
    if(aku<id&&!panggilan.has(id))terima(peer.call(id,mic));
  }
}
function sambung(){
  kode=v.code;
  peer=new Peer(idDari(v.code,saya().name),opsi);
  peer.on('open',hubungi);
  peer.on('call',call=>{
    // Hanya terima dari pemain yang memang ada di room
    if(!v?.players.some(o=>idDari(v.code,o.name)===call.peer))return call.close();
    call.answer(mic);terima(call);
  });
  peer.on('disconnected',()=>setTimeout(()=>{if(peer&&!peer.destroyed)peer.reconnect()},2000));
  peer.on('error',e=>{
    // Teman belum gabung suara: lupakan panggilan itu, dicoba lagi 5 detik kemudian
    if(e.type==='peer-unavailable'){const id=e.message.split(' ').pop(),p=panggilan.get(id);if(p){panggilan.delete(id);p.call.close()}}
    if(e.type==='unavailable-id'){const p=peer;peer=null;p.destroy();setTimeout(()=>{if(aktif&&v&&!peer)sambung()},4000)}});
}
function keluar(){
  aktif=false;clearInterval(timer);
  for(const p of panggilan.values()){p.call.close();if(p.audio){p.audio.srcObject=null;p.audio.remove()}}
  panggilan.clear();peer?.destroy();peer=null;
  mic?.getTracks().forEach(t=>t.stop());mic=null;punyaMic=false;
  clearInterval(pantau);ctx?.close();ctx=ukurSaya=null;lama.clear();terakhir=0;
  document.querySelectorAll('[data-nama]').forEach(el=>el.classList.remove('bicara','spk'));
  window.kecilkanMusik?.(false);
}
// Speaker: gabung sebagai pendengar, tidak perlu izin mic
function dengar(){
  if(aktif)return true;
  if(!window.Peer||!window.RTCPeerConnection){spk.textContent='Voice tidak didukung';return false}
  ctx=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();
  mic=ctx.createMediaStreamDestination().stream;
  aktif=true;sambung();pantau=setInterval(cekBicara,100);timer=setInterval(()=>{hubungi();atur()},5000);
  return true;
}
spk.onclick=()=>{if(aktif)keluar();else dengar();atur()};
// Mic: ikut bicara (otomatis menyalakan speaker juga)
btn.onclick=async()=>{
  if(!bolehBicara()||!dengar())return;
  if(punyaMic){bisu=!bisu;return atur()}
  btn.disabled=true;
  try{
    const asli=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    if(!aktif||!v)asli.getTracks().forEach(t=>t.stop());
    else{
      mic=asli;punyaMic=true;bisu=false;ukurSaya=pengukur(asli);
      // sambung ulang supaya mic asli ikut terkirim
      for(const id of [...panggilan.keys()])if(peer?.open)terima(peer.call(id,mic));
      atur();
    }
  }catch(e){btn.textContent='Izin mic ditolak'}
  btn.disabled=false;
};
// Dipanggil game tiap tampilan berubah; null berarti kembali ke menu
window.suara=baru=>{
  if(aktif&&(!baru||baru.code!==kode))keluar();
  v=baru;atur();if(aktif)hubungi();
};
})();
