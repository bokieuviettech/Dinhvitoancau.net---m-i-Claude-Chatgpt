/* VIETTECH ADMIN – lõi: API, dữ liệu, lưu & triển khai, điều hướng, thông báo, hộp thoại, ảnh. */
window.QT = (function () {
  'use strict';
  const Q = {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  Q.$ = $; Q.$$ = $$;

  /* ---------- biểu tượng ---------- */
  const P = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
    tree: '<rect x="3" y="3" width="6" height="5" rx="1"/><rect x="15" y="10" width="6" height="5" rx="1"/><rect x="15" y="17" width="6" height="4" rx="1"/><path d="M6 8v11h9M6 12.5h9"/>',
    news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
    palette: '<path d="M12 3a9 9 0 100 18c1 0 1.5-.8 1.5-1.5 0-.9-.7-1.3-.7-2.2 0-.8.7-1.3 1.5-1.3H17a4 4 0 004-4c0-5-4-9-9-9z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    seo: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5M8 11h6M11 8v6"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M3 4h2l2.4 11.2a1 1 0 001 .8h9.7a1 1 0 001-.8L21 8H6.2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 7M18 14a6 6 0 013.5 6"/>',
    lead: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    history: '<path d="M3 12a9 9 0 103-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .6-1.5 1.1-1.5 2.5M12 17h.01"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    collapse: '<path d="M15 6l-6 6 6 6"/>',
    bell: '<path d="M6 16V11a6 6 0 1112 0v5l2 2H4z"/><path d="M10 20a2 2 0 004 0"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 006 21h12a1.7 1.7 0 001.5-2.5L14 9V3"/><path d="M7 15h10"/>',
    logout: '<path d="M15 4h4a1 1 0 011 1v14a1 1 0 01-1 1h-4M10 8l-4 4 4 4M6 12h10"/>',
    old: '<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3"/>',
    download: '<path d="M12 4v12M7 11l5 5 5-5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3"/>',
    save: '<path d="M5 3h11l3 3v14a1 1 0 01-1 1H5a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 15l-3-3c1.5-5 6-9 12-9 0 6-4 10.5-9 12z"/><circle cx="14.5" cy="9.5" r="1.5"/>',
    layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
    restore: '<path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8"/><path d="M3 3v5h5"/>',
    desktop: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
    mobile: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  };
  Q.svg = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
  Q.ic = (n) => `<span class="ic">${Q.svg(n)}</span>`;
  function paintIcons(root = document) { $$('[data-ic]', root).forEach((e) => { if (!e.firstChild) e.innerHTML = Q.svg(e.dataset.ic); }); }

  /* ---------- tiện ích ---------- */
  Q.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  Q.vnd = (n) => (parseInt(n, 10) || 0).toLocaleString('vi-VN') + 'đ';
  Q.num = (v, d = 0) => { const n = parseInt(String(v == null ? '' : v).replace(/[^\d-]/g, ''), 10); return Number.isFinite(n) ? n : d; };
  Q.clone = (o) => JSON.parse(JSON.stringify(o));
  Q.same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  Q.slugify = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);
  Q.today = () => { const d = new Date(Date.now() + 7 * 3600e3); return d.toISOString().slice(0, 10); };
  Q.fmtDate = (s) => { if (!s) return ''; const d = new Date(s); if (isNaN(d)) return String(s); return d.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }); };
  Q.fmtDay = (s) => { s = String(s || '').slice(0, 10); return s ? s.split('-').reverse().join('/') : ''; };
  Q.ago = (s) => { const t = (Date.now() - new Date(s).getTime()) / 1000; if (!isFinite(t)) return ''; if (t < 60) return 'vừa xong'; if (t < 3600) return Math.floor(t / 60) + ' phút trước'; if (t < 86400) return Math.floor(t / 3600) + ' giờ trước'; return Math.floor(t / 86400) + ' ngày trước'; };
  Q.debounce = (fn, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  Q.rand = (n = 5) => Math.random().toString(36).slice(2, 2 + n);
  Q.h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); paintIcons(t.content); return t.content.firstElementChild; };

  /* ---------- API ---------- */
  async function api(path, opt = {}) {
    const init = { method: opt.method || 'GET', credentials: 'same-origin', headers: { 'x-qt': '1' } };
    if (opt.body !== undefined) { init.method = opt.method || 'POST'; init.headers['content-type'] = 'application/json'; init.body = JSON.stringify(opt.body); }
    let r;
    try { r = await fetch('/api/qt/' + path, init); } catch (e) { throw new Error('Mất kết nối mạng. Kiểm tra internet và thử lại.'); }
    let d = {};
    try { d = await r.json(); } catch (e) { d = { error: 'Máy chủ trả về dữ liệu không hợp lệ (' + r.status + ').' }; }
    if (r.status === 401 && path !== 'login') { showLogin('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'); }
    if (!r.ok) { const e = new Error(d.error || ('Lỗi ' + r.status)); e.status = r.status; e.data = d; throw e; }
    return d;
  }
  Q.api = api;

  /* ---------- dữ liệu ---------- */
  const S = Q.S = { files: {}, head: '', products: {}, posts: {}, trash: {}, site: {}, cats: { items: [] }, faq: { items: [] }, redirects: { items: [] }, code: {}, me: {} };
  Q.path = {
    product: (id) => 'content/products/' + id + '.json',
    post: (slug) => 'content/posts/' + slug + '.json',
    trash: (id) => 'content/_trash/products/' + id + '.json',
    site: 'content/site.json', cats: 'content/categories.json', faq: 'content/faq.json', redirects: 'content/redirects.json',
  };
  Q.jtext = (o) => JSON.stringify(o, null, 2) + '\n';
  async function loadAll() {
    const d = await api('content');
    S.head = d.head; S.files = d.files; S.code = d.code || {}; S.live_sha = d.live_sha; S.branch = d.branch;
    S.products = {}; S.posts = {}; S.trash = {};
    const pj = (p, def) => { try { return S.files[p] ? JSON.parse(S.files[p].text) : def; } catch (e) { console.warn('JSON lỗi', p); return def; } };
    S.site = pj(Q.path.site, {}); S.cats = pj(Q.path.cats, { items: [] }); S.faq = pj(Q.path.faq, { items: [] }); S.redirects = pj(Q.path.redirects, { items: [] });
    for (const p of Object.keys(S.files)) {
      let m;
      if ((m = p.match(/^content\/products\/(.+)\.json$/))) { const o = pj(p, null); if (o) { o.id = o.id || m[1]; S.products[o.id] = o; } }
      else if ((m = p.match(/^content\/posts\/(.+)\.json$/))) { const o = pj(p, null); if (o) { o.slug = o.slug || m[1]; o._file = m[1]; S.posts[o._file] = o; } }
      else if ((m = p.match(/^content\/_trash\/products\/(.+)\.json$/))) { const o = pj(p, null); if (o) S.trash[m[1]] = o; }
    }
    Q.emit('data');
  }
  Q.reload = loadAll;
  Q.catName = (id) => { const c = (S.cats.items || []).find((x) => x.id === id); return c ? c.name : id; };
  Q.productList = () => Object.values(S.products).sort((a, b) => (Q.num(a.order, 999) - Q.num(b.order, 999)) || String(a.name).localeCompare(b.name, 'vi'));
  Q.postList = () => Object.values(S.posts).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  // các đường dẫn đang dùng trên website (kiểm tra trùng URL)
  const SYSTEM = ['', 'san-pham', 'giai-phap', 'bang-gia', 'so-sanh', 'chon-thiet-bi', 'tin-tuc', 'hoi-dap', 'gioi-thieu-viettech', 'lien-he', 'dai-ly', 'chinh-sach', 'gio-hang', '404', 'admin', 'quan-tri', 'assets', 'uploads', 'api', '_qt', 'trang-chu', 'sitemap', 'robots'];
  Q.slugOwner = (slug, self) => {
    if (SYSTEM.includes(slug)) return 'trang hệ thống của website';
    for (const p of Object.values(S.products)) if (p.slug === slug && p !== self) return 'sản phẩm “' + p.name + '”';
    for (const p of Object.values(S.posts)) if (p.slug === slug && p !== self) return 'bài viết “' + p.title + '”';
    for (const c of S.cats.items || []) if (c.slug === slug && c !== self) return 'danh mục “' + c.name + '”';
    return '';
  };
  Q.addRedirect = (from, to) => {
    if (!from || !to || from === to) return false;
    const items = S.redirects.items = (S.redirects.items || []).filter((x) => x.from !== '/' + from);
    items.forEach((x) => { if (x.to === '/' + from) x.to = '/' + to; });
    items.push({ from: '/' + from, to: '/' + to, code: 301, date: Q.today() });
    return true;
  };

  /* ---------- sự kiện ---------- */
  const listeners = {};
  Q.on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); };
  Q.emit = (ev, d) => (listeners[ev] || []).forEach((f) => { try { f(d); } catch (e) { console.error(e); } });

  /* ---------- ảnh chờ tải lên (gửi kèm lần lưu) ---------- */
  Q.pending = new Map(); // url "/uploads/..." -> {b64, blob, obj}
  Q.src = (u) => { if (!u) return ''; const p = Q.pending.get(u); return p ? p.obj : u; };
  Q.blobToUrl = new Map(); // objectURL -> url
  async function toB64(blob) {
    const buf = new Uint8Array(await blob.arrayBuffer());
    let s = ''; const CH = 0x8000;
    for (let i = 0; i < buf.length; i += CH) s += String.fromCharCode.apply(null, buf.subarray(i, i + CH));
    return btoa(s);
  }
  Q.processImage = async (file, opt = {}) => {
    const maxW = opt.maxW || 1600, q = opt.quality || 0.82;
    if (!/^image\//.test(file.type)) throw new Error(file.name + ' không phải tệp ảnh.');
    if (file.size > 15 * 1024 * 1024) throw new Error(file.name + ' quá lớn (trên 15MB).');
    let blob = file, ext = (file.name.split('.').pop() || 'jpg').toLowerCase(), w = 0, h = 0;
    if (!/svg|gif|ico/.test(file.type)) {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, maxW / bmp.width); w = Math.round(bmp.width * k); h = Math.round(bmp.height * k);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(bmp, 0, 0, w, h);
      const webp = await new Promise((res) => cv.toBlob(res, 'image/webp', q));
      if (webp && webp.type === 'image/webp') { blob = webp; ext = 'webp'; }
      else { blob = await new Promise((res) => cv.toBlob(res, 'image/jpeg', 0.85)); ext = 'jpg'; }
      if (file.size < blob.size && /webp/.test(file.type)) { blob = file; ext = 'webp'; }
    }
    const base = Q.slugify(file.name.replace(/\.[^.]+$/, '')) || 'anh';
    const d = new Date();
    const folder = opt.folder || 'chung';
    const path = `content/uploads/admin/${folder}/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${base}-${Q.rand(4)}.${ext}`;
    const url = path.replace(/^content/, '');
    const obj = URL.createObjectURL(blob);
    Q.pending.set(url, { b64: await toB64(blob), blob, obj, path, size: blob.size, orig: file.size, w, h });
    Q.blobToUrl.set(obj, url);
    return { url, obj, size: blob.size, orig: file.size, w, h };
  };
  Q.unblob = (html) => String(html || '').replace(/blob:[^"' )]+/g, (m) => Q.blobToUrl.get(m) || m);
  Q.reblob = (html) => { let s = String(html || ''); Q.pending.forEach((v, k) => { s = s.split('"' + k + '"').join('"' + v.obj + '"'); }); return s; };
  function pendingFiles(texts, extra) {
    const all = texts.join('\n'); const out = [];
    Q.pending.forEach((v, url) => { if (all.includes(url) || (extra && extra.includes(url))) out.push({ path: v.path, b64: v.b64, _url: url }); });
    return out;
  }

  /* ---------- lưu & triển khai ---------- */
  // changes: [{path, data}|{path, text}|{path, delete:true}]
  Q.save = async (message, changes, opt = {}) => {
    const files = [];
    const texts = [];
    for (const c of changes) {
      const f = { path: c.path };
      if (c.delete) f.delete = true;
      else { f.content = c.text != null ? c.text : Q.jtext(c.data); texts.push(f.content); }
      if (!opt.force) f.expect = S.files[c.path] ? S.files[c.path].sha : null;
      files.push(f);
    }
    const imgs = pendingFiles(texts, opt.images);
    files.push(...imgs.map((x) => ({ path: x.path, b64: x.b64 })));
    deploy.set('saving', 'Đang lưu…');
    let r;
    try {
      r = await api('commit', { body: { message, base: S.head, files } });
    } catch (e) {
      deploy.set('failure', 'Lưu thất bại');
      if (e.status === 409) {
        toast('Không lưu được: dữ liệu đã thay đổi', 'Có thay đổi khác vừa được lưu (ở thiết bị/người khác). Bấm “Tải lại dữ liệu” rồi sửa lại.', 'err', 0, [{ t: 'Tải lại dữ liệu', fn: () => Q.reload().then(() => Q.render()) }]);
      } else toast('Lưu thất bại', e.message, 'err', 0);
      note('Lưu thất bại: ' + message, e.message, 'err');
      throw e;
    }
    S.head = r.sha;
    for (const c of changes) {
      if (c.delete) delete S.files[c.path];
      else S.files[c.path] = { sha: (r.shas && r.shas[c.path]) || null, text: c.text != null ? c.text : Q.jtext(c.data) };
    }
    imgs.forEach((x) => { const p = Q.pending.get(x._url); if (p) { Q.pending.delete(x._url); Q.media && Q.media.push({ path: x.path, url: x._url, size: p.size }); } });
    deploy.track(r.sha, message);
    note('Đã lưu: ' + message, 'Đang triển khai lên website…', 'ok');
    toast('Đã lưu dữ liệu', 'Website đang được dựng lại, thường mất 1–2 phút. Theo dõi trạng thái ở góc trên.', 'ok');
    return r;
  };

  const deploy = Q.deploy = {
    el: null, sha: '', t: null, start: 0, msg: '',
    set(state, text) {
      const el = $('#deploy'); if (!el) return;
      el.className = 'deploy ' + state; el.querySelector('span').textContent = text; el.title = text + (this.msg ? ' · ' + this.msg : '');
    },
    track(sha, msg) {
      this.sha = sha; this.msg = msg || ''; this.start = Date.now();
      sessionStorage.setItem('qt_deploy', JSON.stringify({ sha, msg, start: this.start }));
      this.set('saved', 'Đã lưu dữ liệu');
      clearTimeout(this.t); this.t = setTimeout(() => this.poll(), 6000);
    },
    async poll() {
      if (!this.sha) return;
      let d;
      try { d = await api('status?sha=' + this.sha); } catch (e) { this.t = setTimeout(() => this.poll(), 15000); return; }
      const mins = (Date.now() - this.start) / 60000;
      if (d.state === 'success') {
        this.set('success', 'Triển khai thành công');
        sessionStorage.removeItem('qt_deploy'); S.live_sha = this.sha;
        toast('Website đã cập nhật', (this.msg ? '“' + this.msg + '” ' : '') + 'đã hiển thị trên website.', 'ok');
        note('Triển khai thành công', this.msg, 'ok'); this.sha = ''; Q.emit('deployed');
        return;
      }
      if (d.state === 'failure') {
        this.set('failure', 'Triển khai thất bại');
        const c = (d.checks || []).find((x) => /cloudflare|pages/i.test(x.name || ''));
        toast('Triển khai thất bại', 'Dữ liệu đã lưu nhưng website chưa dựng lại được. Website vẫn chạy bản trước. Bấm xem chi tiết lỗi trên Cloudflare.', 'err', 0, c && c.url ? [{ t: 'Xem chi tiết', fn: () => window.open(c.url, '_blank') }] : []);
        note('Triển khai thất bại', this.msg, 'err'); sessionStorage.removeItem('qt_deploy'); this.sha = '';
        return;
      }
      if (mins > 10) {
        this.set('building', 'Chưa xác nhận triển khai');
        note('Chưa xác nhận được triển khai sau 10 phút', 'Kiểm tra trang Deployments trên Cloudflare Pages.', 'warn');
        sessionStorage.removeItem('qt_deploy'); this.sha = '';
        return;
      }
      this.set('building', d.state === 'built' ? 'Đang phát hành…' : 'Đang triển khai…');
      this.t = setTimeout(() => this.poll(), 8000);
    },
    resume() {
      try {
        const x = JSON.parse(sessionStorage.getItem('qt_deploy') || 'null');
        if (x && x.sha && Date.now() - x.start < 15 * 60000) { this.sha = x.sha; this.msg = x.msg; this.start = x.start; this.set('building', 'Đang triển khai…'); this.poll(); return true; }
      } catch (e) { /* bỏ qua */ }
      return false;
    },
    async idle() {
      if (this.resume()) return;
      if (S.live_sha && S.head && S.live_sha === S.head) this.set('success', 'Website đã cập nhật mới nhất');
      else if (!S.live_sha) this.set('', 'Sẵn sàng');
      else { this.sha = S.head; this.start = Date.now() - 60000; this.msg = 'Thay đổi gần nhất'; this.set('building', 'Đang triển khai…'); this.poll(); }
    },
  };

  /* ---------- thông báo ---------- */
  function toast(title, text, type = 'info', ms = 4500, actions = []) {
    const el = Q.h(`<div class="toast ${type}"><div><b>${Q.esc(title)}</b>${text ? `<small>${Q.esc(text)}</small>` : ''}<div class="inline" style="margin-top:6px"></div></div><button class="x" aria-label="Đóng">×</button></div>`);
    const box = el.querySelector('.inline');
    if (!actions.length) box.remove();
    actions.forEach((a) => { const b = Q.h(`<button class="btn btn-xs">${Q.esc(a.t)}</button>`); b.onclick = () => { a.fn(); el.remove(); }; box.appendChild(b); });
    el.querySelector('.x').onclick = () => el.remove();
    $('#toasts').appendChild(el);
    if (ms) setTimeout(() => el.remove(), ms);
  }
  Q.toast = toast;
  const notes = [];
  function note(title, text, type = 'info') {
    notes.unshift({ title, text, type, time: new Date().toISOString() });
    notes.splice(30);
    $('#bellDot').hidden = false;
    renderNotes();
  }
  Q.note = note;
  function renderNotes() {
    const warn = Q.qualityIssues ? Q.qualityIssues() : [];
    const items = notes.map((n) => `<div class="note-i ${n.type}"><i></i><div><b>${Q.esc(n.title)}</b><small>${Q.esc(n.text || '')} · ${Q.ago(n.time)}</small></div></div>`).join('');
    const w = warn.length ? `<div class="note-i warn"><i></i><div><b>${warn.length} mục nội dung cần bổ sung</b><small><a href="#/">Xem ở Tổng quan</a></small></div></div>` : '';
    $('#notes').innerHTML = (items || w ? items + w : '<div class="empty">Chưa có thông báo mới.</div>');
  }

  /* ---------- hộp thoại ---------- */
  Q.modal = (opt) => {
    const el = Q.h(`<div class="modal-bg"><div class="modal ${opt.size || ''}" role="dialog" aria-modal="true"><div class="modal-h"><h2>${Q.esc(opt.title || '')}</h2>${opt.head || ''}<button class="icon-btn x" aria-label="Đóng">${Q.svg('x')}</button></div><div class="modal-b"></div>${opt.foot === false ? '' : '<div class="modal-f"></div>'}</div></div>`);
    const body = el.querySelector('.modal-b');
    if (typeof opt.body === 'string') body.innerHTML = opt.body; else if (opt.body) body.appendChild(opt.body);
    paintIcons(body);
    const close = (v) => { el.remove(); document.removeEventListener('keydown', onKey); opt.onClose && opt.onClose(v); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    el.querySelector('.x').onclick = () => close();
    el.addEventListener('mousedown', (e) => { if (e.target === el && !opt.sticky) close(); });
    const f = el.querySelector('.modal-f');
    (opt.buttons || []).forEach((b) => {
      const bt = Q.h(`<button class="btn ${b.cls || ''}">${b.icon ? Q.ic(b.icon) : ''}${Q.esc(b.t)}</button>`);
      bt.onclick = async () => { if (b.fn) { const r = await b.fn(el, bt); if (r === false) return; } close(b.v); };
      f.appendChild(bt);
    });
    $('#modals').appendChild(el);
    const first = el.querySelector('input,select,textarea'); if (first) setTimeout(() => first.focus(), 30);
    return { el, body, close };
  };
  Q.confirm = (title, text, okText = 'Đồng ý', danger = false) => new Promise((res) => {
    Q.modal({ title, body: `<p style="margin:0">${text}</p>`, onClose: (v) => res(v === true), buttons: [{ t: 'Huỷ', v: false }, { t: okText, cls: danger ? 'btn-danger solid' : 'btn-primary', v: true }] });
  });
  Q.prompt = (title, label, value = '', hint = '') => new Promise((res) => {
    let val = null;
    const m = Q.modal({ title, body: `<div class="fld"><label>${Q.esc(label)}</label><input type="text" value="${Q.esc(value)}"><div class="hint">${hint}</div></div>`, onClose: () => res(val),
      buttons: [{ t: 'Huỷ' }, { t: 'Đồng ý', cls: 'btn-primary', fn: (el) => { val = el.querySelector('input').value; } }] });
    m.el.querySelector('input').addEventListener('keydown', (e) => { if (e.key === 'Enter') { val = e.target.value; m.close(); } });
  });

  /* ---------- trạng thái "chưa lưu" ---------- */
  let dirty = false;
  Q.setDirty = (v) => { dirty = !!v; $$('[data-dirty-flag]').forEach((e) => { e.hidden = !dirty; }); };
  Q.isDirty = () => dirty;
  window.addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- điều hướng ---------- */
  const routes = [];
  Q.route = (pattern, fn, meta = {}) => routes.push({ re: new RegExp('^' + pattern.replace(/:\w+/g, '([^/]+)') + '$'), fn, meta });
  let curHash = location.hash, curRoute = null;
  Q.go = (h) => { location.hash = h; };
  Q.render = () => {
    const raw = (location.hash || '#/').replace(/^#\/?/, ''); const qi = raw.indexOf('?'); Q.query = new URLSearchParams(qi >= 0 ? raw.slice(qi + 1) : ''); const h = decodeURIComponent(qi >= 0 ? raw.slice(0, qi) : raw);
    for (const r of routes) {
      const m = h.match(r.re);
      if (m) {
        curRoute = r;
        Q.setDirty(false);
        $$('#nav a').forEach((a) => a.classList.toggle('on', a.dataset.nav === (r.meta.nav || '')));
        const v = $('#view'); v.innerHTML = '';
        Q.crumbs([]);
        try { r.fn(v, ...m.slice(1)); } catch (e) { console.error(e); v.innerHTML = `<div class="card card-b note err">Lỗi hiển thị: ${Q.esc(e.message)}</div>`; }
        paintIcons(v);
        document.body.classList.remove('menu-open');
        window.scrollTo(0, 0);
        return;
      }
    }
    $('#view').innerHTML = '<div class="card empty">Không tìm thấy trang quản trị này. <a href="#/">Về Tổng quan</a></div>';
  };
  window.addEventListener('hashchange', () => {
    if (dirty && location.hash !== curHash) {
      if (!window.confirm('Có thay đổi chưa lưu. Rời trang này và bỏ các thay đổi?')) { history.replaceState(null, '', curHash || '#/'); return; }
    }
    curHash = location.hash; Q.render();
  });
  Q.crumbs = (items) => {
    const all = [['#/', 'Tổng quan']].concat(items);
    $('#crumbs').innerHTML = all.map(([h, t], i) => (i < all.length - 1 && h ? `<a href="${h}">${Q.esc(t)}</a>` : `<span>${Q.esc(t)}</span>`)).join('');
    document.title = (items.length ? items[items.length - 1][1] + ' · ' : '') + 'Viettech Admin';
  };

  /* ---------- menu trái ---------- */
  const NAV = [
    ['Tổng quan'],
    ['', 'dashboard', 'Tổng quan', 'dashboard'],
    ['Nội dung website'],
    ['san-pham', 'box', 'Sản phẩm', 'products', () => Object.keys(S.products).length],
    ['danh-muc', 'tree', 'Danh mục', 'categories', () => (S.cats.items || []).length],
    ['tin-tuc', 'news', 'Tin tức', 'posts', () => Object.keys(S.posts).length],
    ['hoi-dap', 'help', 'Câu hỏi thường gặp', 'faq'],
    ['thu-vien-anh', 'image', 'Thư viện ảnh', 'media'],
    ['Giao diện'],
    ['giao-dien', 'palette', 'Giao diện website', 'appearance'],
    ['Hệ thống'],
    ['lich-su', 'history', 'Lịch sử & khôi phục', 'history'],
    ['thung-rac', 'trash', 'Thùng rác', 'trash', () => Object.keys(S.trash).length || ''],
    ['seo', 'seo', 'SEO', 'seo', null, 'GĐ 2'],
    ['phan-quyen', 'shield', 'Phân quyền & nhật ký', 'roles', null, 'GĐ 2'],
    ['Bán hàng'],
    ['don-hang', 'cart', 'Đơn hàng', 'orders', null, 'GĐ 3'],
    ['tu-van', 'lead', 'Yêu cầu tư vấn', 'leads', null, 'GĐ 3'],
  ];
  function renderNav() {
    $('#nav').innerHTML = NAV.map((n) => (n.length === 1 ? `<h6>${n[0]}</h6>` : `<a href="#/${n[0]}" data-nav="${n[3]}" title="${n[2]}">${Q.ic(n[1])}<span class="t">${n[2]}</span>${n[5] ? `<span class="tag">${n[5]}</span>` : (n[4] ? `<span class="cnt">${n[4]()}</span>` : '')}</a>`)).join('');
    if (curRoute) $$('#nav a').forEach((a) => a.classList.toggle('on', a.dataset.nav === (curRoute.meta.nav || '')));
  }
  Q.on('data', renderNav);

  /* ---------- tìm kiếm chung ---------- */
  function gsearch() {
    const inp = $('#gq'), box = $('#gsRes');
    const run = () => {
      const q = Q.slugify(inp.value).replace(/-/g, ' ').trim();
      if (q.length < 2) { box.hidden = true; return; }
      const has = (s) => Q.slugify(s).replace(/-/g, ' ').includes(q);
      const r = [];
      Q.productList().forEach((p) => { if (has(p.name + ' ' + p.model + ' ' + (p.sku || ''))) r.push(`<a href="#/san-pham/${encodeURIComponent(p.id)}"><img src="${Q.esc(Q.src(p.image))}" alt="" onerror="this.style.visibility='hidden'">${Q.esc(p.name)}<small>Sản phẩm · ${Q.vnd(p.price)}</small></a>`); });
      Q.postList().forEach((p) => { if (has(p.title)) r.push(`<a href="#/tin-tuc/${encodeURIComponent(p._file)}">${Q.ic('news')}${Q.esc(p.title)}<small>Bài viết</small></a>`); });
      (S.cats.items || []).forEach((c) => { if (has(c.name)) r.push(`<a href="#/danh-muc/${encodeURIComponent(c.id)}">${Q.ic('tree')}${Q.esc(c.name)}<small>Danh mục</small></a>`); });
      box.innerHTML = r.slice(0, 12).join('') || '<div class="empty">Không tìm thấy kết quả.</div>';
      box.hidden = false;
    };
    inp.addEventListener('input', Q.debounce(run, 150));
    inp.addEventListener('focus', run);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const a = box.querySelector('a'); if (a) { location.hash = a.getAttribute('href'); box.hidden = true; inp.blur(); } } if (e.key === 'Escape') { box.hidden = true; inp.blur(); } });
    document.addEventListener('click', (e) => { if (!e.target.closest('.gsearch')) box.hidden = true; else if (e.target.closest('.gs-res a')) { box.hidden = true; inp.value = ''; } });
  }

  /* ---------- đăng nhập ---------- */
  function showLogin(msg) {
    $('#app').hidden = true; const lg = $('#login'); lg.hidden = false;
    lg.querySelector('.login-err').textContent = msg || '';
    setTimeout(() => $('#lg-u').focus(), 30);
  }
  function bindLogin() {
    const f = $('#login form');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = f.querySelector('button'), er = f.querySelector('.login-err');
      er.textContent = ''; btn.disabled = true; btn.textContent = 'Đang đăng nhập…';
      try {
        await api('login', { body: { username: f.username.value.trim(), password: f.password.value } });
        f.password.value = '';
        await start();
      } catch (e2) { er.textContent = e2.message; }
      btn.disabled = false; btn.textContent = 'Đăng nhập';
    });
  }

  async function start() {
    const me = await api('me');
    S.me = me;
    $('#login').hidden = true; $('#app').hidden = false;
    $('#acctName').textContent = me.user; $('#acctName2').textContent = me.user; $('#avatar').textContent = (me.user || 'A').slice(0, 1);
    $('#acctBranch').textContent = me.production ? 'Website chính (nhánh main)' : 'Bản thử nghiệm · nhánh ' + me.branch;
    const env = $('#envBar');
    env.hidden = false;
    if (me.production) { env.className = 'env-bar prod'; env.innerHTML = '<b>Đang quản trị WEBSITE CHÍNH.</b> Mọi thay đổi khi lưu sẽ hiển thị trên dinhvitoancau.net sau 1–2 phút.'; }
    else { env.className = 'env-bar'; env.innerHTML = `<b>Bản thử nghiệm</b> (nhánh <code>${Q.esc(me.branch)}</code>): thay đổi chỉ áp dụng cho bản thử nghiệm này, <b>không ảnh hưởng website chính</b>.`; }
    $('#lnkTest').href = me.production ? '#/' : location.origin + '/';
    if (me.production) { $('#lnkTest').querySelector('.hide-m').textContent = 'Xem trước thay đổi'; $('#lnkTest').removeAttribute('target'); $('#lnkTest').onclick = (e) => { e.preventDefault(); Q.preview && Q.preview.open('/'); }; }
    $('#view').innerHTML = '<div class="loading">Đang tải dữ liệu website…</div>';
    try { await loadAll(); } catch (e) { $('#view').innerHTML = `<div class="card card-b note err">Không tải được dữ liệu: ${Q.esc(e.message)}</div>`; throw e; }
    renderNotes();
    deploy.idle();
    Q.render();
  }

  Q.boot = () => {
    paintIcons();
    bindLogin();
    gsearch();
    renderNav();
    if (localStorage.getItem('qt_collapsed') === '1') document.body.classList.add('collapsed');
    $('#btnCollapse').onclick = () => { document.body.classList.toggle('collapsed'); localStorage.setItem('qt_collapsed', document.body.classList.contains('collapsed') ? '1' : '0'); };
    $('#btnMenu').onclick = () => document.body.classList.add('menu-open');
    $('#sideBackdrop').onclick = () => document.body.classList.remove('menu-open');
    const ddToggle = (btn, menu) => { $(btn).onclick = (e) => { e.stopPropagation(); const m = $(menu); const was = m.hidden; $$('.dd-menu').forEach((x) => { x.hidden = true; }); m.hidden = !was; if (menu === '#notes') { $('#bellDot').hidden = true; renderNotes(); } }; };
    ddToggle('#btnAcct', '#acctMenu'); ddToggle('#btnBell', '#notes');
    document.addEventListener('click', (e) => { if (!e.target.closest('.dd-wrap')) $$('.dd-menu').forEach((x) => { x.hidden = true; }); });
    $('#btnLogout').onclick = async () => { if (dirty && !window.confirm('Có thay đổi chưa lưu. Vẫn đăng xuất?')) return; dirty = false; await api('logout', { body: {} }).catch(() => {}); location.reload(); };
    start().catch((e) => { if (e.status === 401) showLogin(''); else if (e.status === 503) showLogin(e.message); else if (!$('#login').hidden) { /* đang ở màn đăng nhập */ } else console.error(e); });
  };

  /* ---------- widget dùng chung cho biểu mẫu ---------- */
  Q.sw = (checked, attrs = '') => `<label class="sw"><input type="checkbox" ${checked ? 'checked' : ''} ${attrs}><span></span></label>`;
  // danh sách lặp có kéo thả: fields = [{k, ph, type:'text'|'textarea'|'select', opts}]
  Q.rowsEditor = (container, items, fields, onChange, opt = {}) => {
    const wrap = Q.h('<div><div class="rows"></div><button type="button" class="btn btn-sm" style="margin-top:8px">' + Q.svg('plus').replace('<svg', '<svg width="16" height="16"') + ' ' + Q.esc(opt.addText || 'Thêm dòng') + '</button></div>');
    const list = wrap.querySelector('.rows');
    const isStr = fields.length === 1 && fields[0].k === '_';
    const draw = () => {
      list.innerHTML = '';
      items.forEach((it, i) => {
        const row = Q.h('<div class="row-i"><span class="grip" title="Kéo để sắp xếp">⋮⋮</span><div class="grow"></div><button type="button" class="btn btn-xs btn-danger x" title="Xoá dòng">×</button></div>');
        const g = row.querySelector('.grow');
        fields.forEach((f) => {
          const v = isStr ? it : (it[f.k] == null ? '' : it[f.k]);
          let el;
          if (f.type === 'textarea') el = Q.h(`<textarea placeholder="${Q.esc(f.ph || '')}">${Q.esc(v)}</textarea>`);
          else if (f.type === 'select') el = Q.h(`<select>${f.opts.map(([a, b]) => `<option value="${Q.esc(a)}" ${String(v) === String(a) ? 'selected' : ''}>${Q.esc(b)}</option>`).join('')}</select>`);
          else if (f.type === 'check') el = Q.h(`<label class="check" style="height:34px"><input type="checkbox" ${v !== false ? 'checked' : ''}> ${Q.esc(f.ph || 'Bật')}</label>`);
          else if (f.type === 'image') {
            el = Q.h('<div class="inline" style="flex-wrap:nowrap"><img style="width:34px;height:34px;object-fit:contain;border:1px solid var(--line);border-radius:6px;background:#fff" alt=""><input type="text" placeholder="Đường dẫn ảnh"><button type="button" class="btn btn-xs">Chọn</button></div>');
            const im = el.querySelector('img'), ti = el.querySelector('input');
            ti.value = v; im.src = Q.src(v) || 'data:,';
            ti.oninput = () => { it[f.k] = ti.value; im.src = Q.src(ti.value) || 'data:,'; onChange(); };
            el.querySelector('button').onclick = async () => { const u = await Q.pickImage({ folder: opt.folder }); if (u) { ti.value = u[0]; it[f.k] = u[0]; im.src = Q.src(u[0]); onChange(); } };
            g.appendChild(el); return;
          } else el = Q.h(`<input type="text" placeholder="${Q.esc(f.ph || '')}" value="${Q.esc(v)}">`);
          if (f.w) el.style.gridColumn = 'span ' + f.w;
          const inp = el.matches('label') ? el.querySelector('input') : el;
          inp.addEventListener('input', () => {
            const val = f.type === 'check' ? inp.checked : inp.value;
            if (isStr) items[i] = val; else it[f.k] = val;
            onChange();
          });
          inp.addEventListener('change', () => { if (f.type === 'check') { it[f.k] = inp.checked; onChange(); } });
          g.appendChild(el);
        });
        row.querySelector('.x').onclick = () => { items.splice(i, 1); draw(); onChange(); };
        list.appendChild(row);
      });
    };
    draw();
    Sortable.create(list, { handle: '.grip', animation: 150, onEnd: (e) => { const [m] = items.splice(e.oldIndex, 1); items.splice(e.newIndex, 0, m); draw(); onChange(); } });
    wrap.querySelector(':scope > button').onclick = () => { items.push(isStr ? '' : Object.fromEntries(fields.map((f) => [f.k, f.type === 'check' ? true : '']))); draw(); onChange(); const ins = list.querySelectorAll('input,textarea'); if (ins.length) ins[ins.length - fields.length]?.focus(); };
    container.appendChild(wrap);
    return { redraw: draw };
  };

  // ô chọn 1 ảnh
  Q.imageField = (container, value, onChange, opt = {}) => {
    const el = Q.h(`<div class="img-field"><div class="img-box ${opt.wide ? 'wide' : ''}"></div><div class="inline"><button type="button" class="btn btn-sm" data-a="pick">${Q.svg('image').replace('<svg', '<svg width="16" height="16"')} Chọn ảnh</button><button type="button" class="btn btn-sm btn-ghost" data-a="clear">Bỏ ảnh</button><div class="hint" style="width:100%"></div></div></div>`);
    let v = value || '';
    const draw = () => {
      el.querySelector('.img-box').innerHTML = v ? `<img src="${Q.esc(Q.src(v))}" alt="">` : (opt.empty || 'Chưa có ảnh');
      el.querySelector('.hint').textContent = v ? v + (Q.pending.has(v) ? ' (ảnh mới, sẽ tải lên khi lưu)' : '') : (opt.hint || '');
      el.querySelector('[data-a=clear]').hidden = !v;
    };
    el.querySelector('[data-a=pick]').onclick = async () => { const u = await Q.pickImage({ folder: opt.folder }); if (u) { v = u[0]; draw(); onChange(v); } };
    el.querySelector('[data-a=clear]').onclick = () => { v = ''; draw(); onChange(v); };
    draw();
    container.appendChild(el);
    return { set: (x) => { v = x || ''; draw(); } };
  };
  // album nhiều ảnh, kéo thả sắp xếp
  Q.galleryField = (container, arr, onChange, opt = {}) => {
    const el = Q.h('<div class="gal"></div>');
    const draw = () => {
      el.innerHTML = '';
      arr.forEach((u, i) => {
        const it = Q.h(`<div class="gal-i" title="${Q.esc(u)}"><img src="${Q.esc(Q.src(u))}" alt=""><span class="n">${i + 1}</span><button type="button" class="x" aria-label="Bỏ ảnh">×</button></div>`);
        it.querySelector('.x').onclick = () => { arr.splice(i, 1); draw(); onChange(); };
        el.appendChild(it);
      });
      const add = Q.h('<div class="gal-add">+ Thêm ảnh<br><small>(chọn nhiều)</small></div>');
      add.onclick = async () => { const us = await Q.pickImage({ multi: true, folder: opt.folder }); if (us) { arr.push(...us); draw(); onChange(); } };
      el.appendChild(add);
    };
    draw();
    Sortable.create(el, { animation: 150, filter: '.gal-add', onMove: (e) => !e.related.classList.contains('gal-add'), onEnd: (e) => { const [m] = arr.splice(e.oldIndex, 1); arr.splice(e.newIndex, 0, m); draw(); onChange(); } });
    container.appendChild(el);
  };

  /* ---------- thư viện ảnh (dùng chung) ---------- */
  Q.media = null;
  Q.loadMedia = async (force) => {
    if (Q.media && !force) return Q.media;
    const d = await api('media');
    Q.media = d.items;
    return Q.media;
  };
  Q.usage = () => {
    const txt = {};
    for (const [p, f] of Object.entries(S.files)) txt[p] = f.text;
    return (url) => Object.keys(txt).filter((p) => txt[p].includes(url));
  };
  Q.pickImage = (opt = {}) => new Promise((resolve) => {
    let chosen = [];
    const body = Q.h(`<div><div class="seg" style="margin-bottom:12px"><button class="on" data-t="lib">Thư viện ảnh</button><button data-t="up">Tải ảnh từ máy</button></div>
      <div data-p="lib"><div class="inline" style="margin-bottom:10px"><input class="inp search" placeholder="Tìm theo tên ảnh…"><select class="sel"><option value="">Tất cả thư mục</option><option value="/uploads/admin/">Ảnh tải lên từ Admin</option><option value="/sp/">Sản phẩm</option><option value="mo-ta">Ảnh mô tả sản phẩm</option><option value="tin-tuc">Tin tức</option><option value="banner">Banner</option><option value="logo">Logo</option></select><span class="muted small" data-c></span></div><div class="media-grid"><div class="loading">Đang tải thư viện…</div></div></div>
      <div data-p="up" hidden><label class="drop" style="display:block;cursor:pointer"><input type="file" accept="image/*" ${opt.multi ? 'multiple' : ''} hidden><b>Kéo thả ảnh vào đây hoặc bấm để chọn</b><br><small>Ảnh tự thu nhỏ (tối đa 1600px) và chuyển sang WebP để web tải nhanh.</small></label><div class="media-grid" style="margin-top:12px" data-new></div></div></div>`);
    const lib = body.querySelector('[data-p=lib] .media-grid');
    const m = Q.modal({ title: opt.multi ? 'Chọn ảnh (có thể chọn nhiều)' : 'Chọn ảnh', size: 'lg', body, onClose: (v) => resolve(v === true && chosen.length ? chosen : null),
      buttons: [{ t: 'Huỷ' }, { t: 'Dùng ảnh đã chọn', cls: 'btn-primary', v: true }] });
    const segs = body.querySelectorAll('.seg button');
    segs.forEach((b) => { b.onclick = () => { segs.forEach((x) => x.classList.toggle('on', x === b)); body.querySelectorAll('[data-p]').forEach((p) => { p.hidden = p.dataset.p !== b.dataset.t; }); }; });
    const toggle = (url, el) => {
      if (opt.multi) { const i = chosen.indexOf(url); if (i >= 0) { chosen.splice(i, 1); el.classList.remove('sel'); } else { chosen.push(url); el.classList.add('sel'); } }
      else { chosen = [url]; m.el.querySelectorAll('.m-i').forEach((x) => x.classList.remove('sel')); el.classList.add('sel'); }
    };
    const item = (it) => { const el = Q.h(`<div class="m-i" title="${Q.esc(it.url)}"><div class="th"><img loading="lazy" src="${Q.esc(Q.src(it.url))}" alt=""></div><div class="nm">${Q.esc(it.url.split('/').pop())}</div><span class="ck">✓</span></div>`); el.onclick = () => toggle(it.url, el); el.ondblclick = () => { if (!opt.multi) { chosen = [it.url]; m.close(true); } }; return el; };
    const q = body.querySelector('.search'), sel = body.querySelector('select'), cnt = body.querySelector('[data-c]');
    const drawLib = () => {
      const all = (Q.media || []).concat([...Q.pending.keys()].map((u) => ({ url: u }))).reverse();
      const k = Q.slugify(q.value);
      const list = all.filter((x) => (!k || Q.slugify(x.url).includes(k)) && (!sel.value || x.url.includes(sel.value)));
      lib.innerHTML = ''; list.slice(0, 300).forEach((x) => lib.appendChild(item(x)));
      cnt.textContent = list.length + ' ảnh';
      if (!list.length) lib.innerHTML = '<div class="empty">Không có ảnh phù hợp.</div>';
    };
    q.oninput = Q.debounce(drawLib, 150); sel.onchange = drawLib;
    Q.loadMedia().then(drawLib).catch((e) => { lib.innerHTML = `<div class="note err">${Q.esc(e.message)}</div>`; });
    const fi = body.querySelector('input[type=file]'), drop = body.querySelector('.drop'), nw = body.querySelector('[data-new]');
    const handle = async (files) => {
      for (const f of files) {
        try {
          const r = await Q.processImage(f, { folder: opt.folder });
          const el = item({ url: r.url }); nw.appendChild(el); toggle(r.url, el);
          el.querySelector('.nm').textContent = `${Math.round(r.orig / 1024)}KB → ${Math.round(r.size / 1024)}KB`;
        } catch (e) { toast('Không xử lý được ảnh', e.message, 'err'); }
      }
    };
    fi.onchange = () => handle([...fi.files]);
    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); handle([...e.dataTransfer.files]); });
  });

  // nút "Lưu nháp" cục bộ (trên trình duyệt) cho biểu mẫu dài
  Q.draft = {
    key: (k) => 'qt_draft_' + location.host + '_' + k,
    save(k, data) { try { localStorage.setItem(this.key(k), JSON.stringify({ t: Date.now(), data })); return true; } catch (e) { toast('Không lưu được nháp', 'Bộ nhớ trình duyệt đầy.', 'err'); return false; } },
    get(k) { try { return JSON.parse(localStorage.getItem(this.key(k)) || 'null'); } catch (e) { return null; } },
    drop(k) { localStorage.removeItem(this.key(k)); },
  };

  /* ---------- kiểm tra chất lượng nội dung (dùng cho Tổng quan, thông báo) ---------- */
  Q.qualityIssues = () => {
    const out = [];
    for (const p of Object.values(S.products)) {
      if (!p.image) out.push({ kind: 'img', p });
      if (!p.desc_html && !(p.specs || []).length && !(p.feat || []).length) out.push({ kind: 'spec', p });
    }
    return out;
  };

  return Q;
})();
