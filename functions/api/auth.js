// Bước 1 đăng nhập trang /admin: chuyển sang GitHub để xác thực.
// Cần biến môi trường GITHUB_CLIENT_ID (Cloudflare Pages > Settings > Variables).
export async function onRequestGet({ request, env }) {
  if (!env.GITHUB_CLIENT_ID) {
    return new Response('Chưa cấu hình GITHUB_CLIENT_ID trên Cloudflare Pages.', { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
  const url = new URL(request.url);
  const state = crypto.randomUUID().replace(/-/g, '');
  const gh = new URL('https://github.com/login/oauth/authorize');
  gh.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  gh.searchParams.set('redirect_uri', `${url.origin}/api/callback`);
  gh.searchParams.set('scope', 'repo');
  gh.searchParams.set('state', state);
  return new Response(null, {
    status: 302,
    headers: {
      location: gh.toString(),
      'set-cookie': `vt_oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      'cache-control': 'no-store',
    },
  });
}
