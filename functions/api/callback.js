// Bước 2 đăng nhập trang /admin: GitHub trả mã về, đổi lấy token và gửi cho Decap CMS.
// Cần GITHUB_CLIENT_ID và GITHUB_CLIENT_SECRET (bí mật) trên Cloudflare Pages.
const page = (status, content) => {
  const msg = `authorization:github:${status}:${JSON.stringify(content)}`;
  return new Response(`<!doctype html><html lang="vi"><meta charset="utf-8"><title>Đăng nhập</title><body style="font-family:system-ui;padding:24px">
<p>${status === 'success' ? 'Đăng nhập thành công, đang quay lại trang quản trị…' : 'Đăng nhập không thành công. Đóng cửa sổ này và thử lại.'}</p>
<script>
(function () {
  var msg = ${JSON.stringify(msg).replace(/</g, '\\u003c')};
  var allowed = ["https://dinhvitoancau.net", "https://www.dinhvitoancau.net", "https://dinhvitoancau.pages.dev", window.location.origin];
  function ok(o) { var sfx = '.dinhvitoancau.pages.dev'; return allowed.indexOf(o) !== -1 || (o.indexOf('https://') === 0 && o.slice(-sfx.length) === sfx && o.slice(8, -sfx.length).indexOf('.') === -1); }
  function receive(e) {
    if (!ok(e.origin)) return;
    window.opener.postMessage(msg, e.origin);
    window.removeEventListener('message', receive, false);
    setTimeout(function () { window.close(); }, 500);
  }
  window.addEventListener('message', receive, false);
  if (window.opener) allowed.forEach(function (o) { try { window.opener.postMessage('authorizing:github', o); } catch (err) {} });
})();
</script></body></html>`, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'set-cookie': 'vt_oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0',
    },
  });
};

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookie = (request.headers.get('cookie') || '').match(/(?:^|;\s*)vt_oauth_state=([^;]+)/);
  if (!code || !state || !cookie || cookie[1] !== state) {
    return page('error', { message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' });
  }
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return page('error', { message: 'Chưa cấu hình GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET.' });
  }
  const r = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json', 'user-agent': 'viettech-admin' },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: `${url.origin}/api/callback` }),
  });
  const data = await r.json().catch(() => ({}));
  if (!data.access_token) {
    return page('error', { message: data.error_description || 'Không lấy được mã truy cập từ GitHub.' });
  }
  return page('success', { token: data.access_token, provider: 'github' });
}
