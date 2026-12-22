// Loaded by the n8n frontend hook. Keep all password and account handling in n8n.
(() => {
  const link = document.createElement('a');
  link.href = '/join.html';
  link.className = 'workspace-join-link';
  link.textContent = 'Sign up with an invite';
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/static/workspace-join.css';
  document.head.append(css);
  let current = '';
  function sync() {
    const route = location.pathname;
    if (route === current || !document.body) return;
    current = route;
    if (/^\/signin\/?$/i.test(route)) document.body.append(link);
    else link.remove();
  }
  document.addEventListener('DOMContentLoaded', sync);
  window.addEventListener('popstate', sync);
  // Vue Router navigates without reloading the document.
  new MutationObserver(sync).observe(document.documentElement, { childList: true, subtree: true });
})();
