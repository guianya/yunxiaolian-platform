import { useState, useMemo, useEffect } from 'react';
import {
  Database, Shield, ShieldAlert, Eye, Trash2, RotateCcw, Archive,
  Users, Building2, Search, Filter, Download, CheckCircle, XCircle,
  AlertTriangle, Clock, Lock, Unlock, FileText, BarChart3,
  TrendingUp, TrendingDown, ChevronDown, Settings, X,
  FolderOpen, HardDrive, Globe, Layers, Info, Star, Ban,
  UserMinus, UserCheck, ChevronRight, ChevronLeft, PieChart as PieIcon,
  Activity, EyeOff, ArrowUpDown, CheckSquare, Square, RefreshCw
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import { ConfirmModal, useConfirmModal, showToast } from '@/components/ModalUtils';
import { assetService } from '@/lib/services';

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

type TabKey = 'overview' | 'assets' | 'recycle' | 'groups' | 'sharing';
type PrivacyLevel = 'public' | 'internal' | 'secret';
type AssetType = 'dataset' | 'model' | 'api_doc' | 'report';
type AssetStatus = 'normal' | 'recycled';

interface DataAsset {
  id: number;
  name: string;
  ownerOrg: string;
  ownerType: '企业' | '院系';
  privacyLevel: PrivacyLevel;
  assetType: AssetType;
  fileSize: string;
  uploadTime: string;
  isShared: boolean;
  isSecret: boolean;
  status: AssetStatus;
  sharedTo: string[];
  downloadCount: number;
}

interface RecycleItem extends DataAsset {
  recycledTime: string;
  recycledBy: string;
  daysLeft: number;
}

interface DataGroup {
  id: number;
  name: string;
  creator: string;
  creatorType: '企业' | '院系';
  memberCount: number;
  assetCount: number;
  sharedAssets: string[];
  createTime: string;
  status: 'active' | 'dissolved';
}

interface SharedAssetMonitor {
  id: number;
  assetName: string;
  fromOrg: string;
  fromType: '企业' | '院系';
  toOrg: string;
  toType: '企业' | '院系';
  privacyLevel: PrivacyLevel;
  shareTime: string;
  riskLevel: 'low' | 'medium' | 'high';
}

// ═══════════════════════════════════════════════════════════
// Mock Data
// ═══════════════════════════════════════════════════════════

const COLORS = ['#1a365d', '#2c5282', '#16a34a', '#c9a84c', '#dc2626', '#7c3aed'];

// ── Overview ──
const monthlyTrend = [
  { month: '1月', newAssets: 45, deleted: 8, secret: 3 },
  { month: '2月', newAssets: 52, deleted: 12, secret: 2 },
  { month: '3月', newAssets: 68, deleted: 15, secret: 5 },
  { month: '4月', newAssets: 85, deleted: 10, secret: 4 },
  { month: '5月', newAssets: 72, deleted: 18, secret: 6 },
  { month: '6月', newAssets: 96, deleted: 14, secret: 8 },
  { month: '7月', newAssets: 110, deleted: 22, secret: 7 },
];

const privacyDistribution = [
  { name: '公开', value: 1856, color: '#16a34a' },
  { name: '内部', value: 2234, color: '#2c5282' },
  { name: '涉密', value: 431, color: '#dc2626' },
];

const assetTypeDistribution = [
  { name: '数据集', value: 3120, color: '#1a365d' },
  { name: '模型文件', value: 890, color: '#2c5282' },
  { name: '接口文档', value: 342, color: '#c9a84c' },
  { name: '分析报告', value: 269, color: '#16a34a' },
];

const orgRanking = [
  { rank: 1, name: '智云科技有限公司', type: '企业', count: 286, size: '12.5 GB', secret: 12 },
  { rank: 2, name: '计算机学院AI实验室', type: '院系', count: 245, size: '8.3 GB', secret: 28 },
  { rank: 3, name: '蓝海数据服务有限公司', type: '企业', count: 198, size: '6.7 GB', secret: 5 },
  { rank: 4, name: '经济管理学院', type: '院系', count: 176, size: '5.2 GB', secret: 8 },
  { rank: 5, name: '智联物联科技有限公司', type: '企业', count: 154, size: '4.8 GB', secret: 3 },
];

// ── Assets ──
const assetMockData: DataAsset[] = [
  { id: 1, name: '企业工商信息数据集2025Q2', ownerOrg: '智云科技有限公司', ownerType: '企业', privacyLevel: 'public', assetType: 'dataset', fileSize: '256 MB', uploadTime: '2025-07-15', isShared: true, isSecret: false, status: 'normal', sharedTo: ['计算机学院', '经济管理学院'], downloadCount: 45 },
  { id: 2, name: '工业质检视觉模型v3.1', ownerOrg: '智云科技有限公司', ownerType: '企业', privacyLevel: 'internal', assetType: 'model', fileSize: '1.2 GB', uploadTime: '2025-07-14', isShared: true, isSecret: false, status: 'normal', sharedTo: ['计算机学院'], downloadCount: 23 },
  { id: 3, name: '校友企业财务脱敏数据', ownerOrg: '蓝海数据服务有限公司', ownerType: '企业', privacyLevel: 'secret', assetType: 'dataset', fileSize: '89 MB', uploadTime: '2025-07-13', isShared: false, isSecret: true, status: 'normal', sharedTo: [], downloadCount: 0 },
  { id: 4, name: 'GPU算力共享接口文档', ownerOrg: '计算机学院AI实验室', ownerType: '院系', privacyLevel: 'public', assetType: 'api_doc', fileSize: '12 MB', uploadTime: '2025-07-12', isShared: true, isSecret: false, status: 'normal', sharedTo: ['智云科技', '蓝海数据'], downloadCount: 67 },
  { id: 5, name: '金融科技人才培养方案', ownerOrg: '经济管理学院', ownerType: '院系', privacyLevel: 'internal', assetType: 'report', fileSize: '34 MB', uploadTime: '2025-07-11', isShared: true, isSecret: false, status: 'normal', sharedTo: ['校友金融科技公司'], downloadCount: 34 },
  { id: 6, name: '传感器性能测试数据集', ownerOrg: '智联物联科技有限公司', ownerType: '企业', privacyLevel: 'public', assetType: 'dataset', fileSize: '456 MB', uploadTime: '2025-07-10', isShared: false, isSecret: false, status: 'normal', sharedTo: [], downloadCount: 12 },
  { id: 7, name: '客户画像分析模型', ownerOrg: '智云科技有限公司', ownerType: '企业', privacyLevel: 'secret', assetType: 'model', fileSize: '890 MB', uploadTime: '2025-07-09', isShared: true, isSecret: true, status: 'normal', sharedTo: ['经济管理学院'], downloadCount: 5 },
  { id: 8, name: '产学研合作趋势报告2025', ownerOrg: '计算机学院AI实验室', ownerType: '院系', privacyLevel: 'public', assetType: 'report', fileSize: '18 MB', uploadTime: '2025-07-08', isShared: true, isSecret: false, status: 'normal', sharedTo: ['全部企业'], downloadCount: 89 },
  { id: 9, name: '实验数据备份(内部)', ownerOrg: '材料科学与工程学院', ownerType: '院系', privacyLevel: 'internal', assetType: 'dataset', fileSize: '2.1 GB', uploadTime: '2025-07-07', isShared: false, isSecret: false, status: 'normal', sharedTo: [], downloadCount: 3 },
  { id: 10, name: '核心算法参数配置', ownerOrg: '智云科技有限公司', ownerType: '企业', privacyLevel: 'secret', assetType: 'dataset', fileSize: '5 MB', uploadTime: '2025-07-06', isShared: false, isSecret: true, status: 'normal', sharedTo: [], downloadCount: 0 },
];

// ── Recycle Bin ──
const recycleMockData: RecycleItem[] = [
  { id: 101, name: '旧版企业信息表2024', ownerOrg: '智云科技有限公司', ownerType: '企业', privacyLevel: 'public', assetType: 'dataset', fileSize: '120 MB', uploadTime: '2024-06-15', isShared: false, isSecret: false, status: 'recycled', sharedTo: [], downloadCount: 0, recycledTime: '2025-07-14', recycledBy: '张明', daysLeft: 16 },
  { id: 102, name: '测试模型文件(废弃)', ownerOrg: '蓝海数据服务有限公司', ownerType: '企业', privacyLevel: 'internal', assetType: 'model', fileSize: '3.4 GB', uploadTime: '2025-03-20', isShared: false, isSecret: false, status: 'recycled', sharedTo: [], downloadCount: 0, recycledTime: '2025-07-13', recycledBy: '李总', daysLeft: 15 },
  { id: 103, name: '过期接口文档v1', ownerOrg: '计算机学院AI实验室', ownerType: '院系', privacyLevel: 'public', assetType: 'api_doc', fileSize: '8 MB', uploadTime: '2025-01-10', isShared: true, isSecret: false, status: 'recycled', sharedTo: ['智云科技'], downloadCount: 12, recycledTime: '2025-07-12', recycledBy: '王教授', daysLeft: 14 },
  { id: 104, name: '临时数据分析报告', ownerOrg: '经济管理学院', ownerType: '院系', privacyLevel: 'internal', assetType: 'report', fileSize: '45 MB', uploadTime: '2025-05-01', isShared: false, isSecret: false, status: 'recycled', sharedTo: [], downloadCount: 0, recycledTime: '2025-07-10', recycledBy: '张主任', daysLeft: 12 },
  { id: 105, name: '涉密测试数据(已脱敏)', ownerOrg: '智联物联科技有限公司', ownerType: '企业', privacyLevel: 'secret', assetType: 'dataset', fileSize: '67 MB', uploadTime: '2025-04-15', isShared: false, isSecret: true, status: 'recycled', sharedTo: [], downloadCount: 0, recycledTime: '2025-07-08', recycledBy: '刘总', daysLeft: 10 },
];

// ── Groups ──
const groupMockData: DataGroup[] = [
  { id: 1, name: 'AI视觉算法联合攻关组', creator: '智云科技有限公司', creatorType: '企业', memberCount: 8, assetCount: 12, sharedAssets: ['工业质检视觉模型v3.1', '企业工商信息数据集'], createTime: '2025-06-15', status: 'active' },
  { id: 2, name: '金融科技人才培养协作群', creator: '经济管理学院', creatorType: '院系', memberCount: 12, assetCount: 6, sharedAssets: ['金融科技人才培养方案', '实训基地数据'], createTime: '2025-06-20', status: 'active' },
  { id: 3, name: '物联网传感器测试组', creator: '智联物联科技有限公司', creatorType: '企业', memberCount: 5, assetCount: 8, sharedAssets: ['传感器性能测试数据集', '测试接口文档'], createTime: '2025-07-01', status: 'active' },
  { id: 4, name: '纳米材料研发数据共享群', creator: '材料科学与工程学院', creatorType: '院系', memberCount: 6, assetCount: 4, sharedAssets: ['实验数据备份', '材料性能报告'], createTime: '2025-07-05', status: 'active' },
  { id: 5, name: '旧项目协作群(已解散)', creator: '蓝海数据服务有限公司', creatorType: '企业', memberCount: 0, assetCount: 0, sharedAssets: [], createTime: '2025-04-01', status: 'dissolved' },
];

// ── Cross-entity Sharing ──
const sharingMockData: SharedAssetMonitor[] = [
  { id: 1, assetName: '工业质检视觉模型v3.1', fromOrg: '智云科技有限公司', fromType: '企业', toOrg: '计算机学院AI实验室', toType: '院系', privacyLevel: 'internal', shareTime: '2025-07-14', riskLevel: 'low' },
  { id: 2, assetName: 'GPU算力共享接口文档', fromOrg: '计算机学院AI实验室', fromType: '院系', toOrg: '智云科技有限公司', toType: '企业', privacyLevel: 'public', shareTime: '2025-07-13', riskLevel: 'low' },
  { id: 3, assetName: '客户画像分析模型', fromOrg: '智云科技有限公司', fromType: '企业', toOrg: '经济管理学院', toType: '院系', privacyLevel: 'secret', shareTime: '2025-07-12', riskLevel: 'high' },
  { id: 4, assetName: '金融科技人才培养方案', fromOrg: '经济管理学院', fromType: '院系', toOrg: '校友金融科技公司', toType: '企业', privacyLevel: 'internal', shareTime: '2025-07-11', riskLevel: 'medium' },
  { id: 5, assetName: ' alumni企业财务脱敏数据', fromOrg: '蓝海数据服务有限公司', fromType: '企业', toOrg: '全部企业', toType: '企业', privacyLevel: 'secret', shareTime: '2025-07-10', riskLevel: 'high' },
  { id: 6, assetName: '传感器性能测试数据集', fromOrg: '智联物联科技有限公司', fromType: '企业', toOrg: '计算机学院', toType: '院系', privacyLevel: 'public', shareTime: '2025-07-09', riskLevel: 'low' },
];

// ═══════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════

function PrivacyBadge({ level }: { level: PrivacyLevel }) {
  const map = {
    public: { label: '公开', color: '#16a34a', bg: '#dcfce7' },
    internal: { label: '内部', color: '#2c5282', bg: '#dbeafe' },
    secret: { label: '涉密', color: '#dc2626', bg: '#fee2e2' },
  };
  const c = map[level];
  return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium" style={{ color: c.color, background: c.bg }}>{level === 'secret' && <ShieldAlert className="w-3 h-3" />}{c.label}</span>;
}

function AssetTypeBadge({ type }: { type: AssetType }) {
  const map = { dataset: '数据集', model: '模型', api_doc: '接口文档', report: '报告' };
  return <span className="text-[10px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded">{map[type]}</span>;
}

function RiskBadge({ level }: { level: 'low' | 'medium' | 'high' }) {
  const map = { low: { label: '低风险', color: '#16a34a', bg: '#dcfce7' }, medium: { label: '中风险', color: '#c9a84c', bg: '#fef3c7' }, high: { label: '高风险', color: '#dc2626', bg: '#fee2e2' } };
  const c = map[level];
  return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium" style={{ color: c.color, background: c.bg }}><AlertTriangle className="w-3 h-3" />{c.label}</span>;
}

// ── Mini Donut ──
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
// Tab 1: Overview Dashboard
// ═══════════════════════════════════════════════════════════

function OverviewTab() {
  return (
    <div className="space-y-5">
      {/* Top Stats Row */}
      <div className="grid grid-cols-5 gap-4">
        {[
          { label: '资产总量', value: '4,521', sub: '全平台数据资产', icon: Database, color: '#1a365d' },
          { label: '公开资产', value: '1,856', sub: '可对外共享', icon: Globe, color: '#16a34a' },
          { label: '内部资产', value: '2,234', sub: '仅合作方可见', icon: Lock, color: '#2c5282' },
          { label: '涉密资产', value: '431', sub: '需严格管控', icon: ShieldAlert, color: '#dc2626', alert: true },
          { label: '本月新增', value: '+110', sub: '较上月+15%', icon: TrendingUp, color: '#0891b2' },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card-base relative overflow-hidden">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${s.color}10` }}>
                  <Icon className="w-5 h-5" style={{ color: s.color }} />
                </div>
                <div>
                  <p className="text-xs text-gray-400">{s.label}</p>
                  <p className="text-xl font-bold" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-[10px] text-gray-400">{s.sub}</p>
                </div>
              </div>
              {'alert' in s && s.alert && (
                <div className="absolute top-2 right-2"><span className="animate-pulse w-2 h-2 rounded-full bg-red-500 block" /></div>
              )}
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-3 gap-4">
        {/* Monthly Trend */}
        <div className="card-base col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[#1a365d] text-sm">资产月度趋势</h3>
            <span className="text-[10px] text-gray-400">近7个月</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
              <Bar dataKey="newAssets" name="新增资产" fill="#1a365d" radius={[4, 4, 0, 0]} />
              <Bar dataKey="deleted" name="删除资产" fill="#dc2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Privacy Distribution */}
        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] text-sm mb-3">隐私分级分布</h3>
          <div className="flex items-center justify-center">
            <MiniDonut data={privacyDistribution} size={140} />
          </div>
          <div className="space-y-1.5 mt-3">
            {privacyDistribution.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: d.color }} />{d.name}</span>
                <span className="text-gray-500">{d.value} ({Math.round(d.value / 4521 * 100)}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Asset Type + Org Ranking */}
      <div className="grid grid-cols-2 gap-4">
        {/* Asset Type Distribution */}
        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] text-sm mb-4">资产类型分布</h3>
          <div className="space-y-3">
            {assetTypeDistribution.map(t => (
              <div key={t.name} className="flex items-center gap-3">
                <span className="text-xs text-gray-600 w-20 shrink-0">{t.name}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(t.value / 3120) * 100}%`, background: t.color }} />
                </div>
                <span className="text-xs text-gray-500 w-12 text-right">{t.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Org Ranking */}
        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] text-sm mb-4">资产持有排行 Top 5</h3>
          <div className="space-y-3">
            {orgRanking.map(o => (
              <div key={o.rank} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 ${o.rank <= 3 ? 'bg-[#1a365d] text-white' : 'bg-gray-100 text-gray-500'}`}>{o.rank}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-800 truncate">{o.name}</p>
                  <p className="text-[10px] text-gray-400">{o.type} · {o.size}</p>
                </div>
                <span className="text-xs font-semibold text-[#1a365d]">{o.count}</span>
                {o.secret > 0 && <span className="text-[10px] text-red-500 bg-red-50 px-1.5 py-0.5 rounded">{o.secret}涉密</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secret Asset Alert Card */}
      <div className="card-base border-red-200 bg-red-50/30">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-500" />
            <h3 className="font-semibold text-red-700 text-sm">涉密资产风险预警</h3>
          </div>
          <span className="text-[10px] text-red-500 bg-red-100 px-2 py-0.5 rounded-full font-medium">{sharingMockData.filter(s => s.riskLevel === 'high').length} 项高风险</span>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="p-3 bg-white rounded-xl border border-red-100">
            <p className="text-2xl font-bold text-red-600">431</p>
            <p className="text-xs text-gray-500">涉密资产总数</p>
          </div>
          <div className="p-3 bg-white rounded-xl border border-red-100">
            <p className="text-2xl font-bold text-red-600">18</p>
            <p className="text-xs text-gray-500">已对外共享涉密资产</p>
          </div>
          <div className="p-3 bg-white rounded-xl border border-red-100">
            <p className="text-2xl font-bold text-red-600">3</p>
            <p className="text-xs text-gray-500">高风险跨主体共享</p>
          </div>
        </div>
        <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-100 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700">发现 3 条涉密资产被共享给非授权主体，建议立即审查「跨主体共享资产监控」模块。</p>
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════════
// Tab 2: Asset List Management
// ═══════════════════════════════════════════════════════════

function AssetListTab() {
  const [assets, setAssets] = useState<DataAsset[]>(assetMockData);

  useEffect(() => {
    assetService.list().then(rows => {
      if (rows.length) setAssets(rows.map((a: any) => ({
        id: a.id, name: a.name, ownerOrg: a.owner, ownerType: '企业' as const,
        privacyLevel: (a.level || 'internal') as PrivacyLevel, assetType: 'dataset' as const,
        fileSize: '-', uploadTime: '', isShared: a.status === 'shared', isSecret: a.level === 'secret',
        status: 'normal' as const, sharedTo: [], downloadCount: a.recordCount || 0,
      })));
    }).catch(() => {});
  }, []);
  const [search, setSearch] = useState('');
  const [privacyFilter, setPrivacyFilter] = useState<PrivacyLevel | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<AssetType | 'all'>('all');
  const [sharedFilter, setSharedFilter] = useState<'all' | 'yes' | 'no'>('all');
  const [secretFilter, setSecretFilter] = useState<'all' | 'yes' | 'no'>('all');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [detailAsset, setDetailAsset] = useState<DataAsset | null>(null);

  const filtered = useMemo(() => {
    return assets.filter(a => {
      if (search && !a.name.includes(search) && !a.ownerOrg.includes(search)) return false;
      if (privacyFilter !== 'all' && a.privacyLevel !== privacyFilter) return false;
      if (typeFilter !== 'all' && a.assetType !== typeFilter) return false;
      if (sharedFilter !== 'all' && (sharedFilter === 'yes' ? !a.isShared : a.isShared)) return false;
      if (secretFilter !== 'all' && (secretFilter === 'yes' ? !a.isSecret : a.isSecret)) return false;
      return true;
    });
  }, [assets, search, privacyFilter, typeFilter, sharedFilter, secretFilter]);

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

  const handleBatchPrivacy = (level: PrivacyLevel) => {
    setAssets(prev => prev.map(a => selectedIds.has(a.id) ? { ...a, privacyLevel: level } : a));
    setSelectedIds(new Set());
  };

  const handleBatchArchive = () => {
    setAssets(prev => prev.map(a => selectedIds.has(a.id) ? { ...a, status: 'recycled' as AssetStatus } : a));
    setSelectedIds(new Set());
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索资产名称、归属企业..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
        </div>
        <select value={privacyFilter} onChange={e => setPrivacyFilter(e.target.value as PrivacyLevel | 'all')} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
          <option value="all">全部分级</option><option value="public">公开</option><option value="internal">内部</option><option value="secret">涉密</option>
        </select>
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value as AssetType | 'all')} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
          <option value="all">全部类型</option><option value="dataset">数据集</option><option value="model">模型</option><option value="api_doc">接口文档</option><option value="report">报告</option>
        </select>
        <select value={sharedFilter} onChange={e => setSharedFilter(e.target.value as 'all' | 'yes' | 'no')} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
          <option value="all">共享状态</option><option value="yes">已共享</option><option value="no">未共享</option>
        </select>
        <select value={secretFilter} onChange={e => setSecretFilter(e.target.value as 'all' | 'yes' | 'no')} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
          <option value="all">涉密状态</option><option value="yes">涉密</option><option value="no">非涉密</option>
        </select>
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs text-gray-500">已选 {selectedIds.size} 项</span>
            <button onClick={() => handleBatchPrivacy('public')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100">批量公开</button>
            <button onClick={() => handleBatchPrivacy('internal')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100">批量内部</button>
            <button onClick={handleBatchArchive} className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100">批量归档</button>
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
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">归属企业/院系</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">隐私分级</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">类型</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">大小</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">上传时间</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">共享状态</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(a => (
              <tr key={a.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="py-3 px-3"><button onClick={() => toggleSelect(a.id)}>{selectedIds.has(a.id) ? <CheckSquare className="w-4 h-4 text-[#1a365d]" /> : <Square className="w-4 h-4 text-gray-300" />}</button></td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className="text-sm font-medium text-gray-800">{a.name}</span>
                    {a.isSecret && <ShieldAlert className="w-3.5 h-3.5 text-red-500 shrink-0" />}
                  </div>
                </td>
                <td className="py-3 px-3 text-xs text-gray-600">{a.ownerOrg} <span className="text-gray-400">({a.ownerType})</span></td>
                <td className="py-3 px-3"><PrivacyBadge level={a.privacyLevel} /></td>
                <td className="py-3 px-3"><AssetTypeBadge type={a.assetType} /></td>
                <td className="py-3 px-3 text-xs text-gray-500">{a.fileSize}</td>
                <td className="py-3 px-3 text-xs text-gray-400">{a.uploadTime}</td>
                <td className="py-3 px-3">{a.isShared ? <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle className="w-3 h-3" />已共享{a.sharedTo.length > 0 && `(${a.sharedTo.length})`}</span> : <span className="text-xs text-gray-400">未共享</span>}</td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => setDetailAsset(a)} className="p-1.5 rounded hover:bg-gray-100" title="查看详情"><Eye className="w-3.5 h-3.5 text-gray-500" /></button>
                    <button className="p-1.5 rounded hover:bg-red-50" title="移入回收站"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm">无匹配数据</div>
        )}
      </div>

      {/* Detail Modal */}
      {detailAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setDetailAsset(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-[520px] max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="text-base font-semibold text-[#1a365d]">资产详情</h3>
              <button onClick={() => setDetailAsset(null)} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">资产名称</p><p className="text-sm font-medium text-gray-800 mt-0.5">{detailAsset.name}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">归属</p><p className="text-sm font-medium text-gray-800 mt-0.5">{detailAsset.ownerOrg} ({detailAsset.ownerType})</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">隐私分级</p><div className="mt-0.5"><PrivacyBadge level={detailAsset.privacyLevel} /></div></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">资产类型</p><div className="mt-0.5"><AssetTypeBadge type={detailAsset.assetType} /></div></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">文件大小</p><p className="text-sm text-gray-800 mt-0.5">{detailAsset.fileSize}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">上传时间</p><p className="text-sm text-gray-800 mt-0.5">{detailAsset.uploadTime}</p></div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400">共享对象</p>
                {detailAsset.sharedTo.length > 0 ? (
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    {detailAsset.sharedTo.map(s => <span key={s} className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded">{s}</span>)}
                  </div>
                ) : <p className="text-xs text-gray-400 mt-0.5">未共享</p>}
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400">下载统计</p>
                <p className="text-sm text-gray-800 mt-0.5">累计下载 {detailAsset.downloadCount} 次</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// ═══════════════════════════════════════════════════════════
// Tab 3: Recycle Bin Global Management
// ═══════════════════════════════════════════════════════════

function RecycleBinTab() {
  const { confirm, isOpen, options, handleClose, onConfirm } = useConfirmModal();
  const [items, setItems] = useState<RecycleItem[]>(recycleMockData);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [autoCleanDays, setAutoCleanDays] = useState(30);
  const [showSettings, setShowSettings] = useState(false);
  const [auditLog, setAuditLog] = useState([
    { id: 1, action: '资产移入回收站', target: '旧版企业信息表2024', operator: '管理员-李华', time: '2025-07-14 10:30' },
    { id: 2, action: '资产恢复', target: '测试接口文档v2', operator: '管理员-李华', time: '2025-07-13 15:20' },
    { id: 3, action: '永久删除', target: '过期临时文件(2024)', operator: '系统(自动清理)', time: '2025-07-12 00:00' },
    { id: 4, action: '资产移入回收站', target: '测试模型文件(废弃)', operator: '管理员-王芳', time: '2025-07-13 09:15' },
  ]);

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };
  const toggleAll = () => {
    if (selectedIds.size === items.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(items.map(i => i.id)));
  };

  const handleBatchDelete = async () => {
    const ok = await confirm({
      title: '确认永久删除',
      message: `将永久删除 ${selectedIds.size} 条资产，此操作不可恢复。`,
      confirmText: '确认删除',
      cancelText: '取消',
      confirmColor: 'red',
      icon: 'danger',
    });
    if (!ok) return;
    const deleted = items.filter(i => selectedIds.has(i.id));
    setItems(prev => prev.filter(i => !selectedIds.has(i.id)));
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const newLogs = deleted.map((d, idx) => ({ id: Date.now() + idx, action: '永久删除', target: d.name, operator: '管理员-当前用户', time: now }));
    setAuditLog(prev => [...newLogs, ...prev]);
    setSelectedIds(new Set());
    showToast(`已永久删除 ${deleted.length} 条资产`, 'success');
  };

  const handleBatchRestore = () => {
    setItems(prev => prev.filter(i => !selectedIds.has(i.id)));
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const restored = items.filter(i => selectedIds.has(i.id));
    const newLogs = restored.map((d, idx) => ({ id: Date.now() + idx, action: '资产恢复', target: d.name, operator: '管理员-当前用户', time: now }));
    setAuditLog(prev => [...newLogs, ...prev]);
    setSelectedIds(new Set());
  };

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 rounded-lg border border-amber-100">
            <Clock className="w-4 h-4 text-amber-500" />
            <span className="text-xs text-amber-700">自动清理周期：<strong>{autoCleanDays}天</strong>后永久删除</span>
          </div>
          <button onClick={() => setShowSettings(!showSettings)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-gray-600 hover:bg-gray-100">
            <Settings className="w-3.5 h-3.5" /> 配置
          </button>
        </div>
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">已选 {selectedIds.size} 项</span>
            <button onClick={handleBatchRestore} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100">
              <RotateCcw className="w-3.5 h-3.5" /> 批量恢复
            </button>
            <button onClick={handleBatchDelete} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100">
              <Trash2 className="w-3.5 h-3.5" /> 批量永久删除
            </button>
          </div>
        )}
      </div>

      {/* Auto-clean Settings */}
      {showSettings && (
        <div className="card-base bg-amber-50/30 border-amber-200">
          <div className="flex items-center gap-4">
            <div>
              <label className="text-xs text-gray-500">回收站自动清理周期（天）</label>
              <div className="flex items-center gap-2 mt-1">
                <input type="range" min={7} max={90} value={autoCleanDays} onChange={e => setAutoCleanDays(Number(e.target.value))} className="w-32" />
                <span className="text-sm font-medium text-[#1a365d]">{autoCleanDays} 天</span>
              </div>
            </div>
            <div className="flex-1 p-2 bg-white rounded-lg border border-amber-100">
              <p className="text-xs text-amber-700">配置说明：超过此天数的回收站资产将被系统自动永久删除，不可恢复。建议设置为30天。</p>
            </div>
            <button onClick={() => setShowSettings(false)} className="px-4 py-2 bg-[#1a365d] text-white text-xs rounded-lg">保存</button>
          </div>
        </div>
      )}

      {/* Recycle Table */}
      <div className="card-base overflow-auto">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left py-3 px-3 w-8"><button onClick={toggleAll}><Square className="w-4 h-4 text-gray-300" /></button></th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">资产名称</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">归属</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">隐私分级</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">删除时间</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">删除人</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">剩余天数</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="py-3 px-3"><button onClick={() => toggleSelect(item.id)}>{selectedIds.has(item.id) ? <CheckSquare className="w-4 h-4 text-[#1a365d]" /> : <Square className="w-4 h-4 text-gray-300" />}</button></td>
                <td className="py-3 px-3 text-sm font-medium text-gray-800 flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-gray-400 shrink-0" />
                  {item.name}
                  {item.isSecret && <ShieldAlert className="w-3.5 h-3.5 text-red-500 shrink-0" />}
                </td>
                <td className="py-3 px-3 text-xs text-gray-600">{item.ownerOrg}</td>
                <td className="py-3 px-3"><PrivacyBadge level={item.privacyLevel} /></td>
                <td className="py-3 px-3 text-xs text-gray-500">{item.recycledTime}</td>
                <td className="py-3 px-3 text-xs text-gray-500">{item.recycledBy}</td>
                <td className="py-3 px-3">
                  <span className={`text-xs font-medium ${item.daysLeft <= 7 ? 'text-red-600' : item.daysLeft <= 14 ? 'text-amber-600' : 'text-gray-500'}`}>
                    {item.daysLeft <= 7 && <AlertTriangle className="w-3 h-3 inline mr-1" />}
                    {item.daysLeft} 天
                  </span>
                </td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-1">
                    <button onClick={handleBatchRestore} className="p-1.5 rounded hover:bg-green-50" title="恢复"><RotateCcw className="w-3.5 h-3.5 text-green-500" /></button>
                    <button onClick={handleBatchDelete} className="p-1.5 rounded hover:bg-red-50" title="永久删除"><Trash2 className="w-3.5 h-3.5 text-red-500" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">回收站为空</div>}
      </div>

      <ConfirmModal isOpen={isOpen} onClose={handleClose} onConfirm={onConfirm || (() => {})} options={options} />
      {/* Audit Log */}
      <div className="card-base">
        <h3 className="font-semibold text-[#1a365d] text-sm mb-3 flex items-center gap-2"><Activity className="w-4 h-4" />回收站操作审计日志</h3>
        <div className="overflow-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 py-2 px-3">操作</th>
                <th className="text-left text-xs font-semibold text-gray-500 py-2 px-3">目标资产</th>
                <th className="text-left text-xs font-semibold text-gray-500 py-2 px-3">操作人</th>
                <th className="text-left text-xs font-semibold text-gray-500 py-2 px-3">时间</th>
              </tr>
            </thead>
            <tbody>
              {auditLog.map(log => (
                <tr key={log.id} className="border-b border-gray-50">
                  <td className="py-2 px-3 text-xs">
                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      log.action === '永久删除' ? 'text-red-600 bg-red-50' :
                      log.action === '资产恢复' ? 'text-green-600 bg-green-50' :
                      'text-gray-600 bg-gray-50'
                    }`}>{log.action}</span>
                  </td>
                  <td className="py-2 px-3 text-xs text-gray-600">{log.target}</td>
                  <td className="py-2 px-3 text-xs text-gray-500">{log.operator}</td>
                  <td className="py-2 px-3 text-xs text-gray-400">{log.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════════
// Tab 4: Data Group Collaboration Management
// ═══════════════════════════════════════════════════════════

function GroupManageTab() {
  const { confirm, isOpen, options, handleClose, onConfirm } = useConfirmModal();
  const [groups, setGroups] = useState<DataGroup[]>(groupMockData);
  const [allowSelfCreate, setAllowSelfCreate] = useState(true);
  const [detailGroup, setDetailGroup] = useState<DataGroup | null>(null);
  const [search, setSearch] = useState('');

  const filtered = groups.filter(g => !search || g.name.includes(search) || g.creator.includes(search));

  const handleDissolve = async (id: number) => {
    const g = groups.find(x => x.id === id);
    const ok = await confirm({
      title: '确认解散群组',
      message: `确定解散「${g?.name || '该群组'}」吗？解散后群组内成员将被移除，共享资产将被收回。`,
      confirmText: '确认解散',
      cancelText: '取消',
      confirmColor: 'red',
      icon: 'danger',
    });
    if (!ok) return;
    setGroups(prev => prev.map(g => g.id === id ? { ...g, status: 'dissolved' as const, memberCount: 0, assetCount: 0 } : g));
    showToast(`群组「${g?.name}」已解散`, 'success');
  };

  return (
    <div className="space-y-4">
      {/* Settings Bar */}
      <div className="flex items-center justify-between">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索群组名称、创建者..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
        </div>
        <label className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-100 cursor-pointer">
          <input type="checkbox" checked={allowSelfCreate} onChange={e => setAllowSelfCreate(e.target.checked)} className="w-4 h-4 accent-[#1a365d]" />
          <span className="text-xs text-gray-600">允许企业/院系自建课题群组</span>
          <Info className="w-3.5 h-3.5 text-gray-300" />
        </label>
      </div>

      {/* Group Cards */}
      <div className="grid grid-cols-2 gap-4">
        {filtered.map(g => (
          <div key={g.id} className={`card-base ${g.status === 'dissolved' ? 'opacity-50 bg-gray-50/50' : ''}`}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1a365d]/5 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-[#1a365d]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-gray-800">{g.name}</h4>
                    {g.status === 'dissolved' && <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">已解散</span>}
                    {g.status === 'active' && <span className="text-[10px] text-green-600 bg-green-50 px-1.5 py-0.5 rounded flex items-center gap-0.5"><span className="w-1 h-1 rounded-full bg-green-500" />进行中</span>}
                  </div>
                  <p className="text-xs text-gray-400">{g.creator} · {g.creatorType} · {g.createTime} 创建</p>
                </div>
              </div>
              {g.status === 'active' && (
                <div className="flex items-center gap-1">
                  <button onClick={() => setDetailGroup(g)} className="p-1.5 rounded hover:bg-gray-100" title="查看详情"><Eye className="w-3.5 h-3.5 text-gray-500" /></button>
                  <button onClick={() => handleDissolve(g.id)} className="p-1.5 rounded hover:bg-red-50" title="解散群组"><Ban className="w-3.5 h-3.5 text-red-400" /></button>
                </div>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="p-2 bg-gray-50 rounded-lg text-center">
                <p className="text-sm font-semibold text-gray-800">{g.memberCount}</p>
                <p className="text-[10px] text-gray-400">成员</p>
              </div>
              <div className="p-2 bg-gray-50 rounded-lg text-center">
                <p className="text-sm font-semibold text-gray-800">{g.assetCount}</p>
                <p className="text-[10px] text-gray-400">共享资产</p>
              </div>
              <div className="p-2 bg-gray-50 rounded-lg text-center">
                <p className="text-sm font-semibold text-gray-800">{g.sharedAssets.length}</p>
                <p className="text-[10px] text-gray-400">数据集</p>
              </div>
            </div>
            {g.sharedAssets.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <FolderOpen className="w-3 h-3 text-gray-400 shrink-0" />
                {g.sharedAssets.map(a => <span key={a} className="text-[10px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded truncate max-w-[120px]">{a}</span>)}
              </div>
            )}
          </div>
        ))}
      </div>
      {filtered.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">无匹配群组</div>}

      <ConfirmModal isOpen={isOpen} onClose={handleClose} onConfirm={onConfirm || (() => {})} options={options} />

      {/* Detail Modal */}
      {detailGroup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setDetailGroup(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-[520px] max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="text-base font-semibold text-[#1a365d]">群组详情</h3>
              <button onClick={() => setDetailGroup(null)} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400">群组名称</p>
                <p className="text-sm font-medium text-gray-800 mt-0.5">{detailGroup.name}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">创建者</p><p className="text-sm text-gray-800 mt-0.5">{detailGroup.creator} ({detailGroup.creatorType})</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">创建时间</p><p className="text-sm text-gray-800 mt-0.5">{detailGroup.createTime}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">成员数</p><p className="text-sm text-gray-800 mt-0.5">{detailGroup.memberCount} 人</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">共享资产数</p><p className="text-sm text-gray-800 mt-0.5">{detailGroup.assetCount} 个</p></div>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-2">共享数据集</p>
                <div className="space-y-1.5">
                  {detailGroup.sharedAssets.map(a => (
                    <div key={a} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg">
                      <span className="text-xs text-gray-700">{a}</span>
                      <button className="text-[10px] text-red-500 hover:text-red-700">收回</button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button onClick={() => { handleDissolve(detailGroup.id); setDetailGroup(null); }} className="flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100">
                  <Ban className="w-3.5 h-3.5" /> 解散群组
                </button>
                <button className="flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10">
                  <UserMinus className="w-3.5 h-3.5" /> 移除违规成员
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Tab 5: Cross-Entity Sharing Monitor
// ═══════════════════════════════════════════════════════════

function SharingMonitorTab() {
  const [sharingList] = useState<SharedAssetMonitor[]>(sharingMockData);
  const [riskFilter, setRiskFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all');

  const filtered = riskFilter === 'all' ? sharingList : sharingList.filter(s => s.riskLevel === riskFilter);

  const riskCount = { low: sharingList.filter(s => s.riskLevel === 'low').length, medium: sharingList.filter(s => s.riskLevel === 'medium').length, high: sharingList.filter(s => s.riskLevel === 'high').length };

  return (
    <div className="space-y-4">
      {/* Risk Summary */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card-base">
          <p className="text-xs text-gray-400">共享资产总数</p>
          <p className="text-2xl font-bold text-[#1a365d]">{sharingList.length}</p>
        </div>
        <div className="card-base border-green-100">
          <p className="text-xs text-gray-400">低风险</p>
          <p className="text-2xl font-bold text-green-600">{riskCount.low}</p>
        </div>
        <div className="card-base border-amber-100">
          <p className="text-xs text-gray-400">中风险</p>
          <p className="text-2xl font-bold text-amber-600">{riskCount.medium}</p>
        </div>
        <div className="card-base border-red-100">
          <p className="text-xs text-gray-400">高风险</p>
          <p className="text-2xl font-bold text-red-600">{riskCount.high}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        {[{ key: 'all' as const, label: '全部' }, { key: 'high' as const, label: '高风险' }, { key: 'medium' as const, label: '中风险' }, { key: 'low' as const, label: '低风险' }].map(f => (
          <button key={f.key} onClick={() => setRiskFilter(f.key)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            riskFilter === f.key ? 'bg-[#1a365d] text-white' : 'text-gray-600 bg-gray-50 hover:bg-gray-100'
          }`}>{f.label}</button>
        ))}
      </div>

      {/* Sharing Table */}
      <div className="card-base overflow-auto">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">资产名称</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">共享方</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">接收方</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">隐私分级</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">共享时间</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">风险等级</th>
              <th className="text-left text-xs font-semibold text-gray-500 py-3 px-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="py-3 px-3 text-sm font-medium text-gray-800 flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-gray-400 shrink-0" />
                  {s.assetName}
                </td>
                <td className="py-3 px-3">
                  <span className="text-xs text-gray-700">{s.fromOrg}</span>
                  <span className="text-[10px] text-gray-400 ml-1">({s.fromType})</span>
                </td>
                <td className="py-3 px-3">
                  <span className="text-xs text-gray-700">{s.toOrg}</span>
                  <span className="text-[10px] text-gray-400 ml-1">({s.toType})</span>
                </td>
                <td className="py-3 px-3"><PrivacyBadge level={s.privacyLevel} /></td>
                <td className="py-3 px-3 text-xs text-gray-500">{s.shareTime}</td>
                <td className="py-3 px-3"><RiskBadge level={s.riskLevel} /></td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-1">
                    <button className="p-1.5 rounded hover:bg-gray-100" title="查看"><Eye className="w-3.5 h-3.5 text-gray-500" /></button>
                    {s.riskLevel === 'high' && (
                      <button className="p-1.5 rounded hover:bg-red-50" title="撤销共享"><Ban className="w-3.5 h-3.5 text-red-500" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">无匹配数据</div>}
      </div>

      {/* High Risk Alert */}
      {riskCount.high > 0 && (
        <div className="card-base border-red-200 bg-red-50/30">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-red-700">高风险共享资产提醒</h4>
              <p className="text-xs text-red-600 mt-1">发现 {riskCount.high} 项涉密资产被共享给非授权主体，建议立即审查并撤销不必要的共享权限。</p>
              <div className="mt-3 flex items-center gap-2">
                {sharingList.filter(s => s.riskLevel === 'high').map(s => (
                  <span key={s.id} className="text-xs bg-white border border-red-200 px-2 py-1 rounded text-red-700">{s.assetName}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// ═══════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════

export default function AdminData() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  const tabs = [
    { key: 'overview' as TabKey, label: '总览看板', icon: BarChart3 },
    { key: 'assets' as TabKey, label: '资产列表', icon: Database },
    { key: 'recycle' as TabKey, label: '回收站', icon: Trash2 },
    { key: 'groups' as TabKey, label: '课题群组', icon: Users },
    { key: 'sharing' as TabKey, label: '共享监控', icon: Eye },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1a365d]">数据资产管理</h1>
        <p className="text-sm text-gray-500 mt-1">全局数据资产总览、资产列表管理、回收站管控、课题群组协作、跨主体共享监控</p>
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

      {/* Tab Content */}
      {activeTab === 'overview' && <OverviewTab />}
      {activeTab === 'assets' && <AssetListTab />}
      {activeTab === 'recycle' && <RecycleBinTab />}
      {activeTab === 'groups' && <GroupManageTab />}
      {activeTab === 'sharing' && <SharingMonitorTab />}
    </div>
  );
}
