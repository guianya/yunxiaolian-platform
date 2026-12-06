import { useState, useMemo } from 'react';
import {
  Share2, Plus, Search, X, Shield, Clock, AlertTriangle,
  CheckCircle, XCircle, Building2, GraduationCap, Ban,
  RefreshCw, Globe, FlaskConical, Calendar, ChevronRight, Download, Info
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

type PartnerStatus = '生效中' | '即将到期' | '已终止' | '待审批' | '已驳回';
type PartnerDirection = 'outgoing' | 'incoming';
type FrameworkType = '产学研合作' | '人才联合培养' | '设备共享' | '技术授权' | '数据互通';

export interface Partner {
  id: number;
  name: string;
  type: string;
  framework: FrameworkType;
  startDate: string;
  expireDate: string;
  status: PartnerStatus;
  direction: PartnerDirection;
  applyTime?: string;
  rejectReason?: string;
}

// ═══════════════════════════════════════════════════════════
// Mock Data
// ═══════════════════════════════════════════════════════════

const allPartners: Partner[] = [
  { id: 1, name: '计算机学院', type: '高校院系', framework: '产学研合作', startDate: '2025-01-15', expireDate: '2025-12-31', status: '生效中', direction: 'outgoing' },
  { id: 2, name: '电子信息学院', type: '高校院系', framework: '技术授权', startDate: '2025-04-01', expireDate: '2025-09-30', status: '生效中', direction: 'outgoing' },
  { id: 3, name: '蓝海数据服务', type: '校友企业', framework: '数据互通', startDate: '2025-02-20', expireDate: '2025-08-15', status: '即将到期', direction: 'outgoing' },
  { id: 4, name: '经济管理学院', type: '高校院系', framework: '人才联合培养', startDate: '2025-03-01', expireDate: '2025-11-30', status: '生效中', direction: 'outgoing' },
  { id: 5, name: '智能制造实验室', type: '科研机构', framework: '产学研合作', startDate: '2025-05-10', expireDate: '2025-10-20', status: '生效中', direction: 'outgoing' },
  { id: 6, name: '智慧城市研究院', type: '科研机构', framework: '设备共享', startDate: '2025-01-20', expireDate: '2025-07-20', status: '即将到期', direction: 'outgoing' },
  { id: 7, name: '云图科技', type: '校友企业', framework: '数据互通', startDate: '-', expireDate: '-', status: '待审批', direction: 'incoming', applyTime: '2025-07-14 09:30' },
  { id: 8, name: '星辰数据', type: '校友企业', framework: '技术授权', startDate: '-', expireDate: '-', status: '待审批', direction: 'incoming', applyTime: '2025-07-13 16:45' },
  { id: 9, name: '智联科技', type: '校友企业', framework: '产学研合作', startDate: '-', expireDate: '-', status: '已驳回', direction: 'incoming', applyTime: '2025-07-10 11:20', rejectReason: '合作方向与我方战略不匹配' },
];

// 可选择的合作主体（用于新增准入）
const availableEntities = [
  { name: '材料科学与工程学院', type: '高校院系' },
  { name: '数学与统计学院', type: '高校院系' },
  { name: '前沿科技创新中心', type: '科研机构' },
  { name: '创想科技有限公司', type: '校友企业' },
  { name: '海纳数据科技', type: '校友企业' },
];

// ═══════════════════════════════════════════════════════════
// Status Badge
// ═══════════════════════════════════════════════════════════

function StatusBadge({ status }: { status: PartnerStatus }) {
  const map: Record<PartnerStatus, { cls: string; icon: typeof CheckCircle }> = {
    '生效中': { cls: 'bg-green-50 text-green-600 border-green-150', icon: CheckCircle },
    '即将到期': { cls: 'bg-amber-50 text-amber-600 border-amber-150', icon: Clock },
    '已终止': { cls: 'bg-gray-50 text-gray-500 border-gray-150', icon: Ban },
    '待审批': { cls: 'bg-blue-50 text-blue-600 border-blue-150', icon: Clock },
    '已驳回': { cls: 'bg-red-50 text-red-600 border-red-150', icon: XCircle },
  };
  const { cls, icon: Icon } = map[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border ${cls}`}>
      <Icon className="w-3 h-3" /> {status}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════
// New Partner Modal (Grant Access)
// ═══════════════════════════════════════════════════════════

function NewPartnerModal({ isOpen, onClose, onAdd }: { isOpen: boolean; onClose: () => void; onAdd: (p: Partner) => void }) {
  const [entity, setEntity] = useState('');
  const [framework, setFramework] = useState<FrameworkType>('产学研合作');
  const [expireDays, setExpireDays] = useState('365');

  if (!isOpen) return null;

  const selectedEntity = availableEntities.find(e => e.name === entity);

  const handleConfirm = () => {
    if (!selectedEntity) return;
    const now = new Date();
    const expire = new Date();
    expire.setDate(now.getDate() + parseInt(expireDays));
    onAdd({
      id: Date.now(),
      name: selectedEntity.name,
      type: selectedEntity.type,
      framework,
      startDate: now.toISOString().slice(0, 10),
      expireDate: expire.toISOString().slice(0, 10),
      status: '生效中',
      direction: 'outgoing',
    });
    setEntity('');
    setFramework('产学研合作');
    setExpireDays('365');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[480px]" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-[#1a365d]">授予准入资格</h3>
            <p className="text-xs text-gray-400 mt-0.5">授予合作主体准入权限后，才可向其共享具体数据资产</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-6 space-y-4">
          {/* Select Entity */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">选择合作主体 <span className="text-red-500">*</span></label>
            <div className="space-y-1.5 max-h-[180px] overflow-auto">
              {availableEntities.map(e => (
                <button
                  key={e.name}
                  onClick={() => setEntity(e.name)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                    entity === e.name ? 'border-[#1a365d] bg-[#1a365d]/5' : 'border-gray-150 hover:border-gray-200 hover:bg-gray-50/50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${entity === e.name ? 'bg-[#1a365d]/10' : 'bg-gray-50'}`}>
                    <Building2 className={`w-4 h-4 ${entity === e.name ? 'text-[#1a365d]' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <span className={`text-sm block ${entity === e.name ? 'font-medium text-[#1a365d]' : 'text-gray-700'}`}>{e.name}</span>
                    <span className="text-[10px] text-gray-400">{e.type}</span>
                  </div>
                  {entity === e.name && <CheckCircle className="w-4 h-4 text-[#1a365d] ml-auto" />}
                </button>
              ))}
            </div>
          </div>
          {/* Framework Type */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">合作框架类型</label>
            <select
              value={framework}
              onChange={e => setFramework(e.target.value as FrameworkType)}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
            >
              {(['产学研合作', '人才联合培养', '设备共享', '技术授权', '数据互通'] as FrameworkType[]).map(f => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </div>
          {/* Validity */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">准入有效期</label>
            <select
              value={expireDays}
              onChange={e => setExpireDays(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
            >
              <option value="90">90天</option>
              <option value="180">180天</option>
              <option value="365">1年</option>
              <option value="730">2年</option>
            </select>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg border border-amber-100">
            <p className="text-xs text-amber-700 flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              授予准入资格仅建立合作关系，不涉及具体数据资产权限。具体资产共享请在「资产共享管理」中配置。
            </p>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2.5 rounded-lg text-sm text-gray-500 hover:bg-gray-50">取消</button>
          <button
            onClick={handleConfirm}
            disabled={!entity}
            className="px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            确认授予
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Reject Modal
// ═══════════════════════════════════════════════════════════

function RejectModal({ isOpen, onClose, onConfirm }: { isOpen: boolean; onClose: () => void; onConfirm: (reason: string) => void }) {
  const [reason, setReason] = useState('');
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[420px] p-6" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-gray-800 mb-1">驳回准入申请</h3>
        <p className="text-xs text-gray-400 mb-4">请填写驳回理由，申请方将收到通知</p>
        <textarea
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder="请输入驳回理由"
          rows={3}
          className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 resize-none"
        />
        <div className="flex items-center justify-end gap-3 mt-4">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50">取消</button>
          <button onClick={() => { onConfirm(reason); setReason(''); }} disabled={!reason.trim()} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-500 hover:bg-red-600 disabled:opacity-40">
            确认驳回
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Framework Badge
// ═══════════════════════════════════════════════════════════

function FrameworkBadge({ fw }: { fw: FrameworkType }) {
  const colors: Record<FrameworkType, string> = {
    '产学研合作': 'bg-blue-50 text-blue-600',
    '人才联合培养': 'bg-green-50 text-green-600',
    '设备共享': 'bg-purple-50 text-purple-600',
    '技术授权': 'bg-amber-50 text-amber-600',
    '数据互通': 'bg-cyan-50 text-cyan-600',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[fw] || 'bg-gray-50 text-gray-500'}`}>
      {fw}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════
// Export approved partners list
// ═══════════════════════════════════════════════════════════

export function getApprovedPartners(): { name: string; type: string }[] {
  return allPartners
    .filter(p => p.status === '生效中' || p.status === '即将到期')
    .map(p => ({ name: p.name, type: p.type }));
}

// ═══════════════════════════════════════════════════════════
// Main AuthPage Component
// ═══════════════════════════════════════════════════════════

export default function AuthPage() {
  const [partners, setPartners] = useState<Partner[]>(allPartners);
  const [subTab, setSubTab] = useState<'outgoing' | 'incoming'>('outgoing');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [showNewPartner, setShowNewPartner] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [rejectId, setRejectId] = useState<number | null>(null);

  // Stats
  const activeCount = partners.filter(p => p.direction === 'outgoing' && p.status === '生效中').length;
  const pendingCount = partners.filter(p => p.direction === 'incoming' && p.status === '待审批').length;
  const expiringCount = partners.filter(p => p.direction === 'outgoing' && p.status === '即将到期').length;

  const filtered = useMemo(() => {
    let result = partners.filter(p => p.direction === subTab);
    if (statusFilter !== '全部') result = result.filter(p => p.status === statusFilter);
    if (searchQuery.trim()) result = result.filter(p => p.name.includes(searchQuery) || p.framework.includes(searchQuery));
    return result;
  }, [partners, subTab, statusFilter, searchQuery]);

  const handleAdd = (p: Partner) => setPartners(prev => [...prev, p]);

  const handleApprove = (id: number) => {
    const now = new Date();
    const expire = new Date();
    expire.setDate(now.getDate() + 365);
    setPartners(prev => prev.map(p =>
      p.id === id ? { ...p, status: '生效中' as PartnerStatus, startDate: now.toISOString().slice(0, 10), expireDate: expire.toISOString().slice(0, 10) } : p
    ));
  };

  const handleReject = (id: number) => { setRejectId(id); setShowReject(true); };

  const confirmReject = (reason: string) => {
    if (rejectId) setPartners(prev => prev.map(p => p.id === rejectId ? { ...p, status: '已驳回' as PartnerStatus, rejectReason: reason } : p));
    setShowReject(false); setRejectId(null);
  };

  const handleTerminate = (id: number) => {
    setPartners(prev => prev.map(p => p.id === id ? { ...p, status: '已终止' as PartnerStatus } : p));
  };

  const handleExtend = (id: number) => {
    setPartners(prev => prev.map(p => {
      if (p.id !== id) return p;
      const d = new Date(p.expireDate);
      d.setDate(d.getDate() + 180);
      return { ...p, expireDate: d.toISOString().slice(0, 10), status: '生效中' as PartnerStatus };
    }));
  };

  const statusOptions = subTab === 'outgoing'
    ? ['全部', '生效中', '即将到期', '已终止']
    : ['全部', '待审批', '已驳回'];

  return (
    <div className="space-y-4">
      {/* Title hint */}
      <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-xl border border-blue-100">
        <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
        <p className="text-xs text-blue-700 leading-relaxed">
          <span className="font-medium">授权管理</span>：管理合作主体准入资格。授予主体准入权限后，才可向其共享具体数据资产。
          终止授权将<span className="font-semibold text-red-600">批量收回</span>该合作方全部数据访问权限。
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card-base">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><Shield className="w-5 h-5 text-green-600" /></div>
            <div>
              <p className="text-xs text-gray-500">已准入合作主体</p>
              <p className="text-xl font-bold text-gray-800">{activeCount} <span className="text-xs font-normal text-gray-400">个</span></p>
            </div>
          </div>
        </div>
        <div className="card-base">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Clock className="w-5 h-5 text-blue-600" /></div>
            <div>
              <p className="text-xs text-gray-500">待审批准入申请</p>
              <p className="text-xl font-bold text-gray-800">{pendingCount} <span className="text-xs font-normal text-gray-400">个</span></p>
            </div>
          </div>
        </div>
        <div className="card-base">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-amber-600" /></div>
            <div>
              <p className="text-xs text-gray-500">准入即将到期</p>
              <p className="text-xl font-bold text-gray-800">{expiringCount} <span className="text-xs font-normal text-gray-400">个</span></p>
            </div>
          </div>
        </div>
      </div>

      {/* Sub Tabs + Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
          <button onClick={() => { setSubTab('outgoing'); setStatusFilter('全部'); }}
            className={`px-4 py-2 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${subTab === 'outgoing' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}>
            <Shield className="w-3.5 h-3.5" /> 我对外授权
          </button>
          <button onClick={() => { setSubTab('incoming'); setStatusFilter('全部'); }}
            className={`px-4 py-2 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${subTab === 'incoming' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}>
            <Download className="w-3.5 h-3.5" /> 待我审批
            {pendingCount > 0 && <span className="min-w-[16px] h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center px-1">{pendingCount}</span>}
          </button>
        </div>
        {subTab === 'outgoing' && (
          <button onClick={() => setShowNewPartner(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">
            <Plus className="w-3.5 h-3.5" /> 授予准入资格
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        {statusOptions.map(s => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${statusFilter === s ? 'bg-[#1a365d] text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}>{s}</button>
        ))}
        <div className="flex-1" />
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="搜索合作主体..." className="pl-9 pr-3 py-1.5 rounded-lg border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 w-44" />
        </div>
      </div>

      {/* Partner List */}
      <div className="space-y-2">
        {filtered.map(p => (
          <div key={p.id} className="card-base p-0 overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-9 h-9 rounded-lg bg-[#1a365d]/10 flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4 text-[#1a365d]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-800">{p.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">{p.type}</span>
                  <FrameworkBadge fw={p.framework} />
                  <StatusBadge status={p.status} />
                </div>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                  {p.startDate !== '-' && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> 生效 {p.startDate}</span>}
                  {p.expireDate !== '-' && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> 到期 {p.expireDate}</span>}
                  {p.applyTime && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> 申请 {p.applyTime}</span>}
                </div>
                {p.rejectReason && (
                  <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1"><XCircle className="w-3 h-3" /> 驳回理由：{p.rejectReason}</p>
                )}
              </div>
              {/* Actions */}
              <div className="flex items-center gap-1 shrink-0">
                {subTab === 'outgoing' ? (
                  <>
                    {p.status === '生效中' && (
                      <>
                        <button className="px-2.5 py-1.5 rounded-lg text-[11px] text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 flex items-center gap-1"><RefreshCw className="w-3 h-3" /> 修改有效期</button>
                        <button onClick={() => handleTerminate(p.id)} className="px-2.5 py-1.5 rounded-lg text-[11px] text-red-600 bg-red-50 hover:bg-red-100 flex items-center gap-1"><Ban className="w-3 h-3" /> 终止授权</button>
                      </>
                    )}
                    {p.status === '即将到期' && (
                      <>
                        <button onClick={() => handleExtend(p.id)} className="px-2.5 py-1.5 rounded-lg text-[11px] text-amber-600 bg-amber-50 hover:bg-amber-100 flex items-center gap-1"><RefreshCw className="w-3 h-3" /> 续期</button>
                        <button onClick={() => handleTerminate(p.id)} className="px-2.5 py-1.5 rounded-lg text-[11px] text-red-600 bg-red-50 hover:bg-red-100 flex items-center gap-1"><Ban className="w-3 h-3" /> 终止</button>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    {p.status === '待审批' && (
                      <>
                        <button onClick={() => handleApprove(p.id)} className="px-2.5 py-1.5 rounded-lg text-[11px] text-green-600 bg-green-50 hover:bg-green-100 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> 同意准入</button>
                        <button onClick={() => handleReject(p.id)} className="px-2.5 py-1.5 rounded-lg text-[11px] text-red-600 bg-red-50 hover:bg-red-100 flex items-center gap-1"><XCircle className="w-3 h-3" /> 驳回</button>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card-base text-center py-12">
          <Shield className="w-12 h-12 text-gray-200 mx-auto" />
          <p className="text-gray-400 text-sm mt-2">{subTab === 'outgoing' ? '暂无已准入合作主体' : '暂无待审批申请'}</p>
        </div>
      )}

      <NewPartnerModal isOpen={showNewPartner} onClose={() => setShowNewPartner(false)} onAdd={handleAdd} />
      <RejectModal isOpen={showReject} onClose={() => setShowReject(false)} onConfirm={confirmReject} />
    </div>
  );
}
