/* VIETTECH ADMIN – Giao diện website: thương hiệu, header & menu, banner, bố cục trang chủ, footer, xem trước, khôi phục.
   Chỉ cho chỉnh trong các mẫu khối có sẵn để không phá vỡ giao diện đã duyệt. */
(function (Q) {
  'use strict';
  const S = Q.S;
  const TABS = [['thuong-hieu', 'Nhận diện thương hiệu'], ['header', 'Header & menu'], ['banner', 'Banner trang chủ'], ['trang-chu', 'Bố cục trang chủ'], ['footer', 'Footer & liên hệ']];
  const FONTS = ['Be Vietnam Pro', 'Inter', 'Roboto', 'Montserrat', 'Nunito Sans', 'Mulish'];
  const THEME_DEF = { navy: '#102343', blue: '#1765D8', cta: '#F47721' };
  const ICONS = [['shield', 'Khiên'], ['wrench', 'Cờ lê'], ['truckfast', 'Xe giao hàng'], ['headset', 'Tai nghe'], ['checkc', 'Dấu tích'], ['gift', 'Quà'], ['phone', 'Điện thoại'], ['sim', 'SIM'], ['star', 'Ngôi sao'], ['clock', 'Đồng hồ']];
  const TYPE = {
    hero: ['Banner chính (hero)', 'Nội dung sửa ở tab “Banner trang chủ”'], commits: ['Cam kết dịch vụ', 'Dải 5 cam kết dưới banner'], cats: ['Danh mục sản phẩm', 'Các ô danh mục'],
    best: ['Sản phẩm bán chạy', 'Nhóm sản phẩm nổi bật'], cat: ['Nhóm sản phẩm theo danh mục', ''], products: ['Nhóm sản phẩm (tự chọn)', 'Mẫu khối thêm mới'], app: ['Ứng dụng GPS', 'Ảnh màn hình app + tính năng'],
    biz: ['Giải pháp doanh nghiệp', 'GSHT hợp chuẩn + giải pháp'], photos: ['Hình ảnh lắp đặt thực tế', 'Lưới ảnh có chú thích'], news: ['Tin tức', 'Bài viết mới nhất'], posts: ['Nhóm bài viết', 'Mẫu khối thêm mới'],
    help: ['Câu hỏi thường gặp + Form tư vấn', 'Khu 2 cột cuối trang'], banner: ['Banner ảnh', 'Ảnh quảng cáo toàn chiều ngang'], richtext: ['Nội dung kết hợp hình ảnh', 'Chữ + ảnh 2 cột'],
    promo: ['Khối chương trình ưu đãi', 'Nền màu thương hiệu + nút'], contact: ['Khối liên hệ', 'Hotline + form tư vấn đầy đủ'],
  };
  const TEMPLATES = ['banner', 'products', 'posts', 'richtext', 'promo', 'contact'];
  const NEWSEC = {
    banner: { title: 'Banner quảng cáo', image: '', image_mobile: '', url: '', alt: '' },
    products: { title: 'Nhóm sản phẩm mới', sub: '', cat: '', count: 5, products: [] },
    posts: { title: 'Bài viết', sub: '', count: 3, post_cat: '' },
    richtext: { title: 'Tiêu đề khối', html: '<p>Nội dung…</p>', image: '', image_side: 'right', btn_text: '', btn_url: '' },
    promo: { eyebrow: 'Ưu đãi', title: 'Chương trình ưu đãi', text: '', image: '', btn_text: 'Nhận ưu đãi', btn_url: '#tu-van', tone: 'navy' },
    contact: { title: 'Đăng ký tư vấn miễn phí', text: '' },
  };

  Q.route('giao-dien(?:/([^/]+))?', (v, tab) => {
    tab = TABS.some((t) => t[0] === tab) ? tab : 'thuong-hieu';
    const T = Q.clone(S.site);
    const orig = Q.clone(S.site);
    T.theme = Object.assign({ font: 'Be Vietnam Pro' }, THEME_DEF, T.theme || {});
    ['banners', 'home_sections', 'commits', 'topbar', 'quick_links', 'menu_links', 'mega_links', 'drawer_links', 'support_links', 'gifts', 'install_photos', 'app_screens'].forEach((k) => { if (!Array.isArray(T[k])) T[k] = []; });
    Q.crumbs([['#/giao-dien', 'Giao diện'], [null, TABS.find((t) => t[0] === tab)[1]]]);
    v.innerHTML = `<div class="page-h"><div><h1>Giao diện website</h1><p>Chỉnh nội dung, hình ảnh, thứ tự khối trong phạm vi các mẫu đã duyệt. Bấm “Xem trước” để xem đúng như website trước khi xuất bản.</p></div>
      <div class="acts"><button class="btn" data-a="hist">${Q.ic('restore')}Khôi phục phiên bản trước</button></div></div>
      <div class="card"><div class="tabs">${TABS.map(([k, t]) => `<button type="button" data-t="${k}" class="${k === tab ? 'on' : ''}">${t}</button>`).join('')}</div><div class="tab-pane" data-pane></div>
      <div class="editor-actions"><span class="dirty-dot" data-dirty-flag hidden>Có thay đổi chưa lưu</span><span class="sp"></span><button class="btn" data-a="discard">Huỷ thay đổi</button><button class="btn" data-a="draft">${Q.ic('save')}Lưu nháp</button><button class="btn" data-a="pv-d">${Q.ic('desktop')}Xem trước</button><button class="btn btn-orange" data-a="save">${Q.ic('rocket')}Xuất bản thay đổi</button></div></div>`;
    const pane = v.querySelector('[data-pane]');
    const dirty = () => Q.setDirty(!Q.same(clean(), orig));
    const clean = () => { const o = Q.clone(T); return o; };
    const eds = [];
    // ---- tiện ích trường ----
    const fText = (obj, k, label, o = {}) => {
      const el = Q.h(`<div class="fld ${o.full ? 'full' : ''}"><label>${label}</label>${o.area ? `<textarea rows="${o.rows || 3}"></textarea>` : `<input type="${o.type || 'text'}">`}${o.hint ? `<div class="hint">${o.hint}</div>` : ''}</div>`);
      const inp = el.querySelector('input,textarea'); inp.value = obj[k] == null ? '' : obj[k]; if (o.ph) inp.placeholder = o.ph;
      inp.addEventListener('input', () => { obj[k] = o.type === 'number' ? Q.num(inp.value, 0) : inp.value; o.on && o.on(inp.value); dirty(); });
      return el;
    };
    const fSel = (obj, k, label, opts, o = {}) => {
      const el = Q.h(`<div class="fld ${o.full ? 'full' : ''}"><label>${label}</label><select>${opts.map(([a, b]) => `<option value="${Q.esc(a)}">${Q.esc(b)}</option>`).join('')}</select>${o.hint ? `<div class="hint">${o.hint}</div>` : ''}</div>`);
      const s = el.querySelector('select'); s.value = obj[k] == null ? '' : obj[k]; s.onchange = () => { obj[k] = s.value; o.on && o.on(); dirty(); };
      return el;
    };
    const fSw = (obj, k, t, sub, def = true) => { const el = Q.h(`<div class="toggle-row"><div><b>${t}</b><small>${sub || ''}</small></div>${Q.sw(obj[k] == null ? def : !!obj[k])}</div>`); el.querySelector('input').onchange = (e) => { obj[k] = e.target.checked; dirty(); }; return el; };
    const fImg = (obj, k, label, o = {}) => { const el = Q.h(`<div class="fld ${o.full ? 'full' : ''}"><span class="lb">${label}</span><div></div>${o.hint ? `<div class="hint">${o.hint}</div>` : ''}</div>`); Q.imageField(el.children[1], obj[k], (u) => { obj[k] = u; dirty(); }, { folder: o.folder || 'giao-dien', wide: o.wide }); return el; };
    const fRows = (obj, k, label, fields, o = {}) => { if (!Array.isArray(obj[k])) obj[k] = []; const el = Q.h(`<div class="fld full"><span class="lb">${label}</span><div></div>${o.hint ? `<div class="hint">${o.hint}</div>` : ''}</div>`); Q.rowsEditor(el.children[1], obj[k], fields, dirty, { addText: o.add, folder: 'giao-dien' }); return el; };
    const LINK = [{ k: 'text', ph: 'Chữ hiển thị' }, { k: 'url', ph: '/duong-dan hoặc https://…' }, { k: 'on', type: 'check', ph: 'Hiện' }];
    const grid = (...els) => { const g = Q.h('<div class="form-grid"></div>'); els.forEach((e) => e && g.appendChild(e)); return g; };
    const sec = (t) => Q.h(`<div class="section-t">${t}</div>`);
    const fProducts = (obj, k, label, hint) => {
      if (!Array.isArray(obj[k])) obj[k] = [];
      const el = Q.h(`<div class="fld full"><span class="lb">${label}</span><div></div><div class="hint">${hint || ''}</div></div>`);
      const box = el.children[1];
      const draw = () => {
        box.innerHTML = '';
        const list = Q.h('<div class="rows"></div>');
        obj[k].forEach((id, i) => { const p = S.products[id]; const r = Q.h(`<div class="row-i"><span class="grip">⋮⋮</span><div style="flex:1;padding:6px 0">${p ? Q.esc(p.model + ' – ' + p.name) : Q.esc(id)}</div><button type="button" class="btn btn-xs btn-danger">×</button></div>`); r.querySelector('button').onclick = () => { obj[k].splice(i, 1); dirty(); draw(); }; list.appendChild(r); });
        Sortable.create(list, { handle: '.grip', onEnd: (e) => { const [m] = obj[k].splice(e.oldIndex, 1); obj[k].splice(e.newIndex, 0, m); dirty(); } });
        const s = Q.h(`<select class="sel" style="max-width:420px;margin-top:6px"><option value="">+ Chọn sản phẩm…</option>${Q.productList().filter((p) => !p.hidden && !obj[k].includes(p.id)).map((p) => `<option value="${p.id}">${Q.esc(p.model)} – ${Q.esc(p.name)}</option>`).join('')}</select>`);
        s.onchange = () => { if (s.value) { obj[k].push(s.value); dirty(); draw(); } };
        box.append(list, s);
      };
      draw(); return el;
    };
    const catOpts = (blank) => [['', blank]].concat((S.cats.items || []).filter((c) => !c.hidden).map((c) => [c.id, c.name]));

    // ---- các tab ----
    const draw = {
      'thuong-hieu'() {
        const th = T.theme;
        const color = (k, label, hint) => {
          const el = Q.h(`<div class="fld"><label>${label}</label><div class="swatch"><input type="color"><input type="text" style="width:120px" maxlength="7"><button type="button" class="btn btn-xs btn-ghost">Mặc định</button></div><div class="hint">${hint}</div></div>`);
          const [c, t] = el.querySelectorAll('input'); c.value = th[k]; t.value = th[k];
          const set = (x) => { if (/^#[0-9a-fA-F]{6}$/.test(x)) { th[k] = x.toUpperCase(); c.value = x; t.value = x.toUpperCase(); dirty(); prev(); } };
          c.oninput = () => set(c.value); t.oninput = () => set(t.value); el.querySelector('button').onclick = () => set(THEME_DEF[k]);
          return el;
        };
        const pv = Q.h('<div class="card card-b" style="margin-top:6px"></div>');
        const prev = () => { pv.innerHTML = `<div style="font-family:'${th.font}',system-ui;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span style="background:${th.navy};color:#fff;padding:10px 16px;border-radius:8px;font-weight:700">Thanh menu / nền chính</span><a style="color:${th.blue};font-weight:600">Liên kết, nút phụ</a><span style="background:${th.cta};color:#fff;padding:10px 18px;border-radius:8px;font-weight:700">Mua ngay</span><span style="font-size:18px;color:${th.navy};font-weight:800">Định vị ô tô 4G</span></div>`; };
        if (!document.querySelector('link[data-fonts]')) document.head.insertAdjacentHTML('beforeend', '<link data-fonts rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&family=Roboto:wght@400;700&family=Montserrat:wght@400;700&family=Nunito+Sans:wght@400;700&family=Mulish:wght@400;700&display=swap">');
        prev();
        pane.append(sec('Logo & biểu tượng'), grid(fImg(T, 'logo', 'Logo (header, footer)', { hint: 'PNG/WebP nền trong suốt, khoảng 300×120.', folder: 'logo', wide: true }), fImg(T, 'favicon', 'Favicon (biểu tượng tab trình duyệt)', { hint: 'Ảnh vuông 64×64 hoặc lớn hơn. Để trống: dùng biểu tượng mặc định.', folder: 'logo' })),
          sec('Màu sắc thương hiệu'), grid(color('navy', 'Màu chủ đạo (navy)', 'Header, banner, tiêu đề.'), color('blue', 'Màu nhấn (xanh dương)', 'Liên kết, nút phụ.'), color('cta', 'Màu nút mua / kêu gọi hành động', 'Nút Mua ngay, Gửi yêu cầu.'), fSel(th, 'font', 'Font chữ', FONTS.map((f) => [f, f]), { hint: 'Chỉ các font hỗ trợ tiếng Việt đầy đủ.', on: prev })), pv,
          sec('Tên thương hiệu'), grid(fText(T, 'brand', 'Tên thương hiệu'), fText(T, 'short', 'Tên ngắn')),
          sec('Quà tặng tiêu chuẩn'), fRows(T, 'gifts', 'Danh sách quà tặng (banner, trang sản phẩm có quà)', [{ k: '_', ph: 'Ví dụ: Tặng SIM 4G 12 tháng' }]));
      },
      header() {
        const hot = fText(T, 'hotline', 'Hotline', { hint: 'Đồng bộ tự động: header, footer, nút gọi, thanh liên hệ trên điện thoại, nút Gọi ở trang sản phẩm, CTA, dữ liệu Google.', on: (x) => { T.tel = String(x).replace(/\D/g, ''); } });
        const menuInfo = Q.h(`<div class="note" style="margin-bottom:8px">Các danh mục trên menu chính (và kiểu menu lớn/nhỏ, danh mục con) cấu hình ở <a href="#/danh-muc">Danh mục</a>: ${(S.cats.items || []).filter((c) => c.menu && !c.hidden).map((c) => '<b>' + Q.esc(c.menu_label || c.name) + '</b>').join(', ') || '(chưa có)'}.</div>`);
        pane.append(sec('Thanh thông báo trên cùng'), fRows(T, 'topbar', 'Các dòng thông báo', [{ k: '_', ph: 'Ví dụ: Lắp đặt miễn phí tại Hà Nội & TP.HCM' }]),
          fRows(T, 'quick_links', 'Liên kết nhanh (góc phải thanh trên cùng)', LINK),
          sec('Thanh chính'), grid(hot, fText(T, 'search_placeholder', 'Gợi ý trong ô tìm kiếm')),
          sec('Menu chính'), menuInfo, fRows(T, 'menu_links', 'Liên kết thêm sau các danh mục', LINK, { hint: 'Ví dụ: Tin tức, Liên hệ.' }),
          fRows(T, 'mega_links', 'Liên kết trong menu “Danh mục sản phẩm” (mega menu)', LINK),
          sec('Menu trên điện thoại'), fRows(T, 'drawer_links', 'Mục “Thông tin” trong menu điện thoại', LINK, { hint: 'Danh sách danh mục trong menu điện thoại lấy tự động từ Danh mục.' }));
      },
      banner() {
        const list = Q.h('<div class="sec-list"></div>');
        const drawList = () => {
          list.innerHTML = '';
          T.banners.forEach((b, i) => {
            b.images = Array.isArray(b.images) ? b.images : [];
            const it = Q.h(`<div class="sec-i ${b.on === false ? 'off' : ''}"><div class="sec-h"><span class="grip">⋮⋮</span>${b.images[0] ? `<img src="${Q.esc(Q.src(b.images[0]))}" style="width:54px;height:40px;object-fit:cover;border-radius:6px">` : ''}<div class="t"><b>Banner ${i + 1}: ${Q.esc(b.title || '(chưa có tiêu đề)')}</b><small>${b.on === false ? 'Đang tắt' : 'Đang bật'} · bấm để sửa</small></div>${Q.sw(b.on !== false)}<button type="button" class="btn btn-xs btn-danger" title="Xoá banner">${Q.svg('trash').replace('<svg', '<svg width="14" height="14"')}</button></div><div class="sec-b" hidden></div></div>`);
            const body = it.querySelector('.sec-b');
            it.querySelector('.t').onclick = () => { body.hidden = !body.hidden; if (!body.hidden && !body.firstChild) fill(); };
            it.querySelector('.sw input').onchange = (e) => { b.on = e.target.checked; it.classList.toggle('off', !b.on); dirty(); };
            it.querySelector('.btn-danger').onclick = async () => { if (T.banners.length === 1) { Q.toast('Cần ít nhất 1 banner', 'Có thể tắt banner thay vì xoá.', 'warn'); return; } if (await Q.confirm('Xoá banner ' + (i + 1) + '?', 'Có thể khôi phục bằng phiên bản trước.', 'Xoá', true)) { T.banners.splice(i, 1); dirty(); drawList(); } };
            const fill = () => {
              while (b.images.length < 3) b.images.push('');
              const imgs = Q.h('<div class="form-grid"></div>');
              const holder = { a: b.images[0], b: b.images[1], c: b.images[2] };
              [['a', 0, 'Ảnh lớn (dọc, bên trái)'], ['b', 1, 'Ảnh nhỏ trên'], ['c', 2, 'Ảnh nhỏ dưới']].forEach(([kk, idx, lb]) => { const el = Q.h(`<div class="fld"><span class="lb">${lb}</span><div></div></div>`); Q.imageField(el.children[1], holder[kk], (u) => { b.images[idx] = u; dirty(); }, { folder: 'banner' }); imgs.appendChild(el); });
              body.append(grid(fText(b, 'eyebrow', 'Dòng nhỏ phía trên tiêu đề', { full: true }), fText(b, 'title', 'Tiêu đề lớn', { full: true }), fText(b, 'lead', 'Nội dung', { area: true, full: true }),
                fText(b, 'btn1_text', 'Nút chính: chữ'), fText(b, 'btn1_url', 'Nút chính: đường dẫn', { ph: '/san-pham' }), fText(b, 'btn2_text', 'Nút phụ: chữ'), fText(b, 'btn2_url', 'Nút phụ: đường dẫn', { ph: '#tu-van' })),
              sec('Ảnh trên máy tính'), imgs, sec('Ảnh trên điện thoại'), grid(fImg(b, 'img_mobile', 'Ảnh riêng cho điện thoại (không bắt buộc)', { folder: 'banner', hint: 'Để trống: điện thoại hiện 3 ảnh như máy tính (thu nhỏ).' })),
              sec('Tuỳ chọn'), fSw(b, 'show_offers', 'Hiện 3 ưu đãi dưới nút', 'Lấy từ danh sách quà tặng ở tab Nhận diện thương hiệu.'), fSw(b, 'show_price', 'Hiện ô giá “chỉ từ”', 'Giá tự tính từ sản phẩm định vị rẻ nhất đang hiển thị.'), grid(fText(b, 'price_label', 'Chữ trên ô giá', { ph: 'Định vị 4G chỉ từ' })));
              Q.$$('[data-ic]', body);
            };
            list.appendChild(it);
          });
          Sortable.create(list, { handle: '.grip', animation: 150, onEnd: (e) => { const [m] = T.banners.splice(e.oldIndex, 1); T.banners.splice(e.newIndex, 0, m); dirty(); drawList(); } });
        };
        drawList();
        const add = Q.h(`<button type="button" class="btn" style="margin-top:10px">${Q.svg('plus').replace('<svg', '<svg width="16" height="16"')} Thêm banner</button>`);
        add.onclick = () => { T.banners.push({ on: true, eyebrow: '', title: 'Banner mới', lead: '', btn1_text: 'Xem sản phẩm', btn1_url: '/san-pham', btn2_text: 'Nhận tư vấn', btn2_url: '#tu-van', images: ['', '', ''], img_mobile: '', show_offers: true, show_price: true, price_label: 'Định vị 4G chỉ từ' }); dirty(); drawList(); };
        pane.append(Q.h('<p class="muted" style="margin-top:0">Bật từ 2 banner trở lên, trang chủ tự chuyển banner (có chấm chuyển trang). Kéo ⋮⋮ để sắp xếp.</p>'), list, add, grid(fText(T, 'banner_interval', 'Thời gian chuyển banner (giây)', { type: 'number' })));
      },
      'trang-chu'() {
        const list = Q.h('<div class="sec-list"></div>');
        const drawList = () => {
          list.innerHTML = '';
          T.home_sections.forEach((s, i) => {
            const ty = TYPE[s.type] || [s.type, ''];
            const sub = s.type === 'cat' ? 'Danh mục: ' + Q.catName(s.cat) : ty[1];
            const it = Q.h(`<div class="sec-i ${s.on === false ? 'off' : ''}"><div class="sec-h"><span class="grip" title="Kéo để đổi thứ tự">⋮⋮</span><div class="t"><b>${i + 1}. ${Q.esc(s.title || ty[0])}</b><small>${Q.esc(ty[0])}${sub && sub !== ty[0] ? ' · ' + Q.esc(sub) : ''}</small></div>
              <div class="dv"><label title="Hiện trên máy tính"><input type="checkbox" data-d ${s.desktop !== false ? 'checked' : ''}>${Q.svg('desktop').replace('<svg', '<svg width="14" height="14"')}</label><label title="Hiện trên điện thoại"><input type="checkbox" data-m ${s.mobile !== false ? 'checked' : ''}>${Q.svg('mobile').replace('<svg', '<svg width="14" height="14"')}</label></div>
              ${Q.sw(s.on !== false)}<button type="button" class="btn btn-xs" data-e>Sửa</button>${TEMPLATES.includes(s.type) ? `<button type="button" class="btn btn-xs btn-danger" data-x title="Xoá khối">×</button>` : ''}</div><div class="sec-b" hidden></div></div>`);
            const body = it.querySelector('.sec-b');
            const toggle = () => { body.hidden = !body.hidden; if (!body.hidden && !body.firstChild) fillSec(body, s); };
            it.querySelector('.t').onclick = toggle; it.querySelector('[data-e]').onclick = toggle;
            it.querySelector('.sw input').onchange = (e) => { s.on = e.target.checked; it.classList.toggle('off', !s.on); dirty(); };
            it.querySelector('[data-d]').onchange = (e) => { s.desktop = e.target.checked; dirty(); };
            it.querySelector('[data-m]').onchange = (e) => { s.mobile = e.target.checked; dirty(); };
            const x = it.querySelector('[data-x]'); if (x) x.onclick = async () => { if (await Q.confirm('Xoá khối “' + (s.title || ty[0]) + '”?', 'Có thể khôi phục bằng phiên bản trước.', 'Xoá', true)) { T.home_sections.splice(i, 1); dirty(); drawList(); } };
            list.appendChild(it);
          });
          Sortable.create(list, { handle: '.grip', animation: 150, onEnd: (e) => { const [m] = T.home_sections.splice(e.oldIndex, 1); T.home_sections.splice(e.newIndex, 0, m); dirty(); drawList(); } });
        };
        const fillSec = (body, s) => {
          const t = s.type;
          const head = (sub = true) => [fText(s, 'title', 'Tiêu đề khối', { full: !sub }), sub ? fText(s, 'sub', 'Dòng mô tả nhỏ') : null];
          if (t === 'hero') body.append(Q.h('<p style="margin:0">Nội dung banner sửa ở tab <a href="#/giao-dien/banner">Banner trang chủ</a>.</p>'));
          if (t === 'commits') body.append(fRows(T, 'commits', 'Các cam kết', [{ k: 'icon', type: 'select', opts: ICONS }, { k: 'title', ph: 'Tiêu đề' }, { k: 'text', ph: 'Mô tả' }, { k: 'on', type: 'check', ph: 'Hiện' }], { add: 'Thêm cam kết' }));
          if (t === 'cats') {
            if (!Array.isArray(s.cats)) s.cats = [];
            const ck = Q.h(`<div class="fld full"><span class="lb">Danh mục hiển thị</span><div class="checks">${(S.cats.items || []).filter((c) => !c.hidden).map((c) => `<label class="check"><input type="checkbox" value="${c.id}" ${s.cats.includes(c.id) ? 'checked' : ''}> ${Q.esc(c.name)}</label>`).join('')}</div><div class="hint">Không chọn: hiện các danh mục bật “Xuất hiện trên trang chủ” trong Danh mục (đúng thứ tự cây).</div></div>`);
            ck.querySelectorAll('input').forEach((x) => { x.onchange = () => { s.cats = [...ck.querySelectorAll('input:checked')].map((y) => y.value); dirty(); }; });
            body.append(grid(fText(s, 'title', 'Tiêu đề khối'), fText(s, 'link_text', 'Chữ liên kết “xem tất cả”'), ck));
          }
          if (t === 'best') body.append(grid(...head(), fText(s, 'count', 'Số sản phẩm', { type: 'number' }), fProducts(s, 'products', 'Chọn sản phẩm cụ thể', 'Để trống: tự lấy các sản phẩm bật “Bán chạy”.')));
          if (t === 'cat' || t === 'products') body.append(grid(...head(), fSel(s, 'cat', 'Danh mục', catOpts(t === 'cat' ? '— chọn —' : 'Tất cả sản phẩm')), fText(s, 'count', 'Số sản phẩm', { type: 'number' }), fText(s, 'link_text', 'Chữ liên kết “xem tất cả”', { ph: 'Tự động' }), fProducts(s, 'products', 'Chọn sản phẩm cụ thể (không bắt buộc)', 'Để trống: tự lấy sản phẩm trong danh mục, ưu tiên sản phẩm chưa xuất hiện ở khối phía trên.')));
          if (t === 'app') { if (!Array.isArray(s.items)) s.items = []; body.append(grid(fText(s, 'eyebrow', 'Dòng nhỏ'), fText(s, 'title', 'Tiêu đề'), fText(s, 'text', 'Nội dung', { area: true, full: true }), fText(s, 'btn_text', 'Chữ trên nút'), fText(s, 'btn_url', 'Đường dẫn nút')), fRows(s, 'items', 'Tính năng', [{ k: 'title', ph: 'Tên tính năng' }, { k: 'text', ph: 'Mô tả' }]), fRows(T, 'app_screens', 'Ảnh màn hình ứng dụng (3 ảnh)', [{ k: '_', ph: '/uploads/...' }], { hint: 'Dán đường dẫn ảnh; chọn ảnh qua Thư viện ảnh.' })); }
          if (t === 'biz') { body.append(grid(...head(), fText(s, 'heading', 'Tiêu đề khung chính', { full: true })), fRows(s, 'items', 'Các ý chính', [{ k: '_', ph: 'Ý chính' }]), fRows(s, 'solutions', 'Ô giải pháp bên phải', [{ k: 'title', ph: 'Tiêu đề' }, { k: 'text', ph: 'Mô tả' }, { k: 'key', ph: 'Mục ở trang Giải pháp (cho-thue…)' }, { k: 'image', type: 'image' }])); }
          if (t === 'photos') body.append(grid(...head(), fText(s, 'count', 'Số ảnh hiển thị', { type: 'number' })), fRows(T, 'install_photos', 'Ảnh lắp đặt thực tế (dùng chung với trang Giới thiệu)', [{ k: 'img', type: 'image' }, { k: 'caption', ph: 'Chú thích ảnh' }], { add: 'Thêm ảnh' }));
          if (t === 'news' || t === 'posts') { const cs = [...new Set(Object.values(S.posts).map((p) => p.cat).filter(Boolean))]; body.append(grid(...head(), fText(s, 'count', 'Số bài', { type: 'number' }), fSel(s, 'post_cat', 'Chuyên mục', [['', 'Tất cả chuyên mục']].concat(cs.map((c) => [c, c]))))); }
          if (t === 'help') body.append(grid(fText(s, 'title', 'Tiêu đề phần hỏi đáp'), fText(s, 'count', 'Số câu hỏi', { type: 'number', hint: 'Câu hỏi sửa ở mục <a href="#/hoi-dap">Câu hỏi thường gặp</a>.' }), fText(s, 'form_title', 'Tiêu đề form tư vấn'), fText(s, 'form_text', 'Mô tả form', { area: true })));
          if (t === 'banner') body.append(grid(fImg(s, 'image', 'Ảnh máy tính', { wide: true, folder: 'banner' }), fImg(s, 'image_mobile', 'Ảnh điện thoại (không bắt buộc)', { folder: 'banner' }), fText(s, 'url', 'Đường dẫn khi bấm'), fText(s, 'alt', 'Mô tả ảnh (ALT)')));
          if (t === 'richtext') { const w = Q.h('<div class="fld full"><span class="lb">Nội dung</span><div></div></div>'); body.append(grid(fText(s, 'title', 'Tiêu đề', { full: true }), w, fImg(s, 'image', 'Ảnh', { folder: 'giao-dien' }), fSel(s, 'image_side', 'Vị trí ảnh', [['right', 'Bên phải'], ['left', 'Bên trái']]), fText(s, 'btn_text', 'Chữ trên nút'), fText(s, 'btn_url', 'Đường dẫn nút'))); const e = Q.wysiwyg(w.children[1], s.html, { height: 260, folder: 'giao-dien', onChange: () => { s.html = e.get(); dirty(); } }); eds.push(() => { s.html = e.get(); }); }
          if (t === 'promo') body.append(grid(fText(s, 'eyebrow', 'Dòng nhỏ'), fText(s, 'title', 'Tiêu đề'), fText(s, 'text', 'Nội dung', { area: true, full: true }), fImg(s, 'image', 'Ảnh', { folder: 'giao-dien' }), fSel(s, 'tone', 'Màu nền', [['navy', 'Xanh navy'], ['blue', 'Xanh dương'], ['orange', 'Cam']]), fText(s, 'btn_text', 'Chữ trên nút'), fText(s, 'btn_url', 'Đường dẫn nút')));
          if (t === 'contact') body.append(grid(fText(s, 'title', 'Tiêu đề'), fText(s, 'text', 'Mô tả', { area: true })));
        };
        drawList();
        const add = Q.h(`<div class="card card-b" style="margin-top:12px"><b style="color:var(--navy)">Thêm khối mới từ mẫu có sẵn</b><p class="muted small" style="margin:2px 0 10px">Khối mới được thêm vào cuối danh sách, kéo để đổi vị trí.</p><div class="tpl-grid">${TEMPLATES.map((k) => `<button type="button" class="tpl" data-tpl="${k}"><b>${TYPE[k][0]}</b><small>${TYPE[k][1]}</small></button>`).join('')}</div></div>`);
        add.querySelectorAll('[data-tpl]').forEach((b) => { b.onclick = () => { const k = b.dataset.tpl; T.home_sections.push(Object.assign({ id: k + '-' + Q.rand(4), type: k, on: true, desktop: true, mobile: true }, Q.clone(NEWSEC[k]))); dirty(); drawList(); Q.toast('Đã thêm khối', TYPE[k][0] + ' ở cuối trang chủ. Bấm “Sửa” để nhập nội dung.', 'ok'); }; });
        pane.append(sec('SEO trang chủ'), grid(fText(T, 'home_title', 'SEO Title trang chủ', { full: true }), fText(T, 'home_desc', 'Meta Description trang chủ', { area: true, full: true })),
          sec('Các khối trên trang chủ'), Q.h('<p class="muted" style="margin-top:0">Bật/tắt, kéo ⋮⋮ để đổi thứ tự, chọn hiện trên máy tính / điện thoại, bấm Sửa để chỉnh tiêu đề, nội dung, ảnh, số lượng và sản phẩm.</p>'), list, add);
      },
      footer() {
        pane.append(sec('Thông tin công ty'), grid(fText(T, 'company', 'Tên công ty', { full: true }), fText(T, 'mst', 'Mã số thuế'), fText(T, 'hotline', 'Hotline', { on: (x) => { T.tel = String(x).replace(/\D/g, ''); }, hint: 'Đồng bộ toàn website.' }), fText(T, 'footer_about', 'Giới thiệu ngắn', { area: true, full: true }), fText(T, 'footer_cert', 'Thông tin chứng nhận', { full: true, hint: 'Chỉ ghi chứng nhận đã xác minh. Để trống để ẩn.' })),
          sec('Địa chỉ các cơ sở'), grid(fText(T, 'addr_hn', 'Hà Nội – cơ sở 1', { full: true }), fText(T, 'addr_hn2', 'Hà Nội – cơ sở 2', { full: true }), fText(T, 'addr_hcm', 'TP. Hồ Chí Minh', { full: true }), fText(T, 'hours', 'Giờ làm việc', { full: true })),
          sec('Mạng xã hội & chat'), grid(fText(T, 'facebook', 'Facebook'), fText(T, 'zalo', 'Zalo'), fText(T, 'messenger', 'Messenger'), fText(T, 'youtube', 'YouTube (không bắt buộc)'), fText(T, 'tiktok', 'TikTok (không bắt buộc)')),
          sec('Liên kết hỗ trợ & chính sách'), fRows(T, 'support_links', 'Cột “Hỗ trợ khách hàng”', LINK),
          Q.h('<p class="note" style="margin-top:12px">Cột “Danh mục sản phẩm” ở footer lấy tự động từ <a href="#/danh-muc">Danh mục</a> (bật/tắt “Xuất hiện ở footer” từng danh mục).</p>'));
      },
    };
    const open = (k) => { tab = k; v.querySelectorAll('.tabs [data-t]').forEach((b) => b.classList.toggle('on', b.dataset.t === k)); pane.innerHTML = ''; eds.length = 0; draw[k](); Q.crumbs([['#/giao-dien', 'Giao diện'], [null, TABS.find((t) => t[0] === k)[1]]]); history.replaceState(null, '', '#/giao-dien/' + k); };
    v.querySelectorAll('.tabs [data-t]').forEach((b) => { b.onclick = () => open(b.dataset.t); });
    const finish = () => { eds.forEach((f) => f()); const o = clean(); o.tel = String(o.hotline || '').replace(/\D/g, '') || o.tel; return o; };
    const check = (o) => {
      if (!String(o.hotline || '').trim()) return 'Hotline không được để trống.';
      if (!(o.banners || []).some((b) => b.on !== false)) return 'Cần bật ít nhất 1 banner trang chủ (hoặc tắt khối Banner chính ở Bố cục trang chủ).';
      for (const b of o.banners || []) if (b.on !== false && !String(b.title || '').trim()) return 'Banner đang bật cần có tiêu đề.';
      return '';
    };
    v.querySelector('[data-a=save]').onclick = async (e) => {
      const o = finish(); const bad = check(o); if (bad) { Q.toast('Chưa xuất bản được', bad, 'err'); return; }
      if (Q.same(o, orig)) { Q.toast('Không có thay đổi', '', 'info'); return; }
      const bt = e.currentTarget; bt.disabled = true;
      try { await Q.save('Cập nhật giao diện (' + TABS.find((t) => t[0] === tab)[1] + ')', [{ path: Q.path.site, data: o }]); S.site = o; Q.draft.drop('giaodien'); Q.setDirty(false); Q.render(); } catch (er) { bt.disabled = false; }
    };
    v.querySelector('[data-a=discard]').onclick = async () => { if (await Q.confirm('Huỷ mọi thay đổi chưa lưu?', 'Giao diện quay về bản đang chạy.')) { Q.setDirty(false); Q.render(); } };
    v.querySelector('[data-a=draft]').onclick = () => { if (Q.draft.save('giaodien', finish())) { Q.toast('Đã lưu nháp giao diện trên trình duyệt này', 'Chưa đưa lên website. Mở lại mục Giao diện để tiếp tục.', 'ok'); Q.setDirty(false); } };
    v.querySelector('[data-a=pv-d]').onclick = () => Q.preview.open('/', () => ({ [Q.path.site]: finish() }));
    v.querySelector('[data-a=hist]').onclick = () => Q.fileHistory(Q.path.site, 'Phiên bản cũ của giao diện');
    const dr = Q.draft.get('giaodien');
    if (dr && !Q.same(dr.data, orig)) {
      const n = Q.h(`<div class="note warn" style="margin-bottom:12px">Có bản nháp giao diện lưu lúc ${Q.fmtDate(dr.t)}. <button class="btn btn-xs">Mở bản nháp</button> <button class="btn btn-xs btn-ghost">Bỏ nháp</button></div>`);
      const [b1, b2] = n.querySelectorAll('button');
      b1.onclick = () => { Object.keys(T).forEach((k) => delete T[k]); Object.assign(T, Q.clone(dr.data)); n.remove(); open(tab); Q.setDirty(true); };
      b2.onclick = () => { Q.draft.drop('giaodien'); n.remove(); };
      v.querySelector('.card').before(n);
    }
    open(tab);
  }, { nav: 'appearance' });
})(window.QT);
