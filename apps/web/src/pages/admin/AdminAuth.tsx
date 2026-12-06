import { useState, useMemo, useEffect } from 'react';
import {
  KeyRound, Users, Clock, Ban, CheckCircle, XCircle, AlertTriangle,
  Eye, FileText, Search, Shield, ShieldCheck, ShieldAlert, Settings,
  ChevronRight, ChevronDown, BarChart3, PieChart as PieIcon, TrendingUp,
  TrendingDown, Lock, Unlock, FolderOpen, Building2, Landmark,
  X, Info, ToggleLeft, ToggleRight, Calendar, ArrowUpDown,
  Square, CheckSquare
} from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { ConfirmModal, useConfirmModal, showToast } from '@/components/ModalUtils';
import { assetService } from '@/lib/services';

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

type TabKey = 'overview' | 'approval' | 'shares' | 'config';
type ApprovalSubTab = 'pending' | 'all' | 'rejected';
type SharePermission = 'view_only' | 'download' | 'derivative';
type AuthStatus = 'active' | 'expired' | 'terminated' | 'pending' | 'rejected';

interface AuthApplication {
  id: number;
  applicantOrg: string;
  applicantType: '企业' | '院系';
  targetOrg: string;
  targetType: '企业' | '院系';
  authScope: string;
  applyTime: string;
  status: AuthStatus;
  expiryDate: string;
  rejectReason?: string;
}

interface ShareRecord {
  id: number;
  assetName: string;
  fromOrg: string;
  fromType: '企业' | '院系';
  toOrg: string;
  toType: '企业' | '院系';
  permission: SharePermission;
  startDate: string;
  expiryDate: string;
  status: 'active' | 'expired' | 'terminated';
  isSecret: boolean;
}

// ═══════════════════════════════════════════════════════════
// Mock Data
// ═══════════════════════════════════════════════════════════

const COLORS = ['#1a365d', '#2c5282', '#16a34a', '#c9a84c', '#dc2626', '#7c3aed'];

// ── Overview ──
const overviewStats = [
  { label: '有效授权主体', value: '86', change: '+12', icon: Users, color: '#1a365d' },
  { label: '待审批申请', value: '8', change: '+3', icon: Clock, color: '#c9a84c', alert: true },
  { label: '即将到期共享', value: '15', change: '-2', icon: AlertTriangle, color: '#dc2626' },
  { label: '已终止共享', value: '42', change: '+5', icon: Ban, color: '#64748b' },
];

const permissionDistribution = [
  { name: '仅浏览', value: 342, color: '#2c5282' },
  { name: '可下载', value: 198, color: '#16a34a' },
  { name: '允许二次加工', value: 56, color: '#c9a84c' },
];

const monthlyAuthTrend = [
  { month: '1月', newAuth: 12, terminated: 3, expired: 5 },
  { month: '2月', newAuth: 15, terminated: 4, expired: 6 },
  { month: '3月', newAuth: 18, terminated: 2, expired: 8 },
  { month: '4月', newAuth: 22, terminated: 6, expired: 4 },
  { month: '5月', newAuth: 20, terminated: 3, expired: 7 },
  { month: '6月', newAuth: 25, terminated: 5, expired: 9 },
  { month: '7月', newAuth: 18, terminated: 4, expired: 6 },
];

// ── Approval Applications ──
const approvalMockData: AuthApplication[] = [
  { id: 1, applicantOrg: '智云科技有限公司', applicantType: '企业', targetOrg: '计算机学院AI实验室', targetType: '院系', authScope: '数据资产全量访问', applyTime: '2025-07-18 09:30', status: 'pending', expiryDate: '2026-07-18' },
  { id: 2, applicantOrg: '蓝海数据服务有限公司', applicantType: '企业', targetOrg: '经济管理学院', targetType: '院系', authScope: '人才培养数据共享', applyTime: '2025-07-17 16:20', status: 'pending', expiryDate: '2026-07-17' },
  { id: 3, applicantOrg: '材料科学与工程学院', applicantType: '院系', targetOrg: '智云科技有限公司', targetType: '企业', authScope: '联合研发数据互通', applyTime: '2025-07-16 11:00', status: 'pending', expiryDate: '2026-01-16' },
  { id: 4, applicantOrg: '智联物联科技有限公司', applicantType: '企业', targetOrg: '计算机学院AI实验室', targetType: '院系', authScope: '传感器测试数据访问', applyTime: '2025-07-15 14:30', status: 'pending', expiryDate: '2026-07-15' },
  { id: 5, applicantOrg: '智云科技有限公司', applicantType: '企业', targetOrg: '经济管理学院', targetType: '院系', authScope: '客户画像模型共享', applyTime: '2025-07-10 10:00', status: 'active', expiryDate: '2026-07-10' },
  { id: 6, applicantOrg: '校友金融科技公司', applicantType: '企业', targetOrg: '经济管理学院', targetType: '院系', authScope: '金融科技数据共享', applyTime: '2025-07-08 09:15', status: 'active', expiryDate: '2025-12-31' },
  { id: 7, applicantOrg: '蓝海数据服务有限公司', applicantType: '企业', targetOrg: '材料科学与工程学院', targetType: '院系', authScope: '材料性能数据访问', applyTime: '2025-07-05 11:30', status: 'rejected', expiryDate: '-', rejectReason: '申请范围过于宽泛，需细化数据使用场景' },
  { id: 8, applicantOrg: '某第三方咨询公司', applicantType: '企业', targetOrg: '计算机学院AI实验室', targetType: '院系', authScope: '全量数据访问', applyTime: '2025-07-01 08:00', status: 'rejected', expiryDate: '-', rejectReason: '非校友企业，不符合准入条件' },
];

// ── Share Records ──
const shareMockData: ShareRecord[] = [
  { id: 1, assetName: '工业质检视觉模型v3.1', fromOrg: '智云科技有限公司', fromType: '企业', toOrg: '计算机学院AI实验室', toType: '院系', permission: 'download', startDate: '2025-07-14', expiryDate: '2026-07-14', status: 'active', isSecret: false },
  { id: 2, assetName: 'GPU算力共享接口文档', fromOrg: '计算机学院AI实验室', fromType: '院系', toOrg: '智云科技有限公司', toType: '企业', permission: 'view_only', startDate: '2025-07-13', expiryDate: '2025-09-13', status: 'active', isSecret: false },
  { id: 3, assetName: '客户画像分析模型', fromOrg: '智云科技有限公司', fromType: '企业', toOrg: '经济管理学院', toType: '院系', permission: 'derivative', startDate: '2025-07-12', expiryDate: '2025-08-12', status: 'active', isSecret: true },
  { id: 4, assetName: '金融科技人才培养方案', fromOrg: '经济管理学院', fromType: '院系', toOrg: '校友金融科技公司', toType: '企业', permission: 'download', startDate: '2025-07-11', expiryDate: '2025-10-11', status: 'active', isSecret: false },
  { id: 5, assetName: '校友企业财务脱敏数据', fromOrg: '蓝海数据服务有限公司', fromType: '企业', toOrg: '全部企业', toType: '企业', permission: 'view_only', startDate: '2025-07-10', expiryDate: '2025-08-10', status: 'active', isSecret: true },
  { id: 6, assetName: '传感器性能测试数据集', fromOrg: '智联物联科技有限公司', fromType: '企业', toOrg: '计算机学院', toType: '院系', permission: 'download', startDate: '2025-07-09', expiryDate: '2026-01-09', status: 'active', isSecret: false },
  { id: 7, assetName: '核心算法参数配置', fromOrg: '智云科技有限公司', fromType: '企业', toOrg: '智联物联科技有限公司', toType: '企业', permission: 'derivative', startDate: '2025-06-01', expiryDate: '2025-07-01', status: 'expired', isSecret: true },
  { id: 8, assetName: '旧版人才培养方案2024', fromOrg: '经济管理学院', fromType: '院系', toOrg: '蓝海数据服务有限公司', toType: '企业', permission: 'view_only', startDate: '2024-09-01', expiryDate: '2025-06-01', status: 'terminated', isSecret: false },
];

// ═══════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════

function PermissionBadge({ perm }: { perm: SharePermission }) {
  const map = {
    view_only: { label: '仅浏览', color: '#2c5282', bg: '#dbeafe' },
    download: { label: '可下载', color: '#16a34a', bg: '#dcfce7' },
    derivative: { label: '可二次加工', color: '#c9a84c', bg: '#fef3c7' },
  };
  const c = map[perm];
  return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium" style={{ color: c.color, background: c.bg }}>{c.label}</span>;
}

function StatusBadge({ status }: { status: AuthStatus | string }) {
  const map: Record<string, { label: string; color: string; bg: string }> = {
    active: { label: '生效中', color: '#16a34a', bg: '#dcfce7' },
    expired: { label: '已过期', color: '#64748b', bg: '#f1f5f9' },
    terminated: { label: '已终止', color: '#dc2626', bg: '#fee2e2' },
    pending: { label: '待审批', color: '#c9a84c', bg: '#fef3c7' },
    rejected: { label: '已驳回', color: '#64748b', bg: '#f1f5f9' },
  };
  const c = map[status] || map.pending;
  return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium" style={{ color: c.color, background: c.bg }}>{c.label}</span>;
}

function MiniDonut({ data, size = 80 }: { data: { name: string; value: number; color: string }[]; size?: number }) {
  return (
    <PieChart width={size} height={size}>
      <Pie data={data} cx={size / 2} cy={size / 2} innerRadius={size * 0.28} outerRadius={size * 0.42} dataKey="value" stroke="none">
        {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
      </Pie>
    </PieChart>
  );
}

// ═══════════════════════════════════════════════════════════
// Tab 1: Overview
// ═══════════════════════════════════════════════════════════

function OverviewTab() {
  const nearExpiryCount = shareMockData.filter(s => {
    if (s.status !== 'active') return false;
    const days = Math.ceil((new Date(s.expiryDate).getTime() - new Date('2025-07-18').getTime()) / (1000 * 60 * 60 * 24));
    return days > 0 && days <= 30;
  }).length;

  return (
    <div className="space-y-5">
      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        {overviewStats.map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card-base relative overflow-hidden">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${s.color}10` }}>
                  <Icon className="w-5 h-5" style={{ color: s.color }} />
                </div>
                <div>
                  <p className="text-xs text-gray-400">{s.label}</p>
                  <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-[10px] text-gray-400">较上月 {s.change.startsWith('+') ? '+' : ''}{s.change}</p>
                </div>
              </div>
              {'alert' in s && s.alert && (
                <div className="absolute top-2 right-2"><span className="animate-pulse w-2 h-2 rounded-full bg-red-500 block" /></div>
              )}
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-3 gap-4">
        {/* Permission Distribution */}
        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] text-sm mb-3">共享权限类型分布</h3>
          <div className="flex items-center justify-center"><MiniDonut data={permissionDistribution} size={140} /></div>
          <div className="space-y-1.5 mt-3">
            {permissionDistribution.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: d.color }} />{d.name}</span>
                <span className="text-gray-500">{d.value} ({Math.round(d.value / 596 * 100)}%)</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Trend */}
        <div className="card-base col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[#1a365d] text-sm">授权月度趋势</h3>
            <span className="text-[10px] text-gray-400">近7个月</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyAuthTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
              <Bar dataKey="newAuth" name="新增授权" fill="#1a365d" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expired" name="到期授权" fill="#c9a84c" radius={[4, 4, 0, 0]} />
              <Bar dataKey="terminated" name="终止授权" fill="#dc2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Near Expiry Alert */}
      <div className="card-base border-amber-200 bg-amber-50/30">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h3 className="font-semibold text-amber-700 text-sm">即将到期授权预警</h3>
          </div>
          <span className="text-[10px] text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full font-medium">{nearExpiryCount} 项30天内到期</span>
        </div>
        <div className="space-y-2">
          {shareMockData.filter(s => {
            if (s.status !== 'active') return false;
            const days = Math.ceil((new Date(s.expiryDate).getTime() - new Date('2025-07-18').getTime()) / (1000 * 60 * 60 * 24));
            return days > 0 && days <= 30;
          }).map(s => {
            const daysLeft = Math.ceil((new Date(s.expiryDate).getTime() - new Date('2025-07-18').getTime()) / (1000 * 60 * 60 * 24));
            return (
              <div key={s.id} className="flex items-center justify-between p-2.5 bg-white rounded-lg border border-amber-100">
                <div className="flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-gray-400" />
                  <span className="text-xs font-medium text-gray-700">{s.assetName}</span>
                  <span className="text-[10px] text-gray-400">{s.fromOrg} → {s.toOrg}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-amber-600 font-medium">剩余 {daysLeft} 天</span>
                  <button className="text-[10px] text-[#1a365d] bg-[#1a365d]/5 px-2 py-0.5 rounded hover:bg-[#1a365d]/10">延长</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Tab 2: Approval Workbench
// ═══════════════════════════════════════════════════════════

function ApprovalTab() {
  const [subTab, setSubTab] = useState<ApprovalSubTab>('pending');
  const [applications, setApplications] = useState<AuthApplication[]>(approvalMockData);
  const [rejectModal, setRejectModal] = useState<{ id: number; org: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [detailApp, setDetailApp] = useState<AuthApplication | null>(null);

  const filtered = useMemo(() => {
    if (subTab === 'pending') return applications.filter(a => a.status === 'pending');
    if (subTab === 'all') return applications.filter(a => a.status === 'active' || a.status === 'expired');
    if (subTab === 'rejected') return applications.filter(a => a.status === 'rejected');
    return applications;
  }, [applications, subTab]);

  const handleApprove = (id: number) => {
    setApplications(prev => prev.map(a => a.id === id ? { ...a, status: 'active' as AuthStatus } : a));
  };

  const handleReject = () => {
    if (rejectModal) {
      setApplications(prev => prev.map(a => a.id === rejectModal.id ? { ...a, status: 'rejected' as AuthStatus, rejectReason } : a));
      setRejectModal(null);
      setRejectReason('');
    }
  };

  const { confirm: confirmApproval, isOpen: isOpenApproval, options: optionsApproval, handleClose: handleCloseApproval, onConfirm: onConfirmApproval } = useConfirmModal();

  const handleBatchRenew = async () => {
    const ok = await confirmApproval({
      title: '确认批量续期',
      message: '将为所有生效中的授权延长有效期至 2027-07-18，是否继续？',
      confirmText: '确认续期',
      cancelText: '取消',
      confirmColor: 'blue',
      icon: 'info',
    });
    if (!ok) return;
    setApplications(prev => prev.map(a => a.status === 'active' ? { ...a, expiryDate: '2027-07-18' } : a));
    showToast('批量续期成功', 'success');
  };

  const handleTerminate = async (id: number) => {
    const app = applications.find(a => a.id === id);
    const ok = await confirmApproval({
      title: '确认终止授权',
      message: `确定终止「${app?.applicantOrg || '该主体'}」的准入授权吗？终止后该主体将失去平台访问权限。`,
      confirmText: '确认终止',
      cancelText: '取消',
      confirmColor: 'red',
      icon: 'danger',
    });
    if (!ok) return;
    setApplications(prev => prev.map(a => a.id === id ? { ...a, status: 'terminated' as AuthStatus } : a));
    showToast(`已终止「${app?.applicantOrg}」的授权`, 'success');
  };

  const pendingCount = applications.filter(a => a.status === 'pending').length;

  return (
    <div className="space-y-4">
      {/* Sub Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5 w-fit">
        {[
          { key: 'pending' as ApprovalSubTab, label: '待我审批', count: pendingCount },
          { key: 'all' as ApprovalSubTab, label: '全部授权记录', count: applications.filter(a => a.status === 'active' || a.status === 'expired').length },
          { key: 'rejected' as ApprovalSubTab, label: '已驳回授权', count: applications.filter(a => a.status === 'rejected').length },
        ].map(t => (
          <button key={t.key} onClick={() => setSubTab(t.key)} className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium transition-all relative ${subTab === t.key ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}>
            {t.label}
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${subTab === t.key ? 'bg-[#1a365d]/10' : 'bg-gray-200/50'}`}>{t.count}</span>
            {t.key === 'pending' && pendingCount > 0 && subTab !== 'pending' && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500" />}
          </button>
        ))}
      </div>

      {/* Batch Actions for 'all' tab */}
      {subTab === 'all' && (
        <div className="flex items-center gap-2">
          <button onClick={handleBatchRenew} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100">
            <Calendar className="w-3.5 h-3.5" /> 批量续期一年
          </button>
        </div>
      )}

      {/* Application Cards */}
      <div className="space-y-3">
        {filtered.map(app => (
          <div key={app.id} className={`card-base ${app.status === 'pending' ? 'border-amber-100' : ''}`}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-sm font-semibold text-gray-800">{app.applicantOrg}</span>
                  <span className="text-[10px] text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded">{app.applicantType}</span>
                  <ChevronRight className="w-3 h-3 text-gray-300" />
                  <span className="text-sm font-medium text-gray-600">{app.targetOrg}</span>
                  <span className="text-[10px] text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded">{app.targetType}</span>
                  <StatusBadge status={app.status} />
                </div>
                <p className="text-xs text-gray-500 mb-1.5">授权范围：<span className="text-gray-700">{app.authScope}</span></p>
                <div className="flex items-center gap-4 text-[10px] text-gray-400">
                  <span>申请时间：{app.applyTime}</span>
                  {app.expiryDate !== '-' && <span>有效期至：{app.expiryDate}</span>}
                </div>
                {app.rejectReason && (
                  <div className="mt-2 p-2 bg-gray-50 rounded-lg text-xs text-gray-500">
                    <span className="text-red-400">驳回理由：</span>{app.rejectReason}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-4">
                {app.status === 'pending' && (
                  <>
                    <button onClick={() => handleApprove(app.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-green-600 hover:bg-green-700">
                      <CheckCircle className="w-3.5 h-3.5" /> 同意准入
                    </button>
                    <button onClick={() => setRejectModal({ id: app.id, org: app.applicantOrg })} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100">
                      <XCircle className="w-3.5 h-3.5" /> 驳回
                    </button>
                  </>
                )}
                {app.status === 'active' && (
                  <button onClick={() => handleTerminate(app.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100">
                    <Ban className="w-3.5 h-3.5" /> 强制终止
                  </button>
                )}
                <button onClick={() => setDetailApp(app)} className="p-1.5 rounded hover:bg-gray-100"><Eye className="w-3.5 h-3.5 text-gray-500" /></button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">暂无数据</div>}
      </div>

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setRejectModal(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-[440px]" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#1a365d]">驳回授权申请</h3>
              <button onClick={() => setRejectModal(null)} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400">申请方</p>
                <p className="text-sm font-medium text-gray-800 mt-0.5">{rejectModal.org}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">驳回理由 <span className="text-red-500">*</span></label>
                <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={3} placeholder="请填写驳回原因..." className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-200" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-100">
              <button onClick={() => setRejectModal(null)} className="px-4 py-2 rounded-lg text-xs text-gray-500 hover:bg-gray-100">取消</button>
              <button onClick={handleReject} disabled={!rejectReason.trim()} className={`px-4 py-2 rounded-lg text-xs font-medium text-white bg-red-500 hover:bg-red-600 ${!rejectReason.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}>确认驳回</button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setDetailApp(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-[480px]" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#1a365d]">授权详情</h3>
              <button onClick={() => setDetailApp(null)} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">申请方</p><p className="text-sm font-medium text-gray-800 mt-0.5">{detailApp.applicantOrg}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">目标方</p><p className="text-sm font-medium text-gray-800 mt-0.5">{detailApp.targetOrg}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">授权范围</p><p className="text-sm text-gray-800 mt-0.5">{detailApp.authScope}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">有效期至</p><p className="text-sm text-gray-800 mt-0.5">{detailApp.expiryDate}</p></div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400">状态</p>
                <div className="mt-0.5"><StatusBadge status={detailApp.status} /></div>
              </div>
            </div>
          </div>
        </div>
      )}
      <ConfirmModal isOpen={isOpenApproval} onClose={handleCloseApproval} onConfirm={onConfirmApproval || (() => {})} options={optionsApproval} />
    </div>
  );
}


// ═══════════════════════════════════════════════════════════
// Tab 3: Share Records Detail
// ═══════════════════════════════════════════════════════════

function ShareDetailTab() {
  const [shares, setShares] = useState<ShareRecord[]>(shareMockData);

  useEffect(() => {
    assetService.authorizations().then((rows: any[]) => {
      if (rows.length) setShares(rows.map((r: any) => ({
        id: r.id, assetName: `数据资产 #${r.assetId}`, fromOrg: '平台资产库', fromType: '企业' as const,
        toOrg: r.grantee, toType: '企业' as const,
        permission: (r.scope === '只读' ? 'view_only' : 'download') as SharePermission,
        startDate: '', expiryDate: r.expireAt || '-', status: (r.status || 'active') as ShareRecord['status'],
        isSecret: false,
      })));
    }).catch(() => {});
  }, []);
  const [search, setSearch] = useState('');
  const [permFilter, setPermFilter] = useState<SharePermission | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [secretFilter, setSecretFilter] = useState<'all' | 'yes' | 'no'>('all');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [extendModal, setExtendModal] = useState(false);
  const [extendDays, setExtendDays] = useState(30);

  const filtered = useMemo(() => {
    return shares.filter(s => {
      if (search && !s.assetName.includes(search) && !s.fromOrg.includes(search) && !s.toOrg.includes(search)) return false;
      if (permFilter !== 'all' && s.permission !== permFilter) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (secretFilter !== 'all' && (secretFilter === 'yes' ? !s.isSecret : s.isSecret)) return false;
      return true;
    });
  }, [shares, search, permFilter, statusFilter, secretFilter]);

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };
  const toggleAll = () => {
    if (selectedIds.size === filtered.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filtered.map(f => f.id)));
  };

  const { confirm: confirmShare, isOpen: isOpenShare, options: optionsShare, handleClose: handleCloseShare, onConfirm: onConfirmShare } = useConfirmModal();

  const handleTerminate = async (id: number) => {
    const s = shares.find(x => x.id === id);
    const ok = await confirmShare({
      title: '确认终止共享',
      message: `确定终止「${s?.assetName || '该资产'}」的对外共享吗？接收方将立即失去访问权限。`,
      confirmText: '确认终止',
      cancelText: '取消',
      confirmColor: 'red',
      icon: 'danger',
    });
    if (!ok) return;
    setShares(prev => prev.map(s => s.id === id ? { ...s, status: 'terminated' as const } : s));
    showToast('共享已终止', 'success');
  };

  const handleBatchExtend = async () => {
    const ok = await confirmShare({
      title: '确认批量延长',
      message: `将为 ${selectedIds.size} 条共享记录延长 ${extendDays} 天有效期，是否继续？`,
      confirmText: '确认延长',
      cancelText: '取消',
      confirmColor: 'blue',
      icon: 'info',
    });
    if (!ok) return;
    setShares(prev => prev.map(s => {
      if (!selectedIds.has(s.id)) return s;
      const d = new Date(s.expiryDate);
      d.setDate(d.getDate() + extendDays);
      return { ...s, expiryDate: d.toISOString().slice(0, 10) };
    }));
    setSelectedIds(new Set());
    setExtendModal(false);
    showToast(`已延长 ${selectedIds.size} 条共享记录`, 'success');
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索资产、企业、院系..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
        </div>
        <select value={permFilter} onChange={e => setPermFilter(e.target.value as SharePermission | 'all')} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
          <option value="all">全部权限</option><option value="view_only">仅浏览</option><option value="download">可下载</option><option value="derivative">可二次加工</option>
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
          <option value="all">全部状态</option><option value="active">生效中</option><option value="expired">已过期</option><option value="terminated">已终止</option>
        </select>
        <select value={secretFilter} onChange={e => setSecretFilter(e.target.value as 'all' | 'yes' | 'no')} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
          <option value="all">全部</option><option value="yes">涉密资产</option><option value="no">非涉密</option>
        </select>
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs text-gray-500">已选 {selectedIds.size} 项</span>
            <button onClick={() => setExtendModal(true)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100">
              <Calendar className="w-3.5 h-3.5" /> 批量延长
            </button>
            <button onClick={() => { setShares(prev => prev.map(s => selectedIds.has(s.id) ? { ...s, status: 'terminated' as const } : s)); setSelectedIds(new Set()); }} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100">
              <Ban className="w-3.5 h-3.5" /> 批量终止
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card-base overflow-auto">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left py-3 px-3 w-8"><button onClick={toggleAll}><Square className="w-4 h-4 text-gray-300" /></button></th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">资产名称</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">出让方</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">接收方</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">开放权限</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">有效期</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">状态</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="py-3 px-3"><button onClick={() => toggleSelect(s.id)}>{selectedIds.has(s.id) ? <CheckSquare className="w-4 h-4 text-[#1a365d]" /> : <Square className="w-4 h-4 text-gray-300" />}</button></td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className="text-sm font-medium text-gray-800">{s.assetName}</span>
                    {s.isSecret && <ShieldAlert className="w-3.5 h-3.5 text-red-500 shrink-0" />}
                  </div>
                </td>
                <td className="py-3 px-3 text-xs text-gray-600">{s.fromOrg} <span className="text-gray-400">({s.fromType})</span></td>
                <td className="py-3 px-3 text-xs text-gray-600">{s.toOrg} <span className="text-gray-400">({s.toType})</span></td>
                <td className="py-3 px-3"><PermissionBadge perm={s.permission} /></td>
                <td className="py-3 px-3 text-xs text-gray-500">{s.startDate} ~ {s.expiryDate}</td>
                <td className="py-3 px-3"><StatusBadge status={s.status} /></td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-1">
                    {s.status === 'active' && (
                      <>
                        {s.isSecret && (
                          <button onClick={() => handleTerminate(s.id)} className="p-1.5 rounded hover:bg-red-50" title="强制终止"><Ban className="w-3.5 h-3.5 text-red-500" /></button>
                        )}
                        <button onClick={() => handleTerminate(s.id)} className="p-1.5 rounded hover:bg-amber-50" title="终止共享"><XCircle className="w-3.5 h-3.5 text-amber-500" /></button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">无匹配数据</div>}
      </div>

      <ConfirmModal isOpen={isOpenShare} onClose={handleCloseShare} onConfirm={onConfirmShare || (() => {})} options={optionsShare} />

      {/* Extend Modal */}
      {extendModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setExtendModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[400px]" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#1a365d]">批量延长有效期</h3>
              <button onClick={() => setExtendModal(false)} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-xs text-gray-500">将对 <strong>{selectedIds.size}</strong> 条共享记录延长有效期</p>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">延长天数</label>
                <div className="flex items-center gap-2">
                  <input type="range" min={7} max={365} value={extendDays} onChange={e => setExtendDays(Number(e.target.value))} className="flex-1" />
                  <span className="text-sm font-medium text-[#1a365d] w-14">{extendDays} 天</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-100">
              <button onClick={() => setExtendModal(false)} className="px-4 py-2 rounded-lg text-xs text-gray-500 hover:bg-gray-100">取消</button>
              <button onClick={handleBatchExtend} className="px-4 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">确认延长</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Tab 4: Permission Config
// ═══════════════════════════════════════════════════════════

function ConfigTab() {
  const [allowDerivative, setAllowDerivative] = useState(true);
  const [secretBlock, setSecretBlock] = useState(true);
  const [defaultExpiry, setDefaultExpiry] = useState(90);
  const [needApproval, setNeedApproval] = useState(true);

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Section 1: Permission Level */}
      <div className="card-base">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-[#1a365d]" />
          <h3 className="font-semibold text-[#1a365d] text-sm">共享权限分级管控</h3>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="text-sm font-medium text-gray-800">允许「可二次加工」高权限</p>
              <p className="text-xs text-gray-400 mt-0.5">开启后企业可对外共享允许接收方进行二次加工的数据</p>
            </div>
            <button onClick={() => setAllowDerivative(!allowDerivative)} className="relative w-12 h-6 rounded-full transition-colors" style={{ background: allowDerivative ? '#16a34a' : '#d1d5db' }}>
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${allowDerivative ? 'left-6.5 translate-x-0' : 'left-0.5'}`} style={{ left: allowDerivative ? '26px' : '2px' }} />
            </button>
          </div>
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="text-sm font-medium text-gray-800">涉密资产共享全局拦截</p>
              <p className="text-xs text-gray-400 mt-0.5">开启后自动阻止涉密级资产的对外共享行为</p>
            </div>
            <button onClick={() => setSecretBlock(!secretBlock)} className="relative w-12 h-6 rounded-full transition-colors" style={{ background: secretBlock ? '#dc2626' : '#d1d5db' }}>
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform`} style={{ left: secretBlock ? '26px' : '2px' }} />
            </button>
          </div>
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="text-sm font-medium text-gray-800">共享需管理员审批</p>
              <p className="text-xs text-gray-400 mt-0.5">开启后企业发起的共享需经管理员审批方可生效</p>
            </div>
            <button onClick={() => setNeedApproval(!needApproval)} className="relative w-12 h-6 rounded-full transition-colors" style={{ background: needApproval ? '#16a34a' : '#d1d5db' }}>
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform`} style={{ left: needApproval ? '26px' : '2px' }} />
            </button>
          </div>
        </div>
      </div>

      {/* Section 2: Default Config */}
      <div className="card-base">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-[#1a365d]" />
          <h3 className="font-semibold text-[#1a365d] text-sm">默认配置</h3>
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">默认共享有效期</p>
              <p className="text-xs text-gray-400 mt-0.5">新授权共享的默认有效天数</p>
            </div>
            <div className="flex items-center gap-2">
              <input type="range" min={7} max={365} value={defaultExpiry} onChange={e => setDefaultExpiry(Number(e.target.value))} className="w-32" />
              <span className="text-sm font-medium text-[#1a365d] w-16">{defaultExpiry} 天</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Permission Levels Explanation */}
      <div className="card-base">
        <div className="flex items-center gap-2 mb-4">
          <Info className="w-5 h-5 text-[#1a365d]" />
          <h3 className="font-semibold text-[#1a365d] text-sm">权限等级说明</h3>
        </div>
        <div className="space-y-3">
          {[
            { perm: 'view_only' as SharePermission, label: '仅浏览', desc: '接收方仅可在线预览数据内容，不可下载、复制或导出', risk: '低风险' },
            { perm: 'download' as SharePermission, label: '可下载', desc: '接收方可下载数据文件到本地，但不可修改或二次分发', risk: '中风险' },
            { perm: 'derivative' as SharePermission, label: '允许二次加工', desc: '接收方可下载、修改、基于原始数据生成衍生作品', risk: '高风险' },
          ].map(item => (
            <div key={item.perm} className="flex items-start gap-3 p-3 rounded-xl border border-gray-100">
              <div className="shrink-0"><PermissionBadge perm={item.perm} /></div>
              <div className="flex-1">
                <p className="text-xs text-gray-600">{item.desc}</p>
              </div>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                item.risk === '低风险' ? 'text-green-600 bg-green-50' :
                item.risk === '中风险' ? 'text-amber-600 bg-amber-50' :
                'text-red-600 bg-red-50'
              }`}>{item.risk}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Save Button */}
      <div className="flex items-center justify-end gap-3">
        <button className="px-5 py-2.5 rounded-lg text-sm text-gray-500 hover:bg-gray-100 border border-gray-200">恢复默认</button>
        <button className="px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">保存配置</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════

export default function AdminAuth() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  const tabs = [
    { key: 'overview' as TabKey, label: '总览统计', icon: BarChart3 },
    { key: 'approval' as TabKey, label: '准入审批', icon: ShieldCheck },
    { key: 'shares' as TabKey, label: '共享明细', icon: FolderOpen },
    { key: 'config' as TabKey, label: '权限配置', icon: Settings },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1a365d]">授权管理</h1>
        <p className="text-sm text-gray-500 mt-1">全局授权与共享管理：准入审批、共享明细、权限配置、到期预警</p>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5 w-fit">
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium transition-all ${
                activeTab === t.key
                  ? 'bg-white text-[#1a365d] shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && <OverviewTab />}
      {activeTab === 'approval' && <ApprovalTab />}
      {activeTab === 'shares' && <ShareDetailTab />}
      {activeTab === 'config' && <ConfigTab />}
    </div>
  );
}
