export function getAuthSession() {
  try {
    const raw = localStorage.getItem('employee-session');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuthSession(session) {
  localStorage.setItem('employee-session', JSON.stringify(session));
  if (session?.token) {
    localStorage.setItem('employee-token', session.token);
  } else {
    localStorage.removeItem('employee-token');
  }
}

export function clearAuthSession() {
  localStorage.removeItem('employee-session');
  localStorage.removeItem('employee-token');
}

export function getAuthToken() {
  return localStorage.getItem('employee-token') || '';
}

export function apiUrl(path) {
  const baseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
  if (!baseUrl) return path
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`
}

export async function apiRequest(url, options = {}) {
  const { skipAuth = false, body, headers = {}, ...rest } = options;
  const finalHeaders = { ...headers };
  const token = getAuthToken();

  if (!skipAuth && token) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  let requestBody = body;
  const isPlainObject = requestBody && typeof requestBody === 'object' && !(requestBody instanceof FormData) && !(requestBody instanceof URLSearchParams) && !(requestBody instanceof Blob);

  if (isPlainObject) {
    finalHeaders['Content-Type'] = 'application/json';
    requestBody = JSON.stringify(requestBody);
  }

  const response = await fetch(apiUrl(url), {
    ...rest,
    headers: finalHeaders,
    body: requestBody
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const errorMessage = payload?.error || payload?.message || 'Request failed';
    throw new Error(errorMessage);
  }

  return payload;
}