import test from 'node:test';
import assert from 'node:assert/strict';

test('authentication screens and form interactions', async () => {
  const handlers = new Map();
  const app = {innerHTML: ''};
  const feedback = {className: '', textContent: ''};
  const meter = {dataset: {}, querySelector: () => meter.label, label: {textContent: ''}};
  const password = {type: 'password'};
  const attrs = {};
  const eye = {innerHTML: ''};
  const toggle = {
    dataset: {action: 'toggle-password', target: 'auth-password', show: 'Show password', hide: 'Hide password'},
    querySelector: () => eye,
    setAttribute: (name, value) => { attrs[name] = value; }
  };
  globalThis.localStorage = {getItem: () => null, setItem: () => {}};
  globalThis.location = {hash: '#/login'};
  globalThis.window = {
    addEventListener: (name, fn) => handlers.set('window:' + name, fn),
    removeEventListener: () => {}, scrollTo: () => {}
  };
  globalThis.document = {
    documentElement: {},
    addEventListener: (name, fn) => handlers.set(name, fn),
    removeEventListener: () => {},
    querySelectorAll: () => [{disabled: false}, {disabled: false}],
    getElementById: id => id === 'auth-password' ? password : null,
    querySelector: selector => ({
      '#app': app, '#auth-feedback': feedback, '#password-strength': meter
    })[selector]
  };
  globalThis.FormData = class {
    constructor(form) { this.values = form.values; }
    [Symbol.iterator]() { return Object.entries(this.values)[Symbol.iterator](); }
  };
  const calls = [];
  const {configureClient, startApp} = await import('../src/app.js');
  configureClient({
    request: async () => ({}),
    auth: {
      login: async (...args) => { calls.push(['login', ...args]); },
      signInWithGoogle: async () => { calls.push(['google']); },
      signup: async data => { calls.push(['signup', data]); return {needsVerification: true}; },
      resetPassword: async email => { calls.push(['reset', email]); }
    }
  });
  await startApp();
  assert.match(app.innerHTML, /Welcome Back!/);
  assert.match(app.innerHTML, /auth-citizens\.svg/);
  assert.match(app.innerHTML, /name="loginRole" value="user" checked/);
  assert.match(app.innerHTML, /name="loginRole" value="admin"/);
  assert.match(app.innerHTML, /Continue with Google/);
  assert.match(app.innerHTML, /href="#\/signup\?role=admin"/);
  await handlers.get('click')({target: {closest: () => ({dataset: {action: 'provider'}})}});
  assert.deepEqual(calls.at(-1), ['google']);
  handlers.get('click')({target: {closest: () => toggle}});
  assert.equal(password.type, 'text');
  assert.equal(attrs['aria-pressed'], 'true');
  assert.match(eye.innerHTML, /M3 3l18 18/);
  handlers.get('click')({target: {closest: () => toggle}});
  assert.equal(password.type, 'password');
  assert.match(eye.innerHTML, /circle/);
  async function submit(mode, values) {
    const button = {disabled: false, setAttribute() {}, removeAttribute() {}};
    const form = {id: 'auth-form', dataset: {mode}, values, querySelector: () => button};
    await handlers.get('submit')({target: form, preventDefault() {}});
    assert.equal(button.disabled, false);
  }
  await submit('login', {email: 'test@example.com', password: 'Password123'});
  assert.equal(location.hash, '/home');
  await submit('login', {email: 'admin@example.com', password: 'Password123', loginRole: 'admin'});
  assert.deepEqual(calls.at(-1), ['login', 'admin@example.com', 'Password123', 'admin']);
  assert.equal(location.hash, '/admin');
  location.hash = '#/signup?role=admin';
  await handlers.get('window:hashchange')();
  assert.match(app.innerHTML, /Request Admin Access/);
  assert.match(app.innerHTML, /requires approval from a Super Admin/);
  assert.match(app.innerHTML, /Continue with Google/);
  await submit('signup', {fullName:'Test Admin', email:'admin@example.com', mobile:'1234567890',
    password:'Password123', confirm:'Password123', state:'Telangana', consent:'on'});
  assert.equal(calls.at(-1)[1].requestedAdmin, true);
  location.hash = '#/signup';
  await handlers.get('window:hashchange')();
  assert.match(app.innerHTML, /Create Your Account/);
  assert.match(app.innerHTML, /name="confirm"/);
  handlers.get('input')({target: {id: 'auth-password', value: 'LongPassword123!'}});
  assert.equal(meter.dataset.score, '3');
  const signup = {fullName: 'Test Citizen', email: 'test@example.com', mobile: '1234567890',
    password: 'Password123', confirm: 'different', state: 'Telangana', consent: 'on'};
  await submit('signup', signup);
  assert.match(feedback.textContent, /do not match/);
  await submit('signup', {...signup, confirm: signup.password});
  assert.equal(calls.at(-1)[0], 'signup');
  assert.equal(feedback.className, 'auth-feedback ok');
  location.hash = '#/forgot-password';
  await handlers.get('window:hashchange')();
  assert.match(app.innerHTML, /Recover Your Account/);
  await submit('forgot', {email: 'test@example.com'});
  assert.deepEqual(calls.at(-1), ['reset', 'test@example.com']);
  location.hash = '#/contact';
  await handlers.get('window:hashchange')();
  assert.match(app.innerHTML, /Contact Information/);
  assert.match(app.innerHTML, /href="mailto:parepallinagavinay1234@gmail.com"/);
  assert.equal((app.innerHTML.match(/mailto:parepallinagavinay1234@gmail.com/g) || []).length, 1);
  assert.match(app.innerHTML, /id="contact-form"/);
});
