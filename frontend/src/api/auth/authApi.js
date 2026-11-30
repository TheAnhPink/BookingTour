const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8080';

export const AUTH_TOKEN_KEY = 'wwwtravel_access_token';

async function requestAuth(path, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/api/auth${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === 'object' && data?.message
        ? data.message
        : typeof data === 'string' && data.trim()
          ? data
          : 'Yêu cầu xác thực không thành công.';
    throw new Error(message);
  }

  return data;
}

export const authApi = {
  dangNhap(payload) {
    return requestAuth('/dang-nhap', { method: 'POST', body: payload });
  },
  dangKy(payload) {
    return requestAuth('/dang-ky', { method: 'POST', body: payload });
  },
  getMe(token) {
    return requestAuth('/me', { method: 'GET', token });
  },
  dangXuat(token) {
    return requestAuth('/dang-xuat', { method: 'POST', token });
  },
};