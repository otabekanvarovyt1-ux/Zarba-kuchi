/* Zarba Kuchi — ijtimoiy qism: profil, reyting, do'stlar, klanlar, yutuqlar.
   Ma'lumot DATA_DIR/data.json faylida saqlanadi (Render bepul tarifida disk vaqtinchalik: doimiy saqlash uchun Render Disk ulang va DATA_DIR ni shu yo'lga qo'ying). */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const FILE = path.join(DIR, 'data.json');
let db = { accs: {}, tokens: {}, clans: {}, next: 100001 };
try { db = Object.assign(db, JSON.parse(fs.readFileSync(FILE, 'utf8'))); } catch (e) {}
let dirty = false, saving = false;
function save() { dirty = true; }
setInterval(() => {
  if (!dirty || saving) return; dirty = false; saving = true;
  try { fs.mkdirSync(DIR, { recursive: true }); } catch (e) {}
  const tmp = FILE + '.tmp';
  fs.writeFile(tmp, JSON.stringify(db), e => {
    if (e) { saving = false; dirty = true; return; }
    fs.rename(tmp, FILE, () => { saving = false; });
  });
}, 2000).unref();
const flush = () => { try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(db)); } catch (e) {} };
process.on('SIGTERM', () => { flush(); process.exit(0); });
process.on('SIGINT', () => { flush(); process.exit(0); });

/* yutuqlar: id -> [mukofot tangalari, shart] */
const ACH = {
  first:  [20,  a => a.w >= 1],
  w10:    [50,  a => a.w >= 10],
  w50:    [150, a => a.w >= 50],
  w100:   [300, a => a.w >= 100],
  g25:    [40,  a => a.w + a.l >= 25],
  st3:    [40,  a => a.best >= 3],
  st5:    [100, a => a.best >= 5],
  r1200:  [80,  a => a.rating >= 1200],
  r1400:  [150, a => a.rating >= 1400],
  r1600:  [300, a => a.rating >= 1600],
  friend: [20,  a => a.friends.length >= 1],
  clan:   [30,  a => !!a.clan]
};

const online = new Map();            /* accId -> ws */
const NICK_RE = /[^A-Za-z0-9_ .\-'\u0400-\u04FF\u0100-\u017F]/g;
const cleanNick = s => String(s || '').replace(NICK_RE, '').replace(/\s+/g, ' ').trim().slice(0, 14);
const okAv = s => typeof s === 'string' && s.length <= 9000 && (/^p:\d{1,2}$/.test(s) || /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(s));
const pub = a => a && ({ id: a.id, nick: a.nick, av: a.av, rating: a.rating, w: a.w, l: a.l, clan: a.clan || null, on: online.has(a.id) });
const full = a => Object.assign(pub(a), { coins: a.coins, streak: a.streak, best: a.best, ach: a.ach, friends: a.friends.length, reqs: a.reqs.length, created: a.created });

function newAcc(nick) {
  const id = db.next++;
  const a = { id, nick: cleanNick(nick) || ('JANGCHI' + id % 1000), av: 'p:' + (id % 12), rating: 1000, w: 0, l: 0, streak: 0, best: 0, coins: 0, ach: [], friends: [], reqs: [], clan: null, created: Date.now() };
  db.accs[id] = a; save(); return a;
}
function authAcc(token, nick) {
  const id = db.tokens[token];
  if (id && db.accs[id]) return { a: db.accs[id], token };
  const t = crypto.randomBytes(18).toString('hex');
  const a = newAcc(nick); db.tokens[t] = a.id; save(); return { a, token: t };
}
function checkAch(a) {
  const got = [];
  for (const k in ACH) if (!a.ach.includes(k) && ACH[k][1](a)) { a.ach.push(k); a.coins += ACH[k][0]; got.push(k); }
  return got;
}
const clanPub = c => c && ({ tag: c.tag, name: c.name, owner: c.owner, n: c.m.length, pts: c.pts });
const clanLevel = p => Math.min(10, 1 + Math.floor(p / 100));

function matchResult(r) {
  if (r.settled || !r.startPl) return;
  r.settled = true;
  const votes = {};
  for (const [, k] of r.reports) votes[k] = (votes[k] || 0) + 1;
  let best = null, bn = 0; for (const k in votes) if (votes[k] > bn) { best = k; bn = votes[k]; }
  if (!best || bn < Math.ceil(r.reports.size / 2)) return;
  if (Date.now() - r.t0 < 15000) return;                   /* juda qisqa o'yin hisoblanmaydi */
  const W = new Set(JSON.parse(best));
  const P = r.startPl.filter(p => p.acc);
  if (new Set(P.map(p => p.acc)).size < 2 || P.length !== r.startPl.length) return;   /* faqat haqiqiy akkauntlar o'rtasida */
  const res = [];
  for (const p of P) {
    const a = db.accs[p.acc]; if (!a) continue;
    const others = P.filter(q => q.slot !== p.slot && (r.mode === 'ffa' ? true : (W.has(q.slot) !== W.has(p.slot))));
    const avg = others.reduce((s, q) => s + (db.accs[q.acc] ? db.accs[q.acc].rating : 1000), 0) / Math.max(1, others.length);
    const win = W.has(p.slot);
    const e = 1 / (1 + Math.pow(10, (avg - a.rating) / 400));
    const K = a.w + a.l < 10 ? 40 : 28;
    let d = Math.round(K * ((win ? 1 : 0) - e));
    if (win && d < 3) d = 3; if (!win && d > -3) d = -3;
    a.rating = Math.max(0, a.rating + d);
    let coins;
    if (win) { a.w++; a.streak++; a.best = Math.max(a.best, a.streak); coins = 25 + Math.min(25, (a.streak - 1) * 5); }
    else { a.l++; a.streak = 0; coins = 5; }
    a.coins += coins;
    if (a.clan && db.clans[a.clan] && win) db.clans[a.clan].pts += 10;
    const got = checkAch(a);
    res.push({ acc: a.id, win, d, coins, got });
    const ws = online.get(a.id);
    if (ws) { ws.send(JSON.stringify({ t: 'res', win, d, coins, rating: a.rating, got, me: full(a) })); }
  }
  save();
}

/* ws xabarlarini qayta ishlaydi. true qaytarsa — xabar shu yerda ishlangan. */
function handle(ws, m, ctx) {
  const send = ctx.send;
  const me = ws.acc ? db.accs[ws.acc] : null;
  switch (m.t) {
    case 'auth': {
      const { a, token } = authAcc(String(m.token || '').slice(0, 64), m.nick);
      ws.acc = a.id; online.set(a.id, ws);
      checkAch(a); save();
      send(ws, { t: 'me', token, me: full(a) });
      /* do'stlar xabardor bo'lsin */
      return true;
    }
    case 'prof': {
      if (!me) return true;
      if (m.nick !== undefined) { const n = cleanNick(m.nick); if (n.length >= 3) me.nick = n; }
      if (m.av !== undefined && okAv(m.av)) me.av = m.av;
      save(); send(ws, { t: 'me', me: full(me) });
      if (ws.room) ctx.pushRoom(ws.room);
      return true;
    }
    case 'lb': {
      const all = Object.values(db.accs).filter(a => a.w + a.l > 0 || a.rating !== 1000).sort((a, b) => b.rating - a.rating);
      const list = all.slice(0, 30).map(pub);
      const rank = me ? all.findIndex(a => a.id === me.id) + 1 : 0;
      send(ws, { t: 'lb', list, rank, total: all.length }); return true;
    }
    case 'find': { const a = db.accs[+m.id]; send(ws, { t: 'found', p: a ? pub(a) : null }); return true; }
    case 'flist': {
      if (!me) return true;
      send(ws, { t: 'fl', friends: me.friends.map(i => pub(db.accs[i])).filter(Boolean), reqs: me.reqs.map(i => pub(db.accs[i])).filter(Boolean) }); return true;
    }
    case 'fadd': {
      if (!me) return true;
      const o = db.accs[+m.id];
      if (!o || o.id === me.id) return send(ws, { t: 'note', k: 'nofind' }), true;
      if (me.friends.includes(o.id)) return send(ws, { t: 'note', k: 'already' }), true;
      if (me.reqs.includes(o.id)) { /* ular ham so'ragan — darrov do'st */
        me.reqs = me.reqs.filter(i => i !== o.id); me.friends.push(o.id); o.friends.push(me.id);
      } else if (!o.reqs.includes(me.id)) { if (o.reqs.length < 50) o.reqs.push(me.id); }
      save();
      const ow = online.get(o.id); if (ow) ow.send(JSON.stringify({ t: 'note', k: 'req', p: pub(me) }));
      send(ws, { t: 'note', k: 'sent' }); checkAch(me); checkAch(o);
      return true;
    }
    case 'fans': {
      if (!me) return true;
      const o = db.accs[+m.id]; if (!o || !me.reqs.includes(o.id)) return true;
      me.reqs = me.reqs.filter(i => i !== o.id);
      if (m.ok && me.friends.length < 100 && o.friends.length < 100) { me.friends.push(o.id); o.friends.push(me.id); }
      checkAch(me); checkAch(o); save();
      send(ws, { t: 'note', k: 'ok' }); return true;
    }
    case 'fdel': {
      if (!me) return true;
      const o = db.accs[+m.id]; me.friends = me.friends.filter(i => i !== +m.id);
      if (o) o.friends = o.friends.filter(i => i !== me.id);
      save(); send(ws, { t: 'note', k: 'ok' }); return true;
    }
    case 'invite': {
      if (!me || !ws.room || !me.friends.includes(+m.id)) return true;
      const ow = online.get(+m.id);
      if (ow && !ow.room) ow.send(JSON.stringify({ t: 'inv', from: pub(me), code: ws.room.code }));
      send(ws, { t: 'note', k: ow ? 'invsent' : 'offline' }); return true;
    }
    case 'clist': {
      const list = Object.values(db.clans).sort((a, b) => b.pts - a.pts).slice(0, 20).map(clanPub);
      send(ws, { t: 'cl', list, mine: me && me.clan && db.clans[me.clan] ? clanPub(db.clans[me.clan]) : null }); return true;
    }
    case 'cinfo': {
      const c = db.clans[String(m.tag || '').toUpperCase()]; if (!c) return true;
      send(ws, { t: 'ci', c: Object.assign(clanPub(c), { lvl: clanLevel(c.pts), members: c.m.map(i => pub(db.accs[i])).filter(Boolean).sort((a, b) => b.rating - a.rating) }) }); return true;
    }
    case 'ccreate': {
      if (!me || me.clan) return send(ws, { t: 'note', k: 'inclan' }), true;
      const tag = String(m.tag || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      const name = cleanNick(m.name).slice(0, 16);
      if (tag.length < 2 || name.length < 3) return send(ws, { t: 'note', k: 'badclan' }), true;
      if (db.clans[tag]) return send(ws, { t: 'note', k: 'taken' }), true;
      db.clans[tag] = { tag, name, owner: me.id, m: [me.id], pts: 0 }; me.clan = tag; checkAch(me); save();
      send(ws, { t: 'me', me: full(me) }); send(ws, { t: 'note', k: 'ok' }); return true;
    }
    case 'cjoin': {
      if (!me || me.clan) return send(ws, { t: 'note', k: 'inclan' }), true;
      const c = db.clans[String(m.tag || '').toUpperCase()];
      if (!c) return send(ws, { t: 'note', k: 'nofind' }), true;
      if (c.m.length >= 30) return send(ws, { t: 'note', k: 'cfull' }), true;
      c.m.push(me.id); me.clan = c.tag; checkAch(me); save();
      send(ws, { t: 'me', me: full(me) }); send(ws, { t: 'note', k: 'ok' }); return true;
    }
    case 'cleave': {
      if (!me || !me.clan) return true;
      const c = db.clans[me.clan];
      if (c) {
        c.m = c.m.filter(i => i !== me.id);
        if (!c.m.length) delete db.clans[c.tag];
        else if (c.owner === me.id) c.owner = c.m[0];
      }
      me.clan = null; save(); send(ws, { t: 'me', me: full(me) }); send(ws, { t: 'note', k: 'ok' }); return true;
    }
    case 'result': {
      const r = ws.room; if (!r || !r.playing || !r.startPl || r.settled || !Array.isArray(m.w)) return true;
      const key = JSON.stringify(m.w.filter(Number.isInteger).sort((a, b) => a - b));
      r.reports.set(ws.slot, key);
      const need = r.startPl.filter(p => p.acc).length;
      if (r.reports.size >= need) matchResult(r);
      else if (!r.rt) r.rt = setTimeout(() => matchResult(r), 8000);
      return true;
    }
  }
  return false;
}
const dropWs = ws => { if (ws.acc && online.get(ws.acc) === ws) online.delete(ws.acc); };
const startMatch = (r, pl) => {
  r.settled = false; r.reports = new Map(); r.t0 = Date.now(); r.mode = r.cfg.mode; if (r.rt) { clearTimeout(r.rt); r.rt = null; }
  r.startPl = [...r.pl.entries()].map(([slot, p]) => ({ slot, acc: p.ws.acc || 0 }));
};
const info = ws => (ws.acc && db.accs[ws.acc]) ? pub(db.accs[ws.acc]) : null;
module.exports = { handle, dropWs, startMatch, info, flush };
