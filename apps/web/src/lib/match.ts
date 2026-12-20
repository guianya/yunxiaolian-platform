/**
 * 供需撮合服务 —— 对接后端真实 API。
 *
 * 所有方法的返回结构与 UserMatch 页面的 mock 数据字段完全一致，
 * 页面层只需把「useState(mock数组)」换成「useEffect 拉取」即可。
 */
import { api } from './api';

export interface DemandDTO {
  id: number;
  title: string;
  org: string;
  orgType: string;
  contact: string;
  contactRole: string;
  type: string;
  tags: string[];
  budget: string;
  budgetNote: string;
  deadline: string;
  status: string;
  intro: string;
  publishTime: string;
  对接企业数: number;
  我方已洽谈: boolean;
  isSupply?: boolean | null;
  matched?: boolean;
  views: number;
  source: string;
  publisherId: number | null;
  rejectReason?: string;
}

export interface IntentDTO {
  id: number;
  title: string;
  targetOrg: string;
  targetContact: string;
  targetRole: string;
  type: string;
  direction: 'incoming' | 'outgoing';
  intentStatus: string;
  myResponse: null;
  message: string;
  time: string;
  unread: boolean;
  isSupply: boolean;
  budget: string;
  sessionId: number;
  demandId: number;
  demandStatus: string;
}

export interface ProjectDTO {
  id: number;
  title: string;
  partner: string;
  type: string;
  status: string;
  statusCode: string;
  startDate: string;
  progress: number;
}

export interface MatchResultDTO {
  id: number;
  title: string;
  org: string;
  orgType: string;
  type: string;
  tags: string[];
  budget: string;
  score: number;
  reasons: string[];
}

export const matchService = {
  /** tab: school / school_supply / enterprise / supply */
  listDemands(tab: 'school' | 'school_supply' | 'enterprise' | 'supply') {
    const source = tab.startsWith('school') ? 'school' : 'enterprise';
    const isSupply = tab.endsWith('supply') ? 1 : 0;
    return api.get<DemandDTO[]>(`/demands?source=${source}&is_supply=${isSupply}`);
  },

  listMine() {
    return api.get<DemandDTO[]>('/demands?mine=true');
  },

  createDemand(payload: {
    title: string; source: 'school' | 'enterprise'; is_supply: boolean;
    type: string; tags: string[]; budget: string; budget_note?: string;
    deadline: string; intro: string; contact?: string; contact_role?: string;
    submit?: boolean;
  }) {
    return api.post<DemandDTO>('/demands', payload);
  },

  /** 编辑（仅草稿/已驳回） */
  updateDemand(id: number, payload: {
    title?: string; type?: string; tags?: string[]; budget?: string;
    budget_note?: string; deadline?: string; intro?: string;
  }) {
    return api.patch<DemandDTO>(`/demands/${id}`, payload);
  },

  /** 提交发布：企业直接上线，校方进入审核（草稿/已驳回可用） */
  submitDemand(id: number) {
    return api.post<DemandDTO>(`/demands/${id}/submit`);
  },

  /** 撤回审核：审核中 → 草稿 */
  withdrawDemand(id: number) {
    return api.post<DemandDTO>(`/demands/${id}/withdraw`);
  },

  /** 下架/关闭 */
  closeDemand(id: number) {
    return api.post<DemandDTO>(`/demands/${id}/close`);
  },

  /** 删除（仅草稿/已驳回） */
  deleteDemand(id: number) {
    return api.delete(`/demands/${id}`);
  },

  listIntents(box: 'incoming' | 'outgoing') {
    return api.get<IntentDTO[]>(`/intents?box=${box}`);
  },

  createIntent(demandId: number, message: string) {
    return api.post<IntentDTO>(`/demands/${demandId}/intents`, { demand_id: demandId, message });
  },

  respondIntent(intentId: number, accept: boolean) {
    return api.post<IntentDTO>(`/intents/${intentId}/respond`, { accept });
  },

  listProjects() {
    return api.get<ProjectDTO[]>('/projects');
  },

  aiMatch(demandId: number) {
    return api.get<{ demandId: number; engine: string; results: MatchResultDTO[] }>(`/match/recommend/${demandId}`);
  },

  getSession(sessionId: number) {
    return api.get<{
      id: number; title: string; status: string; partyA: string; partyB: string;
      partnerName: string; contactName: string; contactRole: string; partnerType: string;
    }>(`/sessions/${sessionId}`);
  },

  listMessages(sessionId: number) {
    return api.get<{ id: number; senderName: string; content: string; type: string; time: string; isMine: boolean }[]>(
      `/sessions/${sessionId}/messages`,
    );
  },

  sendMessage(sessionId: number, content: string) {
    return api.post<{ id: number; senderName: string; content: string; type: string; time: string; isMine: boolean }>(
      `/sessions/${sessionId}/messages`, { content },
    );
  },

  updateSessionStatus(sessionId: number, status: 'cooperated' | 'terminated') {
    return api.post<{ id: number; status: string; demandStatus: string; projectId?: number }>(
      `/sessions/${sessionId}/status`, { status },
    );
  },
};
