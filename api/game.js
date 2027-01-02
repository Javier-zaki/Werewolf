const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(...cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(cmd) });
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  return d.result;
}

const MIN = 3, MAX = 30, JEDA = 17000; // jeda siang -> malam (ms)
const active = r => r.phase === 'night' || r.phase === 'day';
const mustAct = (r, p) => p.alive && active(r) && (r.phase === 'day'
  || !(p.role === 'Warga' || p.role === 'Kepala Desa' || (p.role === 'Cupid' && (r.day || 1) > 1) || (p.role === 'Penyihir' && p.used)));

// Werewolf harus lebih sedikit dari sisa pemain; Cupid dan Kepala Desa maksimal 1
const sah = (c, n) => c.Werewolf >= 1 && c.Werewolf * 2 < n && c.Cupid <= 1
  && Object.values(c).every(x => x >= 0) && Object.values(c).reduce((a, b) => a + b, 0) <= n;

// Jumlah role: pilihan host (7+ pemain) kalau masih sah, kalau tidak pakai bawaan
function jumlah(r) {
  const n = r.players.length;
  if (r.cfg && sah(r.cfg, n)) return r.cfg;
  return { Werewolf: Math.max(1, Math.round(n * 0.2)), Seer: 1, Guardian: +(n >= 3), Pemburu: +(n >= 5), Penyihir: +(n >= 6), Cupid: +(n >= 7), 'Kepala Desa': +(n >= 8) };
}

function start(r) {
  const n = r.players.length;
  if (n < MIN) return;
  const roles = Object.entries(jumlah(r)).flatMap(([role, x]) => Array(x).fill(role));
  while (roles.length < n) roles.push('Warga');
  r.lovers = null;
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [roles[i], roles[j]] = [roles[j], roles[i]]; }
  // Yang jadi Werewolf di game sebelumnya: 75% jatahnya dioper ke pemain lain (tetap bisa kena lagi)
  const lama = r.players.map(p => p.role === 'Werewolf');
  for (let i = 0; i < n; i++) {
    if (roles[i] !== 'Werewolf' || !lama[i] || Math.random() >= 0.75) continue;
    const lain = roles.map((_, j) => j).filter(j => roles[j] !== 'Werewolf' && !lama[j]);
    if (!lain.length) continue;
    const j = lain[Math.floor(Math.random() * lain.length)];
    [roles[i], roles[j]] = [roles[j], roles[i]];
  }
  r.players.forEach((p, i) => Object.assign(p, { role: roles[i], alive: true, pick: null, note: '', seen: null, baru: false, mark: null, first: null, used: false, skor: 0, jasa: [] }));
  r.event = null; r.hold = Date.now() + 12000; // tunggu animasi bagi kartu dan cerita
  r.day = 1;
  r.chat = [];
  r.phase = 'night'; r.news = 'Malam pertama.';
}

// Suara terbanyak; null kalau seri atau kosong
function top(r, role) {
  const count = r.players.map(() => 0);
  for (const p of r.players) if (p.alive && p.pick !== null && p.pick >= 0 && (!role || p.role === role)) count[p.pick] += !role && p.role === 'Kepala Desa' ? 2 : 1;
  const max = Math.max(...count);
  return max > 0 && count.indexOf(max) === count.lastIndexOf(max) ? count.indexOf(max) : null;
}

const stamp = r => (r.n = (r.n || 0) + 1);

// Poin MVP: tiap aksi berpengaruh dicatat
function poin(p, n, jasa) { p.skor = (p.skor || 0) + n; if (jasa && !(p.jasa ||= []).includes(jasa)) p.jasa.push(jasa); }

// Matikan pemain, termasuk efek berantai pasangan Cupid dan tembakan Pemburu
function die(r, i, dead) {
  const p = r.players[i];
  if (!p?.alive) return;
  p.alive = false; dead.push(i);
  if (r.lovers?.includes(i)) die(r, r.lovers.find(x => x !== i), dead);
  if (p.role === 'Pemburu' && p.mark !== null && r.players[p.mark]?.alive && r.players[p.mark].role === 'Werewolf') poin(p, 4, 'menembak werewolf');
  if (p.role === 'Pemburu' && p.mark !== null) die(r, p.mark, dead);
}
const names = (r, list) => list.map(i => r.players[i].name).join(', ');

function resolve(r) {
  if (r.phase === 'night') {
    const kill = top(r, 'Werewolf');
    const saved = kill !== null && r.players.some(p => p.alive && p.role === 'Guardian' && p.pick === kill);
    const poison = r.players.filter(p => p.alive && p.role === 'Penyihir' && p.pick >= 0 && p.pick !== null);
    poison.forEach(p => { p.used = true; r.players[p.pick].role === 'Werewolf' ? poin(p, 4, 'meracuni werewolf') : poin(p, -2); });
    if (kill !== null) for (const p of r.players) {
      if (!p.alive || p.pick !== kill) continue;
      if (saved && p.role === 'Guardian') poin(p, 4, 'menyelamatkan nyawa');
      if (!saved && p.role === 'Werewolf') poin(p, 2, 'memburu mangsa');
    }
    const dead = [];
    if (kill !== null && !saved) die(r, kill, dead);
    poison.forEach(p => die(r, p.pick, dead));
    r.news = dead.length ? `${names(r, dead)} tewas semalam.` : 'Tidak ada korban semalam.';
    r.event = dead.length ? { id: stamp(r), type: 'kill', name: names(r, dead) } : saved ? { id: stamp(r), type: 'save', name: '' } : null;
    r.phase = 'day';
    r.hold = Date.now() + 9000; // cerita pagi
  } else {
    const netral = r.players.filter(p => p.alive && p.pick === -1).map(p => p.name);
    let out = top(r);
    const weight = v => v.role === 'Kepala Desa' ? 2 : 1;
    const most = Math.max(0, ...r.players.map((p, t) => r.players.filter(v => v.alive && v.pick === t).reduce((n, v) => n + weight(v), 0)));
    // netral sama banyak atau lebih banyak dari suara tertinggi: tidak ada yang keluar
    const skipped = netral.length > 0 && netral.length >= most;
    if (skipped) out = null;
    // Rekap suara: siapa kena berapa, dan siapa pemilihnya
    const tally = r.players.map((p, t) => ({ name: p.name, voters: r.players.filter(v => v.alive && v.pick === t).flatMap(v => weight(v) === 2 ? [v.name, v.name + ' 👑'] : [v.name]) }))
      .filter(x => x.voters.length).sort((a, b) => b.voters.length - a.voters.length);
    for (const p of r.players) {
      const t = r.players[p.pick];
      if (!p.alive || !t) continue;
      if (p.role !== 'Werewolf' && t.role === 'Werewolf') poin(p, out === p.pick ? 3 : 2, 'jeli mencurigai werewolf');
      if (p.role === 'Werewolf' && out === p.pick && t.role !== 'Werewolf') poin(p, 2, 'pintar menggiring voting');
    }
    if (out !== null) {
      const dead = [];
      die(r, out, dead);
      r.news = `${r.players[out].name} dikeluarkan. Perannya: ${r.players[out].role}.`;
      if (dead.length > 1) r.news += ` Ikut tewas: ${names(r, dead.slice(1))}.`;
    } else r.news = skipped ? 'Warga memilih netral, tidak ada yang keluar.' : 'Voting seri, tidak ada yang keluar.';
    r.event = { id: stamp(r), type: 'vote', name: out === null ? '' : r.players[out].name, role: out === null ? '' : r.players[out].role, tally, netral, skipped };
    r.day = (r.day || 1) + 1;
    r.hold = Date.now() + JEDA;
    r.phase = 'night';
  }
  r.players.forEach(p => { p.pick = null; });
  const wolves = r.players.filter(p => p.alive && p.role === 'Werewolf').length;
  const others = r.players.filter(p => p.alive).length - wolves;
  if (!wolves || wolves >= others) { r.phase = 'end'; r.news += wolves ? ' Werewolf menang!' : ' Warga menang!';
    const menang = p => (p.role === 'Werewolf') === !!wolves;
    const main = r.players.filter(p => !p.baru);
    for (const p of main) { if (menang(p)) poin(p, 5); if (p.alive) poin(p, 2, 'bertahan hidup'); }
    const m = [...main].sort((a, b) => b.skor - a.skor || menang(b) - menang(a))[0];
    r.mvp = { name: m.name, av: m.av || 'cowok', role: m.role, skor: m.skor, jasa: (m.jasa || []).slice(0, 3).join(', ') };
  }
}

function targets(r, i) {
  const me = r.players[i];
  if (r.hold > Date.now()) return [];
  if (!mustAct(r, me) || me.pick !== null) return [];
  const night = r.phase === 'night';
  return r.players.map((p, t) => t).filter(t => r.players[t].alive
    && (t !== i || (night && (me.role === 'Guardian' || me.role === 'Cupid')))
    && !(night && me.role === 'Cupid' && t === me.first)
    && !(night && me.role === 'Werewolf' && r.players[t].role === 'Werewolf'));
}

function command(r, i, cmd) {
  // Atur jumlah role: hanya host, 7+ pemain, di luar game
  if (cmd?.atur) {
    const { role, ubah } = cmd.atur, now = jumlah(r);
    if (i !== 0 || active(r) || r.players.length < MIN || !Object.hasOwn(now, role) || ![1, -1].includes(ubah)) return;
    const baru = { ...now, [role]: now[role] + ubah };
    if (sah(baru, r.players.length)) r.cfg = baru;
    return;
  }
  // Kick: hanya host, hanya di lobby atau setelah game selesai
  if (typeof cmd?.kick === 'string') {
    const t = r.players.findIndex(p => p.name === cmd.kick);
    if (i !== 0 || active(r) || t < 1) return;
    const [out] = r.players.splice(t, 1);
    r.banned = [...(r.banned || []), `${out.name.toLowerCase()}|${out.key}`];
    r.lovers = null;
    return;
  }
  if (cmd === 'start' && i === 0 && !active(r)) return start(r);
  if (cmd === 'skip' && i === 0 && active(r) && !(r.hold > Date.now())) return resolve(r);
  if (cmd === 'netral' && (r.phase === 'day' || r.players[i].role === 'Penyihir') && targets(r, i).length) {
    r.players[i].pick = -1;
    if (r.players.every(p => !mustAct(r, p) || p.pick !== null)) resolve(r);
    return;
  }
  const t = Number(cmd);
  if (!targets(r, i).includes(t)) return;
  const me = r.players[i];
  if (r.phase === 'night' && me.role === 'Cupid') {
    if (me.first === null) { me.first = t; me.note = `Pasangan pertama: ${r.players[t].name}. Pilih satu lagi.`; return; }
    r.lovers = [me.first, t];
    me.note = `Kamu menjodohkan ${names(r, r.lovers)}.`;
  }
  if (r.phase === 'night' && me.role === 'Pemburu') { me.mark = t; me.note = `Bidikanmu: ${r.players[t].name}.`; }
  me.pick = t;
  if (r.phase === 'night' && me.role === 'Seer') {
    const { name, role } = r.players[t];
    me.seen = { id: stamp(r), name, role };
    me.note = `Terawangan: ${name} adalah ${role}.`;
    if (role === 'Werewolf') poin(me, 3, 'membongkar werewolf');
  }
  if (r.players.every(p => !mustAct(r, p) || p.pick !== null)) resolve(r);
}

// Malam: hanya werewolf yang bisa ngobrol. Yang mati cuma bisa baca.
const canChat = (r, p) => r.phase === 'night' ? p.alive && p.role === 'Werewolf' : p.alive || !active(r);

function say(r, i, text, balas) {
  const me = r.players[i];
  text = String(text).trim().slice(0, 200);
  if (!text || !canChat(r, me)) return;
  // Balasan: kutipan diambil dari server. Bisikan werewolf hanya boleh dikutip di malam hari (sesama werewolf).
  const q = (r.chat || []).find(m => m.id && m.id === balas);
  const re = q && (!q.wolf || r.phase === 'night') ? { name: q.name, text: q.text.slice(0, 60) } : undefined;
  r.chat = [...(r.chat || []), { id: stamp(r), name: me.name, text, wolf: r.phase === 'night', re }].slice(-50);
}

// AFK: HP tidak menghubungi server lebih dari 15 detik (layar mati, pindah aplikasi, sinyal putus)
const AFK = 15000;
async function hadir(code, name) {
  const key = `seen:${code}`, raw = await redis('HGETALL', key) || [], seen = {};
  for (let i = 0; i < raw.length; i += 2) seen[raw[i]] = Number(raw[i + 1]);
  const me = name.toLowerCase(), now = Date.now();
  // cukup dicatat tiap 6 detik supaya hemat kuota Redis
  if (!(now - seen[me] < 6000)) {
    await redis('HSET', key, me, now);
    if (!raw.length) await redis('EXPIRE', key, 21600);
    seen[me] = now;
  }
  return seen;
}

// Tiap pemain cuma dikirimi informasi yang boleh dia lihat
function view(r, code, i, seen = {}) {
  const me = r.players[i];
  return {
    code, mvp: r.phase === 'end' ? r.mvp || null : null, love: r.lovers?.includes(i) ? r.players[r.lovers.find(x => x !== i)].name : '', day: r.day || 1, hold: r.hold > Date.now(), event: r.event || null, seen: me.seen || null, phase: r.phase, news: r.news, note: me.note, host: i === 0, alive: me.alive,
    role: r.phase === 'lobby' || me.baru ? '' : me.role,
    targets: targets(r, i),
    atur: i === 0 && !active(r) && r.players.length >= MIN ? jumlah(r) : null,
    canChat: canChat(r, me),
    chat: (r.chat || []).filter(m => !m.wolf || me.role === 'Werewolf' || r.phase === 'end'),
    me: i, players: r.players.map((p, j) => ({
      name: p.name, av: p.av || 'cowok', alive: p.alive, afk: !(Date.now() - seen[p.name.toLowerCase()] < AFK),
      role: r.phase !== 'lobby' && !p.baru && (r.phase === 'end' || i === j || (me.role === 'Werewolf' && p.role === 'Werewolf')) ? p.role : ''
    }))
  };
}

export default async function handler(req, res) {
  const fail = msg => res.status(400).json({ error: msg });
  if (req.method !== 'POST') return fail('Metode salah.');
  if (!URL_ || !TOKEN) return fail('Database Redis belum disambungkan.');
  let { room: code = '', name = '', key = '', token = '', cmd } = req.body || {};
  name = String(name).trim(); key = String(key); code = String(code).trim().toUpperCase();
  if (!name || name.length > 16 || !key) return fail('Nama harus 1-16 huruf.');
  const creating = !code;
  if (creating) code = Array.from({ length: 5 }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join('');
  if (!/^[A-Z]{5}$/.test(code)) return fail('Room tidak ditemukan.');

  // Polling biasa cuma baca, tanpa kunci, supaya room 30 orang tidak antre
  if (!creating && cmd === undefined) {
    const saved = await redis('GET', `room:${code}`);
    if (!saved) return fail('Room tidak ditemukan.');
    const r = JSON.parse(saved);
    const i = r.players.findIndex(p => p.name.toLowerCase() === name.toLowerCase());
    if (i >= 0) return r.players[i].key === key ? res.status(200).json(view(r, code, i, await hadir(code, name))) : fail('Nama sudah dipakai.');
  }

  // Kunci room supaya dua pilihan yang barengan tidak saling menimpa
  const lock = `lock:${code}`;
  let locked = false;
  for (let n = 0; n < 40 && !locked; n++) {
    locked = await redis('SET', lock, '1', 'NX', 'PX', 5000);
    if (!locked) await new Promise(ok => setTimeout(ok, 100));
  }
  if (!locked) return res.status(503).json({ busy: true });
  try {
    const saved = await redis('GET', `room:${code}`);
    if (creating && saved) return fail('Kode bentrok, coba buat lagi.');
    if (!creating && !saved) return fail('Room tidak ditemukan.');
    const r = saved ? JSON.parse(saved) : { phase: 'lobby', news: '', players: [] };
    let i = r.players.findIndex(p => p.name.toLowerCase() === name.toLowerCase());
    if (i >= 0 && r.players[i].key !== key) return fail('Nama sudah dipakai.');
    if (i < 0) {
      if (r.banned?.includes(`${name.toLowerCase()}|${key}`)) return fail('Kamu dikeluarkan dari room ini.');
      if (active(r)) return fail('Game sudah mulai.');
      if (r.players.length >= MAX) return fail(`Room penuh (${MAX} orang).`);
      i = r.players.push({ name, key, role: 'Warga', alive: true, pick: null, note: '', baru: r.phase === 'end' }) - 1;
      cmd = undefined;
    }
    if (token && await redis('GET', `sess:${token}`) === name.toLowerCase()) r.players[i].acc = name.toLowerCase();
    const before = r.phase;
    if (cmd && typeof cmd.avatar === 'string') {
      // Avatar cuma bisa diganti di luar permainan
      if (['cowok', 'cewek', 'kucing', 'robot', 'alien', 'hantu', 'ninja', 'vampir', 'bajak', 'astro', 'samurai', 'rubah', 'kelinci', 'panda', 'iblis', 'malaikat', 'zombie', 'koboi', 'putri', 'gamer'].includes(cmd.avatar) && (r.phase === 'lobby' || r.phase === 'end')) r.players[i].av = cmd.avatar;
    } else if (cmd && typeof cmd.chat === 'string') say(r, i, cmd.chat, cmd.balas);
    else if (cmd !== undefined) command(r, i, cmd);
    await redis('SET', `room:${code}`, JSON.stringify(r), 'EX', 21600);
    if (before !== 'end' && r.phase === 'end') {
      const wolvesWin = r.news.includes('Werewolf menang');
      for (const p of r.players) if (p.acc && !p.baru) {
        await redis('INCR', `games:${p.acc}`);
        if (p.name === r.mvp?.name) await redis('INCR', `mvps:${p.acc}`);
        if (wolvesWin === (p.role === 'Werewolf')) await redis('INCR', `wins:${p.acc}`);
      }
    }
    return res.status(200).json(view(r, code, i, await hadir(code, name)));
  } finally {
    await redis('DEL', lock);
  }
}
