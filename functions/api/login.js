// Đăng nhập trang /admin bằng tên đăng nhập + mật khẩu riêng (không qua GitHub).
// Cần 3 biến môi trường bí mật trên Cloudflare Pages (Settings > Variables and Secrets):
//   ADMIN_USER      tên đăng nhập
//   ADMIN_PASSWORD  mật khẩu
//   GITHUB_TOKEN    token GitHub (quyền Contents: Read and write trên kho của web) để lưu bài
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});

async function digest(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s)));
  return new Uint8Array(buf);
}

async function same(a, b) {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_USER || !env.ADMIN_PASSWORD || !env.GITHUB_TOKEN) {
    return json({ error: 'Chưa cấu hình ADMIN_USER / ADMIN_PASSWORD / GITHUB_TOKEN trên Cloudflare Pages.' }, 500);
  }
  let body = {};
  try { body = await request.json(); } catch (e) { /* bỏ qua */ }
  const okUser = await same(body.username || '', env.ADMIN_USER);
  const okPass = await same(body.password || '', env.ADMIN_PASSWORD);
  if (!(okUser && okPass)) {
    await new Promise((r) => setTimeout(r, 1200));
    return json({ error: 'Sai tên đăng nhập hoặc mật khẩu.' }, 401);
  }
  return json({ token: env.GITHUB_TOKEN });
}

export async function onRequestGet() {
  return json({ error: 'Method not allowed' }, 405);
}
