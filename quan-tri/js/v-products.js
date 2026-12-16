/* VIETTECH ADMIN – Quản lý sản phẩm: bảng, lọc, sửa nhanh, thao tác hàng loạt, nhập/xuất CSV, biểu mẫu 7 tab. */
(function (Q) {
  'use strict';
  const S = Q.S;
  const KINDS = [['box', 'Định vị có dây (hộp)'], ['obd', 'Cắm cổng OBD'], ['puck', 'Không dây (dùng pin)'], ['gsht', 'Giám sát hành trình'], ['cam', 'Camera hành trình'], ['mirror', 'Camera gương']];
  const STOCK = [['con-hang', 'Còn hàng', 'ok'], ['het-hang', 'Hết hàng', 'err'], ['dat-truoc', 'Đặt trước', 'blue'], ['lien-he', 'Liên hệ', 'warn']];
  const stockOf = (k) => STOCK.find((x) => x[0] === (k || 'con-hang')) || STOCK[0];
  const SPEC_TPL = {
    'Định vị GPS': ['Chuẩn định vị', 'Mạng kết nối', 'Độ chính xác', 'Pin / nguồn điện', 'Điện áp hoạt động', 'Kích thước', 'Trọng lượng', 'Chống nước', 'Bảo hành'],
    'Camera hành trình': ['Độ phân giải', 'Góc quay', 'Cảm biến hình ảnh', 'Màn hình', 'Thẻ nhớ hỗ trợ', 'Wifi', 'Cảnh báo giao thông', 'Nguồn điện', 'Bảo hành'],
    'Giám sát hành trình': ['Tiêu chuẩn', 'Mạng kết nối', 'Nhận dạng lái xe', 'Bộ nhớ lưu trữ', 'Truyền dữ liệu', 'Điện áp hoạt động', 'Bảo hành'],
  };
  const NEW_TPL = () => ({ id: '', slug: '', name: '', model: '', sku: '', brand: 'Viettech', cats: [], price: 0, old: 0, kind: 'box', badge: '', best: false, chips: [], conn: '4G', power: '', use: '', gsht: false, gift: true, lead: '', feat: [], order: 100, image: '', gallery: [], desc_images: [], seo_title: '', seo_desc: '', hidden: false, desc_html: '', stock: 'con-hang', home: true, updated: '', specs: [], video: '', promo: '', offers: [], usage_html: '', warranty_html: '', faq: [], related: [], og_image: '' });
  const siteUrl = (slug) => (S.me.production ? 'https://dinhvitoancau.net/' : location.origin + '/') + slug;

  /* ============ DANH SÁCH ============ */
  const L = { q: '', cat: '', vis: '', stock: '', flag: '', sort: 'order', dir: 1, page: 1, per: 20, sel: new Set(), edits: {} };
  Q.route('san-pham', (v) => {
    Q.crumbs([[null, 'Sản phẩm']]);
    const f = Q.query.get('f');
    if (f === 'hien') L.vis = 'hien'; else if (f === 'an') L.vis = 'an'; else if (f === 'thieu-anh') L.flag = 'noimg'; if (Q.query.get('cat')) L.cat = Q.query.get('cat');
    L.edits = {}; L.sel.clear();
    v.innerHTML = `
      <div class="page-h"><div><h1>Sản phẩm</h1><p>Sửa nhanh giá, thứ tự, ẩn/hiện ngay trên bảng; bấm tên để mở biểu mẫu đầy đủ.</p></div>
        <div class="acts"><button class="btn" data-a="csv-out">${Q.ic('download')}Xuất CSV</button><button class="btn" data-a="csv-in">${Q.ic('upload')}Nhập CSV</button><a class="btn btn-primary" href="#/san-pham/moi">${Q.ic('plus')}Thêm sản phẩm</a></div></div>
      <div class="card">
        <div class="toolbar">
          <input class="inp search" type="search" placeholder="Tìm tên, mã, SKU…" value="${Q.esc(L.q)}" data-k="q">
          <select class="sel" data-k="cat"><option value="">Tất cả danh mục</option>${(S.cats.items || []).map((c) => `<option value="${c.id}">${Q.esc(c.name)}</option>`).join('')}</select>
          <select class="sel" data-k="vis"><option value="">Hiển thị: tất cả</option><option value="hien">Đang hiển thị</option><option value="an">Đang ẩn</option></select>
          <select class="sel" data-k="stock"><option value="">Tình trạng: tất cả</option>${STOCK.map((s) => `<option value="${s[0]}">${s[1]}</option>`).join('')}</select>
          <select class="sel" data-k="flag"><option value="">Lọc nâng cao…</option><option value="best">Sản phẩm bán chạy</option><option value="sale">Đang giảm giá</option><option value="noimg">Thiếu ảnh</option><option value="nospec">Thiếu thông số & mô tả</option><option value="noseo">Chưa có SEO riêng</option><option value="nohome">Không hiện ở trang chủ</option></select>
          <span class="sp"></span><span class="muted small" data-count></span>
        </div>
        <div class="tbl-wrap"><table class="tb"><thead><tr>
          <th class="c"><input type="checkbox" data-all aria-label="Chọn tất cả"></th><th>Ảnh</th><th class="sort" data-s="model">Mã SP / SKU</th><th class="sort" data-s="name">Tên sản phẩm</th><th class="sort" data-s="brand">Thương hiệu</th><th>Danh mục</th>
          <th class="sort r" data-s="price">Giá bán</th><th class="sort r" data-s="old">Giá niêm yết</th><th class="sort" data-s="stock">Tình trạng</th><th class="c sort" data-s="hidden">Hiển thị</th><th class="c sort" data-s="best">Nổi bật</th><th class="c sort" data-s="order">Thứ tự</th><th class="sort" data-s="updated">Cập nhật</th><th>Thao tác</th>
        </tr></thead><tbody></tbody></table></div>
        <div class="pager"></div>
      </div>
      <div class="bulk" hidden><b data-n></b><span class="sp"></span>
        <button class="btn btn-sm" data-b="price">Cập nhật giá</button><button class="btn btn-sm" data-b="cat">Đổi danh mục</button><button class="btn btn-sm" data-b="stock">Đổi tình trạng</button><button class="btn btn-sm" data-b="show">Hiện</button><button class="btn btn-sm" data-b="hide">Ẩn</button><button class="btn btn-sm btn-danger" data-b="del">Xoá</button><button class="btn btn-sm btn-ghost" style="color:#fff" data-b="clear">Bỏ chọn</button></div>
      <div class="savebar" hidden><span class="dirty-dot" data-sv></span><span class="sp"></span><button class="btn btn-sm" data-a="discard">Huỷ thay đổi</button><button class="btn btn-sm btn-orange" data-a="save">${Q.ic('rocket')}Lưu & xuất bản</button></div>`;
    v.querySelectorAll('[data-k]').forEach((el) => { el.value = L[el.dataset.k]; el.addEventListener('input', Q.debounce(() => { L[el.dataset.k] = el.value; L.page = 1; draw(); }, 150)); });
    v.querySelectorAll('th.sort').forEach((th) => { th.onclick = () => { const k = th.dataset.s; if (L.sort === k) L.dir = -L.dir; else { L.sort = k; L.dir = 1; } draw(); }; });
    const cur = (p) => L.edits[p.id] || p;
    const filtered = () => {
      const k = Q.slugify(L.q).replace(/-/g, ' ');
      let arr = Object.values(S.products).map(cur).filter((p) => {
        if (k && !Q.slugify(p.name + ' ' + p.model + ' ' + (p.sku || '') + ' ' + p.id).replace(/-/g, ' ').includes(k)) return false;
        if (L.cat && !(p.cats || []).includes(L.cat)) return false;
        if (L.vis === 'hien' && p.hidden) return false; if (L.vis === 'an' && !p.hidden) return false;
        if (L.stock && (p.stock || 'con-hang') !== L.stock) return false;
        if (L.flag === 'best' && !p.best) return false; if (L.flag === 'sale' && !(p.old > p.price)) return false;
        if (L.flag === 'noimg' && p.image) return false; if (L.flag === 'nospec' && ((p.specs || []).length || p.desc_html)) return false;
        if (L.flag === 'noseo' && p.seo_title && p.seo_desc) return false; if (L.flag === 'nohome' && p.home !== false) return false;
        return true;
      });
      const key = L.sort;
      arr.sort((a, b) => {
        let x = a[key], y = b[key];
        if (['price', 'old', 'order'].includes(key)) { x = Q.num(x, 999); y = Q.num(y, 999); }
        else if (typeof x === 'boolean' || typeof y === 'boolean') { x = x ? 1 : 0; y = y ? 1 : 0; }
        else { x = String(x || ''); y = String(y || ''); return x.localeCompare(y, 'vi') * L.dir; }
        return (x - y) * L.dir || String(a.name).localeCompare(b.name, 'vi');
      });
      return arr;
    };
    const tb = v.querySelector('tbody');
    const edit = (id) => { if (!L.edits[id]) L.edits[id] = Q.clone(S.products[id]); return L.edits[id]; };
    const changed = () => Object.keys(L.edits).filter((id) => !Q.same(L.edits[id], S.products[id]));
    const syncBars = () => {
      const ch = changed();
      v.querySelector('.savebar').hidden = !ch.length; v.querySelector('[data-sv]').textContent = ch.length + ' sản phẩm có thay đổi chưa lưu';
      Q.setDirty(ch.length > 0);
      v.querySelector('.bulk').hidden = !L.sel.size; v.querySelector('[data-n]').textContent = 'Đã chọn ' + L.sel.size + ' sản phẩm';
    };
    function draw() {
      const arr = filtered();
      const pages = Math.max(1, Math.ceil(arr.length / L.per)); if (L.page > pages) L.page = pages;
      const rows = arr.slice((L.page - 1) * L.per, L.page * L.per);
      v.querySelector('[data-count]').textContent = arr.length + ' / ' + Object.keys(S.products).length + ' sản phẩm';
      v.querySelectorAll('th.sort').forEach((th) => { th.classList.toggle('asc', th.dataset.s === L.sort && L.dir > 0); th.classList.toggle('desc', th.dataset.s === L.sort && L.dir < 0); });
      tb.innerHTML = rows.map((p) => {
        const st = stockOf(p.stock);
        const dirty = L.edits[p.id] && !Q.same(L.edits[p.id], S.products[p.id]);
        return `<tr data-id="${Q.esc(p.id)}" class="${L.sel.has(p.id) ? 'sel' : ''} ${p.hidden ? 'off' : ''} ${dirty ? 'dirty' : ''}">
          <td class="c"><input type="checkbox" data-sel ${L.sel.has(p.id) ? 'checked' : ''} aria-label="Chọn"></td>
          <td>${p.image ? `<img class="thumb" src="${Q.esc(Q.src(p.image))}" alt="" loading="lazy">` : '<span class="noimg">Thiếu ảnh</span>'}</td>
          <td><b class="nowrap">${Q.esc(p.model)}</b><br><small class="muted">${Q.esc(p.sku || '')}</small></td>
          <td><a class="name" href="#/san-pham/${encodeURIComponent(p.id)}">${Q.esc(p.name)}</a>${p.badge ? `<span class="chip blue">${Q.esc(p.badge)}</span>` : ''}</td>
          <td>${Q.esc(p.brand || '')}</td>
          <td><small>${(p.cats || []).map((c, i) => (i === 0 ? '<b>' + Q.esc(Q.catName(c)) + '</b>' : Q.esc(Q.catName(c)))).join(', ')}</small></td>
          <td class="r"><input class="inp price-in num" data-f="price" value="${(p.price || 0).toLocaleString('vi-VN')}" inputmode="numeric" aria-label="Giá bán"></td>
          <td class="r"><input class="inp price-in num" data-f="old" value="${p.old ? p.old.toLocaleString('vi-VN') : ''}" placeholder="—" inputmode="numeric" aria-label="Giá niêm yết"></td>
          <td><span class="chip ${st[2]}">${st[1]}</span></td>
          <td class="c">${Q.sw(!p.hidden, 'data-f="vis" aria-label="Hiển thị"')}</td>
          <td class="c"><button class="star ${p.best ? 'on' : ''}" data-f="best" title="Sản phẩm bán chạy / nổi bật" aria-label="Nổi bật">★</button></td>
          <td class="c"><input class="inp ord-in num" data-f="order" value="${Q.esc(p.order == null ? '' : p.order)}" inputmode="numeric" aria-label="Thứ tự"></td>
          <td class="nowrap small muted">${p.updated ? Q.fmtDay(p.updated) : '—'}</td>
          <td><div class="row-acts">
            <a class="btn btn-xs" href="#/san-pham/${encodeURIComponent(p.id)}" title="Sửa">${Q.ic('edit')}</a>
            <button class="btn btn-xs" data-r="dup" title="Nhân bản">${Q.ic('copy')}</button>
            <a class="btn btn-xs" href="${Q.esc(siteUrl(p.slug))}" target="_blank" rel="noopener" title="Xem trên website">${Q.ic('ext')}</a>
            <button class="btn btn-xs btn-danger" data-r="del" title="Xoá">${Q.ic('trash')}</button></div></td></tr>`;
      }).join('') || '<tr><td colspan="14" class="empty">Không có sản phẩm phù hợp bộ lọc.</td></tr>';
      v.querySelector('.pager').innerHTML = `<span class="muted small">Trang ${L.page}/${pages}</span><span class="sp"></span>` + Array.from({ length: pages }, (_, i) => `<button class="${i + 1 === L.page ? 'on' : ''}" data-p="${i + 1}">${i + 1}</button>`).join('') + `<select class="sel" data-per style="margin-left:8px">${[10, 20, 50, 100].map((n) => `<option ${n === L.per ? 'selected' : ''} value="${n}">${n} / trang</option>`).join('')}</select>`;
      v.querySelector('[data-all]').checked = rows.length > 0 && rows.every((p) => L.sel.has(p.id));
      syncBars();
    }
    v.querySelector('.pager').addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b) { L.page = +b.dataset.p; draw(); } });
    v.querySelector('.pager').addEventListener('change', (e) => { if (e.target.matches('[data-per]')) { L.per = +e.target.value; L.page = 1; draw(); } });
    v.querySelector('[data-all]').onchange = (e) => { const ids = filtered().slice((L.page - 1) * L.per, L.page * L.per).map((p) => p.id); ids.forEach((id) => (e.target.checked ? L.sel.add(id) : L.sel.delete(id))); draw(); };
    tb.addEventListener('change', (e) => {
      const tr = e.target.closest('tr[data-id]'); if (!tr) return; const id = tr.dataset.id;
      if (e.target.matches('[data-sel]')) { e.target.checked ? L.sel.add(id) : L.sel.delete(id); tr.classList.toggle('sel', e.target.checked); syncBars(); return; }
      const fk = e.target.dataset.f; const p = edit(id);
      if (fk === 'vis') p.hidden = !e.target.checked;
      else if (fk === 'price' || fk === 'old') { p[fk] = Q.num(e.target.value, 0); e.target.value = p[fk] ? p[fk].toLocaleString('vi-VN') : ''; }
      else if (fk === 'order') p.order = Q.num(e.target.value, 100);
      tr.classList.toggle('dirty', !Q.same(p, S.products[id])); tr.classList.toggle('off', !!p.hidden);
      syncBars();
    });
    tb.addEventListener('click', async (e) => {
      const tr = e.target.closest('tr[data-id]'); if (!tr) return; const id = tr.dataset.id;
      const b = e.target.closest('[data-f="best"]');
      if (b) { const p = edit(id); p.best = !p.best; b.classList.toggle('on', p.best); tr.classList.toggle('dirty', !Q.same(p, S.products[id])); syncBars(); return; }
      const r = e.target.closest('[data-r]'); if (!r) return;
      if (r.dataset.r === 'dup') { Q.dupSource = id; Q.go('#/san-pham/moi'); }
      if (r.dataset.r === 'del') delProducts([id]);
    });
    const saveEdits = async (ids, msg) => {
      const changes = ids.map((id) => { const p = Object.assign(L.edits[id], { updated: Q.today() }); return { path: Q.path.product(id), data: p }; });
      try {
        await Q.save(msg, changes);
        ids.forEach((id) => { S.products[id] = L.edits[id]; delete L.edits[id]; });
        draw();
      } catch (e) { /* đã báo lỗi */ }
    };
    v.querySelector('[data-a=save]').onclick = () => { const ch = changed(); if (ch.length) saveEdits(ch, ch.length === 1 ? 'Sửa nhanh sản phẩm ' + S.products[ch[0]].model : 'Sửa nhanh ' + ch.length + ' sản phẩm'); };
    v.querySelector('[data-a=discard]').onclick = () => { L.edits = {}; draw(); };
    async function delProducts(ids) {
      const names = ids.map((id) => S.products[id].name);
      if (!(await Q.confirm('Xoá ' + ids.length + ' sản phẩm?', `Sản phẩm sẽ bị gỡ khỏi website và chuyển vào <b>Thùng rác</b> (khôi phục được bất cứ lúc nào).<br><small class="muted">${names.slice(0, 5).map(Q.esc).join('<br>')}${names.length > 5 ? '<br>…' : ''}</small>`, 'Chuyển vào thùng rác', true))) return;
      const changes = [];
      ids.forEach((id) => { changes.push({ path: Q.path.product(id), delete: true }); changes.push({ path: Q.path.trash(id), data: Object.assign(Q.clone(S.products[id]), { deleted_at: new Date().toISOString() }) }); });
      try {
        await Q.save('Xoá ' + ids.length + ' sản phẩm (chuyển vào thùng rác)', changes, { force: false });
        ids.forEach((id) => { S.trash[id] = Object.assign(S.products[id], { deleted_at: new Date().toISOString() }); delete S.products[id]; delete L.edits[id]; L.sel.delete(id); });
        Q.emit('data'); draw();
      } catch (e) { /* đã báo */ }
    }
    // hàng loạt
    v.querySelector('.bulk').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-b]'); if (!b) return; const ids = [...L.sel];
      const act = b.dataset.b;
      if (act === 'clear') { L.sel.clear(); draw(); return; }
      if (act === 'del') return delProducts(ids);
      if (act === 'show' || act === 'hide') { ids.forEach((id) => { edit(id).hidden = act === 'hide'; }); draw(); Q.toast('Đã đánh dấu ' + ids.length + ' sản phẩm', 'Bấm “Lưu & xuất bản” ở thanh dưới để áp dụng.', 'info'); return; }
      if (act === 'stock') {
        const body = `<div class="fld"><label>Tình trạng hàng mới</label><select>${STOCK.map((s) => `<option value="${s[0]}">${s[1]}</option>`).join('')}</select></div>`;
        Q.modal({ title: 'Đổi tình trạng ' + ids.length + ' sản phẩm', body, buttons: [{ t: 'Huỷ' }, { t: 'Áp dụng', cls: 'btn-primary', fn: (el) => { const val = el.querySelector('select').value; ids.forEach((id) => { edit(id).stock = val; }); draw(); } }] });
      }
      if (act === 'price') {
        const body = `<div class="form-grid"><div class="fld"><label>Cách cập nhật</label><select data-m><option value="pct">Tăng/giảm theo %</option><option value="add">Cộng/trừ số tiền</option><option value="set">Đặt giá cố định</option></select></div>
          <div class="fld"><label>Giá trị</label><input data-v placeholder="Ví dụ: -10 (giảm 10%) hoặc 50000"><div class="hint">Số âm để giảm. Giá được làm tròn đến 1.000đ.</div></div>
          <div class="fld full"><label class="check"><input type="checkbox" data-o> Chuyển giá hiện tại thành “giá niêm yết” (gạch ngang) khi giảm giá</label></div></div><div data-pv class="small muted"></div>`;
        const m = Q.modal({ title: 'Cập nhật giá ' + ids.length + ' sản phẩm', body, buttons: [{ t: 'Huỷ' }, { t: 'Áp dụng', cls: 'btn-primary', fn: (el) => {
          const calc = calcFn(el); if (!calc) { Q.toast('Nhập giá trị hợp lệ', '', 'warn'); return false; }
          ids.forEach((id) => { const p = edit(id); const np = calc(p.price); if (el.querySelector('[data-o]').checked && np < p.price && !p.old) p.old = p.price; p.price = np; });
          draw(); Q.toast('Đã tính giá mới', 'Kiểm tra lại trên bảng rồi bấm “Lưu & xuất bản”.', 'info');
        } }] });
        const calcFn = (el) => { const mode = el.querySelector('[data-m]').value, raw = el.querySelector('[data-v]').value.replace(/[^\d.-]/g, ''); const x = parseFloat(raw); if (!isFinite(x)) return null; const r = (n) => Math.max(0, Math.round(n / 1000) * 1000); return mode === 'pct' ? (pr) => r(pr * (1 + x / 100)) : mode === 'add' ? (pr) => r(pr + x) : () => r(x); };
        const upd = () => { const c = calcFn(m.el); m.el.querySelector('[data-pv]').innerHTML = c ? 'Ví dụ: ' + ids.slice(0, 3).map((id) => `${Q.esc(S.products[id].model)}: ${Q.vnd(cur(S.products[id]).price)} → <b>${Q.vnd(c(cur(S.products[id]).price))}</b>`).join(' · ') : ''; };
        m.el.addEventListener('input', upd); m.el.addEventListener('change', upd);
      }
      if (act === 'cat') {
        const body = `<div class="fld"><label>Thao tác</label><select data-m><option value="add">Thêm vào danh mục</option><option value="remove">Gỡ khỏi danh mục</option><option value="set">Đặt làm danh mục chính (đưa lên đầu)</option></select></div><div class="fld" style="margin-top:12px"><label>Danh mục</label><select data-c>${(S.cats.items || []).map((c) => `<option value="${c.id}">${Q.esc(c.name)}</option>`).join('')}</select></div>`;
        Q.modal({ title: 'Đổi danh mục ' + ids.length + ' sản phẩm', body, buttons: [{ t: 'Huỷ' }, { t: 'Áp dụng', cls: 'btn-primary', fn: (el) => {
          const mode = el.querySelector('[data-m]').value, c = el.querySelector('[data-c]').value; let bad = 0;
          ids.forEach((id) => { const p = edit(id); let cs = (p.cats || []).filter((x) => x !== c); if (mode === 'add') cs = (p.cats || []).includes(c) ? p.cats : [...p.cats, c]; else if (mode === 'set') cs = [c, ...cs]; if (!cs.length) { bad++; return; } p.cats = cs; });
          draw(); if (bad) Q.toast(bad + ' sản phẩm giữ nguyên', 'Mỗi sản phẩm phải thuộc ít nhất 1 danh mục.', 'warn');
        } }] });
      }
    });
    // CSV
    const COLS = ['id', 'sku', 'model', 'name', 'brand', 'cats', 'price', 'old', 'stock', 'hidden', 'best', 'home', 'order', 'slug', 'seo_title', 'seo_desc'];
    v.querySelector('[data-a=csv-out]').onclick = () => {
      const q = (x) => { const s = String(x == null ? '' : x); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
      const rows = [COLS.join(',')].concat(Q.productList().map((p) => COLS.map((k) => q(k === 'cats' ? (p.cats || []).join('|') : typeof p[k] === 'boolean' ? (p[k] ? 1 : 0) : (p[k] == null ? '' : p[k]))).join(',')));
      const blob = new Blob(['﻿' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'san-pham-viettech-' + Q.today() + '.csv'; a.click();
    };
    v.querySelector('[data-a=csv-in]').onclick = () => csvImport(draw);
    draw();
  }, { nav: 'products' });

  function parseCSV(text) {
    text = text.replace(/^﻿/, '');
    const sep = (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true; else if (c === sep) { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; } else cell += c;
    }
    if (cell || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
    return rows.filter((r) => r.some((x) => x.trim()));
  }
  function csvImport(after) {
    const body = Q.h(`<div><p class="muted" style="margin-top:0">Dùng tệp CSV xuất từ nút “Xuất CSV” (mở bằng Excel, sửa rồi lưu dạng CSV UTF-8). Cột <b>id</b> trùng sản phẩm có sẵn sẽ cập nhật; id mới sẽ tạo sản phẩm mới (ẩn, để anh bổ sung ảnh và nội dung). Cột để trống được giữ nguyên.</p>
      <label class="drop" style="display:block;cursor:pointer"><input type="file" accept=".csv,text/csv" hidden><b>Bấm để chọn tệp CSV</b></label><div data-r style="margin-top:12px"></div></div>`);
    let plan = null;
    const m = Q.modal({ title: 'Nhập sản phẩm từ CSV', size: 'lg', body, buttons: [{ t: 'Huỷ' }, { t: 'Lưu & xuất bản', cls: 'btn-orange', fn: async (el, bt) => {
      if (!plan || !plan.changes.length) { Q.toast('Chưa có thay đổi hợp lệ', '', 'warn'); return false; }
      if (plan.errors.length && !(await Q.confirm('Còn dòng lỗi', plan.errors.length + ' dòng lỗi sẽ bị bỏ qua. Tiếp tục nhập ' + plan.changes.length + ' sản phẩm hợp lệ?'))) return false;
      bt.disabled = true;
      try { await Q.save('Nhập CSV: ' + plan.changes.length + ' sản phẩm', plan.changes.map((c) => ({ path: Q.path.product(c.id), data: c.p }))); plan.changes.forEach((c) => { S.products[c.id] = c.p; }); Q.emit('data'); after(); }
      catch (e) { bt.disabled = false; return false; }
    } }] });
    body.querySelector('input').onchange = async (e) => {
      const rows = parseCSV(await e.target.files[0].text());
      const head = rows.shift().map((h) => h.trim().toLowerCase());
      const ix = (k) => head.indexOf(k);
      if (ix('id') < 0) { body.querySelector('[data-r]').innerHTML = '<div class="note err">Thiếu cột “id”.</div>'; return; }
      const catIds = new Set((S.cats.items || []).map((c) => c.id));
      const errors = [], changes = [];
      rows.forEach((r, n) => {
        const g = (k) => (ix(k) >= 0 ? String(r[ix(k)] == null ? '' : r[ix(k)]).trim() : '');
        const id = Q.slugify(g('id')); const line = n + 2;
        if (!id) { errors.push(`Dòng ${line}: thiếu id`); return; }
        const old = S.products[id]; const p = old ? Q.clone(old) : Object.assign(NEW_TPL(), { id, hidden: true });
        const setNum = (k) => { const s = g(k); if (s !== '') { const x = Q.num(s, NaN); if (!Number.isFinite(x) || x < 0) throw new Error(k + ' không phải số hợp lệ'); p[k] = x; } };
        try {
          ['sku', 'model', 'name', 'brand', 'seo_title', 'seo_desc'].forEach((k) => { if (g(k) !== '') p[k] = g(k); });
          setNum('price'); setNum('old'); setNum('order');
          if (g('stock')) { if (!STOCK.some((s) => s[0] === g('stock'))) throw new Error('stock phải là ' + STOCK.map((s) => s[0]).join('/')); p.stock = g('stock'); }
          ['hidden', 'best', 'home'].forEach((k) => { const s = g(k).toLowerCase(); if (s !== '') p[k] = ['1', 'true', 'x', 'có', 'co', 'yes'].includes(s); });
          if (g('cats')) { const cs = g('cats').split(/[|;]/).map((x) => x.trim()).filter(Boolean); const bad = cs.filter((c) => !catIds.has(c)); if (bad.length) throw new Error('danh mục không tồn tại: ' + bad.join(', ')); p.cats = cs; }
          if (g('slug')) { const sl = Q.slugify(g('slug')); const own = Q.slugOwner(sl, old); if (own) throw new Error('URL trùng với ' + own); if (old && old.slug !== sl) throw new Error('không đổi URL qua CSV (để giữ thứ hạng Google), hãy đổi trong biểu mẫu'); p.slug = sl; }
          if (!old) { if (!p.name) throw new Error('sản phẩm mới cần tên'); if (!p.cats.length) throw new Error('sản phẩm mới cần danh mục'); p.slug = p.slug || Q.slugify(p.name); if (Q.slugOwner(p.slug, null)) p.slug += '-' + Q.rand(3); p.model = p.model || p.name; p.sku = p.sku || p.model; }
          if (!old || !Q.same(old, p)) { p.updated = Q.today(); changes.push({ id, p, isNew: !old }); }
        } catch (er) { errors.push(`Dòng ${line} (${id}): ${er.message}`); }
      });
      plan = { changes, errors };
      body.querySelector('[data-r]').innerHTML = `<div class="note ${errors.length ? 'warn' : ''}">Hợp lệ: <b>${changes.filter((c) => !c.isNew).length}</b> sản phẩm cập nhật, <b>${changes.filter((c) => c.isNew).length}</b> sản phẩm mới. Lỗi: <b>${errors.length}</b> dòng.</div>
        ${errors.length ? `<ul class="small" style="color:var(--err)">${errors.slice(0, 20).map((x) => `<li>${Q.esc(x)}</li>`).join('')}</ul>` : ''}
        ${changes.length ? `<div class="tbl-wrap" style="max-height:260px;margin-top:10px"><table class="tb"><thead><tr><th>id</th><th>Tên</th><th class="r">Giá</th><th>Loại</th></tr></thead><tbody>${changes.map((c) => `<tr><td>${Q.esc(c.id)}</td><td>${Q.esc(c.p.name)}</td><td class="r">${Q.vnd(c.p.price)}</td><td>${c.isNew ? '<span class="chip blue">Mới</span>' : '<span class="chip">Cập nhật</span>'}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
    };
    return m;
  }

  /* ============ BIỂU MẪU SẢN PHẨM ============ */
  Q.route('san-pham/:id', (v, rawId) => {
    const isNew = rawId === 'moi';
    const orig = isNew ? null : S.products[rawId];
    if (!isNew && !orig) { v.innerHTML = '<div class="card empty">Không tìm thấy sản phẩm. <a href="#/san-pham">Về danh sách</a></div>'; return; }
    let P;
    if (isNew && Q.dupSource && S.products[Q.dupSource]) {
      const src = S.products[Q.dupSource];
      P = Object.assign(NEW_TPL(), Q.clone(src), { id: '', slug: src.slug + '-ban-sao', name: src.name + ' (bản sao)', hidden: true, updated: '' });
      Q.dupSource = null;
    } else P = Object.assign(NEW_TPL(), Q.clone(orig || {}));
    const draftKey = 'sp_' + (isNew ? 'moi' : rawId);
    if (Q.pendingDraft && Q.pendingDraft.key === draftKey) { P = Object.assign(NEW_TPL(), Q.clone(Q.pendingDraft.data)); Q.pendingDraft = null; setTimeout(() => Q.setDirty(true), 0); }
    const d = Q.draft.get(draftKey);
    Q.crumbs([['#/san-pham', 'Sản phẩm'], [null, isNew ? 'Thêm sản phẩm' : P.name]]);
    const TABS = [['chung', 'Thông tin chung'], ['gia', 'Giá & trạng thái'], ['anh', 'Hình ảnh & video'], ['noidung', 'Nội dung'], ['thongso', 'Thông số kỹ thuật'], ['seo', 'SEO'], ['hienthi', 'Hiển thị']];
    v.innerHTML = `
      <div class="page-h"><div><h1>${isNew ? 'Thêm sản phẩm' : Q.esc(P.name)}</h1><p>${isNew ? 'Điền thông tin theo từng tab. Trường có dấu <b style="color:var(--err)">*</b> là bắt buộc.' : `Mã nội bộ: <code>${Q.esc(P.id)}</code> · <a href="${Q.esc(siteUrl(P.slug))}" target="_blank" rel="noopener">Xem trên website ↗</a>`}</p></div>
        <div class="acts">${isNew ? '' : `<button class="btn" data-a="dup">${Q.ic('copy')}Nhân bản</button><button class="btn" data-a="hist">${Q.ic('history')}Phiên bản cũ</button>`}</div></div>
      ${d ? `<div class="note warn" style="margin-bottom:12px" data-draft>Có bản nháp lưu trên trình duyệt lúc ${Q.fmtDate(d.t)}. <button class="btn btn-xs" data-a="draft-load">Mở bản nháp</button> <button class="btn btn-xs btn-ghost" data-a="draft-drop">Bỏ nháp</button></div>` : ''}
      <div class="card"><div class="tabs" role="tablist">${TABS.map(([k, t], i) => `<button type="button" data-t="${k}" class="${i ? '' : 'on'}" role="tab">${t}</button>`).join('')}</div>
        ${TABS.map(([k], i) => `<div class="tab-pane" data-p="${k}" ${i ? 'hidden' : ''}></div>`).join('')}
        <div class="editor-actions"><span class="dirty-dot" data-dirty-flag hidden>Có thay đổi chưa lưu</span><span class="sp"></span>
          <a class="btn btn-ghost" href="#/san-pham">Đóng</a><button class="btn" data-a="draft">${Q.ic('save')}Lưu nháp</button><button class="btn" data-a="preview">${Q.ic('eye')}Xem trước</button><button class="btn btn-orange" data-a="save">${Q.ic('rocket')}Lưu & xuất bản</button></div></div>`;
    const pane = (k) => v.querySelector(`[data-p="${k}"]`);
    const dirty = () => Q.setDirty(true);
    const eds = {};
    // --- trường đơn ---
    const F = (k, label, opt = {}) => {
      const req = opt.req ? ' <i>*</i>' : '';
      const val = P[k] == null ? '' : P[k];
      let input;
      if (opt.type === 'textarea') input = `<textarea data-k="${k}" rows="${opt.rows || 3}" placeholder="${Q.esc(opt.ph || '')}">${Q.esc(val)}</textarea>`;
      else if (opt.type === 'select') input = `<select data-k="${k}">${opt.opts.map(([a, b]) => `<option value="${Q.esc(a)}" ${String(val) === String(a) ? 'selected' : ''}>${Q.esc(b)}</option>`).join('')}</select>`;
      else if (opt.type === 'money') input = `<input data-k="${k}" data-money inputmode="numeric" value="${val ? Number(val).toLocaleString('vi-VN') : ''}" placeholder="${Q.esc(opt.ph || '0')}">`;
      else input = `<input type="${opt.type || 'text'}" data-k="${k}" value="${Q.esc(val)}" placeholder="${Q.esc(opt.ph || '')}" ${opt.max ? `data-max="${opt.max}"` : ''}>`;
      return `<div class="fld ${opt.full ? 'full' : ''}" data-f="${k}"><label>${label}${req}${opt.max ? `<span class="cnt" data-c="${k}"></span>` : ''}</label>${input}${opt.hint ? `<div class="hint">${opt.hint}</div>` : '<div class="hint"></div>'}</div>`;
    };
    const SW = (k, t, s, inv) => `<div class="toggle-row"><div><b>${t}</b><small>${s}</small></div>${Q.sw(inv ? !P[k] : !!P[k], `data-sw="${k}" ${inv ? 'data-inv' : ''}`)}</div>`;
    const catsBox = () => `<div class="fld full" data-f="cats"><span class="lb">Danh mục <i>*</i></span><div class="checks">${(S.cats.items || []).map((c) => `<label class="check"><input type="checkbox" data-cat="${c.id}" ${P.cats.includes(c.id) ? 'checked' : ''}> ${Q.esc(c.name)}${c.hidden ? ' <small class="muted">(ẩn)</small>' : ''}</label>`).join('')}</div><div class="hint">Danh mục chọn đầu tiên là <b>danh mục chính</b> (dùng cho đường dẫn breadcrumb): <b data-main>${Q.esc(P.cats[0] ? Q.catName(P.cats[0]) : '—')}</b></div></div>`;

    pane('chung').innerHTML = `<div class="form-grid">
      ${F('name', 'Tên sản phẩm', { req: true, full: true, ph: 'Ví dụ: Định vị ô tô VT05 Pro 4G' })}
      ${F('model', 'Mã sản phẩm (model)', { req: true, ph: 'VT05 Pro', hint: 'Hiện ở trang sản phẩm, bảng so sánh, bảng giá.' })}
      ${F('sku', 'SKU', { ph: 'VT05-PRO-4G', hint: 'Mã quản lý kho (không bắt buộc).' })}
      ${isNew ? F('id', 'Mã nội bộ (không đổi về sau)', { ph: 'tự tạo từ mã sản phẩm', hint: 'Chữ thường không dấu, số, gạch ngang. Để trống sẽ tự tạo.' }) : ''}
      ${F('brand', 'Thương hiệu', { ph: 'Viettech, Vietmap, 70mai…', hint: 'Với camera: dùng cho bộ lọc thương hiệu.' })}
      ${catsBox()}
      ${F('kind', 'Loại thiết bị', { type: 'select', opts: KINDS, hint: 'Quyết định cách lắp, các bước hướng dẫn mặc định và bộ lọc.' })}
      ${F('use', 'Dùng cho', { ph: 'Ô tô, xe máy' })}
      ${F('conn', 'Kết nối', { ph: '4G' })}
      ${F('power', 'Nguồn điện', { ph: 'Đấu nguồn xe / Pin 10.000mAh' })}
      <div class="fld full"><span class="lb">Thẻ ngắn trên thẻ sản phẩm</span><div data-rows="chips"></div><div class="hint">Hiện 3 thẻ đầu dưới tên sản phẩm ở danh sách. Ví dụ: 4G, Có dây, Siêu nhỏ.</div></div>
      <div class="full">${SW('gsht', 'Hợp chuẩn giám sát hành trình', 'Dùng làm phù hiệu xe kinh doanh vận tải.')}</div></div>`;

    pane('gia').innerHTML = `<div class="form-grid">
      ${F('price', 'Giá bán (đồng)', { type: 'money', req: true, hint: 'Đổi giá ở đây sẽ cập nhật mọi nơi: thẻ sản phẩm, trang sản phẩm, bảng giá, so sánh, giỏ hàng, tìm kiếm.' })}
      ${F('old', 'Giá niêm yết / giá cũ (đồng)', { type: 'money', hint: 'Để trống nếu không giảm giá. Nếu cao hơn giá bán sẽ hiện gạch ngang và % giảm.' })}
      ${F('promo', 'Khuyến mãi (dòng nổi bật dưới giá)', { full: true, ph: 'Ví dụ: Giảm thêm 100.000đ khi mua kèm SIM 2 năm', hint: 'Để trống nếu không có.' })}
      ${F('stock', 'Tình trạng hàng', { type: 'select', opts: STOCK.map((s) => [s[0], s[1]]) })}
      ${F('badge', 'Nhãn nổi bật trên ảnh', { ph: 'Mới, Hot…', hint: 'Hiện ở góc ảnh nếu sản phẩm không đang giảm giá.' })}
      <div class="full">${SW('best', 'Sản phẩm bán chạy', 'Xuất hiện ở nhóm “Sản phẩm bán chạy” trang chủ và mục nổi bật.')}${SW('gift', 'Có quà tặng tiêu chuẩn', 'SIM 4G 12 tháng, app 1 năm, lắp miễn phí HN & HCM (sửa danh sách quà ở Giao diện › Thương hiệu).')}</div>
      <div class="fld full"><span class="lb">Ưu đãi đi kèm riêng cho sản phẩm này</span><div data-rows="offers"></div><div class="hint">Để trống để dùng danh sách mặc định.</div></div></div>`;

    pane('anh').innerHTML = `<div class="section-t">Ảnh đại diện</div><div data-img="image"></div>
      <div class="section-t">Album ảnh (kéo thả để sắp xếp)</div><p class="muted small" style="margin-top:0">Hiện dưới ảnh chính trên trang sản phẩm.</p><div data-gal="gallery"></div>
      <div class="section-t">Ảnh chi tiết</div><p class="muted small" style="margin-top:0">Chỉ hiện khi sản phẩm chưa có bài mô tả chi tiết.</p><div data-gal="desc_images"></div>
      <div class="section-t">Video giới thiệu</div><div class="form-grid">${F('video', 'Đường dẫn YouTube', { full: true, ph: 'https://www.youtube.com/watch?v=…', hint: 'Hiện thành mục “Video giới thiệu” trên trang sản phẩm.' })}</div><div data-vid style="max-width:480px;margin-top:10px"></div>
      <p class="note" style="margin-top:16px">Ảnh tải lên được tự thu nhỏ (tối đa 1600px) và chuyển sang định dạng WebP trước khi lưu.</p>`;

    pane('noidung').innerHTML = `<div class="form-grid">${F('lead', 'Mô tả ngắn', { type: 'textarea', full: true, rows: 3, req: true, hint: 'Hiện ngay dưới giá và trong mô tả tìm kiếm.' })}</div>
      <div class="section-t">Mô tả chi tiết</div><div data-wys="desc_html"></div>
      <div class="section-t">Tính năng nổi bật</div><div data-rows="feat"></div>
      <div class="section-t">Hướng dẫn sử dụng</div><p class="muted small" style="margin-top:0">Để trống để dùng 4 bước mặc định theo loại thiết bị.</p><div data-wys="usage_html" data-h="260"></div>
      <div class="section-t">Chính sách bảo hành</div><p class="muted small" style="margin-top:0">Để trống để dùng nội dung bảo hành chung.</p><div data-wys="warranty_html" data-h="240"></div>
      <div class="section-t">Câu hỏi thường gặp riêng</div><p class="muted small" style="margin-top:0">Để trống để dùng câu hỏi chung.</p><div data-rows="faq"></div>`;

    pane('thongso').innerHTML = `<p class="muted" style="margin-top:0">Các dòng tự động: Mã sản phẩm, Dùng cho, Kết nối, Nguồn điện, Cách lắp, Hợp chuẩn GSHT, Quà tặng SIM, Giá bán (lấy từ các tab khác). Thêm dòng dưới đây để bổ sung; dòng trùng tên sẽ thay giá trị dòng tự động.</p>
      <div class="inline" style="margin-bottom:10px"><b class="small">Chèn mẫu theo ngành hàng:</b>${Object.keys(SPEC_TPL).map((k) => `<button type="button" class="btn btn-xs" data-tpl="${Q.esc(k)}">${Q.esc(k)}</button>`).join('')}</div><div data-rows="specs"></div>`;

    pane('seo').innerHTML = `<div class="form-grid">
      ${F('seo_title', 'SEO Title', { full: true, max: 60, ph: 'Để trống: tự tạo “Tên | Giá … | Viettech”' })}
      ${F('seo_desc', 'Meta Description', { type: 'textarea', full: true, rows: 3, max: 160, ph: 'Để trống: dùng mô tả ngắn + hotline' })}
      ${F('slug', 'Đường dẫn (URL)', { req: true, full: true, hint: '' })}
      <div class="fld full"><span class="lb">Xem trước trên Google</span><div class="serp" data-serp></div></div>
      <div class="fld full"><span class="lb">Ảnh chia sẻ mạng xã hội (Facebook, Zalo)</span><div data-img="og_image"></div></div></div>`;

    pane('hienthi').innerHTML = `${SW('hidden', 'Hiển thị sản phẩm trên website', 'Tắt: sản phẩm bị gỡ khỏi mọi danh sách, tìm kiếm, so sánh, giỏ hàng và trang riêng.', true)}
      ${SW('home', 'Hiển thị ở trang chủ', 'Tắt: không xuất hiện trong các khối sản phẩm của trang chủ.')}
      ${SW('best', 'Hiển thị trong nhóm bán chạy', 'Giống ô “Sản phẩm bán chạy” ở tab Giá & trạng thái.')}
      <div class="form-grid" style="margin-top:12px">${F('order', 'Thứ tự hiển thị', { type: 'number', hint: 'Số nhỏ đứng trước trong danh mục và danh sách.' })}</div>
      <div class="section-t">Sản phẩm liên quan</div><p class="muted small" style="margin-top:0">Để trống: tự chọn sản phẩm cùng danh mục. Kéo thả để sắp xếp.</p><div data-rel></div>`;

    // --- gắn sự kiện ---
    const setErr = (k, msg) => { const f = v.querySelector(`[data-f="${k}"]`); if (!f) return; f.classList.toggle('bad', !!msg); const h = f.querySelector('.hint'); if (msg) { h.dataset.orig = h.dataset.orig != null ? h.dataset.orig : h.innerHTML; h.textContent = msg; } else if (h.dataset.orig != null) { h.innerHTML = h.dataset.orig; delete h.dataset.orig; } };
    v.querySelectorAll('[data-k]').forEach((el) => {
      const k = el.dataset.k;
      el.addEventListener('input', () => {
        if (el.hasAttribute('data-money')) { const n = Q.num(el.value, 0); P[k] = n; } else if (k === 'order') P[k] = Q.num(el.value, 100); else P[k] = el.value;
        if (k === 'name' && isNew && !slugTouched) { P.slug = Q.slugify(P.name); const s = v.querySelector('[data-k=slug]'); if (s) s.value = P.slug; }
        if (k === 'slug') slugTouched = true;
        dirty(); live();
      });
      if (el.hasAttribute('data-money')) el.addEventListener('blur', () => { el.value = P[k] ? Number(P[k]).toLocaleString('vi-VN') : ''; });
    });
    let slugTouched = !isNew;
    v.querySelectorAll('[data-sw]').forEach((el) => el.addEventListener('change', () => {
      const k = el.dataset.sw; P[k] = el.hasAttribute('data-inv') ? !el.checked : el.checked;
      v.querySelectorAll(`[data-sw="${k}"]`).forEach((o) => { if (o !== el) o.checked = el.checked; });
      dirty();
    }));
    v.querySelectorAll('[data-cat]').forEach((el) => el.addEventListener('change', () => {
      const c = el.dataset.cat; P.cats = P.cats.filter((x) => x !== c); if (el.checked) P.cats.push(c);
      v.querySelector('[data-main]').textContent = P.cats[0] ? Q.catName(P.cats[0]) : '—'; dirty(); setErr('cats', '');
    }));
    v.querySelectorAll('[data-rows]').forEach((box) => {
      const k = box.dataset.rows;
      if (!Array.isArray(P[k])) P[k] = [];
      const fields = k === 'specs' ? [{ k: 'k', ph: 'Tên thông số' }, { k: 'v', ph: 'Giá trị' }] : k === 'faq' ? [{ k: 'q', ph: 'Câu hỏi' }, { k: 'a', ph: 'Trả lời', type: 'textarea' }] : [{ k: '_', ph: k === 'chips' ? 'Ví dụ: 4G' : k === 'offers' ? 'Ví dụ: Tặng SIM 4G 12 tháng' : 'Tính năng' }];
      const r = Q.rowsEditor(box, P[k], fields, dirty, { addText: k === 'specs' ? 'Thêm dòng thông số' : k === 'faq' ? 'Thêm câu hỏi' : 'Thêm dòng' });
      if (k === 'specs') v.querySelectorAll('[data-tpl]').forEach((b) => { b.onclick = () => { const have = new Set(P.specs.map((x) => x.k)); SPEC_TPL[b.dataset.tpl].forEach((n) => { if (!have.has(n)) P.specs.push({ k: n, v: '' }); }); r.redraw(); dirty(); }; });
    });
    v.querySelectorAll('[data-img]').forEach((box) => { const k = box.dataset.img; Q.imageField(box, P[k], (u) => { P[k] = u; dirty(); setErr('image', ''); }, { folder: 'san-pham', hint: k === 'og_image' ? 'Để trống: dùng ảnh đại diện. Nên 1200×630.' : 'Ảnh thật, vuông, nền trắng.' }); });
    v.querySelectorAll('[data-gal]').forEach((box) => { const k = box.dataset.gal; if (!Array.isArray(P[k])) P[k] = []; Q.galleryField(box, P[k], dirty, { folder: 'san-pham' }); });
    // sản phẩm liên quan
    const relBox = v.querySelector('[data-rel]');
    const drawRel = () => {
      relBox.innerHTML = '';
      const sel = Q.h(`<select class="sel" style="max-width:420px"><option value="">+ Thêm sản phẩm liên quan…</option>${Q.productList().filter((x) => x.id !== P.id && !P.related.includes(x.id)).map((x) => `<option value="${x.id}">${Q.esc(x.model)} – ${Q.esc(x.name)}</option>`).join('')}</select>`);
      sel.onchange = () => { if (sel.value) { P.related.push(sel.value); dirty(); drawRel(); } };
      const list = Q.h('<div class="rows" style="margin-bottom:8px"></div>');
      P.related.forEach((id, i) => { const x = S.products[id]; const row = Q.h(`<div class="row-i"><span class="grip">⋮⋮</span><div style="flex:1;padding:6px 0">${x ? Q.esc(x.model + ' – ' + x.name) : Q.esc(id) + ' <small class="muted">(không còn)</small>'}</div><button type="button" class="btn btn-xs btn-danger">×</button></div>`); row.querySelector('button').onclick = () => { P.related.splice(i, 1); dirty(); drawRel(); }; list.appendChild(row); });
      Sortable.create(list, { handle: '.grip', onEnd: (e) => { const [m] = P.related.splice(e.oldIndex, 1); P.related.splice(e.newIndex, 0, m); dirty(); } });
      relBox.append(list, sel);
    };
    if (!Array.isArray(P.related)) P.related = [];
    drawRel();
    // tab
    const openTab = (k) => {
      v.querySelectorAll('.tabs [data-t]').forEach((b) => b.classList.toggle('on', b.dataset.t === k));
      v.querySelectorAll('[data-p]').forEach((p) => { p.hidden = p.dataset.p !== k; });
      if (k === 'noidung') v.querySelectorAll('[data-wys]').forEach((box) => { const key = box.dataset.wys; if (!eds[key]) eds[key] = Q.wysiwyg(box, P[key], { height: +box.dataset.h || 480, folder: 'mo-ta', alt: () => P.name, onChange: dirty }); });
    };
    v.querySelectorAll('.tabs [data-t]').forEach((b) => { b.onclick = () => openTab(b.dataset.t); });
    // hiển thị động: đếm ký tự, serp, video, url trùng
    const live = () => {
      v.querySelectorAll('[data-max]').forEach((el) => { const c = v.querySelector(`[data-c="${el.dataset.k}"]`); const n = el.value.length; c.textContent = n + '/' + el.dataset.max; c.classList.toggle('over', n > +el.dataset.max); });
      const title = P.seo_title || `${P.name} | Giá ${Q.vnd(P.price)} | Viettech`;
      const desc = (P.seo_desc || (P.lead + ' Gọi ' + (S.site.hotline || '') + '.')).slice(0, 158);
      v.querySelector('[data-serp]').innerHTML = `<div class="u">dinhvitoancau.net › ${Q.esc(P.slug || '…')}</div><div class="t">${Q.esc(title)}</div><div class="d">${Q.esc(desc)}</div>`;
      const own = P.slug ? Q.slugOwner(P.slug, orig) : '';
      const sf = v.querySelector('[data-f=slug] .hint');
      if (!/^[a-z0-9-]+$/.test(P.slug || '')) setErr('slug', 'Chỉ dùng chữ thường không dấu, số và dấu gạch ngang.');
      else if (own) setErr('slug', 'Cảnh báo: URL trùng với ' + own + '.');
      else { setErr('slug', ''); sf.innerHTML = 'dinhvitoancau.net/<b>' + Q.esc(P.slug) + '</b>' + (orig && orig.slug !== P.slug ? `<br><span style="color:var(--warn)">Đổi URL sản phẩm cũ: hệ thống sẽ tự tạo chuyển hướng 301 từ /${Q.esc(orig.slug)} sang URL mới để giữ thứ hạng Google.</span>` : (orig ? ' · Nên giữ nguyên URL của sản phẩm cũ.' : '')); }
      const vb = v.querySelector('[data-vid]'); const m = String(P.video || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{6,20})/);
      vb.innerHTML = m ? `<div style="position:relative;padding-top:56.25%"><iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" style="position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:8px" allowfullscreen loading="lazy"></iframe></div>` : (P.video ? '<div class="note warn">Không nhận ra đường dẫn YouTube.</div>' : '');
    };
    live();
    const collect = () => { Object.entries(eds).forEach(([k, e]) => { P[k] = e.get(); }); ['chips', 'feat', 'offers'].forEach((k) => { P[k] = (P[k] || []).map((x) => String(x).trim()).filter(Boolean); }); P.specs = (P.specs || []).filter((x) => String(x.k || '').trim()); P.faq = (P.faq || []).filter((x) => String(x.q || '').trim()); return P; };
    const validate = () => {
      const errs = [];
      const need = [['name', 'chung', 'Nhập tên sản phẩm'], ['model', 'chung', 'Nhập mã sản phẩm'], ['lead', 'noidung', 'Nhập mô tả ngắn']];
      need.forEach(([k, t, msg]) => { if (!String(P[k] || '').trim()) { setErr(k, msg); errs.push([t, msg]); } else setErr(k, ''); });
      if (!P.cats.length) { setErr('cats', 'Chọn ít nhất 1 danh mục'); errs.push(['chung', 'Chọn danh mục']); }
      if (!(P.price >= 0)) errs.push(['gia', 'Giá bán không hợp lệ']);
      if (P.old && P.old < P.price) { setErr('old', 'Giá niêm yết thấp hơn giá bán, sẽ không hiện gạch giá.'); }
      if (!/^[a-z0-9-]+$/.test(P.slug || '')) errs.push(['seo', 'Đường dẫn URL không hợp lệ']);
      else if (Q.slugOwner(P.slug, orig)) errs.push(['seo', 'URL trùng: ' + Q.slugOwner(P.slug, orig)]);
      v.querySelectorAll('.tabs [data-t]').forEach((b) => { const bad = errs.some((e) => e[0] === b.dataset.t); let dot = b.querySelector('.bad'); if (bad && !dot) b.insertAdjacentHTML('beforeend', '<i class="bad"></i>'); if (!bad && dot) dot.remove(); });
      if (errs.length) { openTab(errs[0][0]); Q.toast('Chưa lưu được', errs.map((e) => e[1]).join(' · '), 'err', 7000); }
      return !errs.length;
    };
    v.querySelector('[data-a=save]').onclick = async (e) => {
      collect();
      if (!P.model && P.name) P.model = P.name;
      if (!validate()) return;
      if (isNew) {
        let id = Q.slugify(P.id || P.model || P.name); if (!id) id = 'sp-' + Q.rand(4);
        while (S.products[id] || S.trash[id]) id += '-' + Q.rand(2);
        P.id = id; P.sku = P.sku || P.model;
      }
      P.updated = Q.today();
      const changes = [{ path: Q.path.product(P.id), data: P }];
      if (orig && orig.slug !== P.slug) { Q.addRedirect(orig.slug, P.slug); changes.push({ path: Q.path.redirects, data: S.redirects }); }
      const bt = e.currentTarget; bt.disabled = true;
      try {
        await Q.save((isNew ? 'Thêm sản phẩm ' : 'Sửa sản phẩm ') + P.model, changes);
        S.products[P.id] = Q.clone(P); Q.draft.drop(draftKey); Q.setDirty(false); Q.emit('data');
        if (isNew) { history.replaceState(null, '', '#/san-pham/' + encodeURIComponent(P.id)); Q.render(); }
      } catch (er) { if (orig && orig.slug !== P.slug) S.redirects.items = S.redirects.items.filter((x) => x.from !== '/' + orig.slug); }
      bt.disabled = false;
    };
    v.querySelector('[data-a=draft]').onclick = () => { if (Q.draft.save(draftKey, collect())) { Q.toast('Đã lưu nháp trên trình duyệt này', 'Bản nháp chưa đưa lên website. Mở lại sản phẩm để tiếp tục.', 'ok'); Q.setDirty(false); } };
    v.querySelector('[data-a=preview]').onclick = () => {
      collect();
      const id = P.id || Q.slugify(P.model || P.name) || 'xem-truoc';
      Q.preview.open('/' + (P.slug || id), () => ({ [Q.path.product(id)]: Object.assign(Q.clone(P), { id, hidden: false }) }));
    };
    const dl = v.querySelector('[data-a=draft-load]');
    if (dl) dl.onclick = () => { Q.pendingDraft = { key: draftKey, data: d.data }; Q.draft.drop(draftKey); Q.render(); };
    const dd = v.querySelector('[data-a=draft-drop]'); if (dd) dd.onclick = () => { Q.draft.drop(draftKey); v.querySelector('[data-draft]').remove(); };
    const dupB = v.querySelector('[data-a=dup]'); if (dupB) dupB.onclick = () => { Q.dupSource = P.id; Q.go('#/san-pham/moi'); };
    const hb = v.querySelector('[data-a=hist]'); if (hb) hb.onclick = () => Q.fileHistory(Q.path.product(P.id), 'Phiên bản cũ: ' + P.model);
  }, { nav: 'products' });

})(window.QT);
