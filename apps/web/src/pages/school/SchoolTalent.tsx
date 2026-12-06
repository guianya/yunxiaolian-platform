import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Search, Plus, Eye, Edit2, Trash2, Briefcase, GraduationCap, MapPin,
  DollarSign, Clock, ChevronDown, Download, BarChart3, TrendingUp, CheckCircle,
  XCircle, AlertCircle, RefreshCw, Building2, School, Target, ArrowUpRight,
  Star, Bookmark, Filter
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';
import { resourceService } from '@/lib/services';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const trendData = [
  { month: '3月', jobs: 45, resumes: 120, matches: 28, coop: 12 },
  { month: '4月', jobs: 52, resumes: 156, matches: 35, coop: 15 },
  { month: '5月', jobs: 48, resumes: 138, matches: 31, coop: 14 },
  { month: '6月', jobs: 63, resumes: 189, matches: 42, coop: 18 },
  { month: '7月', jobs: 71, resumes: 210, matches: 51, coop: 22 },
];

const flowData = [
  { name: '互联网', value: 35, color: '#1a365d' },
  { name: '制造业', value: 25, color: '#2c5282' },
  { name: '金融', value: 18, color: '#3182ce' },
  { name: '新能源', value: 12, color: '#4299e1' },
  { name: '其他', value: 10, color: '#90cdf4' },
];

const typeMap: Record<string, { label: string; color: string }> = {
  internship: { label: '实习', color: 'bg-blue-50 text-blue-700' },
  fulltime: { label: '全职', color: 'bg-green-50 text-green-700' },
  parttime: { label: '兼职', color: 'bg-amber-50 text-amber-700' }
};

const statusMap: Record<string, { label: string; color: string; dot: string }> = {
  active: { label: '招聘中', color: 'bg-green-50 text-green-700', dot: 'bg-green-500' },
  paused: { label: '已暂停', color: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  closed: { label: '已结束', color: 'bg-gray-50 text-gray-500', dot: 'bg-gray-400' }
};

const resumeStatusMap: Record<string, { label: string; color: string }> = {
  pending: { label: '待审核', color: 'bg-gray-50 text-gray-600' },
  reviewed: { label: '已查看', color: 'bg-blue-50 text-blue-700' },
  interview: { label: '面试中', color: 'bg-amber-50 text-amber-700' },
  hired: { label: '已录用', color: 'bg-green-50 text-green-700' }
};

export default function SchoolTalent() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'jobs' | 'resumes' | 'training' | 'analytics'>('jobs');
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const mockJobList = [
    { id: 1, title: '前端开发工程师（实习生）', type: 'internship', department: '计算机学院', company: '智云科技有限公司', location: '杭州', salary: '200-250/天', applicants: 45, status: 'active', publishDate: '2025-07-01', deadline: '2025-08-15', views: 1280, source: '校友企业' },
    { id: 2, title: 'AI算法研究员', type: 'fulltime', department: '人工智能学院', company: '达摩院', location: '北京', salary: '25-40K', applicants: 32, status: 'active', publishDate: '2025-06-28', deadline: '2025-08-30', views: 956, source: '平台推荐' },
    { id: 3, title: '新媒体运营实习生', type: 'internship', department: '传媒学院', company: '蓝海传媒集团', location: '上海', salary: '150-200/天', applicants: 28, status: 'active', publishDate: '2025-07-05', deadline: '2025-07-31', views: 742, source: '校友企业' },
    { id: 4, title: '机械设计工程师', type: 'fulltime', department: '机械工程学院', company: '精密制造集团', location: '深圳', salary: '18-28K', applicants: 19, status: 'paused', publishDate: '2025-06-15', deadline: '2025-08-20', views: 534, source: '企业入驻' },
    { id: 5, title: '嵌入式软件开发', type: 'fulltime', department: '电子信息学院', company: '智联物联科技', location: '成都', salary: '20-35K', applicants: 24, status: 'active', publishDate: '2025-07-02', deadline: '2025-09-01', views: 689, source: '校友企业' },
  ];

  const mockResumeList = [
    { id: 1, name: '李明', major: '计算机科学与技术', grade: '2026届硕士', gpa: '3.8/4.0', skills: ['React', 'TypeScript', 'Node.js'], expectPosition: '前端开发', expectCity: '杭州', status: 'interview', matchScore: 92, source: '校企联合培养' },
    { id: 2, name: '王芳', major: '人工智能', grade: '2026届博士', gpa: '3.9/4.0', skills: ['PyTorch', 'NLP', '计算机视觉'], expectPosition: 'AI算法工程师', expectCity: '北京', status: 'reviewed', matchScore: 88, source: '平台投递' },
    { id: 3, name: '张伟', major: '机械工程', grade: '2025届本科', gpa: '3.6/4.0', skills: ['SolidWorks', 'AutoCAD', 'ANSYS'], expectPosition: '机械设计', expectCity: '深圳', status: 'pending', matchScore: 85, source: '实习转正' },
    { id: 4, name: '陈静', major: '软件工程', grade: '2026届硕士', gpa: '3.7/4.0', skills: ['Java', 'Spring Boot', 'MySQL'], expectPosition: '后端开发', expectCity: '上海', status: 'hired', matchScore: 90, source: '校友推荐' },
  ];

  const mockTrainingPrograms = [
    { id: 1, name: '阿里云前端工程师定向培养', company: '阿里云', department: '计算机学院', students: 24, status: '进行中', startDate: '2025-03-01', endDate: '2025-08-31', completionRate: 78, placementRate: 65, tags: ['React', '云原生'] },
    { id: 2, name: '华为ICT精英实训营', company: '华为技术', department: '电子信息学院', students: 18, status: '进行中', startDate: '2025-04-01', endDate: '2025-09-30', completionRate: 85, placementRate: 72, tags: ['5G', '网络工程'] },
    { id: 3, name: '宁德时代新能源工程师计划', company: '宁德时代', department: '材料学院', students: 12, status: '已结营', startDate: '2024-09-01', endDate: '2025-03-01', completionRate: 92, placementRate: 83, tags: ['固态电池', '材料科学'] },
  ];

  const [jobList, setJobList] = useState(mockJobList);
  const [resumeList, setResumeList] = useState(mockResumeList);
  const [trainingPrograms, setTrainingPrograms] = useState(mockTrainingPrograms);

  useEffect(() => {
    resourceService.list('jobs').then((rows: any[]) => {
      if (rows.length) setJobList(rows.map((j: any) => ({
        id: j.id, title: j.title, type: j.type, department: j.department, company: j.company,
        location: j.location, salary: j.salary, applicants: j.applicants, status: j.status,
        publishDate: j.publish_date, deadline: j.deadline, views: j.views, source: j.source,
      })));
    }).catch(() => {});
    resourceService.list('talents').then((rows: any[]) => {
      if (rows.length) setResumeList(rows.map((t: any) => ({
        id: t.id, name: t.name, major: t.major, grade: t.grade, gpa: t.gpa,
        skills: t.skills || [], expectPosition: t.expect_position, expectCity: t.expect_city,
        status: t.status, matchScore: t.match_score, source: t.source,
      })));
    }).catch(() => {});
    resourceService.list('training-programs').then((rows: any[]) => {
      if (rows.length) setTrainingPrograms(rows.map((p: any) => ({
        id: p.id, name: p.name, company: p.company, department: p.department,
        students: p.students, status: p.status, startDate: p.start_date, endDate: p.end_date,
        completionRate: p.completion_rate, placementRate: p.placement_rate, tags: p.tags || [],
      })));
    }).catch(() => {});
  }, []);

  const filteredJobs = jobList.filter(j => {
    const matchType = filterType === 'all' || j.type === filterType;
    const matchSearch = !searchQuery || j.title.includes(searchQuery) || j.department.includes(searchQuery) || j.company.includes(searchQuery);
    return matchType && matchSearch;
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1a365d]">人才招聘供需中心</h1>
          <p className="text-sm text-gray-500 mt-1">岗位发布、简历管理、校企联合培养、人才输送追踪</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> 发布岗位
        </button>
      </div>

      <div className="grid grid-cols-5 gap-3">
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Briefcase className="w-5 h-5 text-blue-600" /></div>
          <div><p className="text-[11px] text-gray-400">在招岗位</p><p className="text-lg font-bold text-gray-800">156</p><p className="text-[10px] text-green-500">本周 +12</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><Users className="w-5 h-5 text-green-600" /></div>
          <div><p className="text-[11px] text-gray-400">简历库</p><p className="text-lg font-bold text-gray-800">2,340</p><p className="text-[10px] text-green-500">本周 +89</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-amber-600" /></div>
          <div><p className="text-[11px] text-gray-400">已录用</p><p className="text-lg font-bold text-gray-800">86</p><p className="text-[10px] text-green-500">本月 +15</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><School className="w-5 h-5 text-purple-600" /></div>
          <div><p className="text-[11px] text-gray-400">联合培养</p><p className="text-lg font-bold text-gray-800">12</p><p className="text-[10px] text-green-500">在营</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center"><Target className="w-5 h-5 text-cyan-600" /></div>
          <div><p className="text-[11px] text-gray-400">匹配成功率</p><p className="text-lg font-bold text-gray-800">68%</p><p className="text-[10px] text-green-500">同比 +5%</p></div>
        </div>
      </div>

      <div className="flex items-center gap-6 border-b border-gray-200">
        {[{ key: 'jobs', label: '招聘岗位' }, { key: 'resumes', label: '简历管理' }, { key: 'training', label: '校企联合培养' }, { key: 'analytics', label: '人才输送分析' }].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)} className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? 'border-[#1a365d] text-[#1a365d]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>{tab.label}</button>
        ))}
      </div>

      {activeTab === 'jobs' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="搜索岗位名称、院系、企业..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] focus:ring-1 focus:ring-[#1a365d]" />
            </div>
            <div className="relative">
              <select value={filterType} onChange={e => setFilterType(e.target.value)} className="appearance-none pl-3 pr-8 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:border-[#1a365d]">
                <option value="all">全部类型</option>
                <option value="internship">实习</option>
                <option value="fulltime">全职</option>
                <option value="parttime">兼职</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>
            <button onClick={() => showToast('导出岗位列表')} className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50"><Download className="w-3.5 h-3.5" />导出</button>
          </div>
          <div className="space-y-3">
            {filteredJobs.map(job => (
              <div key={job.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-800">{job.title}</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${typeMap[job.type].color}`}>{typeMap[job.type].label}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusMap[job.status].color}`}><span className={`inline-block w-1.5 h-1.5 rounded-full mr-1 ${statusMap[job.status].dot}`} />{statusMap[job.status].label}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#1a365d]/5 text-[#1a365d]">{job.source}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{job.company}</span>
                      <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" />{job.department}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                      <span className="flex items-center gap-1 text-amber-600 font-medium"><DollarSign className="w-3 h-3" />{job.salary}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => showToast('查看详情')} className="p-2 rounded-lg hover:bg-gray-50 text-gray-400"><Eye className="w-4 h-4" /></button>
                    <button onClick={() => showToast('编辑岗位')} className="p-2 rounded-lg hover:bg-gray-50 text-gray-400"><Edit2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" />{job.applicants} 人投递</span>
                    <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{job.views} 次浏览</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />截止 {job.deadline}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => showToast('简历筛选')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">简历筛选</button>
                    <button onClick={() => showToast('邀请面试')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#1a365d]/90 transition-colors">邀请面试</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'resumes' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="搜索姓名、专业、技能..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] focus:ring-1 focus:ring-[#1a365d]" />
            </div>
            <button onClick={() => showToast('导出简历列表')} className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50"><Download className="w-3.5 h-3.5" />导出</button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {resumeList.map(r => (
              <div key={r.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#1a365d]/10 flex items-center justify-center"><GraduationCap className="w-5 h-5 text-[#1a365d]" /></div>
                    <div>
                      <p className="font-medium text-gray-800">{r.name} <span className="text-[10px] text-gray-400 ml-1">GPA {r.gpa}</span></p>
                      <p className="text-[11px] text-gray-400">{r.major} · {r.grade}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-[#1a365d]">{r.matchScore}</div>
                    <p className="text-[10px] text-gray-400">匹配度</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {r.skills.map(s => <span key={s} className="text-[10px] px-2 py-0.5 rounded bg-gray-50 text-gray-500">{s}</span>)}
                </div>
                <div className="mt-3 flex items-center gap-4 text-[11px] text-gray-500">
                  <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{r.expectPosition}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{r.expectCity}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-50 text-purple-700">{r.source}</span>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${resumeStatusMap[r.status].color}`}>{resumeStatusMap[r.status].label}</span>
                  <button onClick={() => showToast('查看简历详情')} className="ml-auto px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">查看简历</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'training' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">校企联合培养项目，实现人才精准输送</p>
            <button onClick={() => showToast('创建培养项目')} className="btn-primary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" />创建项目</button>
          </div>
          <div className="space-y-3">
            {trainingPrograms.map(p => (
              <div key={p.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-800">{p.name}</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${p.status === '进行中' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'}`}>{p.status}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{p.company}</span>
                      <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" />{p.department}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{p.students} 人参与</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] text-gray-400 mb-1">课程完成率</p>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#1a365d] rounded-full" style={{ width: `${p.completionRate}%` }} /></div>
                    <p className="text-[10px] text-gray-500 mt-0.5">{p.completionRate}%</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 mb-1">就业转化率</p>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-green-600 rounded-full" style={{ width: `${p.placementRate}%` }} /></div>
                    <p className="text-[10px] text-gray-500 mt-0.5">{p.placementRate}%</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                  {p.tags.map(t => <span key={t} className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-700">{t}</span>)}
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
              <h3 className="text-sm font-semibold text-gray-800 mb-4">招聘趋势</h3>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="jobs" stroke="#1a365d" strokeWidth={2} name="岗位数" />
                  <Line type="monotone" dataKey="matches" stroke="#16a34a" strokeWidth={2} name="匹配数" />
                  <Line type="monotone" dataKey="coop" stroke="#d97706" strokeWidth={2} name="校企合作项目" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="card-base">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">人才流向行业分布</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={flowData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {flowData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 mt-2 justify-center">
                {flowData.map(d => (<span key={d.name} className="text-[10px] flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: d.color }} />{d.name} {d.value}%</span>))}
              </div>
            </div>
          </div>
          <div className="card-base">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">校友企业招聘TOP5</h3>
            <div className="space-y-2">
              {[{ name: '智云科技有限公司', jobs: 12, hires: 8, rate: '67%' }, { name: '华为技术有限公司', jobs: 10, hires: 6, rate: '60%' }, { name: '阿里巴巴达摩院', jobs: 8, hires: 5, rate: '63%' }, { name: '宁德时代', jobs: 7, hires: 5, rate: '71%' }, { name: '蓝海传媒集团', jobs: 6, hires: 3, rate: '50%' }].map((c, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                  <span className="w-5 h-5 rounded-full bg-[#1a365d]/10 text-[#1a365d] text-[10px] font-bold flex items-center justify-center">{i + 1}</span>
                  <span className="flex-1 text-sm text-gray-700">{c.name}</span>
                  <span className="text-xs text-gray-400">发布 {c.jobs} 岗</span>
                  <span className="text-xs text-gray-400">录用 {c.hires} 人</span>
                  <span className="text-xs font-medium text-green-600">转化率 {c.rate}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={() => setShowCreateModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[520px]" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100"><h3 className="text-lg font-semibold text-gray-800">发布招聘岗位</h3></div>
            <div className="p-6 space-y-4">
              <div><label className="text-sm font-medium text-gray-700">岗位名称</label><input type="text" placeholder="请输入岗位名称" className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-sm font-medium text-gray-700">岗位类型</label><select className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white"><option>实习</option><option>全职</option><option>兼职</option></select></div>
                <div><label className="text-sm font-medium text-gray-700">工作地点</label><input type="text" placeholder="城市" className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" /></div>
              </div>
              <div><label className="text-sm font-medium text-gray-700">薪资范围</label><input type="text" placeholder="如：200-250/天 或 15-25K" className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" /></div>
              <div><label className="text-sm font-medium text-gray-700">岗位描述</label><textarea rows={3} placeholder="请输入岗位描述和任职要求..." className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] resize-none" /></div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowCreateModal(false)} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={() => { setShowCreateModal(false); showToast('岗位发布成功'); }} className="btn-primary text-sm">发布岗位</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
