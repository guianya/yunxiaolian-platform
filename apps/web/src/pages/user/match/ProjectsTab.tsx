import { useState } from 'react';
import {
  Handshake, Clock, CheckCircle, XCircle, MessageSquare, Send,
  ChevronRight, User, Building2, AlertTriangle, Bell, Eye,
  FileText, ArrowRight, Ban, Download, Phone, Mail, Zap,
  Lock, Star
} from 'lucide-react';
import { INTENT_STATUS, getIntentStatusMeta } from './enums';
import type { IntentStatus } from './enums';

type IntentDirection = 'received' | 'sent';

interface Intent {
  id: number;
  demandTitle: string;
  demandType: string;
  orgName: string;
  orgType: string;
  contactName: string;
  contactRole: string;
  direction: IntentDirection;
  status: IntentStatus;
  message: string;
  createTime: string;
  rejectReason?: string;
  unread?: boolean;
}

interface Session {
  id: number;
  demandTitle: string;
  partnerName: string;
  partnerType: string;
  lastMessage: string;
  lastTime: string;
  unread: number;
  status: 'in_progress' | 'completed' | 'terminated';
}

// ═══════════════════════════════════════════════════════════
// Mock Data
// ═══════════════════════════════════════════════════════════

const initialIntents: Intent[] = [
  {
    id: 1, demandTitle: '计算机视觉算法研发合作', demandType: '技术攻关',
    orgName: '计算机学院AI实验室', orgType: '高校院系', contactName: '王教授', contactRole: '实验室负责人',
    direction: 'received', status: 'pending',
    message: '您好，我们公司在工业视觉检测领域有多年经验，希望能与贵实验室合作开发质检算法。我们可以提供GPU算力支持和工程化团队。',
    createTime: '2025-07-14 10:30', unread: true,
  },
  {
    id: 2, demandTitle: '金融科技人才培养计划', demandType: '人才招聘',
    orgName: '经济管理学院', orgType: '高校院系', contactName: '张主任', contactRole: '系主任',
    direction: 'received', status: 'pending',
    message: '我们有完善的金融科技实训体系，希望能与贵学院联合培养人才，企业提供实训基地和导师资源。',
    createTime: '2025-07-13 16:20', unread: true,
  },
  {
    id: 3, demandTitle: 'AI视觉算法合作', demandType: '技术攻关',
    orgName: '智云科技有限公司', orgType: '校友企业', contactName: '张明', contactRole: '创始人',
    direction: 'sent', status: 'chatting',
    message: '寻求与计算机学院合作开发工业质检算法，我公司可提供技术团队和算力支持。',
    createTime: '2025-07-12 09:15',
  },
  {
    id: 4, demandTitle: '物联网传感器技术采购', demandType: '设备采购',
    orgName: '电子信息学院', orgType: '高校院系', contactName: '赵教授', contactRole: '课题组组长',
    direction: 'sent', status: 'rejected',
    message: '我们可提供高精度工业级传感器，支持LoRaWAN协议，希望参与贵课题组采购项目。',
    createTime: '2025-07-10 14:00',
    rejectReason: '已有合作供应商，暂不考虑更换',
  },
  {
    id: 5, demandTitle: '云计算资源与算力共享', demandType: '联合研发',
    orgName: '蓝海数据服务有限公司', orgType: '校友企业', contactName: '李总', contactRole: 'CEO',
    direction: 'sent', status: 'cooperated',
    message: '提供GPU算力租赁和大数据处理平台，校友企业享受8折优惠，期待长期合作。',
    createTime: '2025-07-08 11:30',
  },
];

const initialSessions: Session[] = [
  {
    id: 1, demandTitle: 'AI工业质检联合实验室', partnerName: '计算机学院AI实验室',
    partnerType: '高校院系', lastMessage: '好的，那我们下周一开始第一阶段的数据对接工作。', lastTime: '2025-07-14 15:30',
    unread: 2, status: 'in_progress',
  },
  {
    id: 2, demandTitle: '云计算资源与算力共享', partnerName: '蓝海数据服务有限公司',
    partnerType: '校友企业', lastMessage: '合同已签署，请查收附件中的正式合作协议。', lastTime: '2025-07-13 18:20',
    unread: 0, status: 'completed',
  },
  {
    id: 3, demandTitle: '金融科技人才培养计划', partnerName: '经济管理学院',
    partnerType: '高校院系', lastMessage: '我方对合作方案基本认可，能否调整一下培养周期？', lastTime: '2025-07-12 10:15',
    unread: 1, status: 'in_progress',
  },
];

// ═══════════════════════════════════════════════════════════
// Status Badge
// ═══════════════════════════════════════════════════════════

function IntentStatusBadge({ status }: { status: IntentStatus }) {
  const meta = getIntentStatusMeta(status);
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border"
      style={{ color: meta.color, backgroundColor: meta.bg, borderColor: meta.bg }}
    >
      {meta.label}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════
// Intent Detail Modal (for received intents)
// ═══════════════════════════════════════════════════════════

function IntentDetailModal({
  intent, isOpen, onClose, onAgree, onReject,
}: {
  intent: Intent | null; isOpen: boolean; onClose: () => void;
  onAgree: (id: number) => void; onReject: (id: number) => void;
}) {
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  if (!isOpen || !intent) return null;

  const handleReject = () => {
    if (!rejectReason.trim()) return;
    onReject(intent.id);
    setShowRejectForm(false);
    setRejectReason('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[520px] max-h-[85vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <h3 className="text-lg font-semibold text-[#1a365d]">洽谈意向详情</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><span className="text-gray-400 text-lg">×</span></button>
        </div>

        <div className="p-6 space-y-4">
          {/* Demand Info */}
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-400">关联需求</p>
            <p className="text-sm font-semibold text-gray-800 mt-1">{intent.demandTitle}</p>
            <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
              <span className="flex items-center gap-1"><Building2 className="w-3 h-3" /> {intent.orgName}</span>
              <span>{intent.orgType}</span>
              <span className="px-1.5 py-0.5 rounded bg-gray-200 text-gray-600 text-[10px]">{intent.demandType}</span>
            </div>
          </div>

          {/* Sender Info */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#1a365d]/10 flex items-center justify-center">
              <User className="w-5 h-5 text-[#1a365d]" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">{intent.contactName} · {intent.contactRole}</p>
              <p className="text-xs text-gray-400">{intent.orgName}</p>
            </div>
            <IntentStatusBadge status={intent.status} />
          </div>

          {/* Message */}
          <div>
            <p className="text-xs text-gray-400 mb-1">合作意向说明</p>
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-sm text-gray-700 leading-relaxed">{intent.message}</p>
            </div>
          </div>

          <p className="text-xs text-gray-400">提交时间：{intent.createTime}</p>

          {/* Reject Form */}
          {showRejectForm && (
            <div className="p-4 bg-red-50 rounded-xl border border-red-100">
              <p className="text-sm font-medium text-red-700 mb-2">填写驳回理由</p>
              <textarea
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="请说明驳回原因，对方将收到此通知..."
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-red-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-200 resize-none"
              />
              <div className="flex items-center justify-end gap-2 mt-2">
                <button onClick={() => setShowRejectForm(false)} className="px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:bg-gray-100">取消</button>
                <button onClick={handleReject} disabled={!rejectReason.trim()} className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-red-500 hover:bg-red-600 disabled:opacity-40">
                  确认驳回
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        {!showRejectForm && intent.status === 'pending' && (
          <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-end gap-3">
            <button onClick={() => setShowRejectForm(true)} className="px-4 py-2.5 rounded-lg text-sm text-red-600 bg-red-50 hover:bg-red-100">
              拒绝洽谈
            </button>
            <button onClick={() => { onAgree(intent.id); onClose(); }} className="px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4" /> 同意洽谈
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Main ProjectsTab Component
// ═══════════════════════════════════════════════════════════

export default function ProjectsTab({ onOpenChat }: { onOpenChat: (sessionId: number) => void }) {
  const [subTab, setSubTab] = useState<'pending' | 'sent' | 'sessions'>('pending');
  const [intents, setIntents] = useState<Intent[]>(initialIntents);
  const [sessions] = useState<Session[]>(initialSessions);
  const [detailIntent, setDetailIntent] = useState<Intent | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const pendingReceived = intents.filter(i => i.direction === 'received' && i.status === 'pending');
  const sentIntents = intents.filter(i => i.direction === 'sent');

  const handleAgree = (id: number) => {
    setIntents(prev => prev.map(i => i.id === id ? { ...i, status: 'accepted' as IntentStatus } : i));
  };

  const handleReject = (id: number, reason?: string) => {
    setIntents(prev => prev.map(i => i.id === id ? { ...i, status: 'rejected' as IntentStatus, rejectReason: reason } : i));
  };

  const subTabs = [
    { key: 'pending' as const, label: '待处理意向', count: pendingReceived.length, icon: Bell },
    { key: 'sent' as const, label: '我发起的洽谈', count: sentIntents.length, icon: Send },
    { key: 'sessions' as const, label: '全部合作会话', count: sessions.length, icon: MessageSquare },
  ];

  return (
    <div className="space-y-4">
      {/* Sub Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5 w-fit">
        {subTabs.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setSubTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium transition-all relative ${
                subTab === t.key ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
              {t.count > 0 && (
                <span className={`min-w-[16px] h-4 rounded-full text-[10px] font-bold flex items-center justify-center px-1 ${
                  subTab === t.key ? 'bg-[#1a365d] text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {t.count}
                </span>
              )}
              {t.key === 'pending' && t.count > 0 && subTab !== 'pending' && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500" />
              )}
            </button>
          );
        })}
      </div>

      {/* ── 待处理意向 ── */}
      {subTab === 'pending' && (
        <div className="space-y-3">
          {pendingReceived.length === 0 ? (
            <div className="card-base text-center py-12">
              <Bell className="w-12 h-12 text-gray-200 mx-auto" />
              <p className="text-gray-400 text-sm mt-2">暂无待处理洽谈意向</p>
              <p className="text-gray-300 text-xs mt-1">当他人向您发起合作洽谈时，会在此显示</p>
            </div>
          ) : (
            pendingReceived.map(intent => (
              <div key={intent.id} className="card-base p-0 overflow-hidden border-l-4 border-l-blue-400">
                <div className="px-4 py-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-800">{intent.demandTitle}</span>
                        <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px]">{intent.demandType}</span>
                        {intent.unread && (
                          <span className="w-2 h-2 rounded-full bg-red-500" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
                        <Building2 className="w-3 h-3" /> {intent.orgName} · {intent.contactName} · {intent.contactRole}
                      </p>
                      <p className="text-xs text-gray-400 mt-1.5 line-clamp-2">{intent.message}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {intent.createTime}</span>
                        <IntentStatusBadge status={intent.status} />
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => { setDetailIntent(intent); setShowDetail(true); }}
                        className="px-3 py-2 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" /> 查看详情
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ── 我发起的洽谈 ── */}
      {subTab === 'sent' && (
        <div className="space-y-3">
          {sentIntents.length === 0 ? (
            <div className="card-base text-center py-12">
              <Send className="w-12 h-12 text-gray-200 mx-auto" />
              <p className="text-gray-400 text-sm mt-2">您尚未发起任何洽谈</p>
              <p className="text-gray-300 text-xs mt-1">在需求或供给卡片中点击「发起洽谈」开始对接</p>
            </div>
          ) : (
            sentIntents.map(intent => (
              <div key={intent.id} className={`card-base p-0 overflow-hidden ${intent.status === 'rejected' ? 'opacity-70' : ''}`}>
                <div className="px-4 py-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#1a365d]/10 flex items-center justify-center shrink-0">
                      <Send className="w-4 h-4 text-[#1a365d]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-800">{intent.demandTitle}</span>
                        <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px]">{intent.demandType}</span>
                        <IntentStatusBadge status={intent.status} />
                      </div>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
                        <span className="flex items-center gap-1"><Building2 className="w-3 h-3" /> {intent.orgName}</span>
                        <span className="text-gray-200">|</span>
                        <span className="flex items-center gap-1"><User className="w-3 h-3" /> {intent.contactName}</span>
                      </p>
                      <p className="text-xs text-gray-400 mt-1.5">{intent.message}</p>
                      {intent.rejectReason && (
                        <div className="mt-2 p-2 bg-red-50 rounded-lg border border-red-100">
                          <p className="text-xs text-red-600 flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> 拒绝理由：{intent.rejectReason}
                          </p>
                        </div>
                      )}
                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> 发起于 {intent.createTime}</span>
                      </div>
                    </div>
                    {intent.status === 'chatting' && (
                      <button
                        onClick={() => onOpenChat(1)}
                        className="px-3 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] flex items-center gap-1 shrink-0"
                      >
                        <MessageSquare className="w-3 h-3" /> 进入会话
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ── 全部合作会话 ── */}
      {subTab === 'sessions' && (
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <div className="card-base text-center py-12">
              <MessageSquare className="w-12 h-12 text-gray-200 mx-auto" />
              <p className="text-gray-400 text-sm mt-2">暂无合作会话</p>
              <p className="text-gray-300 text-xs mt-1">双方同意洽谈后将自动生成会话入口</p>
            </div>
          ) : (
            sessions.map(session => (
              <button
                key={session.id}
                onClick={() => onOpenChat(session.id)}
                className="w-full card-base p-0 overflow-hidden text-left hover:shadow-md transition-all group"
              >
                <div className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-[#1a365d]/10 flex items-center justify-center">
                        <Handshake className="w-5 h-5 text-[#1a365d]" />
                      </div>
                      {session.unread > 0 && (
                        <span className="absolute -top-1 -right-1 min-w-[16px] h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
                          {session.unread}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-800">{session.demandTitle}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                          session.status === 'completed' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'
                        }`}>
                          {session.status === 'completed' ? '已达成合作' : session.status === 'terminated' ? '已终止' : '洽谈中'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                        <Building2 className="w-3 h-3" /> {session.partnerName} · {session.partnerType}
                      </p>
                      <p className="text-xs text-gray-400 mt-1.5 truncate">
                        {session.lastMessage}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[10px] text-gray-400">{session.lastTime}</p>
                      <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#1a365d] transition-colors ml-auto mt-1" />
                    </div>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      )}

      {/* Intent Detail Modal */}
      <IntentDetailModal
        intent={detailIntent}
        isOpen={showDetail}
        onClose={() => { setShowDetail(false); setDetailIntent(null); }}
        onAgree={handleAgree}
        onReject={(id) => handleReject(id, '未填写理由')}
      />
    </div>
  );
}
