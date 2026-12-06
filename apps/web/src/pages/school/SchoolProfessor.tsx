import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserCog, Search, Plus, Eye, Users, Building2, GraduationCap,
  Award, Calendar, Star, BookOpen, Briefcase, Mail, ChevronDown,
  CheckCircle, XCircle, Clock, TrendingUp, Target, School, FileText
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';
import { resourceService } from '@/lib/services';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const typeMap: Record<string, { label: string; color: string }> = {
  full_time: { label: '全职', color: 'bg-blue-50 text-blue-700' },
  part_time: { label: '兼职', color: 'bg-green-50 text-green-700' },
  visiting: { label: '客座', color: 'bg-amber-50 text-amber-700' }
};

const statusMap: Record<string, { label: string; color: string }> = {
  active: { label: '在聘', color: 'bg-green-50 text-green-700' },
  pending: { label: '待审核', color: 'bg-amber-50 text-amber-700' },
  expired: { label: '已到期', color: 'bg-gray-50 text-gray-500' }
};

const courseData = [
  { month: '3月', courses: 8, students: 320 },
  { month: '4月', courses: 12, students: 480 },
  { month: '5月', courses: 15, students: 560 },
  { month: '6月', courses: 18, students: 640 },
  { month: '7月', courses: 14, students: 420 },
];

export default function SchoolProfessor() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'professors' | 'needs' | 'courses' | 'analytics'>('professors');
  const [showCreateNeedModal, setShowCreateNeedModal] = useState(false);

  const mockProfessors = [
    { id: 1, name: '张建国', title: '高级工程师', company: '华为技术有限公司', industry: '通信技术', field: '5G/6G通信', experience: '15年', education: '博士', status: 'active', courses: ['移动通信原理', '5G网络架构'], students: 156, achievements: ['主导3项国际标准制定', '发明专利20项'], school: '浙江大学', hireDate: '2023-09' },
    { id: 2, name: '李慧敏', title: '技术总监', company: '阿里巴巴达摩院', industry: '人工智能', field: '大模型/NLP', experience: '12年', education: '博士', status: 'active', courses: ['自然语言处理', '大模型技术导论'], students: 128, achievements: ['ACL论文10篇', '开源项目Star 5k+'], school: '清华大学', hireDate: '2024-03' },
    { id: 3, name: '王志强', title: '首席科学家', company: '宁德时代', industry: '新能源', field: '固态电池', experience: '18年', education: '博士', status: 'active', courses: ['电化学储能', '新能源材料'], students: 95, achievements: ['发明专利50+项', '国家科技进步二等奖'], school: '华中科技大学', hireDate: '2023-06' },
  ];

  const mockNeeds = [
    { id: 1, school: '浙江大学', department: '计算机学院', course: '大模型技术与应用', type: 'part_time', requirements: '具有大模型研发经验，发表过顶会论文', deadline: '2025-08-30', status: 'recruiting', applicants: 5 },
    { id: 2, school: '清华大学', department: '材料学院', course: '新能源材料前沿', type: 'visiting', requirements: '固态电池领域5年以上研发经验', deadline: '2025-09-15', status: 'recruiting', applicants: 3 },
    { id: 3, school: '华中科技大学', department: '电子信息学院', course: '5G通信系统设计', type: 'part_time', requirements: '通信行业10年以上工程经验', deadline: '2025-08-10', status: 'pending', applicants: 0 },
  ];

  const mockCourses = [
    { id: 1, name: '移动通信原理', professor: '张建国', company: '华为', students: 86, hours: 48, semester: '2025春', mode: '线上线下混合', evaluation: 4.8 },
    { id: 2, name: '自然语言处理', professor: '李慧敏', company: '阿里', students: 72, hours: 48, semester: '2025春', mode: '线上直播', evaluation: 4.9 },
    { id: 3, name: '电化学储能', professor: '王志强', company: '宁德时代', students: 58, hours: 32, semester: '2025春', mode: '线下授课', evaluation: 4.7 },
  ];

  const [professors, setProfessors] = useState(mockProfessors);
  const [needs, setNeeds] = useState(mockNeeds);
  const [courses, setCourses] = useState(mockCourses);

  useEffect(() => {
    resourceService.list('professors').then((rows: any[]) => {
      if (rows.length) setProfessors(rows.map((p: any) => ({
        id: p.id, name: p.name, title: p.title, company: p.company, industry: p.industry,
        field: p.field, experience: p.experience, education: p.education, status: p.status,
        courses: p.courses || [], students: p.students, achievements: p.achievements || [],
        school: p.school, hireDate: p.hire_date,
      })));
    }).catch(() => {});
    resourceService.list('professor-needs').then((rows: any[]) => {
      if (rows.length) setNeeds(rows.map((n: any) => ({
        id: n.id, school: n.school, department: n.department, course: n.course,
        type: n.type, requirements: n.requirements, deadline: n.deadline,
        status: n.status, applicants: n.applicants,
      })));
    }).catch(() => {});
    resourceService.list('courses').then((rows: any[]) => {
      if (rows.length) setCourses(rows.map((c: any) => ({
        id: c.id, name: c.name, professor: c.professor, company: c.company,
        students: c.students, hours: c.hours, semester: c.semester, mode: c.mode,
        evaluation: Number(c.evaluation) || 0,
      })));
    }).catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1a365d]">产业教授聘任中心</h1>
          <p className="text-sm text-gray-500 mt-1">产业教授管理、聘任需求发布、校企课程共建、教学成效追踪</p>
        </div>
        <button onClick={() => setShowCreateNeedModal(true)} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />发布聘任需求</button>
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
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><Users className="w-5 h-5 text-purple-600" /></div>
          <div><p className="text-[11px] text-gray-400">培养学生</p><p className="text-lg font-bold text-gray-800">3,420</p><p className="text-[10px] text-green-500">累计</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center"><Star className="w-5 h-5 text-cyan-600" /></div>
          <div><p className="text-[11px] text-gray-400">平均评分</p><p className="text-lg font-bold text-gray-800">4.8</p><p className="text-[10px] text-green-500">5分制</p></div>
        </div>
      </div>

      <div className="flex items-center gap-6 border-b border-gray-200">
        {[{ key: 'professors', label: '产业教授' }, { key: 'needs', label: '聘任需求' }, { key: 'courses', label: '课程共建' }, { key: 'analytics', label: '成效分析' }].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)} className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? 'border-[#1a365d] text-[#1a365d]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>{tab.label}</button>
        ))}
      </div>

      {activeTab === 'professors' && (
        <div className="grid grid-cols-3 gap-4">
          {professors.map(p => (
            <div key={p.id} className="card-base hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="w-14 h-14 rounded-full bg-[#1a365d]/10 flex items-center justify-center"><UserCog className="w-7 h-7 text-[#1a365d]" /></div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusMap[p.status].color}`}>{statusMap[p.status].label}</span>
              </div>
              <h3 className="font-semibold text-gray-800 mt-3">{p.name}</h3>
              <p className="text-xs text-gray-400">{p.title} · {p.education} · {p.experience}经验</p>
              <div className="mt-2 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500"><Building2 className="w-3 h-3" /> {p.company} </div>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500"><Target className="w-3 h-3" /> {p.field} </div>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500"><Calendar className="w-3 h-3" /> 聘任日期：{p.hireDate} </div>
              </div>
              <div className="mt-3">
                <p className="text-[10px] text-gray-400 mb-1">主讲课程（{p.courses.length}门 · {p.students}人）</p>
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
          <div className="space-y-3">
            {needs.map(n => (
              <div key={n.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-800">{n.course}</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${typeMap[n.type].color}`}>{typeMap[n.type].label}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${n.status === 'recruiting' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>{n.status === 'recruiting' ? '招募中' : '待审核'}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{n.school}</span>
                      <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" />{n.department}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />截止 {n.deadline}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{n.applicants} 人申请</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">任职要求：{n.requirements}</p>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
                  <button onClick={() => showToast('查看申请')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">查看申请</button>
                  <button onClick={() => showToast('编辑需求')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#1a365d]/90 transition-colors">编辑需求</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'courses' && (
        <div className="space-y-4">
          <div className="space-y-3">
            {courses.map(c => (
              <div key={c.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{c.name}</h3>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><UserCog className="w-3 h-3" />{c.professor} · {c.company}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{c.students} 人选修</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{c.hours} 学时</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-50 text-purple-700">{c.mode}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1"><Star className="w-4 h-4 text-amber-400 fill-current" /><span className="text-sm font-bold text-gray-800">{c.evaluation}</span></div>
                    <p className="text-[10px] text-gray-400">学生评分</p>
                  </div>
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
              <h3 className="text-sm font-semibold text-gray-800 mb-4">课程与选课趋势</h3>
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
          <div className="card-base">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">校企课程共建成效</h3>
            <div className="grid grid-cols-4 gap-4">
              {[{ label: '产业教授授课', value: '86人', change: '同比 +15' }, { label: '共建课程数', value: '124门', change: '本学期 +12' }, { label: '培养学生人次', value: '3,420', change: '累计' }, { label: '学生满意度', value: '4.8/5', change: '高于校内 0.3' }].map((s, i) => (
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

      {showCreateNeedModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={() => setShowCreateNeedModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[520px]" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100"><h3 className="text-lg font-semibold text-gray-800">发布产业教授聘任需求</h3></div>
            <div className="p-6 space-y-4">
              <div><label className="text-sm font-medium text-gray-700">课程名称</label><input type="text" placeholder="请输入课程名称" className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-sm font-medium text-gray-700">聘任类型</label><select className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white"><option>兼职</option><option>全职</option><option>客座</option></select></div>
                <div><label className="text-sm font-medium text-gray-700">所属院系</label><input type="text" placeholder="如：计算机学院" className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" /></div>
              </div>
              <div><label className="text-sm font-medium text-gray-700">任职要求</label><textarea rows={3} placeholder="请描述对产业教授的专业背景、从业经验要求..." className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] resize-none" /></div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowCreateNeedModal(false)} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={() => { setShowCreateNeedModal(false); showToast('聘任需求发布成功'); }} className="btn-primary text-sm">发布需求</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
