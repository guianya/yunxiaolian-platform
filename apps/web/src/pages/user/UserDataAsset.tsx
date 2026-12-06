import { useState, useMemo } from 'react';
import {
  Database, Search, Eye, Download, Lock, Unlock, CircleDollarSign, FileCheck,
  CheckCircle, XCircle, Clock, Shield, Globe, Cpu, Server, Calendar, HardDrive,
  BarChart3, ArrowRight, X, Filter, RefreshCw, Star, BookOpen, AlertTriangle
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend
} from 'recharts';

interface DataAsset {
  id: number;
  name: string;
  category: string;
  owner: string;
  ownershipType: 'school_own' | 'enterprise_contrib' | 'open_source' | 'ai_generated';
  description: string;
  size: string;
  format: string;
  records: number;
  updateFreq: string;
  lastUpdate: string;
  tags: string[];
  valuation: { scarcity: number; updateFreq: number; appValue: number; industryFit: number; totalScore: number; estimatedValue: string };
  accessMode: 'free' | 'authorized' | 'paid';
  price: string;
  complianceLevel: '公开' | '内部' | '涉密';
  downloads: number;
  views: number;
  myStatus?: 'none' | 'applied' | 'approved' | 'rejected';
}

const ownershipTypeMap: Record<string, { label: string; color: string; icon: any }> = {
  school_own: { label: '学校自有', color: 'bg-blue-50 text-blue-700', icon: Shield },
  enterprise_contrib: { label: '企业贡献', color: 'bg-green-50 text-green-700', icon: Server },
  open_source: { label: '公共开源', color: 'bg-purple-50 text-purple-700', icon: Globe },
  ai_generated: { label: 'AI合成', color: 'bg-amber-50 text-amber-700', icon: Cpu },
};

const accessModeMap: Record<string, { label: string; color: string; badge: string; desc: string }> = {
  free: { label: '免费共享', color: 'text-green-600', badge: 'bg-green-50 text-green-700', desc: '无需审批，可直接下载使用' },
  authorized: { label: '授权使用', color: 'text-blue-600', badge: 'bg-blue-50 text-blue-700', desc: '需提交申请，经审核授权后使用' },
  paid: { label: '付费服务', color: 'text-amber-600', badge: 'bg-amber-50 text-amber-700', desc: '按使用时长或调用量付费' },
};

const assets: DataAsset[] = [
  {
    id: 1, name: '新能源汽车动力电池测试数据集', category: '科研数据', owner: '化工学院新能源实验室',
    ownershipType: 'school_own', description: '包含500+组动力电池充放电循环测试数据，涵盖三元锂、磷酸铁锂、固态电池等主流技术路线...',
    size: '2.3GB', format: 'CSV/JSON', records: 520000, updateFreq: '月更新', lastUpdate: '2025-07-15',
    tags: ['新能源', '电池', '测试数据', '材料科学'], valuation: { scarcity: 9, updateFreq: 7, appValue: 9, industryFit: 10, totalScore: 8.75, estimatedValue: '¥80,000/年' },
    accessMode: 'paid', price: '¥80,000/年', complianceLevel: '内部', downloads: 45, views: 312, myStatus: 'none',
  },
  {
    id: 2, name: '浙江省智能制造产业分析报告', category: '产业研究', owner: '经济管理学院',
    ownershipType: 'school_own', description: '覆盖浙江省3000+家智能制造企业的经营数据、技术水平、市场份额等维度...',
    size: '850MB', format: 'PDF/Excel', records: 3200, updateFreq: '季度', lastUpdate: '2025-06-30',
    tags: ['智能制造', '产业分析', '区域经济', '企业画像'], valuation: { scarcity: 7, updateFreq: 6, appValue: 8, industryFit: 9, totalScore: 7.5, estimatedValue: '¥35,000/年' },
    accessMode: 'authorized', price: '¥35,000/年', complianceLevel: '公开', downloads: 28, views: 189, myStatus: 'approved',
  },
  {
    id: 3, name: 'AI训练用工业质检图像数据集', category: '科研数据', owner: '计算机学院AI实验室',
    ownershipType: 'enterprise_contrib', description: '由华为技术有限公司与计算机学院联合标注的工业质检图像数据集，包含缺陷样本10万+...',
    size: '45GB', format: 'PNG/JSON', records: 120000, updateFreq: '周更新', lastUpdate: '2025-07-17',
    tags: ['AI', '计算机视觉', '工业质检', '图像识别'], valuation: { scarcity: 8, updateFreq: 9, appValue: 9, industryFit: 8, totalScore: 8.5, estimatedValue: '¥120,000/年' },
    accessMode: 'paid', price: '¥120,000/年', complianceLevel: '内部', downloads: 67, views: 523, myStatus: 'applied',
  },
  {
    id: 4, name: '开源公开数据集-高校专利文本库', category: '教学资源', owner: '知识产权研究中心',
    ownershipType: 'open_source', description: '基于公开专利数据构建的文本分析数据集，可用于NLP训练、专利趋势分析...',
    size: '1.1GB', format: 'TXT/JSON', records: 850000, updateFreq: '月更新', lastUpdate: '2025-07-10',
    tags: ['专利', 'NLP', '开源', '文本分析'], valuation: { scarcity: 3, updateFreq: 7, appValue: 6, industryFit: 5, totalScore: 5.25, estimatedValue: '免费' },
    accessMode: 'free', price: '免费', complianceLevel: '公开', downloads: 234, views: 1567, myStatus: 'none',
  },
  {
    id: 5, name: 'AI合成-材料基因组预测数据', category: '科研数据', owner: '材料科学与工程学院',
    ownershipType: 'ai_generated', description: '基于AI大模型预测的材料晶体结构、性能参数数据集，经实验验证准确率>85%...',
    size: '5.6GB', format: 'CSV/HDF5', records: 2100000, updateFreq: '日更新', lastUpdate: '2025-07-18',
    tags: ['AI合成', '材料基因', '预测数据', '晶体结构'], valuation: { scarcity: 9, updateFreq: 9, appValue: 7, industryFit: 7, totalScore: 8.0, estimatedValue: '¥60,000/年' },
    accessMode: 'authorized', price: '¥60,000/年', complianceLevel: '内部', downloads: 19, views: 134, myStatus: 'none',
  },
  {
    id: 6, name: '半导体设备运行状态监测数据', category: '设备数据', owner: '电子信息学院',
    ownershipType: 'school_own', description: '半导体实验室设备运行状态的实时监测数据，包括温度、压力、振动等传感器数据...',
    size: '12GB', format: 'JSON/Parquet', records: 89000000, updateFreq: '实时', lastUpdate: '2025-07-18',
    tags: ['半导体', 'IoT', '传感器', '实时数据'], valuation: { scarcity: 10, updateFreq: 10, appValue: 8, industryFit: 9, totalScore: 9.25, estimatedValue: '¥150,000/年' },
    accessMode: 'paid', price: '¥150,000/年', complianceLevel: '涉密', downloads: 0, views: 89, myStatus: 'rejected',
  },
];

export default function UserDataAsset() {
  const [activeTab, setActiveTab] = useState<'browse' | 'my_applications' | 'audit'>('browse');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('全部');
  const [filterOwnership, setFilterOwnership] = useState('全部');
  const [filterAccess, setFilterAccess] = useState('全部');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<DataAsset | null>(null);
  const [myAssets, setMyAssets] = useState<DataAsset[]>(assets);

  const filteredAssets = useMemo(() => {
    let result = [...myAssets];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(a => a.name.toLowerCase().includes(q) || a.tags.some(t => t.toLowerCase().includes(q)) || a.owner.toLowerCase().includes(q));
    }
    if (filterCategory !== '全部') result = result.filter(a => a.category === filterCategory);
    if (filterOwnership !== '全部') result = result.filter(a => a.ownershipType === filterOwnership);
    if (filterAccess !== '全部') result = result.filter(a => a.accessMode === filterAccess);
    return result;
  }, [myAssets, searchQuery, filterCategory, filterOwnership, filterAccess]);

  const handleApply = (asset: DataAsset) => {
    setMyAssets(prev => prev.map(a => a.id === asset.id ? { ...a, myStatus: 'applied' as const } : a));
    showToast('申请已提交，等待校方审核');
    setShowApplyModal(false);
  };

  const resetFilters = () => {
    setSearchQuery(''); setFilterCategory('全部'); setFilterOwnership('全部'); setFilterAccess('全部');
  };

  const myAppRecords = myAssets.filter(a => a.myStatus && a.myStatus !== 'none');
  const auditLogs = [
    { id: 1, action: '浏览数据资产', asset: '新能源汽车动力电池测试数据集', time: '2025-07-18 09:30', result: 'success' },
    { id: 2, action: '提交授权申请', asset: 'AI训练用工业质检图像数据集', time: '2025-07-17 16:20', result: 'pending' },
    { id: 3, action: '下载数据样本', asset: '浙江省智能制造产业分析报告', time: '2025-07-16 11:00', result: 'success' },
    { id: 4, action: '浏览被拒绝', asset: '半导体设备运行状态监测数据', time: '2025-07-15 14:30', result: 'denied' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1a365d]">数据资产交易中心</h1>
          <p className="text-sm text-gray-500 mt-1">浏览高校数据资产、申请授权使用、付费获取数据服务</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Database className="w-5 h-5 text-blue-600" /></div>
          <div><p className="text-[11px] text-gray-400">平台资产</p><p className="text-lg font-bold text-gray-800">{myAssets.length}</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div>
          <div><p className="text-[11px] text-gray-400">我的授权</p><p className="text-lg font-bold text-gray-800">{myAppRecords.filter(a => a.myStatus === 'approved').length}</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Clock className="w-5 h-5 text-amber-600" /></div>
          <div><p className="text-[11px] text-gray-400">审核中</p><p className="text-lg font-bold text-gray-800">{myAppRecords.filter(a => a.myStatus === 'applied').length}</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><FileCheck className="w-5 h-5 text-purple-600" /></div>
          <div><p className="text-[11px] text-gray-400">使用记录</p><p className="text-lg font-bold text-gray-800">{auditLogs.length}</p></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-gray-200">
        {[
          { key: 'browse', label: '浏览数据资产' },
          { key: 'my_applications', label: '我的申请' },
          { key: 'audit', label: '使用审计' },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)} className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? 'border-[#1a365d] text-[#1a365d]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Browse Tab ── */}
      {activeTab === 'browse' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="搜索资产名称、标签..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] focus:ring-1 focus:ring-[#1a365d]" />
            </div>
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]">
              <option value="全部">全部类别</option><option value="科研数据">科研数据</option><option value="行业分析">行业分析</option><option value="产业研究">产业研究</option><option value="教学资源">教学资源</option><option value="设备数据">设备数据</option>
            </select>
            <select value={filterOwnership} onChange={e => setFilterOwnership(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]">
              <option value="全部">全部权属</option><option value="school_own">学校自有</option><option value="enterprise_contrib">企业贡献</option><option value="open_source">公共开源</option><option value="ai_generated">AI合成</option>
            </select>
            <select value={filterAccess} onChange={e => setFilterAccess(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]">
              <option value="全部">全部模式</option><option value="free">免费共享</option><option value="authorized">授权使用</option><option value="paid">付费服务</option>
            </select>
            {(searchQuery || filterCategory !== '全部' || filterOwnership !== '全部' || filterAccess !== '全部') && (
              <button onClick={resetFilters} className="text-xs text-[#1a365d] hover:underline flex items-center gap-1"><RefreshCw className="w-3 h-3" /> 重置</button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {filteredAssets.map(asset => {
              const otm = ownershipTypeMap[asset.ownershipType];
              const atm = accessModeMap[asset.accessMode];
              const radarData = [
                { subject: '稀缺性', A: asset.valuation.scarcity, fullMark: 10 },
                { subject: '更新频率', A: asset.valuation.updateFreq, fullMark: 10 },
                { subject: '应用价值', A: asset.valuation.appValue, fullMark: 10 },
                { subject: '行业适配', A: asset.valuation.industryFit, fullMark: 10 },
              ];
              return (
                <div key={asset.id} className="card-base hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${asset.ownershipType === 'school_own' ? 'bg-blue-50' : asset.ownershipType === 'enterprise_contrib' ? 'bg-green-50' : asset.ownershipType === 'open_source' ? 'bg-purple-50' : 'bg-amber-50'}`}>
                      <otm.icon className={`w-5 h-5 ${asset.ownershipType === 'school_own' ? 'text-blue-600' : asset.ownershipType === 'enterprise_contrib' ? 'text-green-600' : asset.ownershipType === 'open_source' ? 'text-purple-600' : 'text-amber-600'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-gray-800 text-sm">{asset.name}</h3>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${otm.color}`}>{otm.label}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${atm.badge}`}>{atm.label}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-2">{asset.description}</p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-400">
                        <span className="flex items-center gap-1"><HardDrive className="w-3 h-3" />{asset.size} · {asset.format}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{asset.lastUpdate}</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        {asset.tags.map(t => <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">{t}</span>)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{asset.views}</span>
                      <span className="flex items-center gap-1"><Download className="w-3 h-3" />{asset.downloads}</span>
                      <span className="font-medium text-[#1a365d]">{asset.valuation.estimatedValue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => { setSelectedAsset(asset); setShowDetailModal(true); }} className="px-2.5 py-1 rounded-lg text-xs text-gray-600 bg-gray-50 hover:bg-gray-100">详情</button>
                      {asset.accessMode === 'free' && (
                        <button onClick={() => showToast('开始下载...')} className="px-2.5 py-1 rounded-lg text-xs text-white bg-green-600 hover:bg-green-700 flex items-center gap-1"><Download className="w-3 h-3" /> 下载</button>
                      )}
                      {asset.accessMode === 'authorized' && asset.myStatus === 'none' && (
                        <button onClick={() => { setSelectedAsset(asset); setShowApplyModal(true); }} className="px-2.5 py-1 rounded-lg text-xs text-white bg-blue-600 hover:bg-blue-700 flex items-center gap-1"><FileCheck className="w-3 h-3" /> 申请授权</button>
                      )}
                      {asset.accessMode === 'authorized' && asset.myStatus === 'applied' && (
                        <span className="px-2.5 py-1 rounded-lg text-xs text-amber-600 bg-amber-50">审核中</span>
                      )}
                      {asset.accessMode === 'authorized' && asset.myStatus === 'approved' && (
                        <button onClick={() => showToast('开始下载...')} className="px-2.5 py-1 rounded-lg text-xs text-white bg-green-600 hover:bg-green-700 flex items-center gap-1"><Download className="w-3 h-3" /> 下载</button>
                      )}
                      {asset.accessMode === 'paid' && asset.myStatus !== 'approved' && (
                        <button onClick={() => { setSelectedAsset(asset); setShowApplyModal(true); }} className="px-2.5 py-1 rounded-lg text-xs text-white bg-amber-600 hover:bg-amber-700 flex items-center gap-1"><CircleDollarSign className="w-3 h-3" /> 购买</button>
                      )}
                      {asset.accessMode === 'paid' && asset.myStatus === 'approved' && (
                        <button onClick={() => showToast('开始下载...')} className="px-2.5 py-1 rounded-lg text-xs text-white bg-green-600 hover:bg-green-700 flex items-center gap-1"><Download className="w-3 h-3" /> 下载</button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── My Applications Tab ── */}
      {activeTab === 'my_applications' && (
        <div className="space-y-4">
          <div className="space-y-3">
            {myAppRecords.map(asset => {
              const atm = accessModeMap[asset.accessMode];
              const statusMap = { none: { label: '未申请', color: 'bg-gray-50 text-gray-500' }, applied: { label: '审核中', color: 'bg-amber-50 text-amber-700' }, approved: { label: '已通过', color: 'bg-green-50 text-green-700' }, rejected: { label: '已拒绝', color: 'bg-red-50 text-red-700' } };
              const sm = statusMap[asset.myStatus || 'none'];
              return (
                <div key={asset.id} className="card-base">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-800 text-sm">{asset.name}</h3>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${atm.badge}`}>{atm.label}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${sm.color}`}>{sm.label}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{asset.owner} · {asset.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-[#1a365d]">{asset.price}</p>
                      <p className="text-[10px] text-gray-400">估值 {asset.valuation.totalScore}分</p>
                    </div>
                  </div>
                  {asset.myStatus === 'applied' && (
                    <div className="mt-3 p-2 bg-amber-50 rounded-lg flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      <p className="text-xs text-amber-600">申请已提交，预计1-3个工作日内完成审核</p>
                    </div>
                  )}
                  {asset.myStatus === 'rejected' && (
                    <div className="mt-3 p-2 bg-red-50 rounded-lg flex items-center gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                      <p className="text-xs text-red-600">申请被拒绝：该企业资质不符合涉密数据访问要求</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Audit Tab ── */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="card-base">
            <h3 className="text-sm font-semibold text-gray-800 mb-4">我的使用审计日志</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs text-gray-400">
                    <th className="text-left py-2 px-3 font-medium">时间</th>
                    <th className="text-left py-2 px-3 font-medium">操作</th>
                    <th className="text-left py-2 px-3 font-medium">数据资产</th>
                    <th className="text-left py-2 px-3 font-medium">结果</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log, i) => (
                    <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="py-2.5 px-3 text-xs text-gray-500">{log.time}</td>
                      <td className="py-2.5 px-3 text-xs font-medium text-gray-700">{log.action}</td>
                      <td className="py-2.5 px-3 text-xs text-gray-500">{log.asset}</td>
                      <td className="py-2.5 px-3">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${log.result === 'success' ? 'bg-green-50 text-green-700' : log.result === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                          {log.result === 'success' ? '成功' : log.result === 'pending' ? '待定' : '拒绝'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Apply Modal ── */}
      {showApplyModal && selectedAsset && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={() => setShowApplyModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[500px]" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">{selectedAsset.accessMode === 'paid' ? '购买数据资产' : '申请授权使用'}</h3>
              <button onClick={() => setShowApplyModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-700">{selectedAsset.name}</p>
                <p className="text-xs text-gray-400 mt-1">{selectedAsset.owner} · {selectedAsset.category}</p>
                <p className="text-xs text-[#1a365d] font-medium mt-2">{selectedAsset.price}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">使用目的</label>
                <textarea rows={3} placeholder="请描述您使用该数据资产的目的和场景..." className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] resize-none" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">预计使用期限</label>
                <select className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]">
                  <option>1个月</option><option>3个月</option><option>6个月</option><option>1年</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowApplyModal(false)} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={() => handleApply(selectedAsset)} className="btn-primary text-sm">{selectedAsset.accessMode === 'paid' ? '确认购买' : '提交申请'}</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Detail Modal ── */}
      {showDetailModal && selectedAsset && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={() => setShowDetailModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[560px] max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">{selectedAsset.name}</h3>
              <button onClick={() => setShowDetailModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${ownershipTypeMap[selectedAsset.ownershipType].color}`}>{ownershipTypeMap[selectedAsset.ownershipType].label}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${accessModeMap[selectedAsset.accessMode].badge}`}>{accessModeMap[selectedAsset.accessMode].label}</span>
              </div>
              <p className="text-sm text-gray-500">{selectedAsset.description}</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-[10px] text-gray-400">所属院系</p><p className="text-xs font-medium text-gray-700">{selectedAsset.owner}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-[10px] text-gray-400">数据规模</p><p className="text-xs font-medium text-gray-700">{selectedAsset.size} · {selectedAsset.records.toLocaleString()} 条</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-[10px] text-gray-400">数据格式</p><p className="text-xs font-medium text-gray-700">{selectedAsset.format}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-[10px] text-gray-400">估值</p><p className="text-xs font-medium text-[#1a365d]">{selectedAsset.valuation.estimatedValue}</p></div>
              </div>
              <div className="card-base">
                <h4 className="text-sm font-semibold text-gray-800 mb-3">估值四维评分</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div><div className="flex items-center justify-between text-xs mb-1"><span className="text-gray-500">稀缺性</span><span className="font-medium">{selectedAsset.valuation.scarcity}/10</span></div><div className="w-full h-1.5 bg-gray-100 rounded-full"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${selectedAsset.valuation.scarcity*10}%` }} /></div></div>
                  <div><div className="flex items-center justify-between text-xs mb-1"><span className="text-gray-500">更新频率</span><span className="font-medium">{selectedAsset.valuation.updateFreq}/10</span></div><div className="w-full h-1.5 bg-gray-100 rounded-full"><div className="h-full bg-green-500 rounded-full" style={{ width: `${selectedAsset.valuation.updateFreq*10}%` }} /></div></div>
                  <div><div className="flex items-center justify-between text-xs mb-1"><span className="text-gray-500">应用价值</span><span className="font-medium">{selectedAsset.valuation.appValue}/10</span></div><div className="w-full h-1.5 bg-gray-100 rounded-full"><div className="h-full bg-amber-500 rounded-full" style={{ width: `${selectedAsset.valuation.appValue*10}%` }} /></div></div>
                  <div><div className="flex items-center justify-between text-xs mb-1"><span className="text-gray-500">行业适配</span><span className="font-medium">{selectedAsset.valuation.industryFit}/10</span></div><div className="w-full h-1.5 bg-gray-100 rounded-full"><div className="h-full bg-purple-500 rounded-full" style={{ width: `${selectedAsset.valuation.industryFit*10}%` }} /></div></div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-700">综合评分</span>
                  <span className="text-lg font-bold text-[#1a365d]">{selectedAsset.valuation.totalScore}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowDetailModal(false)} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">关闭</button>
              {selectedAsset.accessMode !== 'free' && selectedAsset.myStatus === 'none' && (
                <button onClick={() => { setShowDetailModal(false); setShowApplyModal(true); }} className="btn-primary text-sm">{selectedAsset.accessMode === 'paid' ? '立即购买' : '申请授权'}</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
