/**
 * 资源目录 / 通知 / 统计 服务层。
 * 所有列表方法在 API 不可达时抛出错误，页面保留 mock 降级。
 */
import { api } from './api';

type Dict = Record<string, unknown>;

function qs(params: Record<string, string | number | boolean | undefined>): string {
  const q = Object.entries(params)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join('&');
  return q ? `?${q}` : '';
}

export type ResourceKind =
  | 'talents' | 'professors' | 'professor-needs' | 'courses'
  | 'patents' | 'research' | 'jobs' | 'equipment' | 'training-programs';

export const resourceService = {
  list<T = Dict>(kind: ResourceKind, params?: { status?: string; reviewStatus?: string; all?: boolean }) {
    return api.get<T[]>(`/resources/${kind}${qs({
      status: params?.status,
      review_status: params?.reviewStatus,
      all: params?.all || undefined,
    })}`);
  },
  create<T = Dict>(kind: ResourceKind, payload: Dict) {
    return api.post<T>(`/resources/${kind}`, payload);
  },
  review<T = Dict>(kind: ResourceKind, id: number, approve: boolean, reason = '') {
    return api.post<T>(`/resources/${kind}/${id}/review`, { approve, reason });
  },
};

export interface NotificationDTO {
  id: number; type: string; title: string; desc: string; time: string;
  status: string; sender: string; action: string; actionLink: string;
}

export const notifyService = {
  list: () => api.get<NotificationDTO[]>('/notifications'),
  markRead: (id: number) => api.post<NotificationDTO>(`/notifications/${id}/read`),
  markAllRead: () => api.post<{ updated: number }>('/notifications/read-all'),
};

export interface MyStats {
  publishedDemands: number;
  publishedSupplies: number;
  pendingIntents: number;
  sentIntents: number;
  activeCooperations: number;
  completedProjects: number;
  totalViews: number;
}

export const statsService = {
  me: () => api.get<MyStats>('/stats/me'),
};

export interface AdminStats {
  enterprises: { total: number; reviewing: number };
  institutions: { total: number };
  users: { total: number };
  demands: { total: number; recruiting: number; negotiating: number; reviewing: number };
  intents: { total: number; pending: number; chatting: number; cooperated: number };
  projects: { total: number; inProgress: number };
  assets: { total: number };
}

export const adminService = {
  stats: () => api.get<AdminStats>('/admin/stats'),
  reviewQueue: () => api.get<{ enterprises: Dict[]; demands: Dict[] }>('/admin/review-queue'),
  auditLogs: (limit = 100) => api.get<Dict[]>(`/admin/audit-logs?limit=${limit}`),
};

export interface AssetDTO {
  id: number; name: string; category: string; level: string; owner: string;
  format: string; recordCount: number; maskingRule: string; description: string; status: string;
}

export const assetService = {
  list: (level?: string) => api.get<AssetDTO[]>(`/assets${qs({ level })}`),
  create: (payload: Partial<AssetDTO>) => api.post<AssetDTO>('/assets', payload),
  authorize: (assetId: number, payload: { grantee: string; scope?: string; expire_at?: string }) =>
    api.post(`/assets/${assetId}/authorize`, payload),
  authorizations: () => api.get<Dict[]>('/authorizations'),
};

export interface EnterpriseDTO {
  id: number; name: string; creditCode: string; industry: string; scale: string;
  certLevel: string; status: string; contactPerson: string; contactPhone: string;
  intro: string; rejectReason: string; ownerId: number | null;
  typeTag: string; alumniYear: string; alumniMajor: string; reviewer: string; createdAt: string;
}

export const entryService = {
  enterprises: (status?: string) => api.get<EnterpriseDTO[]>(`/enterprises${qs({ status })}`),
  mine: () => api.get<EnterpriseDTO | null>('/enterprises/mine'),
  apply: (payload: Partial<EnterpriseDTO> & { name: string }) => api.post<EnterpriseDTO>('/enterprises/apply', payload),
  review: (id: number, approve: boolean, reason = '') => api.post<EnterpriseDTO>(`/enterprises/${id}/review`, { approve, reason }),
  institutions: (status?: string) => api.get<Dict[]>(`/institutions${qs({ status })}`),
};
