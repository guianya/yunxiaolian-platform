import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Search, Plus, Eye, Briefcase, GraduationCap, MapPin,
  DollarSign, Clock, ChevronDown, Bookmark, Building2, Star, CheckCircle,
  Target, School, TrendingUp, Filter, BookmarkCheck
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';
import { resourceService } from '@/lib/services';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const typeMap: Record<string, { label: string; color: string }> = {
  internship: { label: '实习', color: 'bg-blue-50 text-blue-700' },
  fulltime: { label: '全职', color: 'bg-green-50 text-green-700' },
  parttime: { label: '兼职', color: 'bg-amber-50 text-amber-700' }
};

const mockTalentPool = [
  { id: 1, name: '李明', major: '计算机科学与技术', grade: '2026届硕士', gpa: '3.8/4.0', skills: ['React', 'TypeScript', 'Node.js'], expectPosition: '前端开发', expectCity: '杭州', status: '可联系', matchScore: 92, source: '校企联合培养', projects: 3, awards: 'ACM银牌' },
  { id: 2, name: '王芳', major: '人工智能', grade: '2026届博士', gpa: '3.9/4.0', skills: ['PyTorch', 'NLP', '计算机视觉'], expectPosition: 'AI算法工程师', expectCity: '北京', status: '面试中', matchScore: 88, source: '平台投递', projects: 5, awards: 'CCF-A 3篇' },
  { id: 3, name: '张伟', major: '机械工程', grade: '2025届本科', gpa: '3.6/4.0', skills: ['SolidWorks', 'AutoCAD', 'ANSYS'], expectPosition: '机械设计', expectCity: '深圳', status: '可联系', matchScore: 85, source: '实习转正', projects: 2, awards: '机械创新大赛一等奖' },
  { id: 4, name: '陈静', major: '软件工程', grade: '2026届硕士', gpa: '3.7/4.0', skills: ['Java', 'Spring Boot', 'MySQL'], expectPosition: '后端开发', expectCity: '上海', status: '可联系', matchScore: 90, source: '校友推荐', projects: 4, awards: '挑战杯省金' },
];

const skillData = [
  { name: '前端开发', value: 28, color: '#1a365d' },
  { name: 'AI算法', value: 22, color: '#2c5282' },
  { name: '后端开发', value: 18, color: '#3182ce' },
  { name: '机械设计', value: 12, color: '#4299e1' },
  { name: '产品运营', value: 10, color: '#63b3ed' },
  { name: '其他', value: 10, color: '#90cdf4' },
];

export default function UserTalent() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'jobs' | 'resumes' | 'training' | 'analytics'>('jobs');
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [favJobs, setFavJobs] = useState<Set<number>>(new Set([2, 5]));
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);

  const mockJobPosts = [
    { id: 1, title: '前端开发工程师（实习生）', type: 'internship', company: '智云科技有限公司', location: '杭州', salary: '200-250/天', applicants: 45, status: 'active', deadline: '2025-08-15', tags: ['React', 'TypeScript'], isFaved: false },
    { id: 2, title: 'AI算法工程师', type: 'fulltime', company: '智云科技有限公司', location: '北京', salary: '25-40K', applicants: 32, status: 'active', deadline: '2025-08-30', tags: ['PyTorch', 'NLP'], isFaved: true },
    { id: 3, title: '新媒体运营实习生', type: 'internship', company: '蓝海传媒', location: '上海', salary: '150-200/天', applicants: 28, status: 'active', deadline: '2025-07-31', tags: ['内容运营', '短视频'], isFaved: false },
    { id: 4, title: '机械设计工程师', type: 'fulltime', company: '精密制造集团', location: '深圳', salary: '18-28K', applicants: 19, status: 'active', deadline: '2025-08-20', tags: ['SolidWorks', 'AutoCAD'], isFaved: false },
    { id: 5, title: '嵌入式软件开发', type: 'fulltime', company: '智联物联科技', location: '成都', salary: '20-35K', applicants: 24, status: 'active', deadline: '2025-09-01', tags: ['C/C++', 'RTOS'], isFaved: true },
  ];

  const [jobPosts, setJobPosts] = useState(mockJobPosts);
  const [talentPool, setTalentPool] = useState(mockTalentPool);

  useEffect(() => {
    resourceService.list('jobs').then((rows: any[]) => {
      if (rows.length) setJobPosts(rows.map((j: any) => ({
        id: j.id, title: j.title, type: j.type, company: j.company, location: j.location,
        salary: j.salary, applicants: j.applicants, status: j.status, deadline: j.deadline,
        tags: j.tags || [], isFaved: false,
      })));
    }).catch(() => {});
    resourceService.list('talents').then((rows: any[]) => {
      if (rows.length) setTalentPool(rows.map((t: any) => ({
        id: t.id, name: t.name, major: t.major, grade: t.grade, gpa: t.gpa,
        skills: t.skills || [], expectPosition: t.expect_position, expectCity: t.expect_city,
        status: ({ interview: '面试中', hired: '已录用' } as Record<string, string>)[t.status] || '可联系',
        matchScore: t.match_score, source: t.source, projects: t.projects, awards: t.awards,
      })));
    }).catch(() => {});
  }, []);

  const filteredJobs = jobPosts.filter(j => {
    const matchType = filterType === 'all' || j.type === filterType;
    const matchSearch = !searchQuery || j.title.includes(searchQuery) || j.company.includes(searchQuery);
    return matchType && matchSearch;
  });

  const toggleFav = (id: number) => {
    setFavJobs(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1a365d]">人才招聘供需中心</h1>
          <p className="text-sm text-gray-500 mt-1">浏览招聘岗位、发现优质人才、参与校企联合培养、对接精准人才输送</p>
        </div>
        <button onClick={() => showToast('发布招聘需求功能开发中')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> 发布招聘需求</button>
      </div>

      <div className="grid grid-cols-5 gap-3">
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Briefcase className="w-5 h-5 text-blue-600" /></div>
          <div><p className="text-[11px] text-gray-400">在招岗位</p><p className="text-lg font-bold text-gray-800">156</p><p className="text-[10px] text-green-500">本周 +12</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><Users className="w-5 h-5 text-green-600" /></div>
          <div><p className="text-[11px] text-gray-400">人才库</p><p className="text-lg font-bold text-gray-800">2,340</p><p className="text-[10px] text-green-500">本周 +89</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Star className="w-5 h-5 text-amber-600" /></div>
          <div><p className="text-[11px] text-gray-400">我的收藏</p><p className="text-lg font-bold text-gray-800">{favJobs.size}</p><p className="text-[10px] text-gray-400">岗位</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-purple-600" /></div>
          <div><p className="text-[11px] text-gray-400">已投递</p><p className="text-lg font-bold text-gray-800">8</p><p className="text-[10px] text-green-500">3 个面试中</p></div>
        </div>
        <div className="card-base p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center"><Target className="w-5 h-5 text-cyan-600" /></div>
          <div><p className="text-[11px] text-gray-400">联合培养</p><p className="text-lg font-bold text-gray-800">5</p><p className="text-[10px] text-green-500">参与中</p></div>
        </div>
      </div>

      <div className="flex items-center gap-6 border-b border-gray-200">
        {[{ key: 'jobs', label: '招聘岗位' }, { key: 'resumes', label: '人才推荐' }, { key: 'training', label: '联合培养' }, { key: 'analytics', label: '人才洞察' }].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)} className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? 'border-[#1a365d] text-[#1a365d]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>{tab.label}</button>
        ))}
      </div>

      {activeTab === 'jobs' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="搜索岗位名称、公司..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] focus:ring-1 focus:ring-[#1a365d]" />
            </div>
            <div className="relative">
              <select value={filterType} onChange={e => setFilterType(e.target.value)} className="appearance-none pl-3 pr-8 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:border-[#1a365d]">
                <option value="all">全部类型</option><option value="internship">实习</option><option value="fulltime">全职</option><option value="parttime">兼职</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>
          </div>
          <div className="space-y-3">
            {filteredJobs.map(job => (
              <div key={job.id} className="card-base hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-800">{job.title}</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${typeMap[job.type].color}`}>{typeMap[job.type].label}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{job.company}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                      <span className="flex items-center gap-1 text-amber-600 font-medium"><DollarSign className="w-3 h-3" />{job.salary}</span>
                    </div>
                  </div>
                  <button onClick={() => toggleFav(job.id)} className={`p-2 rounded-lg hover:bg-gray-50 transition-colors ${favJobs.has(job.id) ? 'text-amber-500' : 'text-gray-300'}`}>
                    <Bookmark className={`w-4 h-4 ${favJobs.has(job.id) ? 'fill-current' : ''}`} />
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 flex-wrap">{job.tags.map(t => <span key={t} className="text-[10px] px-2 py-0.5 rounded bg-gray-50 text-gray-500">{t}</span>)}</div>
                  <div className="flex items-center gap-3 text-[11px] text-gray-400">
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" />{job.applicants} 人投递</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />截止 {job.deadline}</span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
                  <button onClick={() => { setSelectedJob(job); setShowApplyModal(true); }} className="flex-1 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#1a365d]/90 transition-colors">立即投递</button>
                  <button onClick={() => showToast('查看详情')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">查看详情</button>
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
          </div>
          <div className="grid grid-cols-2 gap-4">
            {talentPool.map(r => (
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
                </div>
                <div className="mt-2 flex items-center gap-2 text-[10px] text-gray-400">
                  <span className="px-1.5 py-0.5 rounded bg-purple-50 text-purple-700">{r.source}</span>
                  <span>项目{r.projects}个</span>
                  <span>{r.awards}</span>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
                  <button onClick={() => showToast('已发送面试邀请')} className="flex-1 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#1a365d]/90 transition-colors">邀请面试</button>
                  <button onClick={() => showToast('查看简历详情')} className="flex-1 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">查看简历</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'training' && (
        <div className="space-y-4">
          <div className="card-base p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">校企联合培养项目</h3>
            <p className="text-xs text-gray-500 mb-4">与高校合作开展定向人才培养，提前锁定优质人才</p>
            <div className="space-y-3">
              {[{ name: '阿里云前端工程师定向培养', school: '浙江大学', students: 24, status: '进行中', endDate: '2025-08-31', placementRate: 65 }, { name: '华为ICT精英实训营', school: '华中科技大学', students: 18, status: '招募中', endDate: '2025-09-30', placementRate: 0 }].map((p, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:bg-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.school} · {p.students}人 · 截止{p.endDate}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${p.status === '进行中' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'}`}>{p.status}</span>
                    {p.placementRate > 0 && <span className="text-xs text-gray-500">转化率 {p.placementRate}%</span>}
                    <button onClick={() => showToast('查看详情')} className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">查看</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card-base p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">发起联合培养申请</h3>
            <p className="text-xs text-gray-500 mb-4">与目标院系合作开展定向人才培养计划</p>
            <button onClick={() => showToast('申请提交成功')} className="btn-primary text-sm">申请联合培养</button>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="card-base">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">人才技能分布</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={skillData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {skillData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 mt-2 justify-center">
                {skillData.map(d => (<span key={d.name} className="text-[10px] flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: d.color }} />{d.name} {d.value}%</span>))}
              </div>
            </div>
            <div className="card-base">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">校企人才输送成效</h3>
              <div className="space-y-3 mt-4">
                {[{ label: '本年度录用校友', value: '86人', change: '+23%' }, { label: '联合培养学生', value: '156人', change: '+35%' }, { label: '实习生转正率', value: '68%', change: '+8%' }, { label: '平均匹配周期', value: '12天', change: '-3天' }].map((s, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
                    <span className="text-sm text-gray-600">{s.label}</span>
                    <div className="text-right">
                      <span className="text-sm font-bold text-gray-800">{s.value}</span>
                      <span className="text-[10px] text-green-500 ml-2">{s.change}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showApplyModal && selectedJob && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={() => setShowApplyModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[480px]" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100"><h3 className="text-lg font-semibold text-gray-800">投递岗位</h3></div>
            <div className="p-6 space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-700">{selectedJob.title}</p>
                <p className="text-xs text-gray-400 mt-1">{selectedJob.company} · {selectedJob.location} · {selectedJob.salary}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">选择简历</label>
                <select className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:border-[#1a365d]"><option>我的默认简历</option><option>技术岗简历</option></select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">留言（选填）</label>
                <textarea rows={3} placeholder="请输入投递留言..." className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d] resize-none" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowApplyModal(false)} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={() => { setShowApplyModal(false); showToast('投递成功'); }} className="btn-primary text-sm">确认投递</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
