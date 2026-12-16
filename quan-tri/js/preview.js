/* VIETTECH ADMIN – Xem trước bằng ĐÚNG mã dựng website (build.py) chạy ngay trong trình duyệt (Pyodide).
   Dữ liệu đang sửa (chưa lưu) được đưa vào bản dựng thử, nên trang xem trước giống hệt website sau khi xuất bản. */
(function (Q) {
  'use strict';
  const PYODIDE_VER = '0.27.7';
  const CDN = 'https://cdn.jsdelivr.net/pyodide/v' + PYODIDE_VER + '/full/';
  let py = null, loading = null, lastBuild = null;

  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Không tải được bộ dựng xem trước (' + src + ').')); document.head.appendChild(s); });
  }
  async function ensure(status) {
    if (py) return py;
    if (!loading) {
      loading = (async () => {
        status('Đang tải bộ dựng website lần đầu (khoảng 10 giây)…');
        if (!window.loadPyodide) await loadScript(CDN + 'pyodide.js');
        py = await window.loadPyodide({ indexURL: CDN });
        return py;
      })();
      loading.catch(() => { loading = null; });
    }
    return loading;
  }

  // overrides: {path: object|string|null(xoá)}
  async function build(overrides, status) {
    const p = await ensure(status);
    status('Đang dựng trang với dữ liệu đang sửa…');
    const FS = p.FS;
    const rm = (d) => { try { p.runPython(`import shutil, os\nif os.path.exists(${JSON.stringify(d)}): shutil.rmtree(${JSON.stringify(d)})`); } catch (e) { /* bỏ qua */ } };
    rm('/site');
    const mk = (d) => { try { FS.mkdirTree(d); } catch (e) { /* có rồi */ } };
    mk('/site/content/products'); mk('/site/content/posts'); mk('/site/assets');
    const code = Q.S.code || {};
    if (!code['build.py']) throw new Error('Thiếu mã dựng website, hãy tải lại trang quản trị.');
    for (const [k, v] of Object.entries(code)) FS.writeFile('/site/' + k, v);
    ['app.js', 'config.js'].forEach((f) => FS.writeFile('/site/assets/' + f, ''));
    if (!code['assets/style.css']) FS.writeFile('/site/assets/style.css', '');
    const files = {};
    for (const [path, f] of Object.entries(Q.S.files)) if (/^content\/(products\/|posts\/)?[^/]+\.json$/.test(path)) files[path] = f.text;
    for (const [path, v] of Object.entries(overrides || {})) {
      if (v === null) delete files[path]; else files[path] = typeof v === 'string' ? v : Q.jtext(v);
    }
    for (const [path, t] of Object.entries(files)) FS.writeFile('/site/' + path, t);
    p.runPython(`
import sys, os, runpy, io, contextlib
for m in ('data', 'art', 'build'):
    sys.modules.pop(m, None)
if '/site' not in sys.path: sys.path.insert(0, '/site')
os.chdir('/site')
sys.argv = ['build.py', 'dist']
os.environ['BUILD_VER'] = 'preview'
with contextlib.redirect_stdout(io.StringIO()):
    runpy.run_path('/site/build.py', run_name='__main__')
`);
    lastBuild = { FS };
    return FS;
  }

  function pageHtml(FS, path) {
    let slug = String(path || '/').split('#')[0].split('?')[0].replace(/^\/+|\/+$/g, '');
    const fn = '/site/dist/' + (slug ? slug + '.html' : 'index.html');
    try { return FS.readFile(fn, { encoding: 'utf8' }); } catch (e) { return null; }
  }
  function prep(html, FS) {
    let dataJs = '';
    try { dataJs = FS.readFile('/site/dist/assets/data.js', { encoding: 'utf8' }); } catch (e) { /* bỏ qua */ }
    let h = html.replace('<head>', `<head><base href="${location.origin}/">`);
    h = h.replace(/<script src="\/assets\/data\.js[^"]*"><\/script>/, () => `<script>${dataJs.replace(/<\/script/gi, '<\\/script')}</script>`);
    h = h.replace(/\?v=preview/g, '?v=' + Date.now().toString(36).slice(-5));
    Q.pending.forEach((v, url) => { h = h.split('"' + url + '"').join('"' + v.obj + '"'); });
    return h;
  }

  // mở cửa sổ xem trước: getOverrides() trả về dữ liệu đang sửa
  Q.preview = {
    open(path, getOverrides) {
      const head = `<div class="seg" style="margin-left:12px"><button class="on" data-d="desktop">${Q.svg('desktop').replace('<svg', '<svg width="15" height="15"')} Máy tính</button><button data-d="tablet">Tablet</button><button data-d="mobile">${Q.svg('mobile').replace('<svg', '<svg width="15" height="15"')} Điện thoại</button></div><span class="muted small" data-st style="margin-left:10px"></span>`;
      const body = Q.h('<div class="pv-frame-wrap"><iframe class="pv-frame" title="Xem trước"></iframe></div>');
      const m = Q.modal({ title: 'Xem trước', size: 'xl', head, body, foot: false });
      m.body.style.padding = '0'; m.body.style.display = 'flex';
      const fr = body.querySelector('iframe'), st = m.el.querySelector('[data-st]');
      let dev = 'desktop', cur = path;
      const W = { desktop: 1366, tablet: 1024, mobile: 390 };
      const fit = () => {
        const w = W[dev], avail = body.clientWidth - 32, k = Math.min(1, avail / w);
        fr.style.width = w + 'px'; fr.style.height = Math.round((body.clientHeight - 32) / k) + 'px'; fr.style.transform = `scale(${k})`;
        fr.style.marginBottom = -Math.round((1 - k) * (body.clientHeight - 32) / k) + 'px';
      };
      m.el.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => { dev = b.dataset.d; m.el.querySelectorAll('[data-d]').forEach((x) => x.classList.toggle('on', x === b)); fit(); }; });
      window.addEventListener('resize', fit);
      const show = (FS, p) => {
        const html = pageHtml(FS, p);
        if (html == null) { Q.toast('Trang này không có trong bản xem trước', p, 'warn'); return; }
        cur = p; fr.srcdoc = prep(html, FS); st.textContent = 'Trang: ' + (p || '/');
      };
      fr.onload = () => {
        const d = fr.contentDocument; if (!d) return;
        d.addEventListener('click', (e) => {
          const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
          const href = a.getAttribute('href') || '';
          if (href.startsWith('#')) return;
          e.preventDefault();
          if (/^\/(?!\/)/.test(href) && lastBuild) show(lastBuild.FS, href);
          else if (/^https?:/.test(href)) window.open(href, '_blank', 'noopener');
        }, true);
        d.querySelectorAll('form').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); Q.toast('Đây là bản xem trước', 'Form không gửi đi trong chế độ xem trước.', 'info'); }));
      };
      fit();
      build(getOverrides ? getOverrides() : {}, (t) => { st.textContent = t; })
        .then((FS) => show(FS, cur))
        .catch((e) => { st.textContent = ''; body.innerHTML = `<div class="card card-b note err" style="margin:20px">Không dựng được bản xem trước: ${Q.esc(e.message)}<br><small>Nếu lỗi do dữ liệu (ví dụ thiếu trường bắt buộc), website thật cũng sẽ lỗi khi xuất bản. Kiểm tra lại các trường vừa sửa.</small></div>`; });
      return m;
    },
  };
})(window.QT);
