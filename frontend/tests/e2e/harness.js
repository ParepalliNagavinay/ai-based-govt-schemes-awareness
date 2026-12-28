// Local UI fixture only. No external services or production data are used.
import {configureClient, startApp} from '../../src/app.js';

const schemes = Array.from({length: 14}, (_, i) => ({
  id: i + 1, slug: 'fixture-' + i,
  name: i === 0 ? 'Sample Education Scheme' : 'Sample Scheme ' + (i + 1),
  state: i % 2 ? 'Telangana' : 'Andhra Pradesh',
  category: i % 2 ? 'Health' : 'Education',
  status: 'Needs Verification', short_description: 'A local test listing.',
  description: 'A local test description.', beneficiaries: 'Test beneficiaries',
  benefits: 'Test benefits', procedure: 'Test procedure', department: 'Test department',
  source_title: 'Test fixture', eligibility: [], documents: [], rules_complete: false
}));
const scenario = new URLSearchParams(location.search).get('scenario');

async function request(path, options = {}) {
  if (scenario === 'unavailable') throw new Error('Request failed');
  const url = new URL(path, location.origin);
  if (url.pathname === '/stats') return {total: schemes.length, categories: 2, states: {}};
  if (url.pathname === '/schemes/categories') return ['Education', 'Health'];
  if (url.pathname === '/schemes') {
    if (scenario === 'scheme-error') throw new Error('Scheme service unavailable');
    if (scenario === 'invalid-list') return null;
    const q = url.searchParams;
    const items = schemes.filter(s =>
      (!q.get('q') || s.name.toLowerCase().includes(q.get('q').toLowerCase())) &&
      (!q.get('state') || s.state === q.get('state')) &&
      (!q.get('category') || s.category === q.get('category')));
    const page = Number(q.get('page') || 1), limit = Number(q.get('limit') || 12);
    return {items: items.slice((page - 1) * limit, page * limit), total: items.length, page, limit};
  }
  if (/^\/schemes\/\d+$/.test(url.pathname)) {
    const scheme = schemes.find(s => s.id === Number(url.pathname.split('/').pop()));
    if (scheme) return scheme;
    throw new Error('Scheme not found');
  }
  if (url.pathname === '/recommendations') return [{scheme: schemes[0], summary: 'More Information Required', conditions: []}];
  if (url.pathname === '/eligibility/check') return {summary: 'More Information Required', conditions: []};
  if (url.pathname === '/contact') {
    if (scenario === 'contact-error') throw new Error('Contact service unavailable');
    return {message: 'Your message was sent successfully.'};
  }
  throw new Error('Unconfigured fixture request');
}

configureClient({request});
startApp();
