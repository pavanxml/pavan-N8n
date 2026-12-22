(() => {
  const form = document.querySelector('form');
  const field = document.querySelector('#invite');
  const status = document.querySelector('#status');
  const button = document.querySelector('button');
  if (!(form instanceof HTMLFormElement) || !(field instanceof HTMLInputElement) || !status || !button) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    try {
      const link = new URL(field.value.trim());
      const token = link.searchParams.get('token') || '';
      if (link.origin !== location.origin || link.username || link.password ||
          link.pathname !== '/signup' || link.hash || link.searchParams.size !== 1 ||
          !/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+$/.test(token)) throw new Error();
      // Only the native n8n sign-up page can validate or consume an invitation.
      field.value = '';
      location.assign('/signup?token=' + encodeURIComponent(token));
    } catch {
      status.textContent = 'Use the complete invitation link for this workspace.';
      field.focus();
    }
  });
  field.addEventListener('input', () => { status.textContent = ''; });
  button.disabled = false;
})();
