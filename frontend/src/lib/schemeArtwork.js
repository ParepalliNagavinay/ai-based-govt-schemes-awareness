import {artwork} from './schemeArtworkUrls.js';

export function schemeArtworkUrl(scheme) {
  const prefix = {'Andhra Pradesh': 'ap', 'Telangana': 'ts'}[scheme.state];
  const nameSlug = String(scheme.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return artwork[scheme.slug] || (prefix && artwork[prefix + '-' + nameSlug]) || '';
}
