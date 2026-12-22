const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { register } = require('./workspace.cjs');

test('the homepage explains the workspace and the retired setup path is gone', () => {
  const routes = new Map();
  const http = { registerRoute(route) {
    assert.equal(route.method, 'get');
    routes.set(route.path, route.handler);
  }};
  register({ v1: { instance: { type: 'worker' } } });
  register({ v1: { instance: { type: 'main' }, http } });
  assert.deepEqual([...routes.keys()], ['/', '/setup']);
  const home = routes.get('/')();
  assert.equal(home.status, 302);
  assert.equal(home.headers.Location, '/welcome.html');
  assert.equal(routes.get('/setup')().status, 410);
  const page = fs.readFileSync('public/welcome.html', 'utf8');
  assert.doesNotMatch(page, /<(form|input|script)\b/i);
  assert.match(page, /href="\/signin"/);
  assert.match(page, /href="\/join.html"/);
});

test('invitation stays on this origin and only the native sign-up page consumes it', () => {
  let invoked;
  class HTMLFormElement {
    addEventListener(name, callback) { this[name] = callback; }
  }
  class HTMLInputElement extends HTMLFormElement {
    focus() { this.focused = true; }
  }
  const field = new HTMLInputElement();
  const form = new HTMLFormElement();
  const status = {};
  const button = { disabled: true };
  const document = { querySelector: s => ({ form, '#invite': field, '#status': status, button })[s] };
  const origin = 'https://workspace.example';
  const location = { origin, assign(url) { invoked = url; } };
  vm.runInNewContext(fs.readFileSync('public/static/invitation.js','utf8'),
    { URL, document, location, HTMLFormElement, HTMLInputElement });
  assert.equal(button.disabled, false);
  function submit(value) {
    field.value = value;
    field.input();
    field.focused = false;
    let stopped = false;
    form.submit({ preventDefault() { stopped = true; } });
    assert.ok(stopped);
  }
  for (const value of [
    '', 'invalid', origin + '/signup', origin + '/signup?token=broken',
    origin + '/signup?token=a.b.c&redirect=/', 'https://example.org/signup?token=a.b.c',
    origin + '/signin?token=a.b.c', origin + '/signup?token=a.b.c#bad',
    origin + '/signup?token=a.b.c&token=b.c.d', 'http://workspace.example/signup?token=a.b.c',
  ]) {
    submit(value);
    assert.ok(status.textContent && field.focused);
    assert.equal(invoked, undefined);
  }
  submit(' ' + origin + '/signup?token=aA0._2e.T-g ');
  assert.equal(field.value, '');
  assert.equal(invoked, '/signup?token=aA0._2e.T-g');
});

test('sign-up link only appears while signing in', () => {
  let observer, link;
  const document = {
    head: { append() {} },
    body: { append(x) { link = x; } },
    createElement() { return { remove() { link = null; } }; },
    addEventListener() {},
    documentElement: {},
  };
  class MutationObserver {
    constructor(fn) { observer = fn; }
    observe() {}
  }
  const location = {};
  vm.runInNewContext(fs.readFileSync('public/static/workspace-join.js','utf8'),
    { document, location, MutationObserver, window: { addEventListener() {} } });
  function navigate(path) { location.pathname = path; observer(); }
  navigate('/signin');
  assert.equal(link.href, '/join.html');
  navigate('/signup');
  assert.equal(link, null);
  navigate('/signin/');
  assert.equal(link.textContent, 'Sign up with an invite');
  navigate('/home/workflows');
  assert.equal(link, null);
});
