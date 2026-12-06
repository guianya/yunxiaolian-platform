import { useState, useMemo } from 'react';
import {
  Share2, Plus, Search, X, CheckCircle, Clock, Ban, Eye, Download,
  RefreshCw, Database, Building2, FileText, Code, BarChart3,
  ChevronDown, Info, Edit3, Globe, Users, Lock
} from 'lucide-react';
import { getApprovedPartners } from './AuthPage';

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

type SharePermission = '仅浏览' | '可下载' | '允许二次加工';
type ShareStatus = '生效中' | '即将到期' | '已终止';

interface AssetShare {
  id: number;
  assetName: string;
  assetType: string;
  partnerName: string;
  partnerType: string;
  permission: SharePermission;
  startDate: string;
  expireDate: string;
  status: ShareStatus;
}

// ═══════════════════════════════════════════════════════════
// Mock Data
// ═══════════════════════════════════════════════════════════

const allShares: AssetShare[] = [
  { id: 1, assetName: '企业人才需求数据集2025', assetType: '数据集', partnerName: '计算机学院', partnerType: '高校院系', permission: '仅浏览', startDate: '2025-04-01', expireDate: '2025-12-31', status: '生效中' },
  { id: 2, assetName: 'AI算法能力接口文档', assetType: 'API接口', partnerName: '电子信息学院', partnerType: '高校院系', permission: '允许二次加工', startDate: '2025-05-01', expireDate: '2025-09-30', status: '即将到期' },
  { id: 3, assetName: '校友人才技能图谱', assetType: '数据集', partnerName: '智能制造实验室', partnerType: '科研机构', permission: '可下载', startDate: '2025-06-10', expireDate: '2025-10-20', status: '生效中' },
  { id: 4, assetName: '产学研合作意向报告Q2', assetType: '报告', partnerName: '蓝海数据服务', partnerType: '校友企业', permission: '仅浏览', startDate: '2025-03-15', expireDate: '2025-08-15', status: '即将到期' },
  { id: 5, assetName: '技术研发投入分析模型', assetType: '模型', partnerName: '经济管理学院', partnerType: '高校院系', permission: '可下载', startDate: '2025-01-20', expireDate: '2025-11-30', status: '生效中' },
];

const myAssets = [
  { name: '企业人才需求数据集2025', type: '数据集' },
  { name: 'AI算法能力接口文档', type: 'API接口' },
  { name: '校企合作项目台账', type: '数据集' },
  { name: '技术研发投入分析模型', type: '模型' },
  { name: '校友人才技能图谱', type: '数据集' },
  { name: '产学研合作意向报告Q2', type: '报告' },
  { name: '企业营收预测数据', type: '数据集' },
  { name: '内部培训资料库', type: '报告' },
];

// ═══════════════════════════════════════════════════════════
// Status & Permission Badges
// ═══════════════════════════════════════════════════════════

function ShareStatusBadge({ status }: { status: ShareStatus }) {
  const map: Record<ShareStatus, { cls: string; icon: typeof CheckCircle }> = {
    '生效中': { cls: 'bg-green-50 text-green-600 border-green-150', icon: CheckCircle },
    '即将到期': { cls: 'bg-amber-50 text-amber-600 border-amber-150', icon: Clock },
    '已终止': { cls: 'bg-gray-50 text-gray-500 border-gray-150', icon: Ban },
  };
  const { cls, icon: Icon } = map[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border ${cls}`}>
      <Icon className="w-3 h-3" /> {status}
    </span>
  );
}

function PermissionBadge({ permission }: { permission: SharePermission }) {
  const map: Record<SharePermission, { cls: string; icon: typeof Eye }> = {
    '仅浏览': { cls: 'bg-blue-50 text-blue-600', icon: Eye },
    '可下载': { cls: 'bg-purple-50 text-purple-600', icon: Download },
    '允许二次加工': { cls: 'bg-green-50 text-green-600', icon: RefreshCw },
  };
  const { cls, icon: Icon } = map[permission];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${cls}`}>
      <Icon className="w-3 h-3" /> {permission}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════
// New Share Modal
// ═══════════════════════════════════════════════════════════

function NewShareModal({ isOpen, onClose, onAdd }: { isOpen: boolean; onClose: () => void; onAdd: (s: AssetShare) => void }) {
  const [asset, setAsset] = useState('');
  const [partner, setPartner] = useState('');
  const [permission, setPermission] = useState<SharePermission>('仅浏览');
  const [expireDays, setExpireDays] = useState('90');

  // Approved partners from AuthPage
  const approvedPartners = getApprovedPartners();

  if (!isOpen) return null;

  const handleConfirm = () => {
    const selectedAsset = myAssets.find(a => a.name === asset);
    const selectedPartner = approvedPartners.find(p => p.name === partner);
    if (!selectedAsset || !selectedPartner) return;
    const now = new Date();
    const expire = new Date();
    expire.setDate(now.getDate() + parseInt(expireDays));
    onAdd({
      id: Date.now(),
      assetName: selectedAsset.name,
      assetType: selectedAsset.type,
      partnerName: selectedPartner.name,
      partnerType: selectedPartner.type,
      permission,
      startDate: now.toISOString().slice(0, 10),
      expireDate: expire.toISOString().slice(0, 10),
      status: '生效中',
    });
    setAsset(''); setPartner(''); setPermission('仅浏览'); setExpireDays('90');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[500px] max-h-[85vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h3 className="text-lg font-semibold text-[#1a365d]">新增共享</h3>
            <p className="text-xs text-gray-400 mt-0.5">向已准入合作主体开放单条数据资产</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        <div className="p-6 space-y-4">
          {/* Select Asset */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">选择数据资产 <span className="text-red-500">*</span></label>
            <div className="space-y-1.5 max-h-[150px] overflow-auto">
              {myAssets.map(a => (
                <button key={a.name} onClick={() => setAsset(a.name)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all ${asset === a.name ? 'border-[#1a365d] bg-[#1a365d]/5' : 'border-gray-150 hover:bg-gray-50/50'}`}>
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${asset === a.name ? 'bg-[#1a365d]/10' : 'bg-gray-50'}`}>
                    <Database className={`w-3.5 h-3.5 ${asset === a.name ? 'text-[#1a365d]' : 'text-gray-400'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className={`text-sm ${asset === a.name ? 'font-medium text-[#1a365d]' : 'text-gray-700'}`}>{a.name}</span>
                    <span className="text-[10px] text-gray-400 ml-2">{a.type}</span>
                  </div>
                  {asset === a.name && <CheckCircle className="w-4 h-4 text-[#1a365d] shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Select Partner — only approved */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">选择接收方 <span className="text-red-500">*</span></label>
            {approvedPartners.length === 0 ? (
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-center">
                <Lock className="w-6 h-6 text-gray-300 mx-auto" />
                <p className="text-xs text-gray-400 mt-1">暂无已准入合作主体</p>
                <p className="text-[10px] text-gray-300">请先在「主体准入授权」中授予准入资格</p>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[150px] overflow-auto">
                {approvedPartners.map(p => (
                  <button key={p.name} onClick={() => setPartner(p.name)}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all ${partner === p.name ? 'border-[#1a365d] bg-[#1a365d]/5' : 'border-gray-150 hover:bg-gray-50/50'}`}>
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${partner === p.name ? 'bg-[#1a365d]/10' : 'bg-gray-50'}`}>
                      <Building2 className={`w-3.5 h-3.5 ${partner === p.name ? 'text-[#1a365d]' : 'text-gray-400'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={`text-sm ${partner === p.name ? 'font-medium text-[#1a365d]' : 'text-gray-700'}`}>{p.name}</span>
                      <span className="text-[10px] text-gray-400 ml-2">{p.type}</span>
                    </div>
                    {partner === p.name && <CheckCircle className="w-4 h-4 text-[#1a365d] shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Permission */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">开放权限</label>
            <div className="grid grid-cols-3 gap-2">
              {(['仅浏览', '可下载', '允许二次加工'] as SharePermission[]).map(p => (
                <button key={p} onClick={() => setPermission(p)}
                  className={`p-2.5 rounded-xl border text-center transition-all ${permission === p ? 'border-[#1a365d] bg-[#1a365d]/5' : 'border-gray-150 hover:bg-gray-50/50'}`}>
                  <p className={`text-xs font-medium ${permission === p ? 'text-[#1a365d]' : 'text-gray-700'}`}>{p}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Validity */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">共享有效期</label>
            <select value={expireDays} onChange={e => setExpireDays(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
              <option value="30">30天</option>
              <option value="90">90天</option>
              <option value="180">180天</option>
              <option value="365">1年</option>
            </select>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2.5 rounded-lg text-sm text-gray-500 hover:bg-gray-50">取消</button>
          <button onClick={handleConfirm} disabled={!asset || !partner || approvedPartners.length === 0}
            className="px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] disabled:opacity-40 disabled:cursor-not-allowed">
            确认共享
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Edit Permission Modal
// ═══════════════════════════════════════════════════════════

function EditPermissionModal({ share, isOpen, onClose, onSave }: {
  share: AssetShare | null; isOpen: boolean; onClose: () => void;
  onSave: (id: number, permission: SharePermission) => void;
}) {
  const [perm, setPerm] = useState<SharePermission>('仅浏览');
  if (!isOpen || !share) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[400px] p-6" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-gray-800 mb-1">修改本条权限</h3>
        <p className="text-xs text-gray-400 mb-4">{share.assetName} → {share.partnerName}</p>
        <div className="grid grid-cols-3 gap-2">
          {(['仅浏览', '可下载', '允许二次加工'] as SharePermission[]).map(p => (
            <button key={p} onClick={() => setPerm(p)}
              className={`p-3 rounded-xl border text-center transition-all ${perm === p ? 'border-[#1a365d] bg-[#1a365d]/5' : 'border-gray-150 hover:bg-gray-50/50'}`}>
              <p className={`text-xs font-medium ${perm === p ? 'text-[#1a365d]' : 'text-gray-700'}`}>{p}</p>
            </button>
          ))}
        </div>
        <div className="flex items-center justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50">取消</button>
          <button onClick={() => { onSave(share.id, perm); onClose(); }} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">
            保存
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Main AssetSharePage Component
// ═══════════════════════════════════════════════════════════

export default function AssetSharePage() {
  const [shares, setShares] = useState<AssetShare[]>(allShares);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [showNewShare, setShowNewShare] = useState(false);
  const [editShare, setEditShare] = useState<AssetShare | null>(null);
  const [showEdit, setShowEdit] = useState(false);

  const activeCount = shares.filter(s => s.status === '生效中').length;
  const expiringCount = shares.filter(s => s.status === '即将到期').length;

  const filtered = useMemo(() => {
    let result = [...shares];
    if (statusFilter !== '全部') result = result.filter(s => s.status === statusFilter);
    if (searchQuery.trim()) result = result.filter(s => s.assetName.includes(searchQuery) || s.partnerName.includes(searchQuery));
    return result;
  }, [shares, statusFilter, searchQuery]);

  const handleAdd = (s: AssetShare) => setShares(prev => [...prev, s]);

  const handleTerminate = (id: number) => {
    setShares(prev => prev.map(s => s.id === id ? { ...s, status: '已终止' as ShareStatus } : s));
  };

  const handleExtend = (id: number) => {
    setShares(prev => prev.map(s => {
      if (s.id !== id) return s;
      const d = new Date(s.expireDate);
      d.setDate(d.getDate() + 90);
      return { ...s, expireDate: d.toISOString().slice(0, 10), status: '生效中' as ShareStatus };
    }));
  };

  const handleEditPermission = (id: number, permission: SharePermission) => {
    setShares(prev => prev.map(s => s.id === id ? { ...s, permission } : s));
  };

  const statusOptions = ['全部', '生效中', '即将到期', '已终止'];

  return (
    <div className="space-y-4">
      {/* Title hint */}
      <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-xl border border-blue-100">
        <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
        <p className="text-xs text-blue-700 leading-relaxed">
          <span className="font-medium">我的共享设置</span>：向已准入的合作主体，开放单条数据资产，配置精细化访问权限。
          仅回收本条资产权限，<span className="font-semibold">不影响</span>双方合作准入关系。
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card-base">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><Share2 className="w-5 h-5 text-green-600" /></div>
            <div>
              <p className="text-xs text-gray-500">生效中共享</p>
              <p className="text-xl font-bold text-gray-800">{activeCount} <span className="text-xs font-normal text-gray-400">条</span></p>
            </div>
          </div>
        </div>
        <div className="card-base">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Clock className="w-5 h-5 text-amber-600" /></div>
            <div>
              <p className="text-xs text-gray-500">即将到期</p>
              <p className="text-xl font-bold text-gray-800">{expiringCount} <span className="text-xs font-normal text-gray-400">条</span></p>
            </div>
          </div>
        </div>
        <div className="card-base">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Building2 className="w-5 h-5 text-blue-600" /></div>
            <div>
              <p className="text-xs text-gray-500">已准入主体</p>
              <p className="text-xl font-bold text-gray-800">{getApprovedPartners().length} <span className="text-xs font-normal text-gray-400">个</span></p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions + Filters */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {statusOptions.map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${statusFilter === s ? 'bg-[#1a365d] text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}>
              {s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="搜索资产或接收方..."
              className="pl-9 pr-3 py-1.5 rounded-lg border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 w-44" />
          </div>
          <button onClick={() => setShowNewShare(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">
            <Plus className="w-3.5 h-3.5" /> 新增共享
          </button>
        </div>
      </div>

      {/* Share List */}
      <div className="space-y-2">
        {filtered.map(share => (
          <div key={share.id} className="card-base p-0 overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                <Database className="w-4 h-4 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-800">{share.assetName}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">{share.assetType}</span>
                  <ShareStatusBadge status={share.status} />
                </div>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                  <span className="flex items-center gap-1"><Building2 className="w-3 h-3" /> {share.partnerName} · {share.partnerType}</span>
                  <PermissionBadge permission={share.permission} />
                  <span className="text-gray-200">|</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {share.startDate} → {share.expireDate}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {share.status === '生效中' && (
                  <>
                    <button onClick={() => { setEditShare(share); setShowEdit(true); }}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 flex items-center gap-1">
                      <Edit3 className="w-3 h-3" /> 修改权限
                    </button>
                    <button onClick={() => handleExtend(share.id)}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] text-amber-600 bg-amber-50 hover:bg-amber-100 flex items-center gap-1">
                      <RefreshCw className="w-3 h-3" /> 续期
                    </button>
                    <button onClick={() => handleTerminate(share.id)}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] text-red-600 bg-red-50 hover:bg-red-100 flex items-center gap-1">
                      <Ban className="w-3 h-3" /> 终止本条
                    </button>
                  </>
                )}
                {share.status === '即将到期' && (
                  <>
                    <button onClick={() => handleExtend(share.id)}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] text-amber-600 bg-amber-50 hover:bg-amber-100 flex items-center gap-1">
                      <RefreshCw className="w-3 h-3" /> 续期
                    </button>
                    <button onClick={() => handleTerminate(share.id)}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] text-red-600 bg-red-50 hover:bg-red-100 flex items-center gap-1">
                      <Ban className="w-3 h-3" /> 终止
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card-base text-center py-12">
          <Share2 className="w-12 h-12 text-gray-200 mx-auto" />
          <p className="text-gray-400 text-sm mt-2">暂无共享记录</p>
          <p className="text-gray-300 text-xs mt-1">点击「新增共享」向已准入主体开放数据资产</p>
        </div>
      )}

      <NewShareModal isOpen={showNewShare} onClose={() => setShowNewShare(false)} onAdd={handleAdd} />
      <EditPermissionModal share={editShare} isOpen={showEdit}
        onClose={() => { setShowEdit(false); setEditShare(null); }} onSave={handleEditPermission} />
    </div>
  );
}
