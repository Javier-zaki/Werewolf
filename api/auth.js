import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
async function redis(...cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(cmd) });
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  return d.result;
}
const hash = (pass, salt) => scryptSync(pass, salt, 32).toString('hex');

export default async function handler(req, res) {
  const fail = msg => res.status(400).json({ error: msg });
  if (req.method !== 'POST') return fail('Metode salah.');
  if (!URL_ || !TOKEN) return fail('Database Redis belum disambungkan.');
  const { action, username = '', password = '', token = '' } = req.body || {};
  const stats = async u => ({ username: u, games: Number(await redis('GET', `games:${u}`) || 0), wins: Number(await redis('GET', `wins:${u}`) || 0), mvp: Number(await redis('GET', `mvps:${u}`) || 0) });
  if (action === 'me' || action === 'logout') {
    const u = await redis('GET', `sess:${token}`);
    if (!u) return fail('Sesi habis, login lagi.');
    if (action === 'logout') { await redis('DEL', `sess:${token}`); return res.status(200).json({}); }
    return res.status(200).json(await stats(u));
  }
  const u = String(username).trim().toLowerCase(), pass = String(password);
  if (!/^[a-z0-9_]{3,16}$/.test(u)) return fail('Username 3-16 huruf, angka, atau _.');
  if (pass.length < 8 || pass.length > 72) return fail('Password minimal 8 karakter.');
  if (action === 'register') {
    const salt = randomBytes(16).toString('hex');
    if (!await redis('SET', `user:${u}`, JSON.stringify({ salt, hash: hash(pass, salt) }), 'NX')) return fail('Username sudah dipakai.');
  } else if (action === 'login') {
    // Batasi tebak-tebakan password: 10 percobaan per 5 menit
    const n = await redis('INCR', `try:${u}`);
    if (n === 1) await redis('EXPIRE', `try:${u}`, 300);
    if (n > 10) return fail('Terlalu banyak percobaan. Tunggu 5 menit.');
    const saved = JSON.parse(await redis('GET', `user:${u}`) || 'null');
    if (!saved || !timingSafeEqual(Buffer.from(saved.hash, 'hex'), Buffer.from(hash(pass, saved.salt), 'hex'))) return fail('Username atau password salah.');
  } else return fail('Aksi tidak dikenal.');
  const session = randomBytes(24).toString('hex');
  await redis('SET', `sess:${session}`, u, 'EX', 2592000);
  return res.status(200).json({ token: session, ...await stats(u) });
}
