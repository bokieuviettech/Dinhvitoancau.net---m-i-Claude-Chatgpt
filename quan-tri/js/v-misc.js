/* VIETTECH ADMIN – Câu hỏi thường gặp, Thư viện ảnh, Lịch sử & khôi phục, Thùng rác, SEO, các mục giai đoạn sau. */
(function (Q) {
  'use strict';
  const S = Q.S;
  const short = (m) => String(m || '').split('\n')[0];
  const label = (p) => {
    let m;
    if ((m = p.match(/^content\/products\/(.+)\.json$/))) { const x = S.products[m[1]]; return 'Sản phẩm: ' + (x ? x.name : m[1]); }
    if ((m = p.match(/^content\/posts\/(.+)\.json$/))) { const x = S.posts[m[1]]; return 'Bài viết: ' + (x ? x.title : m[1]); }
    if ((m = p.match(/^content\/_trash\/products\/(.+)\.json$/))) return 'Thùng rác: ' + m[1];
    if (p === Q.path.site) return 'Cấu hình chung & giao diện';
    if (p === Q.path.cats) return 'Danh mục';
    if (p === Q.path.faq) return 'Câu hỏi thường gặp';
    if (p === Q.path.redirects) return 'Chuyển hướng URL';
    if (p.startsWith('content/uploads/')) return 'Ảnh: ' + p.split('/').pop();
    return p;
  };
  const restorable = (p) => /^content\/.+\.json$/.test(p);

  /* ---------- lịch sử của một tệp (dùng ở sản phẩm, bài viết, giao diện) ---------- */
  Q.fileHistory = (path, title) => {
    const body = Q.h('<div><p class="muted small" style="margin-top:0">Mỗi lần lưu là một phiên bản. Chọn “Khôi phục” để đưa nội dung về đúng phiên bản đó (tạo một lần lưu mới, có thể hoàn tác).</p><div data-l><div class="loading">Đang tải lịch sử…</div></div></div>');
    const m = Q.modal({ title: title || 'Lịch sử thay đổi', size: 'lg', body, buttons: [{ t: 'Đóng' }] });
    const box = body.querySelector('[data-l]');
    Q.api('history?n=30&path=' + encodeURIComponent(path)).then((d) => {
      if (!d.items.length) { box.innerHTML = '<div class="empty">Chưa có phiên bản cũ.</div>'; return; }
      box.innerHTML = `<div class="tbl-wrap"><table class="tb"><thead><tr><th>Thời gian</th><th>Nội dung thay đổi</th><th>Người sửa</th><th></th></tr></thead><tbody>${d.items.map((c, i) => `<tr><td class="nowrap">${Q.fmtDate(c.date)}<br><small class="muted">${Q.ago(c.date)}</small></td><td>${Q.esc(short(c.message))}${i === 0 ? ' <span class="chip ok">Đang dùng</span>' : ''}</td><td>${Q.esc(c.author)}</td><td class="nowrap"><button class="btn btn-xs" data-v="${c.sha}">${Q.ic('eye')}Xem</button> ${i ? `<button class="btn btn-xs btn-primary" data-r="${c.sha}">${Q.ic('restore')}Khôi phục</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
      box.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => viewAt(path, b.dataset.v); });
      box.querySelectorAll('[data-r]').forEach((b) => {
        b.onclick = async () => {
          const c = d.items.find((x) => x.sha === b.dataset.r);
          if (!(await Q.confirm('Khôi phục phiên bản này?', `Nội dung sẽ trở về như lúc <b>${Q.esc(Q.fmtDate(c.date))}</b> (“${Q.esc(short(c.message))}”). Phiên bản hiện tại vẫn nằm trong lịch sử nên có thể quay lại.`, 'Khôi phục'))) return;
          try { await restoreAt(path, c.sha, 'Khôi phục ' + label(path) + ' về bản ' + Q.fmtDate(c.date)); m.close(); } catch (e) { /* đã báo lỗi */ }
        };
      });
    }).catch((e) => { box.innerHTML = `<div class="note err">${Q.esc(e.message)}</div>`; });
  };
  async function viewAt(path, ref) {
    const pre = Q.h('<pre style="max-height:60vh;overflow:auto;background:#F6F8FB;border:1px solid var(--line);border-radius:8px;padding:12px;font-size:12px;white-space:pre-wrap;word-break:break-word">Đang tải…</pre>');
    Q.modal({ title: 'Nội dung ở phiên bản ' + ref.slice(0, 7), size: 'lg', body: pre, buttons: [{ t: 'Đóng' }] });
    try { const d = await Q.api('file?path=' + encodeURIComponent(path) + '&ref=' + ref); pre.textContent = d.text; } catch (e) { pre.textContent = e.message; }
  }
  async function restoreAt(path, ref, msg) {
    const d = await Q.api('file?path=' + encodeURIComponent(path) + '&ref=' + ref);
    try { JSON.parse(d.text); } catch (e) { Q.toast('Không khôi phục được', 'Phiên bản này bị lỗi dữ liệu.', 'err'); throw e; }
    await Q.save(msg, [{ path, text: d.text }]);
    await Q.reload(); Q.setDirty(false); Q.render();
  }

  /* ---------- Câu hỏi thường gặp ---------- */
  Q.route('hoi-dap', (v) => {
    Q.crumbs([['', 'Câu hỏi thường gặp']]);
    const items = Q.clone(S.faq.items || []);
    v.innerHTML = `<div class="page-h"><div><h1>Câu hỏi thường gặp</h1><p>Hiển thị ở trang <b>/hoi-dap</b>, khối “Câu hỏi thường gặp” trên trang chủ (số câu đặt trong Giao diện › Trang chủ) và trang sản phẩm. Kéo ⋮⋮ để đổi thứ tự.</p></div>
      <div class="acts"><button class="btn" data-a="hist">${Q.ic('history')}Lịch sử</button><a class="btn" href="${S.me.production ? 'https://dinhvitoancau.net/hoi-dap' : '/hoi-dap'}" target="_blank" rel="noopener">${Q.ic('ext')}Xem trên web</a></div></div>
      <div class="card"><div class="card-b" data-rows></div></div>
      <div class="savebar" hidden><span class="dirty-dot">Có thay đổi chưa lưu</span><span class="sp"></span><button class="btn btn-sm" data-a="discard">Huỷ thay đổi</button><button class="btn btn-sm" data-a="preview">${Q.ic('eye')}Xem trước</button><button class="btn btn-sm btn-orange" data-a="save">${Q.ic('rocket')}Lưu & xuất bản</button></div>`;
    const bar = v.querySelector('.savebar');
    const dirty = () => { Q.setDirty(true); bar.hidden = false; };
    Q.rowsEditor(v.querySelector('[data-rows]'), items, [{ k: 'q', ph: 'Câu hỏi' }, { k: 'a', type: 'textarea', ph: 'Câu trả lời' }], dirty, { addText: 'Thêm câu hỏi' });
    const clean = () => items.map((x) => ({ q: String(x.q || '').trim(), a: String(x.a || '').trim() })).filter((x) => x.q || x.a);
    v.querySelector('[data-a=hist]').onclick = () => Q.fileHistory(Q.path.faq, 'Phiên bản cũ: Câu hỏi thường gặp');
    v.querySelector('[data-a=discard]').onclick = () => { Q.setDirty(false); Q.render(); };
    v.querySelector('[data-a=preview]').onclick = () => Q.preview.open('/hoi-dap', () => ({ [Q.path.faq]: Q.jtext(Object.assign({}, S.faq, { items: clean() })) }));
    v.querySelector('[data-a=save]').onclick = async (e) => {
      const out = clean();
      const bad = out.findIndex((x) => !x.q || !x.a);
      if (bad >= 0) { Q.toast('Thiếu nội dung', 'Câu số ' + (bad + 1) + ' cần có cả câu hỏi và câu trả lời.', 'err'); return; }
      const data = Object.assign({}, S.faq, { items: out });
      e.currentTarget.disabled = true;
      try { await Q.save('Cập nhật câu hỏi thường gặp', [{ path: Q.path.faq, data }]); S.faq = data; Q.setDirty(false); Q.render(); }
      catch (er) { const b = v.querySelector('[data-a=save]'); if (b) b.disabled = false; }
    };
  }, { nav: 'faq' });

  /* ---------- Thư viện ảnh ---------- */
  Q.route('thu-vien-anh', (v) => {
    Q.crumbs([['', 'Thư viện ảnh']]);
    v.innerHTML = `<div class="page-h"><div><h1>Thư viện ảnh</h1><p>Tất cả ảnh của website. Ảnh tải lên được tự thu nhỏ (tối đa 1600px) và chuyển sang WebP. Chỉ xoá được ảnh không còn dùng ở đâu.</p></div>
      <div class="acts"><label class="btn btn-primary">${Q.ic('upload')}Tải ảnh lên<input type="file" accept="image/*" multiple hidden data-up></label></div></div>
      <div class="card"><div class="toolbar"><input class="inp search" type="search" placeholder="Tìm theo tên ảnh…" data-q>
        <select class="sel" data-f><option value="">Tất cả thư mục</option><option value="/uploads/admin/">Ảnh tải lên từ Admin</option><option value="/sp/">Sản phẩm</option><option value="mo-ta">Ảnh mô tả sản phẩm</option><option value="tin-tuc">Tin tức</option><option value="banner">Banner</option><option value="logo">Logo</option></select>
        <select class="sel" data-u><option value="">Đang dùng & chưa dùng</option><option value="1">Chỉ ảnh đang dùng</option><option value="0">Chỉ ảnh chưa dùng</option></select>
        <span class="muted small" data-c style="margin-left:auto"></span></div>
        <div class="card-b"><div class="media-grid" data-g><div class="loading">Đang tải thư viện…</div></div></div></div>`;
    const g = v.querySelector('[data-g]'), q = v.querySelector('[data-q]'), f = v.querySelector('[data-f]'), u = v.querySelector('[data-u]'), cnt = v.querySelector('[data-c]');
    let uses;
    const codeText = Object.values(S.code || {}).join('\n');
    const usedBy = (url) => { const a = uses(url); if (codeText.includes(url)) a.push('mã giao diện'); return a; };
    const draw = () => {
      uses = Q.usage();
      const k = Q.slugify(q.value);
      const list = (Q.media || []).slice().reverse().filter((x) => (!k || Q.slugify(x.url).includes(k)) && (!f.value || x.url.includes(f.value)))
        .map((x) => Object.assign({ used: usedBy(x.url) }, x))
        .filter((x) => u.value === '' || (u.value === '1') === (x.used.length > 0));
      cnt.textContent = list.length + ' ảnh';
      g.innerHTML = list.length ? '' : '<div class="empty">Không có ảnh phù hợp.</div>';
      list.slice(0, 400).forEach((x) => {
        const el = Q.h(`<div class="m-i" title="${Q.esc(x.url)}"><div class="th"><img loading="lazy" src="${Q.esc(x.url)}" alt=""></div><div class="nm">${Q.esc(x.url.split('/').pop())}<br><small class="muted">${Math.round((x.size || 0) / 1024)}KB · ${x.used.length ? 'đang dùng ' + x.used.length + ' nơi' : '<b>chưa dùng</b>'}</small></div></div>`);
        el.onclick = () => detail(x);
        g.appendChild(el);
      });
      if (list.length > 400) g.appendChild(Q.h(`<div class="empty">Đang hiện 400/${list.length} ảnh, hãy tìm theo tên để thu hẹp.</div>`));
    };
    const detail = (x) => {
      const where = x.used.map((p) => `<li>${Q.esc(label(p))}</li>`).join('');
      Q.modal({ title: x.url.split('/').pop(), body: `<div class="grid g2"><div><img src="${Q.esc(x.url)}" alt="" style="max-width:100%;border:1px solid var(--line);border-radius:8px;background:#fff"></div><div>
        <div class="fld"><label>Đường dẫn ảnh</label><input type="text" readonly value="${Q.esc(x.url)}" onclick="this.select()"></div>
        <p class="small muted">Dung lượng: ${Math.round((x.size || 0) / 1024)}KB</p>
        <b class="small">Đang dùng ở:</b>${where ? `<ul class="small">${where}</ul>` : '<p class="small muted">Không dùng ở đâu, có thể xoá.</p>'}</div></div>`,
      buttons: [{ t: 'Sao chép đường dẫn', fn: () => { navigator.clipboard && navigator.clipboard.writeText(x.url); Q.toast('Đã sao chép', x.url); return false; } },
        { t: 'Xoá ảnh', cls: 'btn-danger', fn: async () => {
          if (x.used.length) { Q.toast('Không xoá được', 'Ảnh đang được dùng ở ' + x.used.length + ' nơi. Gỡ ảnh khỏi các nơi đó trước.', 'err'); return false; }
          if (!(await Q.confirm('Xoá ảnh?', 'Ảnh <b>' + Q.esc(x.url.split('/').pop()) + '</b> sẽ bị xoá khỏi website. Có thể lấy lại trong Lịch sử & khôi phục.', 'Xoá', true))) return false;
          try { await Q.save('Xoá ảnh ' + x.url.split('/').pop(), [{ path: x.path, delete: true }], { force: true }); Q.media = Q.media.filter((y) => y.path !== x.path); draw(); } catch (e) { return false; }
          return true;
        } }, { t: 'Đóng' }] });
    };
    q.oninput = Q.debounce(draw, 150); f.onchange = draw; u.onchange = draw;
    v.querySelector('[data-up]').onchange = async (e) => {
      const files = [...e.target.files]; e.target.value = '';
      if (!files.length) return;
      if (files.length > 40) { Q.toast('Quá nhiều ảnh', 'Mỗi lần tải tối đa 40 ảnh.', 'err'); return; }
      const urls = [];
      for (const fl of files) { try { urls.push((await Q.processImage(fl, { folder: 'thu-vien' })).url); } catch (er) { Q.toast('Bỏ qua ảnh', er.message, 'err'); } }
      if (!urls.length) return;
      try { await Q.save('Tải lên ' + urls.length + ' ảnh vào thư viện', [], { images: urls }); draw(); } catch (er) { /* đã báo lỗi */ }
    };
    Q.loadMedia(true).then(draw).catch((e) => { g.innerHTML = `<div class="note err">${Q.esc(e.message)}</div>`; });
  }, { nav: 'media' });

  /* ---------- Lịch sử & khôi phục ---------- */
  Q.route('lich-su', (v) => {
    Q.crumbs([['', 'Lịch sử & khôi phục']]);
    v.innerHTML = `<div class="page-h"><div><h1>Lịch sử & khôi phục</h1><p>Toàn bộ các lần lưu (từ Admin hoặc do kỹ thuật cập nhật). Bấm một dòng để xem tệp đã đổi và khôi phục về trạng thái <b>trước</b> lần lưu đó.</p></div></div>
      <div class="card"><div class="tbl-wrap"><table class="tb"><thead><tr><th>Thời gian</th><th>Nội dung thay đổi</th><th>Người sửa</th><th></th></tr></thead><tbody><tr><td colspan="4"><div class="loading">Đang tải…</div></td></tr></tbody></table></div></div>`;
    const tb = v.querySelector('tbody');
    Q.api('history?n=50').then((d) => {
      tb.innerHTML = d.items.map((c, i) => `<tr data-s="${c.sha}" style="cursor:pointer"><td class="nowrap">${Q.fmtDate(c.date)}<br><small class="muted">${Q.ago(c.date)}</small></td><td>${Q.esc(short(c.message))}${i === 0 ? ' <span class="chip ok">Mới nhất</span>' : ''}${c.sha === S.live_sha ? ' <span class="chip">Đang chạy trên web</span>' : ''}</td><td>${Q.esc(c.author)}</td><td><button class="btn btn-xs">${Q.ic('eye')}Chi tiết</button></td></tr>`).join('') || '<tr><td colspan="4" class="empty">Chưa có lịch sử.</td></tr>';
      Q.paint && Q.paint(tb);
      tb.querySelectorAll('tr[data-s]').forEach((tr) => { tr.onclick = () => commitDetail(d.items.find((x) => x.sha === tr.dataset.s)); });
    }).catch((e) => { tb.innerHTML = `<tr><td colspan="4"><div class="note err">${Q.esc(e.message)}</div></td></tr>`; });
  }, { nav: 'history' });

  async function commitDetail(c) {
    const body = Q.h(`<div><p style="margin-top:0"><b>${Q.esc(short(c.message))}</b><br><small class="muted">${Q.fmtDate(c.date)} · ${Q.esc(c.author)} · mã ${c.sha.slice(0, 7)}</small></p><div data-l><div class="loading">Đang tải…</div></div></div>`);
    let files = [], parent = null;
    const m = Q.modal({ title: 'Chi tiết lần lưu', size: 'lg', body, buttons: [{ t: 'Đóng' }, { t: 'Hoàn tác toàn bộ lần lưu này', cls: 'btn-danger', fn: async () => {
      const list = files.filter((f) => restorable(f.path));
      if (!list.length || !parent) { Q.toast('Không hoàn tác được', 'Lần lưu này không có dữ liệu nội dung có thể khôi phục.', 'err'); return false; }
      if (!(await Q.confirm('Hoàn tác lần lưu này?', `${list.length} mục nội dung sẽ trở về như <b>trước</b> lần lưu “${Q.esc(short(c.message))}”. Các thay đổi sau đó ở cùng mục cũng sẽ bị ghi đè.`, 'Hoàn tác', true))) return false;
      try { await revert(list, parent, 'Hoàn tác: ' + short(c.message)); return true; } catch (e) { return false; }
    } }] });
    try {
      const d = await Q.api('commit-files?sha=' + c.sha); files = d.files; parent = d.parent;
      const st = { added: 'Thêm mới', removed: 'Đã xoá', modified: 'Sửa', renamed: 'Đổi tên' };
      body.querySelector('[data-l]').innerHTML = `<div class="tbl-wrap"><table class="tb"><thead><tr><th>Mục</th><th>Thay đổi</th><th></th></tr></thead><tbody>${files.map((f, i) => `<tr><td>${Q.esc(label(f.path))}<br><small class="muted">${Q.esc(f.path)}</small></td><td>${st[f.status] || f.status}</td><td class="nowrap">${restorable(f.path) && parent ? `<button class="btn btn-xs" data-r="${i}">${Q.ic('restore')}Về trước lần này</button>` : (f.path.startsWith('content/') ? '' : '<small class="muted">mã nguồn, do kỹ thuật xử lý</small>')}</td></tr>`).join('')}</tbody></table></div>`;
      body.querySelectorAll('[data-r]').forEach((b) => {
        b.onclick = async () => {
          const f = files[+b.dataset.r];
          if (!(await Q.confirm('Khôi phục mục này?', `<b>${Q.esc(label(f.path))}</b> sẽ trở về như trước lần lưu này.`, 'Khôi phục'))) return;
          try { await revert([f], parent, 'Khôi phục ' + label(f.path)); m.close(); } catch (e) { /* đã báo */ }
        };
      });
    } catch (e) { body.querySelector('[data-l]').innerHTML = `<div class="note err">${Q.esc(e.message)}</div>`; }
  }
  async function revert(list, parent, msg) {
    const changes = [];
    for (const f of list) {
      if (f.status === 'added') { if (S.files[f.path]) changes.push({ path: f.path, delete: true }); continue; }
      const src = f.status === 'renamed' && f.prev ? f.prev : f.path;
      const d = await Q.api('file?path=' + encodeURIComponent(src) + '&ref=' + parent);
      changes.push({ path: src, text: d.text });
      if (src !== f.path && S.files[f.path]) changes.push({ path: f.path, delete: true });
    }
    if (!changes.length) { Q.toast('Không có gì để khôi phục', 'Các mục này đã ở trạng thái đó.', 'info'); return; }
    await Q.save(msg.slice(0, 150), changes, { force: true });
    await Q.reload(); Q.render();
  }

  /* ---------- Thùng rác ---------- */
  Q.route('thung-rac', (v) => {
    Q.crumbs([['', 'Thùng rác']]);
    const list = Object.entries(S.trash);
    v.innerHTML = `<div class="page-h"><div><h1>Thùng rác</h1><p>Sản phẩm đã xoá nằm ở đây và không hiện trên website. Có thể khôi phục bất cứ lúc nào.</p></div></div>
      <div class="card"><div class="tbl-wrap"><table class="tb"><thead><tr><th>Ảnh</th><th>Sản phẩm</th><th>Giá</th><th>Ngày xoá</th><th>Thao tác</th></tr></thead><tbody>${list.map(([id, p]) => `<tr><td><img class="thumb" src="${Q.esc(p.image || '')}" alt="" style="width:44px;height:44px;object-fit:contain" onerror="this.style.visibility='hidden'"></td><td><b>${Q.esc(p.name)}</b><br><small class="muted">${Q.esc(p.model || id)}</small></td><td>${Q.vnd(p.price)}</td><td>${Q.fmtDay(p.deleted_at)}</td><td class="nowrap"><button class="btn btn-xs btn-primary" data-r="${Q.esc(id)}">${Q.ic('restore')}Khôi phục</button> <button class="btn btn-xs btn-danger" data-d="${Q.esc(id)}">Xoá vĩnh viễn</button></td></tr>`).join('') || '<tr><td colspan="5" class="empty">Thùng rác trống.</td></tr>'}</tbody></table></div></div>`;
    v.querySelectorAll('[data-r]').forEach((b) => {
      b.onclick = async () => {
        const id = b.dataset.r; const p = Q.clone(S.trash[id]);
        let nid = id;
        if (S.products[id]) { nid = await Q.prompt('Mã sản phẩm đã tồn tại', 'Nhập mã mới cho sản phẩm khôi phục', id + '-2'); nid = Q.slugify(nid || ''); if (!nid || S.products[nid]) { Q.toast('Không khôi phục được', 'Mã sản phẩm trống hoặc bị trùng.', 'err'); return; } }
        delete p.deleted_at; p.id = nid; p.hidden = true;
        const own = Q.slugOwner(p.slug, p); if (own) p.slug = p.slug + '-' + Q.rand(3);
        try {
          await Q.save('Khôi phục sản phẩm ' + p.name, [{ path: Q.path.product(nid), data: p }, { path: Q.path.trash(id), delete: true }]);
          S.products[nid] = p; delete S.trash[id]; Q.emit('data');
          Q.toast('Đã khôi phục', 'Sản phẩm đang ở trạng thái ẩn, hãy kiểm tra rồi bật hiển thị.', 'ok');
          Q.go('#/san-pham/' + encodeURIComponent(nid));
        } catch (e) { /* đã báo */ }
      };
    });
    v.querySelectorAll('[data-d]').forEach((b) => {
      b.onclick = async () => {
        const id = b.dataset.d;
        if (!(await Q.confirm('Xoá vĩnh viễn?', `Sản phẩm <b>${Q.esc(S.trash[id].name)}</b> sẽ bị xoá khỏi thùng rác. Kỹ thuật vẫn có thể lấy lại từ lịch sử nếu cần.`, 'Xoá vĩnh viễn', true))) return;
        try { await Q.save('Xoá vĩnh viễn sản phẩm ' + S.trash[id].name, [{ path: Q.path.trash(id), delete: true }]); delete S.trash[id]; Q.emit('data'); Q.render(); } catch (e) { /* đã báo */ }
      };
    });
  }, { nav: 'trash' });

  /* ---------- SEO (giai đoạn 2) – hiện có danh sách chuyển hướng ---------- */
  const phase = (v, ic, title, gd, intro, items, extra = '') => {
    v.innerHTML = `<div class="page-h"><div><h1>${title}</h1></div><span class="chip">${gd}</span></div>
      <div class="card"><div class="phase"><div><div class="big">${Q.ic(ic)}</div><h2 style="margin:0 0 6px">${title} thuộc ${gd}</h2><p class="muted" style="max-width:640px;margin:0 auto">${intro}</p><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></div></div></div>${extra}`;
  };
  Q.route('seo', (v) => {
    Q.crumbs([['', 'SEO']]);
    const r = S.redirects.items || [];
    phase(v, 'seo', 'Trung tâm SEO', 'Giai đoạn 2',
      'Ở giai đoạn 1, SEO đã quản lý được ngay trong từng sản phẩm, bài viết, danh mục (tab SEO): tiêu đề, mô tả, đường dẫn, ảnh chia sẻ, xem trước Google, cảnh báo trùng URL; sitemap.xml và robots.txt tự cập nhật mỗi lần lưu; đổi đường dẫn tự tạo chuyển hướng 301.',
      ['Bảng tổng hợp lỗi SEO toàn website (thiếu tiêu đề, mô tả, ảnh ALT, trùng tiêu đề)', 'Quản lý chuyển hướng 301 bằng tay', 'Cấu hình schema, Open Graph mặc định, mã xác minh Google', 'Theo dõi trang 404'],
      `<div class="card"><div class="card-h"><h2>Chuyển hướng 301 đang có (${r.length})</h2></div><div class="tbl-wrap"><table class="tb"><thead><tr><th>Đường dẫn cũ</th><th>Chuyển tới</th><th>Ngày tạo</th></tr></thead><tbody>${r.map((x) => `<tr><td>${Q.esc(x.from)}</td><td>${Q.esc(x.to)}</td><td>${Q.fmtDay(x.date)}</td></tr>`).join('') || '<tr><td colspan="3" class="empty">Chưa có. Khi đổi đường dẫn sản phẩm/bài viết/danh mục, chuyển hướng sẽ tự xuất hiện ở đây.</td></tr>'}</tbody></table></div></div>`);
  }, { nav: 'seo' });
  Q.route('phan-quyen', (v) => {
    Q.crumbs([['', 'Phân quyền & nhật ký']]);
    phase(v, 'shield', 'Phân quyền & nhật ký', 'Giai đoạn 2',
      'Hiện tại Admin có 1 tài khoản quản trị (đăng nhập bằng tên & mật khẩu lưu bí mật trên Cloudflare). Mọi lần lưu đều được ghi lại kèm tên người sửa, xem ở mục <a href="#/lich-su">Lịch sử & khôi phục</a>.',
      ['Nhiều tài khoản: Quản trị viên, Biên tập nội dung, Quản lý sản phẩm, Nhân viên bán hàng', 'Kiểm tra quyền ở máy chủ cho từng thao tác', 'Nhật ký đăng nhập & thao tác', 'Đổi mật khẩu từng tài khoản trong Admin']);
  }, { nav: 'roles' });
  const backend = 'Đề xuất: lưu dữ liệu khách hàng trong <b>Cloudflare D1</b> (cơ sở dữ liệu riêng, miễn phí ở mức sử dụng hiện tại, không nằm trong GitHub công khai), ghi qua một Pages Function có chống spam; chỉ người đăng nhập Admin mới đọc được.';
  Q.route('don-hang', (v) => {
    Q.crumbs([['', 'Đơn hàng']]);
    phase(v, 'cart', 'Đơn hàng', 'Giai đoạn 3', 'Website hiện chưa nhận đơn hàng trực tuyến (khách gọi hotline/Zalo), nên chưa có dữ liệu đơn hàng thật để hiển thị. ' + backend,
      ['Danh sách đơn, trạng thái (mới, đã gọi, đã lắp, huỷ)', 'Chi tiết đơn, ghi chú, người phụ trách', 'Xuất Excel', 'Báo cáo theo ngày/tháng']);
  }, { nav: 'orders' });
  Q.route('tu-van', (v) => {
    Q.crumbs([['', 'Yêu cầu tư vấn']]);
    phase(v, 'lead', 'Yêu cầu tư vấn', 'Giai đoạn 3', 'Các form “Nhận tư vấn” trên website chưa được nối với nơi lưu trữ, nên Admin chưa có danh sách yêu cầu thật. ' + backend,
      ['Lưu mọi yêu cầu tư vấn từ form trên website', 'Báo ngay qua email/Zalo khi có yêu cầu mới', 'Đánh dấu đã gọi / đã chốt, ghi chú', 'Thống kê nguồn khách theo trang']);
  }, { nav: 'leads' });
})(window.QT);
