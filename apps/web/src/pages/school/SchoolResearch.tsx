import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FlaskConical, Search, Plus, Eye, Users, Building2, Award, CheckCircle,
  Bookmark, ChevronDown, BarChart3, TrendingUp, Clock, Target,
  Microscope, Layers, FileText, ArrowUpRight, Zap, Handshake
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';
import { resourceService } from '@/lib/services';
import { matchService } from '@/lib/match';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const categoryData = [
  { name: '人工智能', projects: 28, patents: 45, budget: 3200 },
  { name: '新能源', projects: 18, patents: 32, budget: 2800 },
  { name: '生物医药', projects: 15, patents: 28, budget: 2100 },
  { name: '物联网', projects: 22, patents: 35, budget: 1800 },
  { name: '量子通信', projects: 8, patents: 12, budget: 1500 },
  { name: '新材料', projects: 12, patents: 22, budget: 1900 },
];

const trendData = [
  { month: '1月', projects: 5, budget: 420 },
  { month: '2月', projects: 7, budget: 580 },
  { month: '3月', projects: 8, budget: 720 },
  { month: '4月', projects: 12, budget: 960 },
  { month: '5月', projects: 10, budget: 840 },
  { month: '6月', projects: 15, budget: 1280 },
  { month: '7月', projects: 18, budget: 1560 },
];

const statusMap: Record<string, { label: string; color: string }> = {
  recruiting: { label: '招募合作', color: 'bg-blue-50 text-blue-700' },
  in_progress: { label: '进行中', color: 'bg-green-50 text-green-700' },
  completed: { label: '已结题', color: 'bg-gray-50 text-gray-500' },
};

export default function SchoolResearch() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'projects' | 'patents' | 'equipment' | 'needs' | 'analytics'>('projects');
  const [showProjectModal, setShowProjectModal] = useState(false);

  const mockProjects = [
    { id: 1, title: '基于深度学习的工业缺陷检测系统', category: '人工智能', leader: '陈教授', team: '智能视觉实验室', budget: '80万', progress: 65, status: 'recruiting', startDate: '2025-03', endDate: '2026-03', partners: 3, outputs: '论文2篇 / 专利1项', tags: ['计算机视觉', '深度学习'] },
    { id: 2, title: '新型固态电池材料研发', category: '新能源', leader: '李教授', team: '能源材料实验室', budget: '200万', progress: 30, status: 'recruiting', startDate: '2025-01', endDate: '2027-12', partners: 2, outputs: '专利2项', tags: ['固态电池', '纳米材料'] },
    { id: 3, title: '5G+AIoT智慧农业平台', category: '物联网', leader: '王教授', team: '物联网实验室', budget: '120万', progress: 85, status: 'in_progress', startDate: '2024-09', endDate: '2025-09', partners: 5, outputs: '软著3项 / 专利1项', tags: ['5G', '物联网'] },
  ];

  const mockPatents = [
    { id: 1, name: '一种基于Transformer的图像分割方法', type: '发明专利', inventor: '陈明', status: '已授权', applyDate: '2023-05', value: '高', tags: ['AI', '图像处理'], intents: 8 },
    { id: 2, name: '固态电解质薄膜制备装置', type: '实用新型', inventor: '李华', status: '实审中', applyDate: '2024-08', value: '极高', tags: ['新能源', '材料'], intents: 15 },
    { id: 3, name: '量子密钥分发方法', type: '发明专利', inventor: '张量子', status: '已授权', applyDate: '2022-11', value: '极高', tags: ['量子通信', '加密'], intents: 12 },
  ];

  const mockEquipment = [
    { id: 1, name: '高分辨透射电子显微镜', model: 'TEM-F30', lab: '材料分析中心', status: 'available', price: '2000元/小时', specs: ['分辨率0.1nm', '加速电压300kV'], bookings: 156 },
    { id: 2, name: '深度学习计算集群', model: 'NVIDIA DGX-A100', lab: 'AI计算中心', status: 'available', price: '500元/小时', specs: ['8x A100 GPU', '1TB内存'], bookings: 342 },
    { id: 3, name: '质谱联用仪', model: 'LC-MS/MS', lab: '化学分析中心', status: 'busy', price: '800元/小时', specs: ['分辨率>100k', '质量精度<1ppm'], bookings: 89 },
  ];

  const mockEnterpriseNeeds = [
    { id: 1, title: '智能制造视觉检测算法优化', company: '智云科技有限公司', industry: '智能制造', budget: '50-80万', deadline: '2025-09-30', status: 'recruiting', tags: ['计算机视觉', '边缘计算'], views: 245 },
    { id: 2, title: '固态电池中试线技术攻关', company: '宁德时代', industry: '新能源', budget: '200-500万', deadline: '2025-12-31', status: 'recruiting', tags: ['固态电池', '中试工艺'], views: 189 },
  ];

  const [projects, setProjects] = useState(mockProjects);
  const [patents, setPatents] = useState(mockPatents);
  const [equipment, setEquipment] = useState(mockEquipment);
  const [enterpriseNeeds, setEnterpriseNeeds] = useState(mockEnterpriseNeeds);

  useEffect(() => {
    resourceService.list('research').then((rows: any[]) => {
      if (rows.length) setProjects(rows.map((p: any) => ({
        id: p.id, title: p.title, category: p.category, leader: p.leader, team: p.team,
        budget: p.budget, progress: p.progress, status: p.status,
        startDate: p.start_date, endDate: p.end_date, partners: p.partners,
        outputs: p.outputs, tags: p.tags || [],
      })));
    }).catch(() => {});
    resourceService.list('patents').then((rows: any[]) => {
      if (rows.length) setPatents(rows.map((p: any) => ({
        id: p.id, name: p.name,
        type: ({ invention: '发明专利', utility: '实用新型', design: '外观设计' } as Record<string, string>)[p.type] || p.type,
        inventor: p.inventor,
        status: ({ authorized: '已授权', pending: '实审中', public: '已公开' } as Record<string, string>)[p.status] || p.status,
        applyDate: p.apply_date, value: p.value, tags: p.tags || [], intents: p.intents,
      })));
    }).catch(() => {});
    resourceService.list('equipment').then((rows: any[]) => {
      if (rows.length) setEquipment(rows.map((e: any) => ({
        id: e.id, name: e.name, model: e.model, lab: e.lab, status: e.status,
        price: e.price, specs: e.specs || [], bookings: e.bookings,
      })));
    }).catch(() => {});
    matchService.listDemands('enterprise').then((rows: any[]) => {
      if (rows.length) setEnterpriseNeeds(rows.map((d: any) => ({
        id: d.id, title: d.title, company: d.org, industry: d.orgType || '',
        budget: d.budget, deadline: d.deadline, status: d.status, tags: d.tags || [], views: d.views,
      })));
    }).catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1a365d]">科研合作供需中心</h1>
          <p className="text-sm text-gray-500 mt-1">科研项目管理、专利成果转化、实验设备共享、企业技术需求对接</p>
        </div>
        <button onClick={() => setShowProjectModal(true)} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />发布项目</button>
      </div>

      <div className="grid grid-cols-5 gap-3">
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><FlaskConical className="w-5 h-5 text-blue-600" /></div>
          <div><p className="text-[11px] text-gray-400">在研项目</p><p className="text-lg font-bold text-gray-800">86</p><p className="text-[10px] text-green-500">招募中 12</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Award className="w-5 h-5 text-amber-600" /></div>
          <div><p className="text-[11px] text-gray-400">可转化专利</p><p className="text-lg font-bold text-gray-800">156</p><p className="text-[10px] text-green-500">本周 +12</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><Microscope className="w-5 h-5 text-purple-600" /></div>
          <div><p className="text-[11px] text-gray-400">共享设备</p><p className="text-lg font-bold text-gray-800">42</p><p className="text-[10px] text-green-500">可预约 38</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><Handshake className="w-5 h-5 text-green-600" /></div>
          <div><p className="text-[11px] text-gray-400">企业需求</p><p className="text-lg font-bold text-gray-800">24</p><p className="text-[10px] text-amber-500">待对接 8</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-cyan-600" /></div>
          <div><p className="text-[11px] text-gray-400">本年科研经费</p><p className="text-lg font-bold text-gray-800">1.2亿</p><p className="text-[10px] text-green-500">同比 +18%</p></div>
        </div>
      </div>

      <div className="flex items-center gap-6 border-b border-gray-200">
        {[{ key: 'projects', label: '科研项目' }, { key: 'patents', label: '专利成果' }, { key: 'equipment', label: '实验设备' }, { key: 'needs', label: '企业技术需求' }, { key: 'analytics', label: '科研数据分析' }].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)} className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? 'border-[#1a365d] text-[#1a365d]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>{tab.label}</button>
        ))}
      </div>

      {activeTab === 'projects' && (
        <div className="space-y-4">
          <div className="space-y-3">
            {projects.map(p => (
              <div key={p.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-800">{p.title}</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusMap[p.status].color}`}>{statusMap[p.status].label}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-50 text-purple-700">{p.category}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{p.leader} · {p.team}</span>
                      <span className="flex items-center gap-1 text-amber-600 font-medium"><Award className="w-3 h-3" />{p.budget}</span>
                      <span className="flex items-center gap-1"><Handshake className="w-3 h-3" />{p.partners} 家合作方</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#1a365d] rounded-full transition-all" style={{ width: `${p.progress}%` }} /></div>
                  <div className="flex justify-between mt-1"><span className="text-[10px] text-gray-400">项目进度 {p.progress}%</span><span className="text-[10px] text-gray-400">{p.startDate} 至 {p.endDate}</span></div>
                </div>
                <div className="mt-3 flex items-center gap-1.5 flex-wrap">{p.tags.map(t => <span key={t} className="text-[10px] px-2 py-0.5 rounded bg-gray-50 text-gray-500">{t}</span>)}</div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[11px] text-gray-500">已有成果：{p.outputs}</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => showToast('查看详情')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">查看详情</button>
                    <button onClick={() => showToast('申请合作')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#1a365d]/90 transition-colors">申请合作</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'patents' && (
        <div className="space-y-4">
          <div className="space-y-3">
            {patents.map(p => (
              <div key={p.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{p.name}</h3>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Award className="w-3 h-3" />{p.type}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{p.inventor}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{p.applyDate}</span>
                      <span className={`text-xs font-medium ${p.value === '极高' ? 'text-red-600' : p.value === '高' ? 'text-amber-600' : 'text-blue-600'}`}>价值：{p.value}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1.5 flex-wrap">{p.tags.map(t => <span key={t} className="text-[10px] px-2 py-0.5 rounded bg-gray-50 text-gray-500">{t}</span>)}</div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[11px] text-gray-500 flex items-center gap-1"><Handshake className="w-3 h-3" />{p.intents} 条合作意向</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => showToast('查看详情')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">查看详情</button>
                    <button onClick={() => showToast('申请合作')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#1a365d]/90 transition-colors">申请合作</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'equipment' && (
        <div className="grid grid-cols-3 gap-4">
          {equipment.map(e => (
            <div key={e.id} className="card-base hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center"><Microscope className="w-6 h-6 text-purple-600" /></div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${e.status === 'available' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>{e.status === 'available' ? '可预约' : '使用中'}</span>
              </div>
              <h3 className="font-semibold text-gray-800 mt-3">{e.name}</h3>
              <p className="text-xs text-gray-400 mt-1">{e.model}</p>
              <p className="text-xs text-gray-500 mt-1">{e.lab}</p>
              <div className="mt-3 space-y-1">{e.specs.map(s => <div key={s} className="flex items-center gap-1.5 text-[11px] text-gray-500"><Layers className="w-3 h-3 text-gray-400" />{s}</div>)}</div>
              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                <div><span className="text-xs font-medium text-gray-600">{e.price}</span><p className="text-[10px] text-gray-400">已预约 {e.bookings} 次</p></div>
                <button onClick={() => showToast('预约申请已提交')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">预约</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'needs' && (
        <div className="space-y-4">
          <div className="space-y-3">
            {enterpriseNeeds.map(n => (
              <div key={n.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-800">{n.title}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">{n.status === 'recruiting' ? '招募中' : '已对接'}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{n.company}</span>
                      <span className="flex items-center gap-1"><Target className="w-3 h-3" />{n.industry}</span>
                      <span className="flex items-center gap-1 text-amber-600 font-medium"><Award className="w-3 h-3" />{n.budget}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1.5 flex-wrap">{n.tags.map(t => <span key={t} className="text-[10px] px-2 py-0.5 rounded bg-gray-50 text-gray-500">{t}</span>)}</div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[11px] text-gray-500 flex items-center gap-1"><Eye className="w-3 h-3" />{n.views} 次浏览 · 截止 {n.deadline}</span>
                  <button onClick={() => showToast('对接意向已发送')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#1a365d]/90 transition-colors">对接需求</button>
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
              <h3 className="text-sm font-semibold text-gray-800 mb-4">科研经费趋势（万元）</h3>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 12 }} /><Tooltip />
                  <Line type="monotone" dataKey="budget" stroke="#1a365d" strokeWidth={2} name="经费" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="card-base">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">各领域科研投入分布</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 12 }} /><Tooltip />
                  <Bar dataKey="projects" fill="#1a365d" name="项目数" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="patents" fill="#16a34a" name="专利数" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card-base">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">校企科研合作成效</h3>
            <div className="grid grid-cols-4 gap-4">
              {[{ label: '横向课题数', value: '86', change: '+12' }, { label: '到账经费（万）', value: '12,580', change: '+18%' }, { label: '成果转化收入（万）', value: '3,260', change: '+25%' }, { label: '联合实验室', value: '15', change: '+3' }].map((s, i) => (
                <div key={i} className="text-center p-3 rounded-xl bg-gray-50">
                  <p className="text-2xl font-bold text-[#1a365d]">{s.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{s.label}</p>
                  <p className="text-[10px] text-green-500 mt-0.5">{s.change}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showProjectModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={() => setShowProjectModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[520px]" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100"><h3 className="text-lg font-semibold text-gray-800">发布科研项目</h3></div>
            <div className="p-6 space-y-4">
              <div><label className="text-sm font-medium text-gray-700">项目名称</label><input type="text" placeholder="请输入项目名称" className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-sm font-medium text-gray-700">所属领域</label><select className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white"><option>人工智能</option><option>新能源</option><option>生物医药</option><option>物联网</option></select></div>
                <div><label className="text-sm font-medium text-gray-700">预算（万元）</label><input type="text" placeholder="如：80" className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" /></div>
              </div>
              <div><label className="text-sm font-medium text-gray-700">项目简介</label><textarea rows={3} placeholder="请输入项目简介和合作需求..." className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] resize-none" /></div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowProjectModal(false)} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={() => { setShowProjectModal(false); showToast('项目发布成功'); }} className="btn-primary text-sm">发布项目</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
