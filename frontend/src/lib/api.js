const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function safeParseResponse(response) {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

export async function request(path, options = {}) {
  const { method = 'GET', body, tenant, headers = {} } = options;

  const requestHeaders = { ...headers };
  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
  }
  if (tenant) {
    requestHeaders.tenant = tenant;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: 'include',
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = await safeParseResponse(response);

  if (!response.ok) {
    const message = payload?.error || payload?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

export const api = {
  get: (path, options = {}) => request(path, { ...options, method: 'GET' }),
  post: (path, options = {}) => request(path, { ...options, method: 'POST' }),
  put: (path, options = {}) => request(path, { ...options, method: 'PUT' }),
  delete: (path, options = {}) => request(path, { ...options, method: 'DELETE' }),
};

export { API_BASE_URL };
