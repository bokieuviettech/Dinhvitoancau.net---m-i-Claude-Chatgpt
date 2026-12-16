/* VIETTECH ADMIN – Tin tức: danh sách, lọc, soạn bài bằng trình soạn thảo trực quan, nháp/xuất bản/ẩn, hẹn giờ, SEO. */
(function (Q) {
  'use strict';
  const S = Q.S;
  const STATUS = [['published', 'Xuất bản'], ['draft', 'Bản nháp'], ['hidden', 'Ẩn bài']];
  const stateOf = (p) => {
    const st = p.hidden ? 'hidden' : (p.status || 'published');
    if (st === 'published' && String(p.date || '') > Q.today()) return ['sched', 'Hẹn giờ ' + Q.fmtDay(p.date), 'blue'];
    return st === 'published' ? ['pub', 'Đã đăng', 'ok'] : st === 'draft' ? ['draft', 'Bản nháp', 'warn'] : ['hidden', 'Đang ẩn', ''];
  };
  const L = { q: '', cat: '', st: '', sort: 'date' };

  Q.route('tin-tuc', (v) => {
    Q.crumbs([[null, 'Tin tức']]);
    const cats = [...new Set(Object.values(S.posts).map((p) => p.cat).filter(Boolean))];
    v.innerHTML = `<div class="page-h"><div><h1>Tin tức & bài viết</h1><p>Bài “Đã đăng” hiện trên website; bản nháp và bài ẩn chỉ thấy trong Admin.</p></div><div class="acts"><a class="btn btn-primary" href="#/tin-tuc/moi">${Q.ic('plus')}Viết bài mới</a></div></div>
      <div class="card"><div class="toolbar"><input class="inp search" type="search" placeholder="Tìm tiêu đề…" data-k="q" value="${Q.esc(L.q)}">
        <select class="sel" data-k="cat"><option value="">Tất cả chuyên mục</option>${cats.map((c) => `<option>${Q.esc(c)}</option>`).join('')}</select>
        <select class="sel" data-k="st"><option value="">Mọi trạng thái</option><option value="pub">Đã đăng</option><option value="sched">Hẹn giờ</option><option value="draft">Bản nháp</option><option value="hidden">Đang ẩn</option></select>
        <select class="sel" data-k="sort"><option value="date">Mới nhất</option><option value="date-asc">Cũ nhất</option><option value="title">Theo tên A–Z</option></select><span class="sp"></span><span class="muted small" data-c></span></div>
        <div class="tbl-wrap"><table class="tb"><thead><tr><th>Ảnh</th><th>Tiêu đề</th><th>Chuyên mục</th><th>Tác giả</th><th>Ngày đăng</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody></tbody></table></div></div>`;
    v.querySelectorAll('[data-k]').forEach((el) => { el.value = L[el.dataset.k]; el.addEventListener('input', () => { L[el.dataset.k] = el.value; draw(); }); });
    function draw() {
      const k = Q.slugify(L.q);
      let arr = Object.values(S.posts).filter((p) => (!k || Q.slugify(p.title).includes(k)) && (!L.cat || p.cat === L.cat) && (!L.st || stateOf(p)[0] === L.st));
      arr.sort((a, b) => (L.sort === 'title' ? String(a.title).localeCompare(b.title, 'vi') : L.sort === 'date-asc' ? String(a.date).localeCompare(String(b.date)) : String(b.date).localeCompare(String(a.date))));
      v.querySelector('[data-c]').textContent = arr.length + ' bài viết';
      v.querySelector('tbody').innerHTML = arr.map((p) => { const st = stateOf(p); return `<tr><td>${p.image ? `<img class="thumb" style="width:72px" src="${Q.esc(Q.src(p.image))}" alt="">` : '<span class="noimg">Thiếu ảnh</span>'}</td>
        <td><a class="name" href="#/tin-tuc/${encodeURIComponent(p._file)}">${Q.esc(p.title)}</a><small class="muted">/${Q.esc(p.slug)}</small></td><td>${Q.esc(p.cat || '')}</td><td>${Q.esc(p.author || 'Viettech')}</td><td class="nowrap">${Q.fmtDay(p.date)}</td><td><span class="chip ${st[2]}">${st[1]}</span></td>
        <td><div class="row-acts"><a class="btn btn-xs" href="#/tin-tuc/${encodeURIComponent(p._file)}">${Q.ic('edit')}</a><a class="btn btn-xs" href="${Q.esc((S.me.production ? 'https://dinhvitoancau.net/' : '/') + p.slug)}" target="_blank" rel="noopener">${Q.ic('ext')}</a></div></td></tr>`; }).join('') || '<tr><td colspan="7" class="empty">Không có bài viết phù hợp.</td></tr>';
    }
    draw();
  }, { nav: 'posts' });

  Q.route('tin-tuc/:id', (v, id) => {
    const isNew = id === 'moi';
    const orig = isNew ? null : S.posts[id];
    if (!isNew && !orig) { v.innerHTML = '<div class="card empty">Không tìm thấy bài viết. <a href="#/tin-tuc">Về danh sách</a></div>'; return; }
    const P = Object.assign({ slug: '', cat: 'Kiến thức', title: '', ex: '', read: 3, art: 'compare', prod: '', date: Q.today(), image: '', status: 'draft', author: 'Viettech', seo_title: '', seo_desc: '', related: [] }, Q.clone(orig || {}));
    const draftKey = 'bv_' + id;
    if (Q.pendingDraft && Q.pendingDraft.key === draftKey) { Object.assign(P, Q.pendingDraft.data); Q.pendingDraft = null; setTimeout(() => Q.setDirty(true), 0); }
    const d = Q.draft.get(draftKey);
    const fromMd = !P.body_html && P.body;
    Q.crumbs([['#/tin-tuc', 'Tin tức'], [null, isNew ? 'Bài viết mới' : P.title]]);
    const cats = [...new Set(Object.values(S.posts).map((p) => p.cat).concat(['Kiến thức', 'Hướng dẫn', 'Tin tức', 'Quy định']))].filter(Boolean);
    v.innerHTML = `<div class="page-h"><div><h1>${isNew ? 'Viết bài mới' : Q.esc(P.title)}</h1><p>${isNew ? '' : `<a href="${Q.esc((S.me.production ? 'https://dinhvitoancau.net/' : '/') + P.slug)}" target="_blank" rel="noopener">Xem trên website ↗</a>`}</p></div>${isNew ? '' : `<div class="acts"><button class="btn" data-a="hist">${Q.ic('history')}Phiên bản cũ</button></div>`}</div>
      ${d ? `<div class="note warn" style="margin-bottom:12px" data-draft>Có bản nháp trên trình duyệt lúc ${Q.fmtDate(d.t)}. <button class="btn btn-xs" data-a="draft-load">Mở bản nháp</button> <button class="btn btn-xs btn-ghost" data-a="draft-drop">Bỏ nháp</button></div>` : ''}
      ${fromMd ? '<div class="note" style="margin-bottom:12px">Bài này được viết theo định dạng cũ. Nội dung đã được chuyển sang trình soạn thảo trực quan, giữ nguyên tiêu đề, danh sách, chữ đậm và liên kết.</div>' : ''}
      <div class="grid" style="grid-template-columns:minmax(0,1fr) 340px;align-items:start" data-g>
        <div class="card"><div class="card-b">
          <div class="fld" data-f="title"><label>Tiêu đề bài viết <i>*</i></label><input data-k="title" value="${Q.esc(P.title)}" style="font-size:17px;font-weight:600;height:44px"><div class="hint"></div></div>
          <div class="fld" style="margin-top:12px"><label>Tóm tắt (sapo) <span class="cnt" data-c="ex"></span></label><textarea data-k="ex" rows="2">${Q.esc(P.ex)}</textarea><div class="hint">Hiện dưới tiêu đề và ở danh sách tin.</div></div>
          <div class="section-t" style="margin-top:16px">Nội dung</div><div data-wys></div>
          <p class="muted small">Mục lục tự động được tạo từ các tiêu đề H2. Sản phẩm gắn kèm được chèn trước tiêu đề H2 thứ hai.</p>
        </div>
        <div class="editor-actions"><span class="dirty-dot" data-dirty-flag hidden>Có thay đổi chưa lưu</span><span class="sp"></span><a class="btn btn-ghost" href="#/tin-tuc">Đóng</a><button class="btn" data-a="draft">${Q.ic('save')}Lưu nháp</button><button class="btn" data-a="preview">${Q.ic('eye')}Xem trước</button><button class="btn btn-orange" data-a="save">${Q.ic('rocket')}Lưu</button></div></div>
        <div class="grid" style="gap:12px">
          <div class="card"><div class="card-h"><h3>Xuất bản</h3></div><div class="card-b">
            <div class="fld"><label>Trạng thái</label><select data-k="status">${STATUS.map(([a, b]) => `<option value="${a}" ${(P.hidden ? 'hidden' : P.status || 'published') === a ? 'selected' : ''}>${b}</option>`).join('')}</select></div>
            <div class="fld" style="margin-top:10px"><label>Ngày đăng</label><input type="date" data-k="date" value="${Q.esc(String(P.date || '').slice(0, 10))}"><div class="hint" data-sched></div></div>
            <div class="fld" style="margin-top:10px"><label>Tác giả</label><input data-k="author" value="${Q.esc(P.author || '')}"></div>
            <div class="fld" style="margin-top:10px"><label>Chuyên mục</label><input data-k="cat" list="postcats" value="${Q.esc(P.cat || '')}"><datalist id="postcats">${cats.map((c) => `<option>${Q.esc(c)}</option>`).join('')}</datalist></div>
            <div class="fld" style="margin-top:10px"><label>Thời gian đọc (phút)</label><input type="number" min="1" data-k="read" value="${Q.esc(P.read || 3)}"><div class="hint">Tự tính khi lưu nếu để trống.</div></div></div></div>
          <div class="card"><div class="card-h"><h3>Ảnh đại diện</h3></div><div class="card-b" data-img></div></div>
          <div class="card"><div class="card-h"><h3>Liên kết</h3></div><div class="card-b">
            <div class="fld"><label>Sản phẩm gắn kèm trong bài</label><select data-k="prod"><option value="">— Không —</option>${Q.productList().map((p) => `<option value="${p.id}" ${P.prod === p.id ? 'selected' : ''}>${Q.esc(p.model)} – ${Q.esc(p.name)}</option>`).join('')}</select></div>
            <div class="fld" style="margin-top:10px"><label>Bài viết liên quan</label><div data-rel></div><div class="hint">Để trống: tự chọn bài mới nhất.</div></div></div></div>
          <div class="card"><div class="card-h"><h3>SEO</h3></div><div class="card-b">
            <div class="fld" data-f="slug"><label>Đường dẫn (URL) <i>*</i></label><input data-k="slug" value="${Q.esc(P.slug)}"><div class="hint"></div></div>
            <div class="fld" style="margin-top:10px"><label>SEO Title <span class="cnt" data-c="seo_title"></span></label><input data-k="seo_title" value="${Q.esc(P.seo_title || '')}" placeholder="Để trống: Tiêu đề | Viettech"></div>
            <div class="fld" style="margin-top:10px"><label>Meta Description <span class="cnt" data-c="seo_desc"></span></label><textarea data-k="seo_desc" rows="3" placeholder="Để trống: dùng tóm tắt">${Q.esc(P.seo_desc || '')}</textarea></div>
            <div class="serp" style="margin-top:10px" data-serp></div></div></div>
        </div></div>`;
    if (matchMedia('(max-width:1100px)').matches) v.querySelector('[data-g]').style.gridTemplateColumns = 'minmax(0,1fr)';
    const dirty = () => Q.setDirty(true);
    let slugTouched = !isNew;
    const ed = Q.wysiwyg(v.querySelector('[data-wys]'), P.body_html || Q.mdToHtml(P.body || ''), { height: 560, folder: 'tin-tuc', alt: () => P.title, onChange: dirty });
    Q.imageField(v.querySelector('[data-img]'), P.image, (u) => { P.image = u; dirty(); }, { folder: 'tin-tuc', wide: true, hint: 'Nên 1200×630 hoặc 900×500.' });
    if (!Array.isArray(P.related)) P.related = [];
    const relBox = v.querySelector('[data-rel]');
    const drawRel = () => {
      relBox.innerHTML = P.related.map((s, i) => { const x = Object.values(S.posts).find((p) => p.slug === s); return `<div class="row-i" style="margin-bottom:6px"><div style="flex:1;padding:4px 0">${Q.esc(x ? x.title : s)}</div><button type="button" class="btn btn-xs btn-danger" data-i="${i}">×</button></div>`; }).join('') + `<select class="sel" style="width:100%"><option value="">+ Thêm bài liên quan…</option>${Q.postList().filter((x) => x.slug !== P.slug && !P.related.includes(x.slug)).map((x) => `<option value="${Q.esc(x.slug)}">${Q.esc(x.title)}</option>`).join('')}</select>`;
      relBox.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { P.related.splice(+b.dataset.i, 1); dirty(); drawRel(); }; });
      relBox.querySelector('select').onchange = (e) => { if (e.target.value) { P.related.push(e.target.value); dirty(); drawRel(); } };
    };
    drawRel();
    const live = () => {
      ['ex', 'seo_title', 'seo_desc'].forEach((k) => { const c = v.querySelector(`[data-c="${k}"]`); const max = k === 'seo_title' ? 60 : 160; const n = String(P[k] || '').length; c.textContent = n + '/' + max; c.classList.toggle('over', n > max); });
      v.querySelector('[data-serp]').innerHTML = `<div class="u">dinhvitoancau.net › ${Q.esc(P.slug)}</div><div class="t">${Q.esc(P.seo_title || P.title + ' | Viettech')}</div><div class="d">${Q.esc((P.seo_desc || P.ex || '').slice(0, 158))}</div>`;
      const f = v.querySelector('[data-f=slug]'), own = Q.slugOwner(P.slug, orig);
      const bad = !/^[a-z0-9-]+$/.test(P.slug || '') ? 'Chỉ dùng chữ thường không dấu, số, gạch ngang.' : (own ? 'URL trùng với ' + own : '');
      f.classList.toggle('bad', !!bad); f.querySelector('.hint').innerHTML = bad || (orig && orig.slug !== P.slug ? '<span style="color:var(--warn)">Đổi URL: tự tạo chuyển hướng 301 từ URL cũ.</span>' : '');
      const st = v.querySelector('[data-sched]');
      st.innerHTML = (P.status || 'published') === 'published' && String(P.date || '') > Q.today() ? '<span style="color:var(--blue)">Bài sẽ tự hiện khi website được dựng lại vào hoặc sau ngày này (mỗi lần có thay đổi được lưu).</span>' : '';
    };
    v.querySelectorAll('[data-k]').forEach((el) => el.addEventListener('input', () => {
      const k = el.dataset.k; P[k] = k === 'read' ? Q.num(el.value, 0) : el.value;
      if (k === 'status') P.hidden = false;
      if (k === 'title' && !slugTouched) { P.slug = Q.slugify(P.title); v.querySelector('[data-k=slug]').value = P.slug; }
      if (k === 'slug') slugTouched = true;
      if (k === 'title') v.querySelector('[data-f=title]').classList.remove('bad');
      dirty(); live();
    }));
    live();
    const collect = () => {
      P.body_html = ed.get();
      delete P.body;
      const words = P.body_html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
      if (!P.read) P.read = Math.max(1, Math.round(words / 220));
      const out = Q.clone(P); delete out._file; return out;
    };
    v.querySelector('[data-a=save]').onclick = async (e) => {
      const data = collect();
      if (!data.title.trim()) { v.querySelector('[data-f=title]').classList.add('bad'); Q.toast('Nhập tiêu đề bài viết', '', 'err'); return; }
      if (!/^[a-z0-9-]+$/.test(data.slug) || Q.slugOwner(data.slug, orig)) { Q.toast('Đường dẫn chưa hợp lệ hoặc bị trùng', '', 'err'); return; }
      const file = isNew ? data.slug : id;
      if (isNew && S.posts[file]) { Q.toast('Đã có bài viết với đường dẫn này', '', 'err'); return; }
      const changes = [{ path: Q.path.post(file), data }];
      if (orig && orig.slug !== data.slug) { Q.addRedirect(orig.slug, data.slug); changes.push({ path: Q.path.redirects, data: S.redirects }); }
      const bt = e.currentTarget; bt.disabled = true;
      const verb = data.status === 'published' ? (String(data.date) > Q.today() ? 'Hẹn giờ đăng' : 'Đăng bài') : data.status === 'draft' ? 'Lưu nháp bài' : 'Ẩn bài';
      try {
        await Q.save(verb + ': ' + data.title, changes);
        S.posts[file] = Object.assign(data, { _file: file }); Q.draft.drop(draftKey); Q.setDirty(false); Q.emit('data');
        if (isNew) { history.replaceState(null, '', '#/tin-tuc/' + encodeURIComponent(file)); Q.render(); }
      } catch (er) { /* đã báo */ }
      bt.disabled = false;
    };
    v.querySelector('[data-a=draft]').onclick = () => { if (Q.draft.save(draftKey, collect())) { Q.toast('Đã lưu nháp trên trình duyệt này', 'Chưa đưa lên website.', 'ok'); Q.setDirty(false); } };
    v.querySelector('[data-a=preview]').onclick = () => { const data = collect(); const file = isNew ? (data.slug || 'xem-truoc') : id; Q.preview.open('/' + (data.slug || file), () => ({ [Q.path.post(file)]: Object.assign(Q.clone(data), { status: 'published', hidden: false, date: Q.today() < data.date ? Q.today() : data.date, slug: data.slug || file }) })); };
    const dl = v.querySelector('[data-a=draft-load]'); if (dl) dl.onclick = () => { Q.pendingDraft = { key: draftKey, data: d.data }; Q.draft.drop(draftKey); Q.render(); };
    const dd = v.querySelector('[data-a=draft-drop]'); if (dd) dd.onclick = () => { Q.draft.drop(draftKey); v.querySelector('[data-draft]').remove(); };
    const hb = v.querySelector('[data-a=hist]'); if (hb) hb.onclick = () => Q.fileHistory(Q.path.post(id), 'Phiên bản cũ: ' + P.title);
  }, { nav: 'posts' });
})(window.QT);
