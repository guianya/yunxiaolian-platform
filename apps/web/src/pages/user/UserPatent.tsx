import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen, Search, Plus, Eye, Users, Building2, Calendar,
  ChevronDown, Award, TrendingUp, Star, Bookmark, Share2, ShieldCheck, X, Handshake, Clock,
  BarChart3, ArrowUpRight, Target, Zap, FileText, Filter
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';
import { resourceService } from '@/lib/services';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const mockPatents = [
  { id: 1, name: '一种基于Transformer的图像分割方法及系统', type: 'invention', category: '人工智能', school: '浙江大学', department: '计算机学院', inventor: '陈明, 李华', status: 'authorized', applyDate: '2023-05-12', patentNo: 'ZL202310123456.7', abstract: '本发明提出了一种基于改进Transformer架构的图像分割方法，通过引入多尺度注意力机制，显著提升了分割精度。', value: '高', tags: ['计算机视觉', '深度学习'], views: 1256, intents: 8, isCooperation: true, isFaved: true },
  { id: 2, name: '固态电解质薄膜制备装置及方法', type: 'invention', category: '新能源', school: '清华大学', department: '材料学院', inventor: '李华, 王强', status: 'pending', applyDate: '2024-08-15', patentNo: 'ZL202420987654.3', abstract: '本发明涉及一种固态电解质薄膜的制备装置，采用磁控溅射与化学气相沉积联用技术。', value: '极高', tags: ['固态电池', '纳米材料'], views: 2341, intents: 15, isCooperation: true, isFaved: false },
  { id: 3, name: '农业大棚智能温控系统', type: 'utility', category: '物联网', school: '华中科技大学', department: '电子信息学院', inventor: '王刚', status: 'authorized', applyDate: '2022-11-03', patentNo: 'ZL202211567890.1', abstract: '本实用新型提供了一种基于物联网技术的农业大棚智能温控系统。', value: '中', tags: ['物联网', '智慧农业'], views: 892, intents: 4, isCooperation: false, isFaved: false },
  { id: 4, name: '一种量子密钥分发系统', type: 'invention', category: '量子通信', school: '中国科学技术大学', department: '物理学院', inventor: '张量子, 李光子', status: 'public', applyDate: '2025-01-20', patentNo: 'CN202510012345.6', abstract: '本发明提出了一种基于纠缠光子对的量子密钥分发系统。', value: '极高', tags: ['量子通信', '加密技术'], views: 1876, intents: 12, isCooperation: true, isFaved: true },
  { id: 5, name: '基于联邦学习的隐私计算平台', type: 'invention', category: '人工智能', school: '上海交通大学', department: '人工智能学院', inventor: '赵联邦, 钱安全', status: 'public', applyDate: '2024-06-01', patentNo: 'CN202410567890.2', abstract: '本平台采用联邦学习框架，实现数据不出域的联合建模。', value: '高', tags: ['联邦学习', '隐私计算'], views: 1567, intents: 9, isCooperation: true, isFaved: false },
];

const myIntents = [
  { id: 1, patent: '固态电解质薄膜制备装置', school: '清华大学', status: '洽谈中', stage: '价格协商', date: '2025-07-10' },
  { id: 2, patent: '基于Transformer的图像分割', school: '浙江大学', status: '意向确认', stage: '技术评估', date: '2025-07-05' },
];

const categoryPie = [
  { name: '人工智能', value: 28, color: '#1a365d' },
  { name: '新能源', value: 15, color: '#2c5282' },
  { name: '物联网', value: 22, color: '#3182ce' },
  { name: '量子通信', value: 8, color: '#63b3ed' },
  { name: '其他', value: 27, color: '#90cdf4' },
];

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

export default function UserPatent() {
  const navigate = useNavigate();
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [favItems, setFavItems] = useState<Set<number>>(new Set([1, 4]));
  const [activeTab, setActiveTab] = useState<'list' | 'my_intents' | 'analytics'>('list');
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
          <p className="text-sm text-gray-500 mt-1">浏览高校专利成果、评估技术价值、寻找合作转化机会</p>
        </div>
        <button onClick={() => showToast('发布技术需求功能开发中')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> 发布技术需求</button>
      </div>

      <div className="grid grid-cols-5 gap-3">
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><BookOpen className="w-5 h-5 text-blue-600" /></div>
          <div><p className="text-[11px] text-gray-400">专利总数</p><p className="text-lg font-bold text-gray-800">120</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><ShieldCheck className="w-5 h-5 text-green-600" /></div>
          <div><p className="text-[11px] text-gray-400">已授权</p><p className="text-lg font-bold text-gray-800">45</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center"><Handshake className="w-5 h-5 text-cyan-600" /></div>
          <div><p className="text-[11px] text-gray-400">开放合作</p><p className="text-lg font-bold text-gray-800">38</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><Bookmark className="w-5 h-5 text-purple-600" /></div>
          <div><p className="text-[11px] text-gray-400">我的收藏</p><p className="text-lg font-bold text-gray-800">{favItems.size}</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Target className="w-5 h-5 text-amber-600" /></div>
          <div><p className="text-[11px] text-gray-400">我的意向</p><p className="text-lg font-bold text-gray-800">{myIntents.length}</p></div>
        </div>
      </div>

      <div className="flex items-center gap-6 border-b border-gray-200">
        {[{ key: 'list', label: '专利列表' }, { key: 'my_intents', label: '我的意向' }, { key: 'analytics', label: '技术趋势' }].map(tab => (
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
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'my_intents' && (
        <div className="space-y-4">
          <div className="space-y-3">
            {myIntents.map(i => (
              <div key={i.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{i.patent}</h3>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{i.school}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{i.date}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">{i.status}</span>
                    <p className="text-[10px] text-gray-400 mt-1">当前：{i.stage}</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
                  <button onClick={() => showToast('查看进展')} className="flex-1 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">查看进展</button>
                  <button onClick={() => showToast('联系学校')} className="flex-1 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#1a365d]/90 transition-colors">联系学校</button>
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
            <div className="card-base">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">高价值专利推荐</h3>
              <div className="space-y-3 mt-4">
                {[{ name: '固态电解质薄膜制备', school: '清华大学', value: '极高', reason: '与您的技术需求高度匹配' }, { name: '量子密钥分发系统', school: '中科大', value: '极高', reason: '您关注的量子通信领域' }, { name: '联邦学习隐私计算', school: '上海交大', value: '高', reason: '与您的AI业务方向契合' }].map((p, i) => (
                  <div key={i} className="p-3 rounded-xl border border-gray-100 hover:bg-gray-50">
                    <div className="flex items-center justify-between"><span className="text-sm font-medium text-gray-800">{p.name}</span><span className={`text-xs font-bold ${p.value === '极高' ? 'text-red-600' : 'text-amber-600'}`}>{p.value}</span></div>
                    <p className="text-xs text-gray-400">{p.school} · {p.reason}</p>
                  </div>
                ))}
              </div>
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
