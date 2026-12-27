import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {artwork} from '../src/lib/schemeArtworkUrls.js';
import {schemeArtworkUrl} from '../src/lib/schemeArtwork.js';

test('all 40 mapped scheme images exist and are distinct', () => {
  const urls = Object.values(artwork);
  assert.equal(urls.length, 40);
  assert.equal(new Set(urls).size, 40);
  for (const url of urls) assert.ok(existsSync(new URL(url)), url);
});

test('scheme artwork resolves by slug or by state and name', () => {
  assert.equal(schemeArtworkUrl({slug: 'ap-ntr-bharosa-pension-scheme'}), artwork['ap-ntr-bharosa-pension-scheme']);
  assert.equal(schemeArtworkUrl({state: 'Telangana', name: 'Gruha Jyothi'}), artwork['ts-gruha-jyothi']);
  assert.equal(schemeArtworkUrl({slug: 'unknown'}), '');
});
