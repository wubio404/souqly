async function request(method, path, body) {
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const res = await fetch(`/api${path}`, {
    method,
    credentials: 'include',
    headers: body && !isFormData ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });
  if (res.status === 204) return null;
  const text = await res.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = {};
    }
  }
  if (!res.ok) {
    const detailsText = Array.isArray(data.details) && data.details.length
      ? data.details
          .map((d) => (typeof d === 'string' ? d : d?.message || String(d)))
          .filter(Boolean)
          .join('\n')
      : '';
    const message =
      detailsText ||
      data.error ||
      data.message ||
      (text && !text.trim().startsWith('<') ? text.trim() : '') ||
      `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  patch: (path, body) => request('PATCH', path, body),
  put: (path, body) => request('PUT', path, body),
  del: (path) => request('DELETE', path),
};
