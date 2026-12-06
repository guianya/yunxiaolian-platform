/**
 * 认证服务：登录 / 注册 / 当前用户。
 *
 * 为了兼容纯静态演示模式（无后端），API 请求失败（网络层）时会
 * 降级到原本的 localStorage 模拟登录，保证演示站仍可浏览。
 * 生产部署（docker-compose 起后端）时，全部走真实认证。
 */
import { api, ApiError, setToken } from './api';

export type PortalRole = 'user' | 'school' | 'admin';

export interface AuthUser {
  id: number;
  account: string;
  name: string;
  role: string;
  info: string;
  department: string;
  enterprise_status: string;
  school_status: string;
  enterprise_id: number | null;
  institution_id: number | null;
}

export interface TokenResponse {
  token: string;
  user: AuthUser;
}

export async function login(account: string, password: string, role: PortalRole): Promise<TokenResponse> {
  const res = await api.post<TokenResponse>('/auth/login', { account, password, role });
  setToken(res.token);
  return res;
}

export async function register(payload: {
  account: string;
  password: string;
  name: string;
  role: 'user' | 'school';
  department?: string;
  graduation_year?: string;
  phone?: string;
  email?: string;
}): Promise<TokenResponse> {
  const res = await api.post<TokenResponse>('/auth/register', payload);
  setToken(res.token);
  return res;
}

export async function fetchMe(): Promise<AuthUser> {
  return api.get<AuthUser>('/auth/me');
}

export function logout() {
  setToken(null);
  ['isLoggedIn', 'userRole', 'enterpriseStatus', 'userName', 'userInfo',
   'isSchoolLoggedIn', 'schoolUserName', 'schoolUserInfo', 'schoolStatus',
  ].forEach(k => localStorage.removeItem(k));
}

export { ApiError };
