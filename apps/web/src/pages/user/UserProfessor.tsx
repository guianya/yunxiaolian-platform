import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserCog, Search, Plus, Eye, Users, Building2, GraduationCap,
  Award, Calendar, Star, BookOpen, Briefcase, Mail, ChevronDown,
  Bookmark, CheckCircle, Target, School, TrendingUp, Clock, FileText
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';
import { resourceService } from '@/lib/services';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const typeMap: Record<string, { label: string; color: string }> = {
  full_time: { label: '全职', color: 'bg-blue-50 text-blue-700' },
  part_time: { label: '兼职', color: 'bg-green-50 text-green-700' },
  visiting: { label: '客座', color: 'bg-amber-50 text-amber-700' }
};

const courseData = [
  { month: '3月', courses: 8, students: 320 },
  { month: '4月', courses: 12, students: 480 },
  { month: '5月', courses: 15, students: 560 },
  { month: '6月', courses: 18, students: 640 },
  { month: '7月', courses: 14, students: 420 },
];

export default function UserProfessor() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'professors' | 'needs' | 'my_apply' | 'analytics'>('professors');
  const [favItems, setFavItems] = useState<Set<number>>(new Set([2]));
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedNeed, setSelectedNeed] = useState<any>(null);

  const mockProfessors = [
    { id: 1, name: '张建国', title: '高级工程师', company: '华为技术有限公司', industry: '通信技术', field: '5G/6G通信', experience: '15年', education: '博士', status: 'appointed', courses: ['移动通信原理'], achievements: ['主导3项国际标准制定'], school: '浙江大学', hireDate: '2023-09' },
    { id: 2, name: '李慧敏', title: '技术总监', company: '阿里巴巴达摩院', industry: '人工智能', field: '大模型/NLP', experience: '12年', education: '博士', status: 'appointed', courses: ['自然语言处理'], achievements: ['ACL论文10篇'], school: '清华大学', hireDate: '2024-03' },
    { id: 3, name: '王志强', title: '首席科学家', company: '宁德时代', industry: '新能源', field: '固态电池', experience: '18年', education: '博士', status: 'appointed', courses: ['电化学储能'], achievements: ['发明专利50+项'], school: '华中科技大学', hireDate: '2023-06' },
  ];

  const mockNeeds = [
    { id: 1, school: '浙江大学', department: '计算机学院', course: '大模型技术与应用', type: 'part_time', requirements: '具有大模型研发经验，发表过顶会论文', deadline: '2025-08-30', status: 'recruiting' },
    { id: 2, school: '清华大学', department: '材料学院', course: '新能源材料', type: 'visiting', requirements: '固态电池领域5年以上研发经验', deadline: '2025-09-15', status: 'recruiting' },
  ];

  const myApplications = [
    { id: 1, course: '大模型技术与应用', school: '浙江大学', type: '兼职', status: '审核中', date: '2025-07-10' },
    { id: 2, course: '智能制造系统', school: '华中科技大学', type: '客座', status: '已通过', date: '2025-06-20' },
  ];

  const [professors, setProfessors] = useState(mockProfessors);
  const [needs, setNeeds] = useState(mockNeeds);

  useEffect(() => {
    resourceService.list('professors').then((rows: any[]) => {
      if (rows.length) setProfessors(rows.map((p: any) => ({
        id: p.id, name: p.name, title: p.title, company: p.company, industry: p.industry,
        field: p.field, experience: p.experience, education: p.education,
        status: p.status === 'active' ? 'appointed' : p.status,
        courses: p.courses || [], achievements: p.achievements || [],
        school: p.school, hireDate: p.hire_date,
      })));
    }).catch(() => {});
    resourceService.list('professor-needs').then((rows: any[]) => {
      if (rows.length) setNeeds(rows.map((n: any) => ({
        id: n.id, school: n.school, department: n.department, course: n.course,
        type: n.type, requirements: n.requirements, deadline: n.deadline, status: n.status,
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
          <h1 className="text-xl font-bold text-[#1a365d]">产业教授聘任中心</h1>
          <p className="text-sm text-gray-500 mt-1">发现聘任机会、对接校企教学合作、申请产业教授</p>
        </div>
        <button onClick={() => showToast('申请产业教授功能开发中')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> 申请产业教授</button>
      </div>

      <div className="grid grid-cols-5 gap-3">
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><UserCog className="w-5 h-5 text-blue-600" /></div>
          <div><p className="text-[11px] text-gray-400">产业教授</p><p className="text-lg font-bold text-gray-800">86</p><p className="text-[10px] text-green-500">在聘</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><BookOpen className="w-5 h-5 text-green-600" /></div>
          <div><p className="text-[11px] text-gray-400">共建课程</p><p className="text-lg font-bold text-gray-800">124</p><p className="text-[10px] text-green-500">本学期</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Award className="w-5 h-5 text-amber-600" /></div>
          <div><p className="text-[11px] text-gray-400">招募中</p><p className="text-lg font-bold text-gray-800">18</p><p className="text-[10px] text-amber-500">待申请</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-purple-600" /></div>
          <div><p className="text-[11px] text-gray-400">我的申请</p><p className="text-lg font-bold text-gray-800">2</p><p className="text-[10px] text-gray-400">1 审核中</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center"><Target className="w-5 h-5 text-cyan-600" /></div>
          <div><p className="text-[11px] text-gray-400">匹配需求</p><p className="text-lg font-bold text-gray-800">5</p><p className="text-[10px] text-green-500">适合您</p></div>
        </div>
      </div>

      <div className="flex items-center gap-6 border-b border-gray-200">
        {[{ key: 'professors', label: '产业教授风采' }, { key: 'needs', label: '聘任需求' }, { key: 'my_apply', label: '我的申请' }, { key: 'analytics', label: '合作成效' }].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)} className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? 'border-[#1a365d] text-[#1a365d]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>{tab.label}</button>
        ))}
      </div>

      {activeTab === 'professors' && (
        <div className="grid grid-cols-3 gap-4">
          {professors.map(p => (
            <div key={p.id} className="card-base hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="w-14 h-14 rounded-full bg-[#1a365d]/10 flex items-center justify-center"><UserCog className="w-7 h-7 text-[#1a365d]" /></div>
                <button onClick={() => toggleFav(p.id)} className={`p-1.5 rounded-lg hover:bg-gray-50 transition-colors ${favItems.has(p.id) ? 'text-amber-500' : 'text-gray-300'}`}>
                  <Bookmark className={`w-4 h-4 ${favItems.has(p.id) ? 'fill-current' : ''}`} />
                </button>
              </div>
              <h3 className="font-semibold text-gray-800 mt-3">{p.name}</h3>
              <p className="text-xs text-gray-400">{p.title} · {p.education}</p>
              <div className="mt-2 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500"><Building2 className="w-3 h-3" /> {p.company} </div>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500"><Award className="w-3 h-3" /> {p.field} · {p.experience}经验 </div>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500"><GraduationCap className="w-3 h-3" /> 聘任院校：{p.school} </div>
              </div>
              <div className="mt-3">
                <p className="text-[10px] text-gray-400 mb-1">主讲课程</p>
                <div className="flex gap-1 flex-wrap">
                  {p.courses.map(c => <span key={c} className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">{c}</span>)}
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="space-y-1">
                  {p.achievements.map((a: string, i: number) => (
                    <div key={i} className="flex items-center gap-1 text-[10px] text-gray-500"><Star className="w-3 h-3 text-amber-400" /> {a} </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'needs' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="搜索学校、课程..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] focus:ring-1 focus:ring-[#1a365d]" />
            </div>
          </div>
          <div className="space-y-3">
            {needs.map(n => (
              <div key={n.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-800">{n.course}</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${typeMap[n.type].color}`}>{typeMap[n.type].label}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{n.school}</span>
                      <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" />{n.department}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />截止 {n.deadline}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">任职要求：{n.requirements}</p>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
                  <button onClick={() => { setSelectedNeed(n); setShowApplyModal(true); }} className="flex-1 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#1a365d]/90 transition-colors">申请聘任</button>
                  <button onClick={() => showToast('查看详情')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">查看详情</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'my_apply' && (
        <div className="space-y-4">
          <div className="space-y-3">
            {myApplications.map(a => (
              <div key={a.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{a.course}</h3>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{a.school}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{a.date}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-50 text-purple-700">{a.type}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${a.status === '已通过' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>{a.status}</span>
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
              <h3 className="text-sm font-semibold text-gray-800 mb-4">校企课程共建趋势</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={courseData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 12 }} /><Tooltip />
                  <Bar dataKey="courses" fill="#1a365d" name="课程数" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="students" fill="#16a34a" name="学生数" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card-base">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">产业教授来源企业分布</h3>
              <div className="space-y-3 mt-4">
                {[{ company: '华为技术有限公司', count: 18, percent: 21 }, { company: '阿里巴巴', count: 14, percent: 16 }, { company: '腾讯', count: 12, percent: 14 }, { company: '宁德时代', count: 10, percent: 12 }, { company: '字节跳动', count: 8, percent: 9 }, { company: '其他企业', count: 24, percent: 28 }].map((d, i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between text-xs mb-1"><span className="text-gray-600">{d.company}</span><span className="text-gray-400">{d.count}人 · {d.percent}%</span></div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#1a365d] rounded-full" style={{ width: `${d.percent}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showApplyModal && selectedNeed && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={() => setShowApplyModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[520px]" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100"><h3 className="text-lg font-semibold text-gray-800">申请产业教授聘任</h3></div>
            <div className="p-6 space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-700">{selectedNeed.course}</p>
                <p className="text-xs text-gray-400 mt-1">{selectedNeed.school} · {selectedNeed.department} · {typeMap[selectedNeed.type].label}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">个人简介</label>
                <textarea rows={3} placeholder="请介绍您的从业经历、专业领域..." className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] resize-none" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">主讲课程计划</label>
                <textarea rows={3} placeholder="请描述您计划讲授的课程内容..." className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] resize-none" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowApplyModal(false)} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={() => { setShowApplyModal(false); showToast('申请已提交'); }} className="btn-primary text-sm">提交申请</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
