# Hướng dẫn website dinhvitoancau.net (bản mới)

## Cấu trúc thư mục
- `content/`: toàn bộ nội dung (sản phẩm, tin tức, danh mục, hỏi đáp, thông tin công ty) dạng JSON. **Sửa qua trang /admin**, không cần sửa tay.
- `data.py`: đọc nội dung từ `content/`.
- `admin/`: trang quản trị (Decap CMS). `functions/api/`: đăng nhập GitHub cho trang quản trị.
- `build.py`: chương trình sinh website. Chạy `python3 build.py` để tạo thư mục `dist/` (bản chạy thật) và `python3 build.py preview` để tạo bản xem trước.
- `art.py`: icon và hình minh họa thiết bị (SVG). Khi có ảnh thật, thay dần ở đây.
- `assets/`: giao diện (`style.css`), chức năng (`app.js`), cấu hình form (`config.js`).
- `dist/`: bản web dựng ra. Cloudflare tự chạy `python3 build.py` mỗi khi có thay đổi trên GitHub, nên không cần đưa `dist` lên tay.

## Đưa lên Cloudflare Pages (miễn phí) và trỏ tên miền
1. Tạo tài khoản tại dash.cloudflare.com.
2. Vào **Workers & Pages → Create → Pages → Upload assets**, đặt tên dự án (ví dụ `dinhvitoancau`), kéo thả **cả thư mục `dist`**, bấm Deploy. Web chạy thử tại `dinhvitoancau.pages.dev`.
3. Trong dự án, vào **Custom domains → Set up a domain**, nhập `dinhvitoancau.net` (và thêm `www.dinhvitoancau.net`).
4. Cloudflare yêu cầu chuyển tên miền về Cloudflare quản lý DNS: vào nơi đăng ký tên miền (nhà cung cấp hiện tại, hỏi Zozo nếu họ giữ tài khoản), đổi **nameserver** sang 2 nameserver Cloudflare đưa ra. Thường 1–24 giờ là chạy, HTTPS tự cấp miễn phí.
5. Lưu ý: **trước khi đổi nameserver**, kiểm tra email theo tên miền (nếu có) để Cloudflare chép lại bản ghi MX, tránh mất email.

File `_redirects` đã chuyển hướng 301 các địa chỉ cũ (ví dụ `/information/contact` → `/lien-he`). Toàn bộ URL sản phẩm và danh mục giữ nguyên như web cũ để không mất thứ hạng Google.

## Nhận thông tin khách hàng vào Google Sheet (miễn phí)
1. Tạo một Google Sheet mới, vào **Tiện ích mở rộng → Apps Script**, dán đoạn sau:
```javascript
function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  var sh = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var keys = ['thoi_gian','loai','ho_ten','so_dien_thoai','loai_xe','nhu_cau','tinh_thanh','so_luong','dia_chi','san_pham','tong_tien','cong_ty','ma_so_thue','email','ghi_chu','trang','utm_source'];
  if (sh.getLastRow() === 0) sh.appendRow(keys);
  sh.appendRow(keys.map(function(k){ return d[k] || ''; }));
  // Gửi email báo khách mới (đổi địa chỉ email của anh):
  // MailApp.sendEmail('email-cua-anh@gmail.com', 'Khách mới: ' + d.ho_ten + ' ' + d.so_dien_thoai, JSON.stringify(d, null, 2));
  return ContentService.createTextOutput('ok');
}
```
2. Bấm **Triển khai → Tùy chọn triển khai mới → Ứng dụng web**, "Ai có quyền truy cập": **Bất kỳ ai**. Sao chép URL.
3. Mở `assets/config.js`, dán URL vào `LEAD_ENDPOINT: "..."`, chạy lại `python3 build.py`, tải lại thư mục `dist`.

## Việc cần bổ sung trước khi chạy thật
- Ảnh thật sản phẩm (hiện là hình minh họa vẽ tay).
- Ảnh chia sẻ mạng xã hội `assets/og.png` (1200×630).
- Email công ty, phí gia hạn năm thứ hai, thời hạn bảo hành, chính sách đổi trả cụ thể.
- Đánh giá khách hàng thật, logo khách doanh nghiệp (khi được đồng ý).
- Kiểm tra lại thông số từng thiết bị theo catalog hãng.

## Trang quản trị /admin (miễn phí)
Địa chỉ: https://dinhvitoancau.pages.dev/admin (sau khi gắn tên miền: https://dinhvitoancau.net/admin).
Đăng nhập bằng **tài khoản GitHub** của anh (không có mật khẩu riêng). Muốn thêm người quản trị: mời họ vào repo GitHub (Settings → Collaborators).

Trong admin:
- **Sản phẩm**: thêm, sửa giá, ảnh, mô tả, nhãn Bán chạy, thứ tự, SEO; bật "Ẩn" để tạm ẩn; nút Xoá để xoá hẳn.
- **Tin tức**: viết bài, ảnh bìa, chọn sản phẩm gợi ý.
- **Cài đặt chung**: hotline, địa chỉ, quà tặng, chữ trang chủ, danh mục, câu hỏi thường gặp.
Bấm **Publish → Publish now** để lưu; web cập nhật sau 1–2 phút. Khung bên phải là xem trước.

Lưu ý: không đổi "Đường dẫn (URL)" của sản phẩm/danh mục cũ để giữ thứ hạng Google.

### Cài đặt một lần (đã xong 04/12/2026)
1. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App:
   Homepage URL `https://dinhvitoancau.pages.dev`, Authorization callback URL `https://dinhvitoancau.pages.dev/api/callback`.
2. Cloudflare → Workers & Pages → dinhvitoancau → Cài đặt → Biến và bí mật: thêm `GITHUB_CLIENT_ID` (văn bản) và `GITHUB_CLIENT_SECRET` (loại Bí mật), rồi triển khai lại.
3. Khi gắn tên miền dinhvitoancau.net, sửa 2 URL trong OAuth App sang tên miền mới (hoặc tạo thêm 1 OAuth App).
