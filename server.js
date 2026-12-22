const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'store.json');
const MAX_BODY = 1_500_000;
const users = [
  { id: 'alice', name: 'Alice Chen', email: 'alice@ajaia.test', initials: 'AC' },
  { id: 'bob', name: 'Bob Patel', email: 'bob@ajaia.test', initials: 'BP' },
  { id: 'carol', name: 'Carol Rivera', email: 'carol@ajaia.test', initials: 'CR' }
];

function initialStore() {
  const id = 'roadmap-q1';
  return { users, documents: [{ id, title: 'Q1 Product Roadmap', content: '<h1>Q1 Product Roadmap</h1><p>A shared space for the work that matters this quarter.</p><h2>Focus areas</h2><ul><li>Make team writing feel effortless</li><li>Build a dependable sharing model</li><li>Turn feedback into a better product</li></ul><blockquote><p>Good work moves forward when the whole team can see it.</p></blockquote>', ownerId: 'alice', shares: [{ userId: 'bob', role: 'EDITOR' }], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }] };
}
function readStore() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(initialStore(), null, 2));
  try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch { throw new Error('Data file is invalid. Back it up and remove it to restore demo data.'); }
}
let store = readStore();
function persist() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temp = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(store, null, 2));
  fs.renameSync(temp, DB_FILE);
}
const access = (userId, doc) => userId === doc.ownerId ? 'OWNER' : doc.shares.find(s => s.userId === userId)?.role || 'NONE';
const publicUser = id => { const u = store.users.find(x => x.id === id); return u && { id: u.id, name: u.name, email: u.email, initials: u.initials }; };
const json = (res, code, value) => { res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(value)); };
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = ''; req.on('data', chunk => { body += chunk; if (body.length > MAX_BODY) { reject(Object.assign(new Error('Request is too large.'), { status: 413 })); req.destroy(); } });
    req.on('end', () => { try { resolve(body ? JSON.parse(body) : {}); } catch { reject(Object.assign(new Error('Request must be valid JSON.'), { status: 400 })); } });
    req.on('error', reject);
  });
}
function cleanHtml(html) {
  if (typeof html !== 'string' || html.length > 1_000_000) throw Object.assign(new Error('Document content is too large.'), { status: 400 });
  return html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|iframe|object|embed|form)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '').replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/\s+(href|src)\s*=\s*(["'])\s*javascript:[\s\S]*?\2/gi, '');
}
async function route(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  if (req.method === 'GET' && url.pathname === '/api/state') {
    const userId = url.searchParams.get('as') || 'alice';
    const user = publicUser(userId); if (!user) return json(res, 404, { error: 'Account not found.' });
    const owned = store.documents.filter(d => d.ownerId === userId).sort((a,b) => b.updatedAt.localeCompare(a.updatedAt));
    const shared = store.documents.filter(d => d.ownerId !== userId && access(userId,d) !== 'NONE').sort((a,b) => b.updatedAt.localeCompare(a.updatedAt));
    return json(res, 200, { user, users: store.users.map(u => publicUser(u.id)), owned, shared });
  }
  if (req.method === 'POST' && url.pathname === '/api/documents') {
    const b = await readBody(req), userId = b.userId || 'alice';
    if (!publicUser(userId)) return json(res, 400, { error: 'Choose a valid account.' });
    const title = typeof b.title === 'string' ? b.title.trim().slice(0,120) : 'Untitled document';
    const doc = { id: crypto.randomUUID(), title: title || 'Untitled document', content: '<p></p>', ownerId: userId, shares: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    store.documents.unshift(doc); persist(); return json(res, 201, doc);
  }
  if (req.method === 'POST' && url.pathname === '/api/import') {
    const b = await readBody(req), userId = b.userId || 'alice';
    if (!publicUser(userId)) return json(res, 400, { error: 'Choose a valid account.' });
    const name = String(b.name || 'import.txt'), text = String(b.text || '');
    if (!/\.(txt|md)$/i.test(name)) return json(res, 400, { error: 'Choose a .txt or .md file.' });
    if (Buffer.byteLength(text, 'utf8') > 1_000_000) return json(res, 413, { error: 'Files must be 1 MB or smaller.' });
    const title = name.replace(/\.(txt|md)$/i, '').slice(0,120) || 'Imported document';
    let html = /\.md$/i.test(name) ? markdown(text) : text.split(/\n\s*\n/).map(p => `<p>${escapeHtml(p).replace(/\n/g,'<br>')}</p>`).join('');
    const doc = { id: crypto.randomUUID(), title, content: cleanHtml(html), ownerId: userId, shares: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    store.documents.unshift(doc); persist(); return json(res, 201, doc);
  }
  if (parts[0] !== 'api' || parts[1] !== 'documents' || !parts[2]) return json(res, 404, { error: 'Not found.' });
  const doc = store.documents.find(d => d.id === parts[2]);
  if (!doc) return json(res, 404, { error: 'Document not found.' });
  const userId = url.searchParams.get('as') || 'alice', role = access(userId, doc);
  if (role === 'NONE') return json(res, 403, { error: 'You do not have access to this document.' });
  if (req.method === 'GET' && parts.length === 3) return json(res, 200, { document: doc, role, user: publicUser(userId), owner: publicUser(doc.ownerId) });
  if (parts[3] === 'share' && req.method === 'POST') {
    if (role !== 'OWNER') return json(res, 403, { error: 'Only the owner can manage sharing.' });
    const b = await readBody(req), target = store.users.find(u => u.email.toLowerCase() === String(b.email || '').trim().toLowerCase());
    if (!target) return json(res, 404, { error: 'No demo account matches that email.' });
    if (target.id === doc.ownerId) return json(res, 400, { error: 'You already own this document.' });
    if (!['EDITOR','VIEWER'].includes(b.role)) return json(res, 400, { error: 'Choose Editor or Viewer access.' });
    const existing = doc.shares.find(s => s.userId === target.id); if (existing) existing.role = b.role; else doc.shares.push({ userId: target.id, role: b.role });
    doc.updatedAt = new Date().toISOString(); persist(); return json(res, 200, { user: publicUser(target.id), role: b.role });
  }
  if (parts[3] === 'share' && req.method === 'DELETE') {
    if (role !== 'OWNER') return json(res, 403, { error: 'Only the owner can manage sharing.' });
    const b = await readBody(req); doc.shares = doc.shares.filter(s => s.userId !== b.userId); persist(); return json(res, 200, { ok: true });
  }
  if (req.method === 'PATCH' && parts.length === 3) {
    if (!['OWNER','EDITOR'].includes(role)) return json(res, 403, { error: 'This document is read only.' });
    const b = await readBody(req);
    if (b.title !== undefined) { if (typeof b.title !== 'string' || !b.title.trim() || b.title.length > 120) return json(res, 400, { error: 'Title must be 1–120 characters.' }); doc.title = b.title.trim(); }
    if (b.content !== undefined) { try { doc.content = cleanHtml(b.content); } catch(e) { return json(res, e.status || 400, { error:e.message }); } }
    doc.updatedAt = new Date().toISOString(); persist(); return json(res, 200, doc);
  }
  if (req.method === 'DELETE' && parts.length === 3) {
    if (role !== 'OWNER') return json(res, 403, { error: 'Only the owner can delete this document.' });
    store.documents = store.documents.filter(d => d.id !== doc.id); persist(); return json(res, 200, { ok: true });
  }
  return json(res, 404, { error: 'Not found.' });
}
function escapeHtml(s) { return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function inlineMd(s) { return escapeHtml(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2">$1</a>'); }
function markdown(source) {
  const lines = source.replace(/\r/g,'').split('\n'), out=[]; let list=null, para=[];
  const flush=()=>{ if(para.length){out.push(`<p>${inlineMd(para.join(' '))}</p>`);para=[];} };
  const close=()=>{if(list){out.push(`</${list}>`);list=null;}};
  for(const line of lines){ let m;
    if(!line.trim()){flush();close();continue;}
    if((m=line.match(/^(#{1,3})\s+(.+)$/))){flush();close();const n=m[1].length;out.push(`<h${n}>${inlineMd(m[2])}</h${n}>`);continue;}
    if((m=line.match(/^>\s?(.*)$/))){flush();close();out.push(`<blockquote><p>${inlineMd(m[1])}</p></blockquote>`);continue;}
    if((m=line.match(/^\s*([-*+] |\d+\. )(.+)$/))){flush();const kind=/^\d/.test(m[1])?'ol':'ul';if(list!==kind){close();list=kind;out.push(`<${list}>`);}out.push(`<li>${inlineMd(m[2])}</li>`);continue;}
    close();para.push(line.trim());
  } flush();close(); return out.join('') || '<p></p>';
}
const mime = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml' };
const server = http.createServer(async (req,res) => {
  try {
    if (req.url.startsWith('/api/')) return await route(req,res);
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const file = path.resolve(__dirname, rel);
    if (!file.startsWith(path.resolve(__dirname) + path.sep)) return json(res,403,{error:'Forbidden.'});
    fs.readFile(file,(err,data)=>{ if(err){res.writeHead(404);res.end('Not found');return;} res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'});res.end(data); });
  } catch(e) { if(!res.headersSent) json(res,e.status||500,{error:e.message||'Unexpected server error.'}); }
});
if (require.main === module) server.listen(PORT,()=>console.log(`Ajaia Docs ready at http://localhost:${PORT}`));
module.exports = { cleanHtml, markdown, access, initialStore };
