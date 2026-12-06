import { useState } from 'react';
import {
  Shield, Lock, Globe, Users, EyeOff, KeyRound, Fingerprint,
  CheckCircle, AlertTriangle, Bell, Search, Filter, Edit3,
  ChevronDown, CheckSquare, Square, ToggleLeft, ToggleRight,
  Droplets, FileText, BarChart3, Database, Sparkles, X, Download
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════
// Types & Mock Data
// ═══════════════════════════════════════════════════════════

type PrivacyLevel = '公开' | '内部' | '涉密';

interface AssetItem {
  id: number;
  name: string;
  type: string;
  privacy: PrivacyLevel;
  size: string;
  updateTime: string;
  views: number;
}

const allAssets: AssetItem[] = [
  { id: 1, name: '企业人才需求数据集2025', type: '数据集', privacy: '公开', size: '2.4 MB', updateTime: '2025-07-10', views: 45 },
  { id: 2, name: 'AI算法能力接口文档', type: 'API接口', privacy: '内部', size: '156 KB', updateTime: '2025-07-09', views: 32 },
  { id: 3, name: '产学研合作意向报告Q2', type: '报告', privacy: '公开', size: '5.8 MB', updateTime: '2025-07-08', views: 28 },
  { id: 4, name: '技术研发投入分析模型', type: '模型', privacy: '涉密', size: '18.2 MB', updateTime: '2025-07-05', views: 8 },
  { id: 5, name: '校友人才技能图谱', type: '数据集', privacy: '内部', size: '8.6 MB', updateTime: '2025-07-03', views: 56 },
  { id: 6, name: '校企合作项目台账_原始', type: '数据集', privacy: '公开', size: '12.5 MB', updateTime: '2025-07-12', views: 0 },
  { id: 7, name: '企业营收预测数据', type: '数据集', privacy: '涉密', size: '6.3 MB', updateTime: '2025-07-01', views: 3 },
  { id: 8, name: '校友企业名录', type: '数据集', privacy: '公开', size: '890 KB', updateTime: '2025-06-28', views: 120 },
  { id: 9, name: '内部培训资料库', type: '报告', privacy: '内部', size: '45 MB', updateTime: '2025-06-20', views: 18 },
  { id: 10, name: '核心专利清单', type: '报告', privacy: '涉密', size: '3.2 MB', updateTime: '2025-06-15', views: 5 },
];

interface DesensRule {
  field: string;
  rule: string;
  status: '已启用' | '已禁用';
  example: string;
}

const defaultRules: DesensRule[] = [
  { field: '手机号码', rule: '保留前3位和后4位，中间以*脱敏', status: '已启用', example: '138****5678' },
  { field: '身份证号', rule: '保留前6位和后4位，中间以*脱敏', status: '已启用', example: '110101********1234' },
  { field: '企业营收', rule: '按数量级模糊化展示', status: '已启用', example: '约5000万级别' },
  { field: '个人地址', rule: '精确到区/县级别', status: '已启用', example: '北京市海淀区' },
  { field: '邮箱地址', rule: '保留域名，用户名以*脱敏', status: '已禁用', example: '***@example.com' },
  { field: '银行卡号', rule: '保留后4位，其余以*脱敏', status: '已禁用', example: '************5678' },
];

interface ComplianceSwitch {
  key: string;
  label: string;
  desc: string;
  enabled: boolean;
}

// ═══════════════════════════════════════════════════════════
// Privacy Badge
// ═══════════════════════════════════════════════════════════

function PrivacyBadge({ level }: { level: PrivacyLevel }) {
  const map: Record<PrivacyLevel, { cls: string; icon: typeof Globe }> = {
    '公开': { cls: 'bg-green-50 text-green-600 border-green-150', icon: Globe },
    '内部': { cls: 'bg-amber-50 text-amber-600 border-amber-150', icon: Users },
    '涉密': { cls: 'bg-[#1a365d]/10 text-[#1a365d] border-[#1a365d]/20', icon: Lock },
  };
  const { cls, icon: Icon } = map[level];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border ${cls}`}>
      <Icon className="w-3 h-3" /> {level}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════
// Bulk Edit Modal
// ═══════════════════════════════════════════════════════════

function BulkEditModal({
  isOpen, onClose, selectedIds, onConfirm,
}: {
  isOpen: boolean; onClose: () => void; selectedIds: number[]; onConfirm: (level: PrivacyLevel) => void;
}) {
  const [level, setLevel] = useState<PrivacyLevel>('公开');
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[420px] p-6" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-gray-800 mb-1">批量修改隐私分级</h3>
        <p className="text-xs text-gray-400 mb-4">已选 {selectedIds.length} 个资产</p>
        <div className="space-y-2">
          {(['公开', '内部', '涉密'] as PrivacyLevel[]).map(l => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                level === l ? 'border-[#1a365d] bg-[#1a365d]/5' : 'border-gray-150 hover:bg-gray-50/50'
              }`}
            >
              <PrivacyBadge level={l} />
              <span className={`text-sm ml-auto ${level === l ? 'text-[#1a365d]' : 'text-gray-400'}`}>
                {level === l && <CheckCircle className="w-4 h-4" />}
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-center justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50">取消</button>
          <button onClick={() => { onConfirm(level); onClose(); }} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">
            确认修改
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Main PrivacyPage Component
// ═══════════════════════════════════════════════════════════

export default function PrivacyPage() {
  const [assets, setAssets] = useState<AssetItem[]>(allAssets);
  const [searchQuery, setSearchQuery] = useState('');
  const [privacyFilter, setPrivacyFilter] = useState('全部');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showBulkEdit, setShowBulkEdit] = useState(false);
  const [rules, setRules] = useState<DesensRule[]>(defaultRules);
  const [compliance, setCompliance] = useState<ComplianceSwitch[]>([
    { key: 'confidential_block', label: '涉密数据管控', desc: '开启后涉密资产禁止在线处理、禁止对外共享', enabled: true },
    { key: 'watermark', label: '访问水印', desc: '数据查看时自动叠加用户身份水印', enabled: true },
    { key: 'audit_auto', label: '操作审计自动记录', desc: '所有数据操作自动记录审计日志', enabled: true },
    { key: 'access_alert', label: '异常访问告警', desc: '检测到异常访问模式时自动发送告警', enabled: false },
  ]);

  // Stats
  const publicCount = assets.filter(a => a.privacy === '公开').length;
  const internalCount = assets.filter(a => a.privacy === '内部').length;
  const secretCount = assets.filter(a => a.privacy === '涉密').length;

  const filtered = assets.filter(a => {
    const matchSearch = !searchQuery || a.name.includes(searchQuery);
    const matchPrivacy = privacyFilter === '全部' || a.privacy === privacyFilter;
    return matchSearch && matchPrivacy;
  });

  const toggleSelect = (id: number) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedIds(next);
  };

  const toggleRule = (idx: number) => {
    setRules(prev => prev.map((r, i) => i === idx ? { ...r, status: r.status === '已启用' ? '已禁用' : '已启用' } : r));
  };

  const toggleCompliance = (key: string) => {
    setCompliance(prev => prev.map(c => c.key === key ? { ...c, enabled: !c.enabled } : c));
  };

  const handleBulkConfirm = (level: PrivacyLevel) => {
    setAssets(prev => prev.map(a => selectedIds.has(a.id) ? { ...a, privacy: level } : a));
    setSelectedIds(new Set());
  };

  return (
    <div className="space-y-6">
      {/* ── Privacy Level Overview Cards ── */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card-base" style={{ borderTop: '3px solid #16a34a' }}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
              <Globe className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">公开资产</p>
              <p className="text-2xl font-bold text-green-600">{publicCount}</p>
            </div>
          </div>
          <p className="text-[10px] text-gray-400">所有注册用户可查看访问</p>
        </div>
        <div className="card-base" style={{ borderTop: '3px solid #c9a84c' }}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Users className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">内部资产</p>
              <p className="text-2xl font-bold text-amber-600">{internalCount}</p>
            </div>
          </div>
          <p className="text-[10px] text-gray-400">授权合作方可访问</p>
        </div>
        <div className="card-base" style={{ borderTop: '3px solid #1a365d' }}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#1a365d]/10 flex items-center justify-center">
              <Lock className="w-5 h-5 text-[#1a365d]" />
            </div>
            <div>
              <p className="text-xs text-gray-500">涉密资产</p>
              <p className="text-2xl font-bold text-[#1a365d]">{secretCount}</p>
            </div>
          </div>
          <p className="text-[10px] text-gray-400">仅指定人员可访问</p>
        </div>
      </div>

      {/* ── Asset List + Filters ── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#1a365d]">资产隐私分级管理</h3>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="搜索资产名称..."
                className="pl-9 pr-3 py-1.5 rounded-lg border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 w-44"
              />
            </div>
            {selectedIds.size > 0 && (
              <button
                onClick={() => setShowBulkEdit(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 border border-[#1a365d]/20"
              >
                <Edit3 className="w-3.5 h-3.5" /> 批量修改 ({selectedIds.size})
              </button>
            )}
          </div>
        </div>

        {/* Privacy Filter Pills */}
        <div className="flex items-center gap-1.5">
          {['全部', '公开', '内部', '涉密'].map(f => (
            <button
              key={f}
              onClick={() => setPrivacyFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                privacyFilter === f ? 'bg-[#1a365d] text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Asset Cards */}
        <div className="space-y-2">
          {filtered.map(asset => (
            <div key={asset.id} className="card-base p-0">
              <div className="flex items-center gap-3 px-4 py-3">
                <input
                  type="checkbox"
                  checked={selectedIds.has(asset.id)}
                  onChange={() => toggleSelect(asset.id)}
                  className="accent-[#1a365d]"
                />
                <div className="w-8 h-8 rounded-lg bg-[#1a365d]/10 flex items-center justify-center shrink-0">
                  <Database className="w-4 h-4 text-[#1a365d]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-800">{asset.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">{asset.type}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400">
                    <span>{asset.size}</span>
                    <span>更新 {asset.updateTime}</span>
                    <span>{asset.views} 次访问</span>
                  </div>
                </div>
                <PrivacyBadge level={asset.privacy} />
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="card-base text-center py-10">
            <Database className="w-10 h-10 text-gray-200 mx-auto" />
            <p className="text-gray-400 text-sm mt-2">未找到匹配的资产</p>
          </div>
        )}
      </div>

      {/* ── Compliance Rules Panel ── */}
      <div className="grid grid-cols-2 gap-4">
        {/* Desensitization Rules */}
        <div className="card-base space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#1a365d]">脱敏规则配置</h3>
              <p className="text-xs text-gray-400 mt-0.5">默认脱敏规则模板，自动应用于数据处理流程</p>
            </div>
            <Fingerprint className="w-5 h-5 text-[#1a365d]/30" />
          </div>
          <div className="space-y-2">
            {rules.map((rule, idx) => (
              <div key={rule.field} className="flex items-center justify-between p-3 rounded-xl bg-gray-50/50 border border-gray-100">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700">{rule.field}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      rule.status === '已启用' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {rule.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{rule.rule}</p>
                  <p className="text-[10px] text-gray-300 font-mono mt-0.5">示例: {rule.example}</p>
                </div>
                <button
                  onClick={() => toggleRule(idx)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    rule.status === '已启用' ? 'text-green-600 hover:bg-green-50' : 'text-gray-300 hover:bg-gray-100'
                  }`}
                >
                  {rule.status === '已启用' ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Compliance Switches */}
        <div className="card-base space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#1a365d]">合规管控设置</h3>
              <p className="text-xs text-gray-400 mt-0.5">数据安全与合规策略统一管控</p>
            </div>
            <Shield className="w-5 h-5 text-[#1a365d]/30" />
          </div>
          <div className="space-y-3">
            {compliance.map(item => (
              <div key={item.key} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50/50 border border-gray-100">
                <button
                  onClick={() => toggleCompliance(item.key)}
                  className={`shrink-0 mt-0.5 ${item.enabled ? 'text-[#1a365d]' : 'text-gray-300'}`}
                >
                  {item.enabled ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                </button>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700">{item.label}</span>
                    {item.key === 'confidential_block' && item.enabled && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-50 text-red-500 flex items-center gap-0.5">
                        <AlertTriangle className="w-2.5 h-2.5" /> 严格模式
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
            <p className="text-xs text-blue-700 flex items-start gap-2">
              <Shield className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              所有配置变更将自动记录审计日志，合规报告可在「访问日志」Tab中查看导出
            </p>
          </div>
        </div>
      </div>

      {/* Bulk Edit Modal */}
      <BulkEditModal
        isOpen={showBulkEdit}
        onClose={() => setShowBulkEdit(false)}
        selectedIds={Array.from(selectedIds)}
        onConfirm={handleBulkConfirm}
      />
    </div>
  );
}
