// n8n's v1 HTTP hook runs before the fallback that serves the editor on every URL.
// Keep the response identical for all visitors. Never handle credentials or tokens here.
exports.register = ({ v1 }) => {
  if (v1.instance.type !== 'main') return;
  const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
  v1.http.registerRoute({
    method: 'get',
    path: '/',
    middlewares: [],
    handler: () => ({ status: 302, headers: { ...headers, Location: '/welcome.html' } }),
  });
  v1.http.registerRoute({
    method: 'get',
    path: '/setup',
    middlewares: [],
    handler: () => ({
      status: 410,
      headers,
      body: { message: 'Owner setup is closed. Visit the workspace homepage for sign-in and invitations.' },
    }),
  });
};
