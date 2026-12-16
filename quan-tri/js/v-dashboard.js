/* VIETTECH ADMIN – Tổng quan: chỉ dùng số liệu thật từ dữ liệu website và lịch sử GitHub. */
(function (Q) {
  'use strict';
  const S = Q.S;
  Q.route('', (v) => {
    Q.crumbs([]);
    const ps = Object.values(S.products);
    const shown = ps.filter((p) => !p.hidden);
    const hidden = ps.filter((p) => p.hidden);
    const oos = ps.filter((p) => p.stock === 'het-hang');
    const posts = Object.values(S.posts);
    const today = Q.today();
    const pub = posts.filter((p) => (p.status || 'published') === 'published' && !p.hidden && String(p.date || '') <= today);
    const sched = posts.filter((p) => (p.status || 'published') === 'published' && String(p.date || '') > today);
    const drafts = posts.filter((p) => p.status === 'draft' || p.status === 'hidden' || p.hidden);
    const cats = S.cats.items || [];
    const noImg = ps.filter((p) => !p.image);
    const noSpec = ps.filter((p) => !(p.specs || []).length && !p.desc_html);
    const noSeo = ps.filter((p) => !p.seo_title || !p.seo_desc);
    const stat = (cls, ic, n, t, href) => `<a class="stat ${cls}" href="${href}"><span class="si">${Q.ic(ic)}</span><span><b class="num">${n}</b><small>${t}</small></span></a>`;
    const listP = (arr, why) => arr.length ? `<ul class="list-plain">${arr.slice(0, 6).map((p) => `<li><a href="#/san-pham/${encodeURIComponent(p.id)}">${Q.esc(p.name)}</a><span class="chip warn" style="margin-left:auto">${why}</span></li>`).join('')}${arr.length > 6 ? `<li class="muted">… và ${arr.length - 6} sản phẩm khác</li>` : ''}</ul>` : '<p class="muted" style="margin:0">Không có sản phẩm nào.</p>';
    v.innerHTML = `
      <div class="page-h"><div><h1>Tổng quan</h1><p>Số liệu lấy trực tiếp từ dữ liệu website đang quản trị (nhánh <b>${Q.esc(S.branch)}</b>).</p></div>
        <div class="acts quick">
          <a class="btn btn-primary" href="#/san-pham/moi">${Q.ic('plus')}Thêm sản phẩm</a>
          <a class="btn" href="#/tin-tuc/moi">${Q.ic('news')}Tạo bài viết</a>
          <a class="btn" href="#/giao-dien/banner">${Q.ic('image')}Thay banner</a>
          <a class="btn" href="#/giao-dien/trang-chu">${Q.ic('layout')}Quản lý trang chủ</a>
          <a class="btn" href="${S.me.production ? 'https://dinhvitoancau.net/' : '/'}" target="_blank" rel="noopener">${Q.ic('ext')}Xem website</a>
        </div></div>
      <div class="stats">
        ${stat('', 'box', ps.length, 'Tổng số sản phẩm', '#/san-pham')}
        ${stat('ok', 'eye', shown.length, 'Sản phẩm đang hiển thị', '#/san-pham?f=hien')}
        ${stat('warn', 'warn', hidden.length + ' / ' + oos.length, 'Đang ẩn / hết hàng', '#/san-pham?f=an')}
        ${stat('navy', 'tree', cats.length, 'Danh mục (' + cats.filter((c) => !c.hidden).length + ' đang hiện)', '#/danh-muc')}
        ${stat('', 'news', pub.length, 'Bài viết đã đăng' + (sched.length ? ' · ' + sched.length + ' hẹn giờ' : '') + (drafts.length ? ' · ' + drafts.length + ' nháp/ẩn' : ''), '#/tin-tuc')}
        ${stat('navy', 'cart', '—', 'Đơn hàng mới: chưa kết nối dữ liệu (GĐ 3)', '#/don-hang')}
        ${stat('navy', 'lead', '—', 'Yêu cầu tư vấn: chưa kết nối dữ liệu (GĐ 3)', '#/tu-van')}
        ${stat(noImg.length ? 'err' : 'ok', 'image', noImg.length, 'Sản phẩm thiếu ảnh đại diện', '#/san-pham?f=thieu-anh')}
      </div>
      <div class="grid g3">
        <div class="card"><div class="card-h"><h2>Triển khai website</h2></div><div class="card-b" data-deploy><div class="muted">Đang kiểm tra…</div></div></div>
        <div class="card"><div class="card-h"><h2>Nội dung cần bổ sung</h2></div><div class="card-b">
          <div class="section-t">Thiếu ảnh (${noImg.length})</div>${listP(noImg, 'Thiếu ảnh')}
          <div class="section-t">Thiếu thông số & mô tả (${noSpec.length})</div>${listP(noSpec, 'Thiếu thông số')}
          <div class="section-t">Chưa có SEO riêng (${noSeo.length})</div><p class="muted small" style="margin:0 0 6px">Đang dùng tiêu đề/mô tả tự sinh từ tên, giá. Nên viết riêng cho sản phẩm chủ lực.</p>${listP(noSeo, 'SEO tự động')}
        </div></div>
        <div class="card"><div class="card-h"><h2>Lịch sử thay đổi gần đây</h2><div class="acts"><a class="btn btn-sm" href="#/lich-su">Xem tất cả</a></div></div><div class="card-b" data-hist><div class="muted">Đang tải…</div></div></div>
      </div>`;
    // lịch sử + lần cập nhật gần nhất
    Q.api('history?n=8').then((d) => {
      const box = v.querySelector('[data-hist]'); if (!box) return;
      box.innerHTML = d.items.length ? `<ul class="tl">${d.items.map((c) => `<li><b>${Q.esc(c.message.split('\n')[0])}</b><small>${Q.esc(c.author)} · ${Q.fmtDate(c.date)}</small></li>`).join('')}</ul>` : '<p class="muted">Chưa có lịch sử.</p>';
      const dep = v.querySelector('[data-deploy]');
      const last = d.items[0];
      const live = S.live_sha && last && S.live_sha === last.sha;
      dep.innerHTML = `
        <div class="toggle-row"><div><b>Lần cập nhật dữ liệu gần nhất</b><small>${last ? Q.fmtDate(last.date) + ' · ' + Q.ago(last.date) : '—'}</small></div></div>
        <div class="toggle-row"><div><b>Trạng thái website</b><small>${live ? 'Đang chạy bản mới nhất' : (S.live_sha ? 'Có thay đổi đang chờ dựng lại hoặc chưa dựng được' : 'Không xác định được (bản chạy trên máy)')}</small></div><span class="chip ${live ? 'ok' : 'warn'}" style="margin-left:auto">${live ? 'Đã cập nhật' : 'Đang chờ'}</span></div>
        <div class="toggle-row"><div><b>Phiên bản đang chạy</b><small><code>${Q.esc((S.live_sha || '').slice(0, 7) || '—')}</code> · nhánh ${Q.esc(S.branch)}</small></div></div>
        <p class="muted small" style="margin:8px 0 0">Mỗi lần bấm “Lưu & xuất bản”, dữ liệu được lưu vào GitHub, Cloudflare tự dựng lại website (1–2 phút). Admin chỉ báo “Triển khai thành công” khi bản mới đã chạy thật.</p>`;
    }).catch((e) => { const b = v.querySelector('[data-hist]'); if (b) b.innerHTML = `<div class="note err">${Q.esc(e.message)}</div>`; });
  }, { nav: 'dashboard' });
})(window.QT);
