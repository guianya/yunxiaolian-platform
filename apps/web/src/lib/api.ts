/**
 * 云校联 API 客户端
 *
 * - 默认请求 `/api`（生产环境由 Nginx 反代到后端，本地开发由 Vite proxy 转发）
 * - 通过 VITE_API_BASE_URL 可覆盖
 * - 自动携带 JWT（localStorage: yxl_token）
 * - API 不可用时抛出 ApiError，页面可选择降级到本地演示数据
 */

export const API_BASE: string = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getToken(): string | null {
  return localStorage.getItem('yxl_token');
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem('yxl_token', token);
  else localStorage.removeItem('yxl_token');
}

async function request<T = unknown>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, '无法连接到后端服务');
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, (data as { detail?: string }).detail || `请求失败（${res.status}）`);
  }
  return data as T;
}

export const api = {
  get: <T = unknown>(path: string) => request<T>('GET', path),
  post: <T = unknown>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  patch: <T = unknown>(path: string, body?: unknown) => request<T>('PATCH', path, body ?? {}),
  delete: <T = unknown>(path: string) => request<T>('DELETE', path),
};
