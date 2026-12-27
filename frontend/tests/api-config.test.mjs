import test from 'node:test';
import assert from 'node:assert/strict';
import {createApiUrl} from '../src/lib/apiConfig.js';

test('development uses the Vite proxy even when a backend URL is set', () => {
  assert.equal(createApiUrl('/stats', {development: true, backendUrl: 'https://example.com'}), '/api/stats');
});

test('production joins endpoints and removes duplicate prefixes and trailing slashes', () => {
  const options = {backendUrl: 'https://example.com/api///'};
  assert.equal(createApiUrl('/api/schemes?limit=100&page=2', options), 'https://example.com/api/schemes?limit=100&page=2');
  assert.equal(createApiUrl('schemes/categories', options), 'https://example.com/api/schemes/categories');
  assert.equal(createApiUrl('/api?x=1', options), 'https://example.com/api?x=1');
});

test('production reports missing configuration', () => {
  assert.throws(() => createApiUrl('/stats'), /VITE_API_BASE_URL/);
});
