import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FlaskConical, Search, Plus, Eye, Users, Building2, Award,
  Bookmark, CheckCircle, Microscope, Layers, Target, Zap,
  TrendingUp, FileText, Handshake, Clock
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';
import { resourceService } from '@/lib/services';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const statusMap: Record<string, { label: string; color: string }> = {
  recruiting: { label: '招募合作', color: 'bg-blue-50 text-blue-700' },
  in_progress: { label: '进行中', color: 'bg-green-50 text-green-700' }
};

const budgetData = [
  { name: '人工智能', projects: 28, budget: 3200 },
  { name: '新能源', projects: 18, budget: 2800 },
  { name: '生物医药', projects: 15, budget: 2100 },
  { name: '物联网', projects: 22, budget: 1800 },
  { name: '新材料', projects: 12, budget: 1900 },
];

export default function UserResearch() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'projects' | 'patents' | 'equipment' | 'my_needs' | 'analytics'>('projects');
  const [favItems, setFavItems] = useState<Set<number>>(new Set([1, 3]));
  const [showCooperateModal, setShowCooperateModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);

  const mockProjects = [
    { id: 1, title: '基于深度学习的工业缺陷检测系统', category: '人工智能', school: '浙江大学', team: '智能视觉实验室', leader: '陈教授', budget: '80万', progress: 65, status: 'recruiting', startDate: '2025-03', endDate: '2026-03', partners: 3, outputs: '论文2篇 / 专利1项', tags: ['计算机视觉', '深度学习'] },
    { id: 2, title: '新型固态电池材料研发', category: '新能源', school: '清华大学', team: '能源材料实验室', leader: '李教授', budget: '200万', progress: 30, status: 'recruiting', startDate: '2025-01', endDate: '2027-12', partners: 2, outputs: '专利2项', tags: ['固态电池', '纳米材料'] },
    { id: 3, title: '5G+AIoT智慧农业平台', category: '物联网', school: '华中科技大学', team: '物联网实验室', leader: '王教授', budget: '120万', progress: 85, status: 'in_progress', startDate: '2024-09', endDate: '2025-09', partners: 5, outputs: '软著3项 / 专利1项', tags: ['5G', '物联网'] },
  ];

  const mockPatents = [
    { id: 1, name: '一种基于Transformer的图像分割方法', type: '发明专利', school: '浙江大学', inventor: '陈明', status: '已授权', value: '高', tags: ['AI', '图像处理'], intents: 8 },
    { id: 2, name: '固态电解质薄膜制备装置', type: '实用新型', school: '清华大学', inventor: '李华', status: '实审中', value: '极高', tags: ['新能源', '材料'], intents: 15 },
  ];

  const mockEquipment = [
    { id: 1, name: '高分辨透射电子显微镜', model: 'TEM-F30', lab: '材料分析中心', school: '浙江大学', status: 'available', price: '2000元/小时', specs: ['分辨率0.1nm', '加速电压300kV'], bookings: 156 },
    { id: 2, name: '深度学习计算集群', model: 'NVIDIA DGX-A100', lab: 'AI计算中心', school: '清华大学', status: 'available', price: '500元/小时', specs: ['8x A100 GPU', '1TB内存'], bookings: 342 },
  ];

  const mockMyNeeds = [
    { id: 1, title: '智能制造视觉检测算法优化', category: '人工智能', budget: '50-80万', deadline: '2025-09-30', status: 'published', responses: 5, views: 245 },
    { id: 2, title: '固态电池中试线技术攻关', category: '新能源', budget: '200-500万', deadline: '2025-12-31', status: 'published', responses: 3, views: 189 },
  ];

  const [projects, setProjects] = useState(mockProjects);
  const [patents, setPatents] = useState(mockPatents);
  const [equipment, setEquipment] = useState(mockEquipment);
  const [myNeeds, setMyNeeds] = useState(mockMyNeeds);

  useEffect(() => {
    resourceService.list('research').then((rows: any[]) => {
      if (rows.length) setProjects(rows.map((p: any) => ({
        id: p.id, title: p.title, category: p.category, school: p.school, team: p.team,
        leader: p.leader, budget: p.budget, progress: p.progress, status: p.status,
        startDate: p.start_date, endDate: p.end_date, partners: p.partners,
        outputs: p.outputs, tags: p.tags || [],
      })));
    }).catch(() => {});
    resourceService.list('patents').then((rows: any[]) => {
      if (rows.length) setPatents(rows.map((p: any) => ({
        id: p.id, name: p.name,
        type: ({ invention: '发明专利', utility: '实用新型', design: '外观设计' } as Record<string, string>)[p.type] || p.type,
        school: p.school, inventor: p.inventor,
        status: ({ authorized: '已授权', pending: '实审中', public: '已公开' } as Record<string, string>)[p.status] || p.status,
        value: p.value, tags: p.tags || [], intents: p.intents,
      })));
    }).catch(() => {});
    resourceService.list('equipment').then((rows: any[]) => {
      if (rows.length) setEquipment(rows.map((e: any) => ({
        id: e.id, name: e.name, model: e.model, lab: e.lab, school: e.school || '',
        status: e.status, price: e.price, specs: e.specs || [], bookings: e.bookings,
      })));
    }).catch(() => {});
  }, []);

  const toggleFav = (id: number) => {
    setFavItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1a365d]">科研合作供需中心</h1>
          <p className="text-sm text-gray-500 mt-1">发现科研项目、对接专利成果、预约实验设备、发布技术需求</p>
        </div>
        <button onClick={() => showToast('发布合作需求功能开发中')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> 发布技术需求</button>
      </div>

      <div className="grid grid-cols-5 gap-3">
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><FlaskConical className="w-5 h-5 text-blue-600" /></div>
          <div><p className="text-[11px] text-gray-400">招募中项目</p><p className="text-lg font-bold text-gray-800">86</p><p className="text-[10px] text-green-500">本周 +5</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Award className="w-5 h-5 text-amber-600" /></div>
          <div><p className="text-[11px] text-gray-400">可合作专利</p><p className="text-lg font-bold text-gray-800">156</p><p className="text-[10px] text-green-500">本周 +12</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><Microscope className="w-5 h-5 text-purple-600" /></div>
          <div><p className="text-[11px] text-gray-400">可预约设备</p><p className="text-lg font-bold text-gray-800">42</p><p className="text-[10px] text-green-500">本周 +3</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div>
          <div><p className="text-[11px] text-gray-400">我的合作</p><p className="text-lg font-bold text-gray-800">3</p><p className="text-[10px] text-gray-400">进行中</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center"><Target className="w-5 h-5 text-cyan-600" /></div>
          <div><p className="text-[11px] text-gray-400">我的需求</p><p className="text-lg font-bold text-gray-800">2</p><p className="text-[10px] text-amber-500">待对接</p></div>
        </div>
      </div>

      <div className="flex items-center gap-6 border-b border-gray-200">
        {[{ key: 'projects', label: '科研项目' }, { key: 'patents', label: '专利成果' }, { key: 'equipment', label: '实验设备' }, { key: 'my_needs', label: '我的技术需求' }, { key: 'analytics', label: '合作分析' }].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)} className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? 'border-[#1a365d] text-[#1a365d]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>{tab.label}</button>
        ))}
      </div>

      {activeTab === 'projects' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="搜索项目名称、学校..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] focus:ring-1 focus:ring-[#1a365d]" />
            </div>
          </div>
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
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{p.school}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{p.team}</span>
                      <span className="flex items-center gap-1"><Award className="w-3 h-3" />{p.leader}</span>
                      <span className="text-amber-600 font-medium">{p.budget}</span>
                    </div>
                  </div>
                  <button onClick={() => toggleFav(p.id)} className={`p-2 rounded-lg hover:bg-gray-50 transition-colors ${favItems.has(p.id) ? 'text-amber-500' : 'text-gray-300'}`}>
                    <Bookmark className={`w-4 h-4 ${favItems.has(p.id) ? 'fill-current' : ''}`} />
                  </button>
                </div>
                <div className="mt-3">
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#1a365d] rounded-full transition-all" style={{ width: `${p.progress}%` }} /></div>
                  <div className="flex justify-between mt-1"><span className="text-[10px] text-gray-400">项目进度 {p.progress}%</span><span className="text-[10px] text-gray-400">{p.startDate} 至 {p.endDate}</span></div>
                </div>
                <div className="mt-3 flex items-center gap-1.5 flex-wrap">{p.tags.map(t => <span key={t} className="text-[10px] px-2 py-0.5 rounded bg-gray-50 text-gray-500">{t}</span>)}</div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
                  <button onClick={() => { setSelectedProject(p); setShowCooperateModal(true); }} className="flex-1 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#1a365d]/90 transition-colors">申请合作</button>
                  <button onClick={() => showToast('查看详情')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">查看详情</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'patents' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="搜索专利名称、发明人..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] focus:ring-1 focus:ring-[#1a365d]" />
            </div>
          </div>
          <div className="space-y-3">
            {patents.map(p => (
              <div key={p.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{p.name}</h3>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{p.school}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{p.inventor}</span>
                      <span className={`text-xs font-medium ${p.value === '极高' ? 'text-red-600' : p.value === '高' ? 'text-amber-600' : 'text-blue-600'}`}>价值: {p.value}</span>
                    </div>
                  </div>
                  <button onClick={() => toggleFav(p.id)} className={`p-2 rounded-lg hover:bg-gray-50 transition-colors ${favItems.has(p.id) ? 'text-amber-500' : 'text-gray-300'}`}>
                    <Bookmark className={`w-4 h-4 ${favItems.has(p.id) ? 'fill-current' : ''}`} />
                  </button>
                </div>
                <div className="mt-3 flex items-center gap-1.5 flex-wrap">{p.tags.map(t => <span key={t} className="text-[10px] px-2 py-0.5 rounded bg-gray-50 text-gray-500">{t}</span>)}</div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
                  <button onClick={() => showToast('合作意向已发送')} className="flex-1 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#1a365d]/90 transition-colors">申请合作</button>
                  <button onClick={() => showToast('查看详情')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">查看详情</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'equipment' && (
        <div className="grid grid-cols-2 gap-4">
          {equipment.map(e => (
            <div key={e.id} className="card-base hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center"><Microscope className="w-6 h-6 text-purple-600" /></div>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-green-50 text-green-700">可预约</span>
              </div>
              <h3 className="font-semibold text-gray-800 mt-3">{e.name}</h3>
              <p className="text-xs text-gray-400 mt-1">{e.model}</p>
              <p className="text-xs text-gray-500 mt-1">{e.lab} · {e.school}</p>
              <div className="mt-3 space-y-1">{e.specs.map(s => <div key={s} className="flex items-center gap-1.5 text-[11px] text-gray-500"><Layers className="w-3 h-3 text-gray-400" />{s}</div>)}</div>
              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                <div><span className="text-xs font-medium text-gray-600">{e.price}</span><p className="text-[10px] text-gray-400">已预约 {e.bookings} 次</p></div>
                <button onClick={() => showToast('预约申请已提交')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">预约使用</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'my_needs' && (
        <div className="space-y-4">
          <div className="space-y-3">
            {myNeeds.map(n => (
              <div key={n.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-800">{n.title}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">{n.status === 'published' ? '已发布' : '草稿'}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Target className="w-3 h-3" />{n.category}</span>
                      <span className="flex items-center gap-1 text-amber-600 font-medium"><Award className="w-3 h-3" />{n.budget}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />截止 {n.deadline}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-[11px] text-gray-400">
                    <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{n.views} 次浏览</span>
                    <span className="flex items-center gap-1"><Handshake className="w-3 h-3" />{n.responses} 个响应</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => showToast('查看响应')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">查看响应</button>
                    <button onClick={() => showToast('编辑需求')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#1a365d]/90 transition-colors">编辑</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-4">
          <div className="card-base">
            <h3 className="text-sm font-semibold text-gray-800 mb-4">各技术领域科研投入与项目数</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={budgetData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 12 }} /><Tooltip />
                <Bar dataKey="projects" fill="#1a365d" name="项目数" radius={[4, 4, 0, 0]} />
                <Bar dataKey="budget" fill="#16a34a" name="预算（万）" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="card-base">
              <h3 className="text-sm font-semibold text-gray-800 mb-3">我的科研合作成效</h3>
              <div className="space-y-3">
                {[{ label: '参与项目数', value: '3', change: '+1' }, { label: '投入研发经费', value: '580万', change: '+120万' }, { label: '获得专利授权', value: '2项', change: '本年获得' }, { label: '联合发表论文', value: '5篇', change: '+2篇' }].map((s, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
                    <span className="text-sm text-gray-600">{s.label}</span>
                    <div className="text-right"><span className="text-sm font-bold text-gray-800">{s.value}</span><span className="text-[10px] text-green-500 ml-2">{s.change}</span></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card-base">
              <h3 className="text-sm font-semibold text-gray-800 mb-3">推荐合作方向</h3>
              <div className="space-y-3">
                {[{ direction: '人工智能+制造业', match: '92%', desc: '基于您的人才招聘需求匹配' }, { direction: '新能源材料', match: '85%', desc: '基于您的技术需求匹配' }, { direction: '物联网平台', match: '78%', desc: '基于您的设备预约记录匹配' }].map((r, i) => (
                  <div key={i} className="p-3 rounded-xl border border-gray-100 hover:bg-gray-50">
                    <div className="flex items-center justify-between"><span className="text-sm font-medium text-gray-800">{r.direction}</span><span className="text-xs font-bold text-[#1a365d]">{r.match}</span></div>
                    <p className="text-xs text-gray-400 mt-1">{r.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showCooperateModal && selectedProject && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={() => setShowCooperateModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[520px]" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100"><h3 className="text-lg font-semibold text-gray-800">申请科研合作</h3></div>
            <div className="p-6 space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-700">{selectedProject.title}</p>
                <p className="text-xs text-gray-400 mt-1">{selectedProject.school} · {selectedProject.team} · 预算 {selectedProject.budget}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">合作方式</label>
                <select className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:border-[#1a365d]"><option>资金投入</option><option>技术联合研发</option><option>设备共享</option><option>人才培养</option></select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">合作意向说明</label>
                <textarea rows={4} placeholder="请描述您的合作意向、企业优势、期望成果..." className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] resize-none" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowCooperateModal(false)} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={() => { setShowCooperateModal(false); showToast('合作申请已提交'); }} className="btn-primary text-sm">提交申请</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
