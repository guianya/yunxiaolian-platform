import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen, Search, Plus, Eye, Download, Users, Building2, Calendar,
  ChevronDown, Award, TrendingUp, Star, Bookmark, Share2, ShieldCheck, X, Handshake, Clock,
  BarChart3, ArrowUpRight, Target, Zap, FileText
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';
import { resourceService } from '@/lib/services';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const mockPatents = [
  { id: 1, name: '一种基于Transformer的图像分割方法及系统', type: 'invention', category: '人工智能', school: '浙江大学', department: '计算机学院', inventor: '陈明, 李华', status: 'authorized', applyDate: '2023-05-12', patentNo: 'ZL202310123456.7', abstract: '本发明提出了一种基于改进Transformer架构的图像分割方法，通过引入多尺度注意力机制，显著提升了分割精度。', value: '高', tags: ['计算机视觉', '深度学习'], views: 1256, intents: 8, isCooperation: true, isFaved: true },
  { id: 2, name: '固态电解质薄膜制备装置及方法', type: 'invention', category: '新能源', school: '清华大学', department: '材料学院', inventor: '李华, 王强', status: 'pending', applyDate: '2024-08-15', patentNo: 'ZL202420987654.3', abstract: '本发明涉及一种固态电解质薄膜的制备装置，采用磁控溅射与化学气相沉积联用技术。', value: '极高', tags: ['固态电池', '纳米材料'], views: 2341, intents: 15, isCooperation: true, isFaved: false },
  { id: 3, name: '农业大棚智能温控系统', type: 'utility', category: '物联网', school: '华中科技大学', department: '电子信息学院', inventor: '王刚', status: 'authorized', applyDate: '2022-11-03', patentNo: 'ZL202211567890.1', abstract: '本实用新型提供了一种基于物联网技术的农业大棚智能温控系统。', value: '中', tags: ['物联网', '智慧农业'], views: 892, intents: 4, isCooperation: false, isFaved: false },
  { id: 4, name: '一种量子密钥分发系统', type: 'invention', category: '量子通信', school: '中国科学技术大学', department: '物理学院', inventor: '张量子, 李光子', status: 'public', applyDate: '2025-01-20', patentNo: 'CN202510012345.6', abstract: '本发明提出了一种基于纠缠光子对的量子密钥分发系统。', value: '极高', tags: ['量子通信', '加密技术'], views: 1876, intents: 12, isCooperation: true, isFaved: true },
  { id: 5, name: '基于联邦学习的隐私计算平台', type: 'invention', category: '人工智能', school: '上海交通大学', department: '人工智能学院', inventor: '赵联邦, 钱安全', status: 'public', applyDate: '2024-06-01', patentNo: 'CN202410567890.2', abstract: '本平台采用联邦学习框架，实现数据不出域的联合建模。', value: '高', tags: ['联邦学习', '隐私计算'], views: 1567, intents: 9, isCooperation: true, isFaved: false },
];

const valueTrend = [
  { month: '1月', new: 8, authorized: 5, transfer: 2 },
  { month: '2月', new: 12, authorized: 6, transfer: 3 },
  { month: '3月', new: 15, authorized: 8, transfer: 4 },
  { month: '4月', new: 10, authorized: 7, transfer: 5 },
  { month: '5月', new: 18, authorized: 10, transfer: 6 },
  { month: '6月', new: 14, authorized: 9, transfer: 4 },
  { month: '7月', new: 20, authorized: 12, transfer: 8 },
];

const categoryPie = [
  { name: '人工智能', value: 28, color: '#1a365d' },
  { name: '新能源', value: 15, color: '#2c5282' },
  { name: '物联网', value: 22, color: '#3182ce' },
  { name: '生物医药', value: 18, color: '#4299e1' },
  { name: '量子通信', value: 8, color: '#63b3ed' },
  { name: '其他', value: 9, color: '#90cdf4' },
];

const stats = { total: 120, authorized: 45, pending: 32, cooperation: 38, revenue: 1250 };

const typeMap: Record<string, { label: string; color: string }> = {
  invention: { label: '发明专利', color: 'bg-blue-50 text-blue-700' },
  utility: { label: '实用新型', color: 'bg-green-50 text-green-700' },
  design: { label: '外观设计', color: 'bg-amber-50 text-amber-700' }
};

const statusMap: Record<string, { label: string; color: string }> = {
  authorized: { label: '已授权', color: 'bg-green-50 text-green-700' },
  pending: { label: '实审中', color: 'bg-amber-50 text-amber-700' },
  public: { label: '已公开', color: 'bg-blue-50 text-blue-700' }
};

const valueColor: Record<string, string> = { '极高': 'text-red-600', '高': 'text-amber-600', '中': 'text-blue-600', '低': 'text-gray-500' };

export default function SchoolPatent() {
  const navigate = useNavigate();
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [favItems, setFavItems] = useState<Set<number>>(new Set([1, 4]));
  const [activeTab, setActiveTab] = useState<'list' | 'analytics' | 'transfer'>('list');
  const [showDetailId, setShowDetailId] = useState<number | null>(null);

  const [patents, setPatents] = useState(mockPatents);

  useEffect(() => {
    resourceService.list('patents').then((rows: any[]) => {
      if (rows.length) setPatents(rows.map((p: any) => ({
        id: p.id, name: p.name, type: p.type, category: p.category, school: p.school,
        department: p.department, inventor: p.inventor, status: p.status,
        applyDate: p.apply_date, patentNo: p.patent_no, abstract: p.abstract,
        value: p.value, tags: p.tags || [], views: p.views, intents: p.intents,
        isCooperation: !!p.is_cooperation, isFaved: false,
      })));
    }).catch(() => {});
  }, []);

  const filtered = patents.filter(p => {
    const mc = filterCategory === 'all' || p.category === filterCategory;
    const ms = filterStatus === 'all' || p.status === filterStatus;
    const msq = !searchQuery || p.name.includes(searchQuery) || p.inventor.includes(searchQuery);
    return mc && ms && msq;
  });

  const toggleFav = (id: number) => {
    setFavItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const detailPatent = showDetailId ? patents.find(p => p.id === showDetailId) : null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1a365d]">校方专利成果展示中心</h1>
          <p className="text-sm text-gray-500 mt-1">集中展示学校专利与科研成果，推动产学研合作转化</p>
        </div>
        <button onClick={() => showToast('登记新专利功能开发中')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />登记新专利</button>
      </div>

      <div className="grid grid-cols-5 gap-3">
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><BookOpen className="w-5 h-5 text-blue-600" /></div>
          <div><p className="text-[11px] text-gray-400">专利总数</p><p className="text-lg font-bold text-gray-800">{stats.total}</p><p className="text-[10px] text-green-500">本年 +20</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><ShieldCheck className="w-5 h-5 text-green-600" /></div>
          <div><p className="text-[11px] text-gray-400">已授权</p><p className="text-lg font-bold text-gray-800">{stats.authorized}</p><p className="text-[10px] text-green-500">占比 38%</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center"><Handshake className="w-5 h-5 text-cyan-600" /></div>
          <div><p className="text-[11px] text-gray-400">开放合作</p><p className="text-lg font-bold text-gray-800">{stats.cooperation}</p><p className="text-[10px] text-green-500">{stats.cooperation} 项待转化</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-purple-600" /></div>
          <div><p className="text-[11px] text-gray-400">转化收入</p><p className="text-lg font-bold text-gray-800">{stats.revenue}万</p><p className="text-[10px] text-green-500">本年累计</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Star className="w-5 h-5 text-amber-600" /></div>
          <div><p className="text-[11px] text-gray-400">高价值专利</p><p className="text-lg font-bold text-gray-800">28</p><p className="text-[10px] text-green-500">评估为极高/高</p></div>
        </div>
      </div>

      <div className="flex items-center gap-6 border-b border-gray-200">
        {[{ key: 'list', label: '专利列表' }, { key: 'analytics', label: '转化分析' }, { key: 'transfer', label: '转化管理' }].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)} className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? 'border-[#1a365d] text-[#1a365d]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>{tab.label}</button>
        ))}
      </div>

      {activeTab === 'list' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="搜索专利名称、发明人、学校..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] focus:ring-1 focus:ring-[#1a365d]" />
            </div>
            <div className="relative">
              <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="appearance-none pl-3 pr-8 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:border-[#1a365d]">
                <option value="all">全部领域</option><option value="人工智能">人工智能</option><option value="新能源">新能源</option><option value="物联网">物联网</option><option value="量子通信">量子通信</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="appearance-none pl-3 pr-8 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:border-[#1a365d]">
                <option value="all">全部状态</option><option value="authorized">已授权</option><option value="pending">实审中</option><option value="public">已公开</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>
            <button onClick={() => showToast('导出专利列表')} className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50"><Download className="w-3.5 h-3.5" />导出</button>
          </div>
          <div className="space-y-3">
            {filtered.map(p => (
              <div key={p.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-semibold text-gray-800">{p.name}</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${typeMap[p.type].color}`}>{typeMap[p.type].label}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusMap[p.status].color}`}>{statusMap[p.status].label}</span>
                      {p.isCooperation && <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-cyan-50 text-cyan-700">开放合作</span>}
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{p.school}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{p.inventor}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{p.applyDate}</span>
                      <span className="font-mono text-gray-400">{p.patentNo}</span>
                    </div>
                  </div>
                  <div className="text-right ml-4 shrink-0">
                    <div className={`text-sm font-bold ${valueColor[p.value]}`}>{p.value}</div>
                    <p className="text-[10px] text-gray-400">价值评估</p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-gray-600 leading-relaxed">{p.abstract}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 flex-wrap">{p.tags.map(t => <span key={t} className="text-[10px] px-2 py-0.5 rounded bg-gray-50 text-gray-500">{t}</span>)}</div>
                  <div className="flex items-center gap-3 text-[11px] text-gray-400">
                    <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{p.views}</span>
                    <span className="flex items-center gap-1"><Handshake className="w-3 h-3" />{p.intents}条意向</span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
                  <button onClick={() => setShowDetailId(p.id)} className="flex-1 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">查看详情</button>
                  {p.isCooperation && <button onClick={() => showToast('合作意向已发送')} className="flex-1 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#1a365d]/90 transition-colors">申请合作</button>}
                  <button onClick={() => toggleFav(p.id)} className={`p-1.5 rounded-lg hover:bg-gray-100 ${favItems.has(p.id) ? 'text-amber-500' : 'text-gray-400 hover:text-amber-500'}`}><Bookmark className={`w-4 h-4 ${favItems.has(p.id) ? 'fill-current' : ''}`} /></button>
                  <button onClick={() => showToast('分享链接已复制')} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-[#1a365d]"><Share2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="card-base">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">专利趋势</h3>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={valueTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 12 }} /><Tooltip />
                  <Line type="monotone" dataKey="new" stroke="#1a365d" strokeWidth={2} name="新申请" />
                  <Line type="monotone" dataKey="authorized" stroke="#16a34a" strokeWidth={2} name="授权" />
                  <Line type="monotone" dataKey="transfer" stroke="#d97706" strokeWidth={2} name="转化" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="card-base">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">专利技术领域分布</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={categoryPie} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {categoryPie.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 mt-2 justify-center">
                {categoryPie.map(d => (<span key={d.name} className="text-[10px] flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: d.color }} />{d.name} {d.value}项</span>))}
              </div>
            </div>
          </div>
          <div className="card-base">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">专利转化成效 TOP5</h3>
            <div className="space-y-2">
              {[{ name: '固态电解质薄膜制备装置', company: '宁德时代', type: '专利许可', revenue: '580万', date: '2024-12' }, { name: '基于Transformer的图像分割', company: '智云科技', type: '技术转让', revenue: '320万', date: '2025-03' }, { name: '量子密钥分发系统', company: '国盾量子', type: '专利许可', revenue: '260万', date: '2024-10' }, { name: '联邦学习隐私计算平台', company: '蚂蚁集团', type: '技术入股', revenue: '180万', date: '2025-01' }, { name: '智慧农业温控系统', company: '大疆农业', type: '专利许可', revenue: '120万', date: '2024-08' }].map((p, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                  <span className="w-5 h-5 rounded-full bg-[#1a365d]/10 text-[#1a365d] text-[10px] font-bold flex items-center justify-center">{i + 1}</span>
                  <span className="flex-1 text-sm text-gray-700">{p.name}</span>
                  <span className="text-xs text-gray-400">{p.company}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">{p.type}</span>
                  <span className="text-xs font-medium text-green-600">{p.revenue}</span>
                  <span className="text-[10px] text-gray-400">{p.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'transfer' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            {[{ label: '许可收入', value: '850万', icon: Zap, color: 'text-blue-600', bg: 'bg-blue-50' }, { label: '转让收入', value: '320万', icon: ArrowUpRight, color: 'text-green-600', bg: 'bg-green-50' }, { label: '技术入股', value: '80万', icon: Target, color: 'text-purple-600', bg: 'bg-purple-50' }].map((s, i) => (
              <div key={i} className="card-base flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${s.bg} flex items-center justify-center`}><s.icon className={`w-6 h-6 ${s.color}`} /></div>
                <div><p className="text-xs text-gray-400">{s.label}</p><p className="text-xl font-bold text-gray-800">{s.value}</p></div>
              </div>
            ))}
          </div>
          <div className="card-base">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">转化流程跟踪</h3>
            <div className="space-y-3">
              {[{ patent: '固态电解质薄膜制备装置', company: '宁德时代', stage: '合同签署', progress: 80, next: '技术交付' }, { patent: '图像分割方法', company: '智云科技', stage: '意向洽谈', progress: 45, next: '价格协商' }, { patent: '隐私计算平台', company: '蚂蚁集团', stage: '尽职调查', progress: 60, next: '合同起草' }].map((t, i) => (
                <div key={i} className="p-3 rounded-xl border border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{t.patent}</p>
                      <p className="text-xs text-gray-400">合作方：{t.company} · 当前阶段：{t.stage}</p>
                    </div>
                    <span className="text-xs font-medium text-[#1a365d]">下一步：{t.next}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#1a365d] rounded-full" style={{ width: `${t.progress}%` }} /></div>
                  <p className="text-[10px] text-gray-400 mt-1">转化进度 {t.progress}%</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {detailPatent && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={() => setShowDetailId(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-[640px] max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">专利详情</h3>
              <button onClick={() => setShowDetailId(null)} className="p-1 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-base font-bold text-gray-800">{detailPatent.name}</h2>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${typeMap[detailPatent.type].color}`}>{typeMap[detailPatent.type].label}</span>
                </div>
                <p className="text-xs text-gray-400 font-mono">{detailPatent.patentNo}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-gray-400 mb-1">发明人</p><p className="font-medium text-gray-700">{detailPatent.inventor}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-gray-400 mb-1">所属学校</p><p className="font-medium text-gray-700">{detailPatent.school}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-gray-400 mb-1">院系</p><p className="font-medium text-gray-700">{detailPatent.department}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-gray-400 mb-1">申请日期</p><p className="font-medium text-gray-700">{detailPatent.applyDate}</p></div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">摘要</p>
                <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-lg">{detailPatent.abstract}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">技术标签</p>
                <div className="flex gap-2 flex-wrap">
                  {detailPatent.tags.map((t: string) => <span key={t} className="text-xs px-2.5 py-1 rounded-full bg-[#1a365d]/5 text-[#1a365d] font-medium">{t}</span>)}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowDetailId(null)} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">关闭</button>
              {detailPatent.isCooperation && <button onClick={() => { setShowDetailId(null); showToast('合作意向已发送'); }} className="btn-primary text-sm">申请合作</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
