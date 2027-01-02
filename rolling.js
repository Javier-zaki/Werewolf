// Rolling kartu peran di awal game, lalu animasi saat dapat kartu.
(()=>{
const KARTU={Werewolf:'werewolf',Seer:'seer',Guardian:'guardian',Warga:'warga',Penyihir:'penyihir',Pemburu:'pemburu',Cupid:'cupid','Kepala Desa':'kepala-desa'};
const ROLES=Object.keys(KARTU);
const src=r=>'/kartu-'+KARTU[r]+'.jpg';
// Dimuat sejak awal supaya tidak ada kartu kosong saat berputar
const siap=Promise.all(ROLES.map(r=>new Promise(ok=>{const i=new Image();i.onload=i.onerror=ok;i.src=src(r)})));

const s=document.createElement('style');
s.textContent=`
#fx.deal .stage{display:block;width:100vw;height:auto;font-size:1rem;overflow:hidden;padding:1.2rem 0;position:relative;animation:none}
#fx.deal{background:radial-gradient(circle at 50% 45%,#3d2470,#160d33 55%,#070414);overflow:hidden}
#fx.deal::before{content:'Mengocok kartu…';font:700 2.4rem/1.2 'Grenze Gotisch',serif;color:#ffca5c}
#fx.deal.dapat::before{content:'Ini kartumu';margin-bottom:.4rem}
#fx.deal:not(.dapat) .stage{-webkit-mask:linear-gradient(90deg,#0000,#000 28%,#000 72%,#0000);mask:linear-gradient(90deg,#0000,#000 28%,#000 72%,#0000)}
.kr{box-shadow:inset 0 0 0 1px #ffca5c66}
#fx.deal>p{visibility:hidden;max-width:22rem;margin:.6rem 1rem}
#fx.deal.dapat>p{visibility:visible;animation:in .6s}
.jalur{display:flex;justify-self:start;gap:12px;width:max-content;margin-left:calc(50% - 68px);will-change:transform}
.kr{flex:none;width:136px;height:181px;border-radius:12px;background:#2a1850;display:grid;place-items:center;overflow:hidden}
.kr img,.dapatkartu img{width:100%;height:100%;object-fit:cover;display:block}
.penunjuk{box-sizing:border-box;position:absolute;left:calc(50% - 74px);top:.8rem;width:148px;height:195px;border:3px solid #ffca5c;border-radius:16px;box-shadow:0 0 1.5rem #ffca5c;pointer-events:none}
.dapatkartu{position:relative;width:min(72vw,18rem,42vh);aspect-ratio:3/4;margin:0 auto;border-radius:18px;overflow:hidden;box-shadow:0 0 2.5rem #ffca5c;animation:dapat 1s cubic-bezier(.2,1.4,.35,1) both}
.dapatkartu::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,#fff9 50%,transparent 65%);translate:-110% 0;animation:kilau 1.4s .8s}
.sinarkartu{position:absolute;left:50%;top:50%;width:200vmax;height:200vmax;margin:-100vmax;background:repeating-conic-gradient(#ffca5c26 0 8deg,transparent 8deg 20deg);-webkit-mask:radial-gradient(#000 0,transparent 35%);mask:radial-gradient(#000 0,transparent 35%);animation:putarsinar 14s linear infinite}
.percik{position:absolute;left:50%;top:50%;width:8px;height:8px;border-radius:50%;background:#ffd979;animation:percik 1.2s ease-out forwards}
@keyframes dapat{from{scale:.35;rotate:y 540deg;opacity:0}30%{opacity:1}}
@keyframes kilau{to{translate:110% 0}}
@keyframes putarsinar{to{rotate:360deg}}
@keyframes percik{to{translate:var(--x) var(--y);opacity:0;scale:.2}}
`;
document.head.append(s);

const muka=r=>{const d=document.createElement('div');d.className='kr';const i=new Image();i.alt=r;i.src=src(r);i.onerror=()=>{d.textContent=r};d.append(i);return d};

window.gulung=async(fx,role)=>{
  const stage=fx.querySelector('.stage');
  await Promise.race([siap,new Promise(ok=>setTimeout(ok,3000))]);
  if(!fx.isConnected)return;
  if(!KARTU[role])role='Warga';
  // Semua role lewat berurutan (3 putaran), lalu berhenti tepat di role kamu
  const akhir=ROLES.length*3+ROLES.indexOf(role);
  const urut=Array.from({length:akhir+4},(_,i)=>ROLES[i%ROLES.length]);
  const jalur=document.createElement('div');jalur.className='jalur';jalur.append(...urut.map(muka));
  const tanda=document.createElement('div');tanda.className='penunjuk';
  stage.textContent='';stage.append(jalur,tanda);
  const LANGKAH=148,LAMA=5500,jarak=akhir*LANGKAH;
  let mulai,lewat=0;
  const frame=t=>{
    if(!fx.isConnected)return;
    mulai??=t;
    const p=Math.min(1,(t-mulai)/LAMA),x=jarak*(1-Math.pow(1-p,3));
    jalur.style.transform='translate3d('+(-x)+'px,0,0)';
    const n=Math.round(x/LANGKAH);
    if(n!==lewat){lewat=n;if(typeof tone==='function')tone(700,.04,.08,'square');navigator.vibrate?.(8)}
    if(p<1)requestAnimationFrame(frame);else setTimeout(dapat,600);
  };
  const dapat=()=>{
    if(!fx.isConnected)return;
    stage.textContent='';stage.style.overflow='visible';
    const sinar=document.createElement('div');sinar.className='sinarkartu';
    const kartu=document.createElement('div');kartu.className='dapatkartu';
    const img=new Image();img.src=src(role);img.alt=role;kartu.append(img);
    stage.append(sinar,kartu);
    for(let i=0;i<28;i++){const b=document.createElement('i');b.className='percik';const a=i/28*6.283,r=130+Math.random()*90;b.style.setProperty('--x',Math.cos(a)*r+'px');b.style.setProperty('--y',Math.sin(a)*r+'px');b.style.animationDelay='.5s';b.style.opacity=.9;stage.append(b)}
    fx.classList.add('dapat');
    if(typeof tone==='function')[523,659,784,1047].forEach((f,i)=>tone(f,.5,.15,'triangle',.4+i*.12));
    navigator.vibrate?.([60,60,140]);
    // Tutup dihitung sejak kartu muncul, jadi di HP lambat pun tidak kepotong
    setTimeout(()=>{fx.onclick=()=>fx.tutup?.()},800);
    setTimeout(()=>fx.tutup?.(),4500);
  };
  requestAnimationFrame(frame);
};
})();
