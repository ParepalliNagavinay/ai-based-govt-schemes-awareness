// In development Vite forwards /api to the local FastAPI server.
export function createApiUrl(path, {development = false, backendUrl = ''} = {}) {
  const endpoint = '/' + String(path).replace(/^\/+/, '').replace(/^api(?=\/|\?|$)/, '').replace(/^\/+/, '');
  const base = String(backendUrl).trim().replace(/\/+$/, '').replace(/\/api$/i, '');
  if (!development && !base) {
    throw new Error('VITE_API_BASE_URL is not configured.');
  }
  return (development ? '' : base) + '/api' + (endpoint === '/' ? '' : endpoint.startsWith('/?') ? endpoint.slice(1) : endpoint);
}

export function apiUrl(path) {
  return createApiUrl(path, {
    development: import.meta.env.DEV,
    backendUrl: import.meta.env.VITE_API_BASE_URL
  });
}
