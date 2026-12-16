// VIETTECH ADMIN – API quản trị chạy trên Cloudflare Pages Functions.
// Dùng lại 3 biến bí mật đã có: ADMIN_USER, ADMIN_PASSWORD, GITHUB_TOKEN.
// Token GitHub CHỈ nằm trên máy chủ Cloudflare, không bao giờ gửi xuống trình duyệt.
// Mọi thao tác ghi đều kiểm tra phiên đăng nhập (cookie ký HMAC, HttpOnly) tại đây, không chỉ ẩn nút ở giao diện.
//
// Tuỳ chọn: GITHUB_REPO (mặc định kho của website), QT_BRANCH (ép nhánh ghi dữ liệu, dùng khi chạy thử trên máy).
// Nhánh ghi dữ liệu = nhánh đã dựng ra bản website đang mở admin (đọc từ /_qt/build.json):
//   dinhvitoancau.net -> main ; bản thử nghiệm <nhánh>.dinhvitoancau.pages.dev -> nhánh đó.

const REPO_DEFAULT = 'bokieuviettech/Dinhvitoancau.net---m-i-Claude-Chatgpt';
const COOKIE = 'qt_sess';
const SESSION_HOURS = 12;
const MAX_FILES = 200;
const MAX_BLOBS = 40;

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
});
const err = (msg, status = 400, extra = {}) => json({ error: msg, ...extra }, status);

const te = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64uText = (s) => b64u(te.encode(s));
const unb64uText = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));

async function hmacKey(env) {
  const raw = await crypto.subtle.digest('SHA-256', te.encode('qt1|' + env.ADMIN_PASSWORD + '|' + env.GITHUB_TOKEN + '|' + (env.SESSION_SECRET || '')));
  return crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
async function sign(env, payload) {
  const body = b64uText(JSON.stringify(payload));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env), te.encode(body));
  return body + '.' + b64u(sig);
}
async function verify(env, token) {
  if (!token || token.indexOf('.') < 0) return null;
  const [body, sig] = token.split('.');
  const expect = b64u(await crypto.subtle.sign('HMAC', await hmacKey(env), te.encode(body)));
  if (!timingSafe(expect, sig)) return null;
  try {
    const p = JSON.parse(unb64uText(body));
    if (!p.exp || p.exp < Date.now()) return null;
    return p;
  } catch (e) { return null; }
}
function timingSafe(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function sameSecret(a, b) {
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', te.encode(String(a))), crypto.subtle.digest('SHA-256', te.encode(String(b)))]);
  const u = new Uint8Array(x), v = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i];
  return d === 0;
}
function getCookie(req, name) {
  const c = req.headers.get('cookie') || '';
  const m = c.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? m[1] : '';
}

// ---------- GitHub ----------
function gh(env) {
  const repo = env.GITHUB_REPO || REPO_DEFAULT;
  const base = 'https://api.github.com/repos/' + repo;
  const headers = {
    authorization: 'Bearer ' + env.GITHUB_TOKEN,
    accept: 'application/vnd.github+json',
    'x-github-api-version': '2022-11-28',
    'user-agent': 'viettech-admin',
  };
  async function call(method, path, body, opt = {}) {
    const r = await fetch(path.startsWith('https://') ? path : base + path, {
      method,
      headers: { ...headers, ...(body ? { 'content-type': 'application/json' } : {}), ...(opt.headers || {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (opt.raw) return r;
    const t = await r.text();
    let d = null;
    try { d = t ? JSON.parse(t) : null; } catch (e) { d = t; }
    if (!r.ok) {
      const e = new Error((d && d.message) || ('GitHub lỗi ' + r.status));
      e.status = r.status;
      throw e;
    }
    return d;
  }
  return { repo, call, owner: repo.split('/')[0], name: repo.split('/')[1] };
}

async function siteInfo(env, request) {
  let info = {};
  try {
    if (env.ASSETS) {
      const r = await env.ASSETS.fetch(new URL('/_qt/build.json', request.url));
      if (r.ok) info = await r.json();
    }
  } catch (e) { /* bỏ qua */ }
  const branch = env.QT_BRANCH || info.branch || 'main';
  return { branch, live_sha: info.sha || '', built: info.built || 0, production: branch === 'main' };
}

const SAFE_PATH = /^(content\/[A-Za-z0-9._\-/]+|content\/[A-Za-z0-9._\-]+\.json)$/;
function okPath(p) {
  return typeof p === 'string' && SAFE_PATH.test(p) && !p.includes('..') && !p.includes('//');
}

// Đọc toàn bộ dữ liệu website (content/*.json, sản phẩm, bài viết) + mã dựng trang (để xem trước bằng đúng template) trong 2 lượt gọi.
async function loadContent(env, branch) {
  const g = gh(env);
  const ref = await g.call('GET', '/git/ref/heads/' + encodeURIComponent(branch).replace(/%2F/g, '/'));
  const head = ref.object.sha;
  const q = `query($o:String!,$n:String!,$c:String!,$t:String!,$b:String!,$d:String!,$a:String!,$s:String!){repository(owner:$o,name:$n){
    c:object(expression:$c){...T}
    t:object(expression:$t){...on Tree{entries{name type oid object{...on Blob{text isTruncated}}}}}
    b:object(expression:$b){...on Blob{oid text isTruncated}}
    d:object(expression:$d){...on Blob{oid text isTruncated}}
    a:object(expression:$a){...on Blob{oid text isTruncated}}
    s:object(expression:$s){...on Blob{oid text isTruncated}}
    commit:object(expression:$s){oid}
  }}
  fragment T on Tree{entries{name type oid object{...on Blob{text isTruncated} ...on Tree{entries{name type oid object{...on Blob{text isTruncated}}}}}}}`;
  const vars = { o: g.owner, n: g.name, c: head + ':content', t: head + ':content/_trash/products', b: head + ':build.py', d: head + ':data.py', a: head + ':art.py', s: head + ':assets/style.css' };
  const r = await g.call('POST', 'https://api.github.com/graphql', { query: q, variables: vars });
  if (r.errors) throw new Error(r.errors.map((e) => e.message).join('; '));
  const repo = r.data.repository;
  const files = {};
  const truncated = [];
  const sha = {};
  for (const e of (repo.c && repo.c.entries) || []) {
    if (e.type === 'blob' && e.name.endsWith('.json')) {
      if (e.object.isTruncated) { truncated.push('content/' + e.name); sha['content/' + e.name] = e.oid; }
      else files['content/' + e.name] = { sha: e.oid, text: e.object.text };
    } else if (e.type === 'tree' && ['products', 'posts', 'pages'].includes(e.name)) {
      for (const f of (e.object && e.object.entries) || []) {
        if (f.type !== 'blob' || !f.name.endsWith('.json')) continue;
        const p = 'content/' + e.name + '/' + f.name;
        if (f.object.isTruncated) { truncated.push(p); sha[p] = f.oid; }
        else files[p] = { sha: f.oid, text: f.object.text };
      }
    }
  }
  for (const f of (repo.t && repo.t.entries) || []) {
    if (f.type !== 'blob' || !f.name.endsWith('.json')) continue;
    const p = 'content/_trash/products/' + f.name;
    if (f.object.isTruncated) { truncated.push(p); sha[p] = f.oid; }
    else files[p] = { sha: f.oid, text: f.object.text };
  }
  for (const p of truncated) {
    const raw = await g.call('GET', '/contents/' + p + '?ref=' + head, null, { raw: true, headers: { accept: 'application/vnd.github.raw' } });
    files[p] = { sha: sha[p] || null, text: await raw.text() };
  }
  const code = {};
  for (const [k, p] of [['b', 'build.py'], ['d', 'data.py'], ['a', 'art.py'], ['s', 'assets/style.css']]) {
    if (repo[k] && !repo[k].isTruncated) code[p] = repo[k].text;
  }
  return { head, files, code };
}

async function commitFiles(env, branch, body, user) {
  const g = gh(env);
  const files = Array.isArray(body.files) ? body.files : [];
  if (!files.length) throw Object.assign(new Error('Không có thay đổi để lưu.'), { status: 400 });
  if (files.length > MAX_FILES) throw Object.assign(new Error('Quá nhiều tệp trong một lần lưu.'), { status: 400 });
  const blobs = files.filter((f) => f.b64 && !f.delete);
  if (blobs.length > MAX_BLOBS) throw Object.assign(new Error('Mỗi lần lưu tối đa ' + MAX_BLOBS + ' ảnh.'), { status: 400 });
  for (const f of files) {
    if (!okPath(f.path)) throw Object.assign(new Error('Đường dẫn không hợp lệ: ' + f.path), { status: 400 });
    if (f.path.endsWith('.json') && typeof f.content === 'string') {
      try { JSON.parse(f.content); } catch (e) { throw Object.assign(new Error('Dữ liệu JSON lỗi ở ' + f.path), { status: 400 }); }
    }
  }
  const ref = await g.call('GET', '/git/ref/heads/' + branch);
  const headSha = ref.object.sha;
  const headCommit = await g.call('GET', '/git/commits/' + headSha);
  // Kiểm tra xung đột: tệp đã bị người khác sửa sau khi mình mở ra?
  const needCheck = files.filter((f) => Object.prototype.hasOwnProperty.call(f, 'expect'));
  if (needCheck.length && body.base !== headSha) {
    const tree = await g.call('GET', '/git/trees/' + headCommit.tree.sha + '?recursive=1');
    const cur = {};
    for (const t of tree.tree || []) if (t.type === 'blob') cur[t.path] = t.sha;
    const conflicts = needCheck.filter((f) => (cur[f.path] || null) !== (f.expect || null)).map((f) => f.path);
    if (conflicts.length) throw Object.assign(new Error('Dữ liệu vừa được thay đổi ở nơi khác. Vui lòng tải lại trước khi lưu.'), { status: 409, conflicts });
  }
  const entries = [];
  for (const f of files) {
    if (f.delete) { entries.push({ path: f.path, mode: '100644', type: 'blob', sha: null }); continue; }
    if (f.b64) {
      const b = await g.call('POST', '/git/blobs', { content: f.b64, encoding: 'base64' });
      entries.push({ path: f.path, mode: '100644', type: 'blob', sha: b.sha });
    } else {
      entries.push({ path: f.path, mode: '100644', type: 'blob', content: String(f.content) });
    }
  }
  const tree = await g.call('POST', '/git/trees', { base_tree: headCommit.tree.sha, tree: entries });
  const msg = String(body.message || 'Cập nhật nội dung').slice(0, 200) + '\n\nViettech Admin · người sửa: ' + user;
  const now = new Date().toISOString();
  const commit = await g.call('POST', '/git/commits', {
    message: msg, tree: tree.sha, parents: [headSha],
    author: { name: 'Viettech Admin (' + user + ')', email: 'admin@dinhvitoancau.net', date: now },
  });
  try {
    await g.call('PATCH', '/git/refs/heads/' + branch, { sha: commit.sha, force: false });
  } catch (e) {
    if (e.status === 422) throw Object.assign(new Error('Có thay đổi khác vừa được lưu cùng lúc. Vui lòng bấm Lưu lại.'), { status: 409 });
    throw e;
  }
  // trả về sha mới của các tệp để giao diện cập nhật dấu phiên bản
  const shas = {};
  try {
    const nt = await g.call('GET', '/git/trees/' + tree.sha + '?recursive=1');
    const want = new Set(files.map((f) => f.path));
    for (const t of nt.tree || []) if (want.has(t.path)) shas[t.path] = t.sha;
  } catch (e) { /* không bắt buộc */ }
  return { sha: commit.sha, shas, time: now };
}

async function deployStatus(env, request, sha) {
  const g = gh(env);
  const info = await siteInfo(env, request);
  const out = { live_sha: info.live_sha, branch: info.branch, state: 'unknown', checks: [] };
  if (!sha) return out;
  if (info.live_sha && info.live_sha === sha) { out.state = 'success'; return out; }
  try {
    const cr = await g.call('GET', '/commits/' + sha + '/check-runs?per_page=20');
    out.checks = (cr.check_runs || []).map((c) => ({ name: c.name, status: c.status, conclusion: c.conclusion, url: c.details_url }));
  } catch (e) { out.check_error = e.status || 'x'; }
  try {
    const st = await g.call('GET', '/commits/' + sha + '/status');
    for (const s of st.statuses || []) out.checks.push({ name: s.context, status: s.state === 'pending' ? 'in_progress' : 'completed', conclusion: s.state === 'success' ? 'success' : (s.state === 'pending' ? null : 'failure'), url: s.target_url });
  } catch (e) { /* bỏ qua */ }
  const cf = out.checks.filter((c) => /cloudflare|pages/i.test(c.name || ''));
  if (cf.some((c) => c.conclusion && c.conclusion !== 'success' && c.conclusion !== 'neutral' && c.conclusion !== 'skipped')) out.state = 'failure';
  else if (cf.some((c) => c.conclusion === 'success')) out.state = 'built';
  else out.state = 'building';
  return out;
}

// ---------- định tuyến ----------
export async function onRequest(ctx) {
  const { request, env, params } = ctx;
  const path = (params.path || []).join('/');
  const method = request.method;
  try {
    if (!env.ADMIN_USER || !env.ADMIN_PASSWORD || !env.GITHUB_TOKEN) {
      return err('Bản này chưa được cấu hình ADMIN_USER / ADMIN_PASSWORD / GITHUB_TOKEN trên Cloudflare Pages.', 503);
    }
    if (method === 'POST' && request.headers.get('x-qt') !== '1') return err('Yêu cầu không hợp lệ.', 403);

    if (path === 'login' && method === 'POST') {
      let b = {};
      try { b = await request.json(); } catch (e) { /* bỏ qua */ }
      const ok = (await sameSecret(b.username || '', env.ADMIN_USER)) & (await sameSecret(b.password || '', env.ADMIN_PASSWORD));
      if (!ok) {
        await new Promise((r) => setTimeout(r, 1200));
        return err('Sai tên đăng nhập hoặc mật khẩu.', 401);
      }
      const user = String(b.username).slice(0, 40);
      const tok = await sign(env, { u: user, r: 'admin', exp: Date.now() + SESSION_HOURS * 3600e3 });
      const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
      return json({ ok: true, user, role: 'admin' }, 200, { 'set-cookie': `${COOKIE}=${tok}; Path=/api/qt; HttpOnly; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}${secure}` });
    }
    if (path === 'logout') {
      return json({ ok: true }, 200, { 'set-cookie': `${COOKIE}=; Path=/api/qt; HttpOnly; SameSite=Strict; Max-Age=0` });
    }

    const sess = await verify(env, getCookie(request, COOKIE));
    if (!sess) return err('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);
    const info = await siteInfo(env, request);

    if (path === 'me') return json({ user: sess.u, role: sess.r, ...info, repo: gh(env).repo });

    if (path === 'content' && method === 'GET') {
      const d = await loadContent(env, info.branch);
      return json({ ...d, branch: info.branch, live_sha: info.live_sha });
    }

    if (path === 'commit' && method === 'POST') {
      const b = await request.json();
      const r = await commitFiles(env, info.branch, b, sess.u);
      return json({ ok: true, ...r, branch: info.branch });
    }

    if (path === 'media' && method === 'GET') {
      const g = gh(env);
      const ref = await g.call('GET', '/git/ref/heads/' + info.branch);
      const c = await g.call('GET', '/git/commits/' + ref.object.sha);
      const t = await g.call('GET', '/git/trees/' + c.tree.sha + '?recursive=1');
      const items = (t.tree || []).filter((x) => x.type === 'blob' && x.path.startsWith('content/uploads/') && /\.(webp|png|jpe?g|gif|svg|ico)$/i.test(x.path))
        .map((x) => ({ path: x.path, url: x.path.replace(/^content/, ''), size: x.size, sha: x.sha }));
      return json({ items, truncated: !!t.truncated });
    }

    if (path === 'history' && method === 'GET') {
      const u = new URL(request.url);
      const p = u.searchParams.get('path') || '';
      if (p && !okPath(p)) return err('Đường dẫn không hợp lệ.');
      const g = gh(env);
      const list = await g.call('GET', '/commits?sha=' + encodeURIComponent(info.branch) + '&per_page=' + Math.min(50, parseInt(u.searchParams.get('n')) || 20) + (p ? '&path=' + encodeURIComponent(p) : ''));
      return json({ items: list.map((c) => ({ sha: c.sha, message: c.commit.message, date: c.commit.author.date, author: c.commit.author.name, url: c.html_url })) });
    }

    if (path === 'commit-files' && method === 'GET') {
      const sha = new URL(request.url).searchParams.get('sha') || '';
      if (!/^[0-9a-f]{40}$/.test(sha)) return err('Mã phiên bản không hợp lệ.');
      const c = await gh(env).call('GET', '/commits/' + sha);
      return json({ files: (c.files || []).map((f) => ({ path: f.filename, status: f.status, prev: f.previous_filename || null })), parent: (c.parents[0] || {}).sha || null });
    }

    if (path === 'file' && method === 'GET') {
      const u = new URL(request.url);
      const p = u.searchParams.get('path') || '';
      const ref = u.searchParams.get('ref') || info.branch;
      if (!okPath(p) || !/^[0-9a-zA-Z_.\-/]+$/.test(ref)) return err('Tham số không hợp lệ.');
      const r = await gh(env).call('GET', '/contents/' + p + '?ref=' + encodeURIComponent(ref), null, { raw: true, headers: { accept: 'application/vnd.github.raw' } });
      if (r.status === 404) return err('Không tìm thấy tệp ở phiên bản này.', 404);
      if (!r.ok) return err('GitHub lỗi ' + r.status, 502);
      return json({ path: p, ref, text: await r.text() });
    }

    if (path === 'status' && method === 'GET') {
      const sha = new URL(request.url).searchParams.get('sha') || '';
      return json(await deployStatus(env, request, /^[0-9a-f]{40}$/.test(sha) ? sha : ''));
    }

    return err('Không tìm thấy chức năng.', 404);
  } catch (e) {
    return err(e.message || 'Lỗi máy chủ.', e.status && e.status < 600 ? (e.status === 401 ? 502 : e.status) : 500, e.conflicts ? { conflicts: e.conflicts } : {});
  }
}
