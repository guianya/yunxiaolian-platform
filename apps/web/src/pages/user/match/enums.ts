// ═══════════════════════════════════════════════════════════
// 云校联 — 供需撮合模块枚举常量与状态规则
// ═══════════════════════════════════════════════════════════

// ── 合作类型 ──
export const COOPERATION_TYPES = [
  { value: 'tech_rnd', label: '技术攻关', desc: '联合研发、技术合作' },
  { value: 'talent', label: '人才招聘', desc: '校园招聘、实习、联合培养' },
  { value: 'equipment', label: '设备采购', desc: '仪器共享、设备租赁、采购' },
  { value: 'joint_research', label: '联合研发', desc: '产学研合作、课题研究' },
  { value: 'consulting', label: '咨询服务', desc: '技术咨询、管理咨询' },
  { value: 'data_sharing', label: '数据共享', desc: '数据交换、数据互通' },
  { value: 'funding', label: '投融资', desc: '校友基金、项目投资' },
  { value: 'ip_transfer', label: '知识产权转让', desc: '专利转让、技术授权' },
] as const;

export type CooperationType = typeof COOPERATION_TYPES[number]['value'];

export function getCoopTypeLabel(v: string) {
  return COOPERATION_TYPES.find(c => c.value === v)?.label || v;
}

// ── 预算区间 ──
export const BUDGET_RANGES = [
  { value: 'below_10w', label: '10万以下', min: 0, max: 100000 },
  { value: '10w_50w', label: '10-50万', min: 100000, max: 500000 },
  { value: '50w_100w', label: '50-100万', min: 500000, max: 1000000 },
  { value: '100w_500w', label: '100-500万', min: 1000000, max: 5000000 },
  { value: 'above_500w', label: '500万以上', min: 5000000, max: Infinity },
  { value: 'negotiable', label: '面议', min: 0, max: Infinity },
] as const;

export type BudgetRange = typeof BUDGET_RANGES[number]['value'];

export function getBudgetLabel(v: string) {
  return BUDGET_RANGES.find(b => b.value === v)?.label || v;
}

// ── 需求状态 ──
export const DEMAND_STATUS = [
  { value: 'draft', label: '草稿', color: '#94a3b8', bg: '#f1f5f9', canAction: '编辑/提交/删除' },
  { value: 'reviewing', label: '审核中', color: '#c9a84c', bg: '#fef3c7', canAction: '撤回' },
  { value: 'recruiting', label: '招募中', color: '#16a34a', bg: '#dcfce7', canAction: '查看/洽谈/AI匹配' },
  { value: 'negotiating', label: '洽谈中', color: '#2c5282', bg: '#dbeafe', canAction: '查看' },
  { value: 'completed', label: '已完成', color: '#16a34a', bg: '#dcfce7', canAction: '查看项目' },
  { value: 'closed', label: '已关闭', color: '#64748b', bg: '#f1f5f9', canAction: '仅查看' },
  { value: 'rejected', label: '已驳回', color: '#dc2626', bg: '#fee2e2', canAction: '编辑重提' },
] as const;

export type DemandStatus = typeof DEMAND_STATUS[number]['value'];

export function getDemandStatusMeta(v: string) {
  return DEMAND_STATUS.find(s => s.value === v) || DEMAND_STATUS[0];
}

// ── 洽谈意向状态 ──
export const INTENT_STATUS = [
  { value: 'pending', label: '待响应', color: '#3b82f6', bg: '#dbeafe' },
  { value: 'accepted', label: '已同意', color: '#16a34a', bg: '#dcfce7' },
  { value: 'rejected', label: '已拒绝', color: '#dc2626', bg: '#fee2e2' },
  { value: 'chatting', label: '洽谈中', color: '#c9a84c', bg: '#fef3c7' },
  { value: 'cooperated', label: '已合作', color: '#16a34a', bg: '#dcfce7' },
  { value: 'terminated', label: '已终止', color: '#64748b', bg: '#f1f5f9' },
] as const;

export type IntentStatus = typeof INTENT_STATUS[number]['value'];

export function getIntentStatusMeta(v: string) {
  return INTENT_STATUS.find(s => s.value === v) || INTENT_STATUS[0];
}

// ── 合作项目状态 ──
export const PROJECT_STATUS = [
  { value: 'in_progress', label: '进行中', color: '#2c5282', bg: '#dbeafe' },
  { value: 'completed', label: '已完成', color: '#16a34a', bg: '#dcfce7' },
  { value: 'terminated', label: '已终止', color: '#64748b', bg: '#f1f5f9' },
] as const;

export type ProjectStatus = typeof PROJECT_STATUS[number]['value'];

// ── 需求来源 ──
export const DEMAND_SOURCES = [
  { value: 'school', label: '校方需求' },
  { value: 'enterprise', label: '企业需求' },
  { value: 'supply', label: '企业供给' },
] as const;

export type DemandSource = typeof DEMAND_SOURCES[number]['value'];

// ═══════════════════════════════════════════════════════════
// 状态流转规则
// ═══════════════════════════════════════════════════════════

/** 需求状态可流转至哪些状态 */
export const DEMAND_STATUS_TRANSITIONS: Record<DemandStatus, DemandStatus[]> = {
  draft: ['reviewing', 'closed'],
  reviewing: ['recruiting', 'rejected', 'draft'],
  recruiting: ['negotiating', 'closed'],
  negotiating: ['recruiting', 'completed'],
  completed: [],
  closed: [],
  rejected: ['draft'],
};

/** 洽谈意向状态可流转至哪些状态 */
export const INTENT_STATUS_TRANSITIONS: Record<IntentStatus, IntentStatus[]> = {
  pending: ['accepted', 'rejected'],
  accepted: ['chatting'],
  rejected: [],
  chatting: ['cooperated', 'terminated'],
  cooperated: [],
  terminated: [],
};

/** 判断需求状态是否允许发起洽谈 */
export function canStartNegotiation(demandStatus: string): boolean {
  return demandStatus === 'recruiting' || demandStatus === 'negotiating';
}

/** 判断需求状态是否允许AI匹配 */
export function canAiMatch(demandStatus: string): boolean {
  return demandStatus === 'recruiting';
}

/** 判断同一发起方是否已对同一需求发起过有效意向 */
export function hasValidIntent(intents: { demandId: number; senderId: string; status: IntentStatus }[], demandId: number, senderId: string): boolean {
  return intents.some(
    i => i.demandId === demandId && i.senderId === senderId &&
    ['pending', 'accepted', 'chatting'].includes(i.status)
  );
}

/** 需求状态由意向集合推导 */
export function deriveDemandStatusFromIntents(intents: { status: IntentStatus }[]): DemandStatus {
  if (intents.length === 0) return 'recruiting';
  // 有任一意向处于 pending/accepted/chatting → negotiating
  if (intents.some(i => ['pending', 'accepted', 'chatting'].includes(i.status))) {
    return 'negotiating';
  }
  // 有任一意向处于 cooperated → completed
  if (intents.some(i => i.status === 'cooperated')) {
    return 'completed';
  }
  // 全部意向处于 rejected/terminated → recruiting
  return 'recruiting';
}
