// Dibutuhkan supaya game bisa dipasang. Selalu ambil dari jaringan, jadi update langsung terpakai.
self.addEventListener('fetch',e=>{
  if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>new Response('Butuh internet buat main.',{headers:{'Content-Type':'text/plain; charset=utf-8'}})));
});
