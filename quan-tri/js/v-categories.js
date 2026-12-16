/* VIETTECH ADMIN – Danh mục dạng cây cha - con, kéo thả thứ tự, menu, trang chủ, SEO, bộ lọc. */
(function (Q) {
  'use strict';
  const S = Q.S;
  const ICONS = [['car', 'Ô tô'], ['bike', 'Xe máy'], ['battery', 'Pin / không dây'], ['truck', 'Xe tải'], ['camera', 'Camera'], ['nav', 'Dẫn đường'], ['screen', 'Màn hình'], ['doc', 'Giấy tờ'], ['wrench', 'Phụ kiện'], ['shield', 'Bảo vệ']];
  const MENU = [['', 'Không hiện trên menu'], ['mega', 'Menu lớn (kèm danh sách sản phẩm)'], ['mini', 'Menu nhỏ (kèm danh mục con)'], ['link', 'Chỉ là liên kết']];
  const FILTERS = [['power', 'Loại định vị (có dây / OBD / pin)'], ['gsht', 'Tiêu chuẩn GSHT'], ['brand', 'Thương hiệu (camera)'], ['kind', 'Kiểu camera'], ['price', 'Khoảng giá']];

  Q.route('danh-muc(?:/([^/]+))?', (v, selId) => {
    Q.crumbs([[null, 'Danh mục']]);
    let items = Q.clone(S.cats.items || []);
    const orig = Q.clone(S.cats.items || []);
    let sel = selId && items.find((c) => c.id === selId) ? selId : (items[0] || {}).id;
    const count = (id) => Object.values(S.products).filter((p) => (p.cats || []).includes(id)).length;
    const countShown = (id) => Object.values(S.products).filter((p) => !p.hidden && (p.cats || []).includes(id)).length;
    v.innerHTML = `<div class="page-h"><div><h1>Danh mục sản phẩm</h1><p>Kéo thả để đổi thứ tự (thứ tự này dùng cho menu, trang chủ, footer, thanh bên). Danh mục mới tự xuất hiện trên website theo cấu hình.</p></div>
      <div class="acts"><button class="btn" data-a="add-child">${Q.ic('plus')}Tạo danh mục con</button><button class="btn btn-primary" data-a="add">${Q.ic('plus')}Thêm danh mục</button></div></div>
      <div class="grid" style="grid-template-columns:minmax(0,420px) minmax(0,1fr);align-items:start" data-g>
        <div class="card"><div class="card-h"><h2>Cây danh mục</h2><span class="muted small" style="margin-left:auto">${items.length} danh mục</span></div><div class="card-b" data-tree></div></div>
        <div class="card" data-form></div></div>
      <div class="savebar" hidden><span class="dirty-dot">Danh mục có thay đổi chưa lưu</span><span class="sp"></span><button class="btn btn-sm" data-a="discard">Huỷ thay đổi</button><button class="btn btn-sm" data-a="preview">${Q.ic('eye')}Xem trước</button><button class="btn btn-sm btn-orange" data-a="save">${Q.ic('rocket')}Lưu & xuất bản</button></div>`;
    if (matchMedia('(max-width:1023px)').matches) v.querySelector('[data-g]').style.gridTemplateColumns = 'minmax(0,1fr)';
    const changed = () => !Q.same(items, orig);
    const sync = () => { v.querySelector('.savebar').hidden = !changed(); Q.setDirty(changed()); };
    const tops = () => items.filter((c) => !c.parent || !items.some((x) => x.id === c.parent));
    const kids = (id) => items.filter((c) => c.parent === id);
    const node = (c) => `<li data-id="${Q.esc(c.id)}"><div class="tn ${c.id === sel ? 'on' : ''} ${c.hidden ? 'hid' : ''}"><span class="grip" title="Kéo để sắp xếp">⋮⋮</span>${c.image ? `<img src="${Q.esc(Q.src(c.image))}" alt="">` : ''}<span class="nm">${Q.esc(c.name)}</span>
      <span class="meta">${c.menu ? '<span class="chip blue" title="Hiện trên menu">Menu</span>' : ''}${c.home ? '<span class="chip ok" title="Hiện ở trang chủ">Trang chủ</span>' : ''}<span class="chip" title="Số sản phẩm">${count(c.id)}</span></span></div>
      <ul class="tree" data-parent="${Q.esc(c.id)}">${kids(c.id).map(node).join('')}</ul></li>`;
    function drawTree() {
      const box = v.querySelector('[data-tree]');
      box.innerHTML = `<ul class="tree" data-parent="">${tops().map(node).join('')}</ul>`;
      box.querySelectorAll('ul.tree').forEach((ul) => Sortable.create(ul, { group: 'cats', handle: '.grip', animation: 150, fallbackOnBody: true, swapThreshold: 0.6, onEnd: reorder }));
      box.querySelectorAll('.tn').forEach((tn) => { tn.onclick = (e) => { if (e.target.closest('.grip')) return; sel = tn.parentElement.dataset.id; drawTree(); drawForm(); }; });
    }
    function reorder() {
      // đọc lại thứ tự + cha từ cây sau khi kéo thả
      const box = v.querySelector('[data-tree]');
      const order = [];
      const walk = (ul, parent) => { [...ul.children].forEach((li) => { const c = items.find((x) => x.id === li.dataset.id); if (!c) return; if ((c.parent || '') !== parent) { c.parent = parent; if (parent && c.menu === 'mega') c.menu = ''; } order.push(c); const sub = li.querySelector(':scope > ul.tree'); if (sub) walk(sub, c.id); }); };
      walk(box.querySelector(':scope > ul.tree'), '');
      items = order; drawTree(); drawForm(); sync();
    }
    function drawForm() {
      const c = items.find((x) => x.id === sel);
      const box = v.querySelector('[data-form]');
      if (!c) { box.innerHTML = '<div class="empty">Chọn một danh mục bên trái để sửa.</div>'; return; }
      c.filters = c.filters || {};
      const n = count(c.id);
      const isNewCat = !orig.some((x) => x.id === c.id);
      box.innerHTML = `<div class="card-h"><h2>${Q.esc(c.name || 'Danh mục mới')}</h2><div class="acts"><a class="btn btn-sm" href="#/san-pham?cat=${encodeURIComponent(c.id)}" data-a="prods">${n} sản phẩm (${countShown(c.id)} đang hiện)</a><a class="btn btn-sm" href="${Q.esc((S.me.production ? 'https://dinhvitoancau.net/' : '/') + c.slug)}" target="_blank" rel="noopener">${Q.ic('ext')}Xem</a><button class="btn btn-sm btn-danger" data-a="del">${Q.ic('trash')}Xoá</button></div></div>
        <div class="card-b"><div class="form-grid">
          <div class="fld" data-f="name"><label>Tên danh mục <i>*</i></label><input data-k="name" value="${Q.esc(c.name)}"><div class="hint"></div></div>
          <div class="fld"><label>Tên hiển thị trên menu</label><input data-k="menu_label" value="${Q.esc(c.menu_label || '')}" placeholder="${Q.esc(c.name)}"></div>
          <div class="fld" data-f="slug"><label>Đường dẫn (URL) <i>*</i></label><input data-k="slug" value="${Q.esc(c.slug)}"><div class="hint"></div></div>
          <div class="fld"><label>Danh mục cha</label><select data-k="parent"><option value="">— Không (danh mục gốc) —</option>${items.filter((x) => x.id !== c.id && !x.parent).map((x) => `<option value="${x.id}" ${c.parent === x.id ? 'selected' : ''}>${Q.esc(x.name)}</option>`).join('')}</select></div>
          ${isNewCat ? `<div class="fld"><label>Mã nội bộ</label><input data-k="id" value="${Q.esc(c.id)}"><div class="hint">Không đổi về sau. Chữ thường không dấu.</div></div>` : `<div class="fld"><label>Mã nội bộ</label><input value="${Q.esc(c.id)}" disabled></div>`}
          <div class="fld"><label>Biểu tượng (khi chưa có ảnh)</label><select data-k="icon">${ICONS.map(([a, b]) => `<option value="${a}" ${c.icon === a ? 'selected' : ''}>${b}</option>`).join('')}</select></div>
          <div class="fld full"><span class="lb">Ảnh đại diện</span><div data-img></div></div>
          <div class="fld full"><label>Mô tả ngắn</label><textarea data-k="desc" rows="2">${Q.esc(c.desc || '')}</textarea><div class="hint">Hiện dưới tiêu đề trang danh mục và trong menu lớn.</div></div>
          <div class="fld full"><label>Nội dung giới thiệu (SEO) cuối trang danh mục</label><textarea data-k="seo" rows="4">${Q.esc(c.seo || '')}</textarea></div>
        </div>
        <div class="section-t">Hiển thị</div>
        <div class="toggle-row"><div><b>Hiển thị danh mục</b><small>Tắt: ẩn trang danh mục khỏi website, menu, bộ lọc.</small></div>${Q.sw(!c.hidden, 'data-sw="hidden" data-inv')}</div>
        <div class="toggle-row"><div><b>Xuất hiện trên trang chủ</b><small>Ô danh mục trong khối “Danh mục sản phẩm”.</small></div>${Q.sw(!!c.home, 'data-sw="home"')}</div>
        <div class="toggle-row"><div><b>Xuất hiện ở footer</b><small>Danh sách “Danh mục sản phẩm” cuối trang.</small></div>${Q.sw(c.footer !== false, 'data-sw="footer"')}</div>
        <div class="form-grid" style="margin-top:10px"><div class="fld full"><label>Xuất hiện trên menu chính</label><select data-k="menu">${MENU.map(([a, b]) => `<option value="${a}" ${(c.menu || '') === a ? 'selected' : ''}>${b}</option>`).join('')}</select><div class="hint">Menu lớn: rê chuột hiện 6 sản phẩm của danh mục. Menu nhỏ: hiện danh sách danh mục con.</div></div></div>
        <div class="section-t">SEO riêng</div>
        <div class="form-grid"><div class="fld full"><label>SEO Title</label><input data-k="seo_title" value="${Q.esc(c.seo_title || '')}" placeholder="${Q.esc(c.name + ' chính hãng, giá tốt | Viettech')}"></div>
          <div class="fld full"><label>Meta Description</label><textarea data-k="seo_desc" rows="2" placeholder="${Q.esc(c.desc || '')}">${Q.esc(c.seo_desc || '')}</textarea></div></div>
        <div class="section-t">Bộ lọc trên trang danh mục</div>
        <div class="checks">${FILTERS.map(([k, t]) => `<label class="check"><input type="checkbox" data-flt="${k}" ${c.filters[k] !== false ? 'checked' : ''}> ${t}</label>`).join('')}</div>
        <p class="muted small">Bộ lọc chỉ hiện khi danh mục có từ 2 lựa chọn trở lên ở tiêu chí đó.</p></div>`;
      const oldSlug = (orig.find((x) => x.id === c.id) || {}).slug;
      const check = () => {
        const sf = box.querySelector('[data-f=slug]'), h = sf.querySelector('.hint');
        const own = Q.slugOwner(c.slug, S.cats.items.find((x) => x.id === c.id));
        const dupe = items.some((x) => x !== c && x.slug === c.slug);
        const bad = !/^[a-z0-9-]+$/.test(c.slug || '') ? 'Chỉ dùng chữ thường không dấu, số, gạch ngang.' : (dupe ? 'URL trùng danh mục khác.' : (own && !/^danh mục/.test(own) ? 'URL trùng với ' + own : ''));
        sf.classList.toggle('bad', !!bad); h.innerHTML = bad || ('dinhvitoancau.net/<b>' + Q.esc(c.slug) + '</b>' + (oldSlug && oldSlug !== c.slug ? '<br><span style="color:var(--warn)">Đổi URL: sẽ tự tạo chuyển hướng 301 từ /' + Q.esc(oldSlug) + '.</span>' : ''));
        box.querySelector('[data-f=name]').classList.toggle('bad', !c.name);
      };
      box.querySelectorAll('[data-k]').forEach((el) => el.addEventListener('input', () => {
        const k = el.dataset.k; c[k] = el.value;
        if (k === 'name' && isNewCat) {
          if (!c._slugTouched) { c.slug = Q.slugify(c.name); box.querySelector('[data-k=slug]').value = c.slug; }
          if (!c._idTouched) { let nid = Q.slugify(c.name).slice(0, 40).replace(/-+$/, '') || 'danh-muc-moi'; const base = nid; let n = 2; while (items.some((x) => x !== c && x.id === nid)) nid = base + '-' + n++; c.id = nid; sel = nid; const ii = box.querySelector('[data-k=id]'); if (ii) ii.value = nid; }
        }
        if (k === 'id') c._idTouched = true;
        if (k === 'slug') c._slugTouched = true;
        if (k === 'parent' && c.parent && c.menu === 'mega') c.menu = '';
        if (k === 'id') c.id = Q.slugify(el.value);
        check(); sync();
        if (k === 'name' || k === 'parent' || k === 'menu') { const keep = sel = c.id; drawTree(); sel = keep; }
      }));
      box.querySelectorAll('[data-sw]').forEach((el) => el.addEventListener('change', () => { const k = el.dataset.sw; c[k] = el.hasAttribute('data-inv') ? !el.checked : el.checked; sync(); drawTree(); }));
      box.querySelectorAll('[data-flt]').forEach((el) => el.addEventListener('change', () => { c.filters[el.dataset.flt] = el.checked; sync(); }));
      Q.imageField(box.querySelector('[data-img]'), c.image, (u) => { c.image = u; sync(); drawTree(); }, { folder: 'danh-muc' });
      box.querySelector('[data-a=del]').onclick = async () => {
        if (n) { Q.toast('Không xoá được', `Danh mục đang có ${n} sản phẩm. Hãy chuyển sản phẩm sang danh mục khác (Sản phẩm › chọn nhiều › Đổi danh mục) hoặc tắt “Hiển thị danh mục”.`, 'warn', 8000); return; }
        if (kids(c.id).length) { Q.toast('Không xoá được', 'Danh mục đang có danh mục con.', 'warn'); return; }
        if (!(await Q.confirm('Xoá danh mục “' + c.name + '”?', 'Danh mục sẽ bị gỡ khỏi website khi bấm Lưu. Có thể khôi phục ở Lịch sử thay đổi.', 'Xoá', true))) return;
        items = items.filter((x) => x !== c); sel = (items[0] || {}).id; drawTree(); drawForm(); sync();
      };
      check();
    }
    const addCat = (parent) => {
      let id = 'danh-muc-moi'; while (items.some((x) => x.id === id)) id = 'danh-muc-moi-' + Q.rand(3);
      const c = { id, slug: id, name: '', icon: 'car', desc: '', seo: '', seo_title: '', seo_desc: '', hidden: false, image: '', parent: parent || '', menu: parent ? '' : '', menu_label: '', home: false, footer: true, filters: { power: true, gsht: true, brand: true, kind: true, price: true } };
      items.push(c); sel = id; drawTree(); drawForm(); sync();
      setTimeout(() => v.querySelector('[data-form] [data-k=name]').focus(), 30);
    };
    v.querySelector('[data-a=add]').onclick = () => addCat('');
    v.querySelector('[data-a=add-child]').onclick = () => { const c = items.find((x) => x.id === sel); addCat(c ? (c.parent || c.id) : ''); };
    v.querySelector('[data-a=discard]').onclick = () => { items = Q.clone(orig); drawTree(); drawForm(); sync(); };
    const clean = () => items.map((c) => { const o = Object.assign({}, c); delete o._slugTouched; delete o._idTouched; return o; });
    v.querySelector('[data-a=preview]').onclick = () => { const c = items.find((x) => x.id === sel); Q.preview.open('/' + (c && !c.hidden ? c.slug : ''), () => ({ [Q.path.cats]: { items: clean() } })); };
    v.querySelector('[data-a=save]').onclick = async (e) => {
      const ids = new Set();
      for (const c of items) {
        if (!c.name || !/^[a-z0-9-]+$/.test(c.slug || '') || !/^[a-z0-9-]+$/.test(c.id || '')) { sel = c.id; drawTree(); drawForm(); Q.toast('Danh mục chưa hợp lệ', 'Kiểm tra tên, mã nội bộ và URL của “' + (c.name || c.id) + '”.', 'err'); return; }
        if (ids.has(c.id)) { Q.toast('Trùng mã nội bộ', c.id, 'err'); return; } ids.add(c.id);
        if (items.some((x) => x !== c && x.slug === c.slug)) { Q.toast('Trùng URL', c.slug, 'err'); return; }
      }
      const out = clean();
      const changes = [{ path: Q.path.cats, data: Object.assign({}, S.cats, { items: out }) }];
      let red = false;
      out.forEach((c) => { const o = orig.find((x) => x.id === c.id); if (o && o.slug !== c.slug) red = Q.addRedirect(o.slug, c.slug) || red; });
      if (red) changes.push({ path: Q.path.redirects, data: S.redirects });
      e.currentTarget.disabled = true;
      try { await Q.save('Cập nhật danh mục', changes); S.cats = changes[0].data; Q.setDirty(false); Q.emit('data'); history.replaceState(null, '', '#/danh-muc/' + sel); Q.render(); }
      catch (er) { e.currentTarget && (e.currentTarget.disabled = false); }
    };
    drawTree(); drawForm();
  }, { nav: 'categories' });
})(window.QT);
