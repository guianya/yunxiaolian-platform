import { useState, useEffect } from 'react';
import { statsService } from '@/lib/services';
import { matchService } from '@/lib/match';
import { useNavigate } from 'react-router-dom';
import {
  Landmark, Handshake, FileText, ArrowRight, Users, Building2, Zap,
  Clock3, CheckCircle, AlertTriangle, MessageSquare, LockIcon,
  TrendingUp, Eye, Target, BarChart3, Bell, Bookmark, ChevronRight,
  Flame, Lightbulb, Activity, Award,
  Briefcase, FlaskConical, UserCog, BookOpen
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

interface MyStats {
  publishedDemands: number;
  publishedSupplies: number;
  pendingIntents: number;
  activeCooperations: number;
  completedProjects: number;
  totalViews: number;
}

interface TodoItem {
  id: number;
  title: string;
  type: 'intent' | 'review' | 'expiry' | 'session';
  time: string;
  priority: 'high' | 'normal';
}

interface CooperationTrend {
  month: string;
  newIntents: number;
  agreed: number;
  completed: number;
}

interface HotSupply {
  id: number;
  title: string;
  org: string;
  tags: string[];
  views: number;
  intents: number;
  isFaved: boolean;
}

// ═══════════════════════════════════════════════════════════
// Mock Data
// ═══════════════════════════════════════════════════════════

const mockMyStats: MyStats = {
  publishedDemands: 12,
  publishedSupplies: 8,
  pendingIntents: 5,
  activeCooperations: 4,
  completedProjects: 7,
  totalViews: 2846,
};

const platformStats = [
  { label: '入驻校友企业', value: '1,286', change: '+136', icon: Building2, color: '#1a365d' },
  { label: '成功撮合合作', value: '356', change: '+67', icon: Handshake, color: '#16a34a' },
  { label: '在研合作项目', value: '86', change: '+12', icon: FileText, color: '#c9a84c' },
  { label: '合作高校院系', value: '42', change: '+3', icon: Landmark, color: '#2c5282' },
];

const myTrend: CooperationTrend[] = [
  { month: '3月', newIntents: 8, agreed: 3, completed: 1 },
  { month: '4月', newIntents: 12, agreed: 5, completed: 2 },
  { month: '5月', newIntents: 15, agreed: 7, completed: 3 },
  { month: '6月', newIntents: 10, agreed: 4, completed: 2 },
  { month: '7月', newIntents: 18, agreed: 9, completed: 4 },
];

const todoList: TodoItem[] = [
  { id: 1, title: '智云科技发起「AI视觉算法」洽谈意向，待处理', type: 'intent', time: '10分钟前', priority: 'high' },
  { id: 2, title: '蓝海数据服务同意「云计算合作」洽谈，可进入会话', type: 'session', time: '1小时前', priority: 'normal' },
  { id: 3, title: '「物联网传感器采购」需求将于3天后截止', type: 'expiry', time: '2小时前', priority: 'high' },
  { id: 4, title: '「新型纳米材料联合研发」需求审核已通过', type: 'review', time: '3小时前', priority: 'normal' },
  { id: 5, title: '智联物联科技发起「边缘计算平台」洽谈意向', type: 'intent', time: '5小时前', priority: 'normal' },
];

const mockHotSupplies: HotSupply[] = [
  { id: 1, title: '工业视觉检测算法技术授权', org: '智云科技有限公司', tags: ['计算机视觉', '算法授权'], views: 189, intents: 12, isFaved: true },
  { id: 2, title: 'GPU算力租赁与大数据平台', org: '蓝海数据服务有限公司', tags: ['GPU算力', '云计算'], views: 156, intents: 8, isFaved: false },
  { id: 3, title: 'AI算法工程师推荐服务', org: '智联物联科技有限公司', tags: ['AI人才', '招聘'], views: 234, intents: 15, isFaved: false },
];

const recentActivities = [
  { id: 1, title: '智云科技有限公司 发起【AI视觉算法】合作洽谈', time: '10分钟前', icon: Handshake },
  { id: 2, title: '蓝海数据服务 同意【云计算合作】洽谈意向', time: '1小时前', icon: CheckCircle },
  { id: 3, title: '「人才招聘」新需求已通过审核并上线招募', time: '2小时前', icon: FileText },
  { id: 4, title: '智联物联科技 完成【传感器采购】项目签约', time: '3小时前', icon: Award },
  { id: 5, title: '计算机学院AI实验室 发布【算力共享】新供给', time: '5小时前', icon: Zap },
];

// ═══════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════

function TodoIcon({ type }: { type: TodoItem['type'] }) {
  switch (type) {
    case 'intent': return <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0"><Handshake className="w-4 h-4 text-amber-600" /></div>;
    case 'review': return <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0"><CheckCircle className="w-4 h-4 text-blue-600" /></div>;
    case 'expiry': return <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center shrink-0"><AlertTriangle className="w-4 h-4 text-red-500" /></div>;
    case 'session': return <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center shrink-0"><MessageSquare className="w-4 h-4 text-green-600" /></div>;
  }
}

function MiniBarChart({ data }: { data: CooperationTrend[] }) {
  const maxVal = Math.max(...data.map(d => d.newIntents));
  return (
    <div className="flex items-end gap-1.5 h-12">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full flex flex-col gap-0.5">
            <div className="w-full bg-[#1a365d]/10 rounded-sm" style={{ height: `${(d.newIntents / maxVal) * 24}px` }} />
          </div>
          <span className="text-[9px] text-gray-400">{d.month}</span>
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════

export default function SchoolDashboard() {
  const navigate = useNavigate();
  const userName = localStorage.getItem('schoolUserName') || '王教授';
  const userInfo = localStorage.getItem('schoolUserInfo') || '计算机学院 · AI实验室负责人';
  const enterpriseStatus = (localStorage.getItem('schoolStatus') as 'none' | 'reviewing' | 'approved') || 'approved';

  const [favSupplies, setFavSupplies] = useState<Set<number>>(new Set([1]));
  const [myStats, setMyStats] = useState<MyStats>(mockMyStats);
  const [hotSupplies, setHotSupplies] = useState<HotSupply[]>(mockHotSupplies);

  useEffect(() => {
    statsService.me().then(s => setMyStats(s)).catch(() => {});
    matchService.listDemands('supply').then(rows => {
      if (rows.length) setHotSupplies(rows.slice(0, 5).map(d => ({
        id: d.id, title: d.title, org: d.org, tags: d.tags || [], views: d.views,
        intents: d.对接企业数 || 0, isFaved: false,
      })));
    }).catch(() => {});
  }, []);

  const toggleFav = (id: number) => {
    setFavSupplies(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const todoCount = todoList.filter(t => t.priority === 'high').length;

  // Quick actions
  const quickActions = [
    { label: '发布需求', icon: FileText, color: '#1a365d', bg: '#1a365d08', link: '/school/match' },
    { label: '发布供给', icon: Zap, color: '#16a34a', bg: '#16a34a08', link: '/school/match' },
    { label: '供需撮合', icon: Handshake, color: '#c9a84c', bg: '#c9a84c08', link: '/school/match' },
    { label: '洽谈管理', icon: MessageSquare, color: '#2c5282', bg: '#2c528208', link: '/school/match' },
    { label: '合作项目', icon: Target, color: '#7c3aed', bg: '#7c3aed08', link: '/school/match' },
    { label: '消息中心', icon: Bell, color: '#dc2626', bg: '#dc262608', link: '/school/messages' },
  ];

  // My stat cards
  const myStatCards = [
    { label: '已发布需求', value: myStats.publishedDemands, icon: FileText, color: '#1a365d', link: '/school/match' },
    { label: '已发布供给', value: myStats.publishedSupplies, icon: Zap, color: '#16a34a', link: '/school/match' },
    { label: '待处理意向', value: myStats.pendingIntents, icon: Handshake, color: '#c9a84c', link: '/school/match', alert: true },
    { label: '合作中项目', value: myStats.activeCooperations, icon: Target, color: '#2c5282', link: '/school/match' },
    { label: '已完成合作', value: myStats.completedProjects, icon: CheckCircle, color: '#7c3aed', link: '/school/match' },
    { label: '总浏览量', value: myStats.totalViews, icon: Eye, color: '#0891b2', link: '/school/match' },
  ];

  return (
    <div className="space-y-5">
      {/* ════════════════ Hero Banner ════════════════ */}
      <div className={`card-base text-white relative overflow-hidden ${
        enterpriseStatus === 'approved' ? 'bg-gradient-to-r from-[#1a365d] to-[#2d4a7c]' :
        enterpriseStatus === 'reviewing' ? 'bg-gradient-to-r from-[#c9a84c] to-[#b8962e]' :
        'bg-gradient-to-r from-[#475569] to-[#334155]'
      }`}>
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5" />
        <div className="absolute -bottom-16 -right-16 w-56 h-56 rounded-full bg-white/[0.03]" />
        <div className="absolute top-4 right-20 w-2 h-2 rounded-full bg-[#c9a84c]/60" />
        <div className="absolute bottom-8 right-40 w-1.5 h-1.5 rounded-full bg-white/20" />
        
        <div className="relative flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold tracking-wider uppercase bg-white/15 px-2 py-0.5 rounded text-white/80">云校联 · 校方端</span>
              <span className="text-[10px] text-white/30">|</span>
              <span className="text-[10px] text-white/50">高校产学研合作数字化服务平台</span>
            </div>
            <h1 className="text-xl font-bold">{enterpriseStatus === 'none' ? `欢迎加入，${userName}` : `欢迎回来，${userName}`}</h1>
            <p className="text-xs text-white/50 mt-1">{userInfo}</p>
            
            {enterpriseStatus === 'approved' && (
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-lg">
                  <Activity className="w-3 h-3 text-green-400" />
                  <span className="text-[10px] text-white/70">本月新增洽谈 <strong className="text-white">18</strong> 条</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-lg">
                  <TrendingUp className="w-3 h-3 text-[#c9a84c]" />
                  <span className="text-[10px] text-white/70">撮合成功率 <strong className="text-white">68%</strong></span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-lg">
                  <Award className="w-3 h-3 text-blue-400" />
                  <span className="text-[10px] text-white/70">已完成项目 <strong className="text-white">7</strong> 个</span>
                </div>
              </div>
            )}
            {enterpriseStatus === 'reviewing' && (
              <div className="flex items-center gap-2 mt-4 px-3 py-1.5 bg-white/10 rounded-lg w-fit">
                <Clock3 className="w-3.5 h-3.5 text-white/70" />
                <span className="text-[11px] text-white/70">审核进度：初审中，预计1-3个工作日完成</span>
              </div>
            )}
            {enterpriseStatus === 'none' && (
              <button onClick={() => navigate('/school/enterprise')} className="flex items-center gap-1.5 px-4 py-2 bg-white/15 hover:bg-white/25 rounded-lg text-xs font-medium transition-colors mt-4">
                <Landmark className="w-4 h-4" /> 立即申请院系入驻
              </button>
            )}
          </div>
          <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
            {enterpriseStatus === 'approved' ? <Zap className="w-8 h-8 text-[#c9a84c]" /> :
             enterpriseStatus === 'reviewing' ? <Clock3 className="w-8 h-8 text-white/80" /> :
             <Landmark className="w-8 h-8 text-white/60" />}
          </div>
        </div>
      </div>

      {/* ════════════════ Quick Actions ════════════════ */}
      <div className="grid grid-cols-6 gap-3">
        {quickActions.map(a => {
          const Icon = a.icon;
          return (
            <button
              key={a.label}
              onClick={() => navigate(a.link)}
              className="card-base p-3 text-center hover:shadow-md transition-all group"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2" style={{ background: a.bg }}>
                <Icon className="w-5 h-5" style={{ color: a.color }} />
              </div>
              <p className="text-xs font-medium text-gray-700">{a.label}</p>
            </button>
          );
        })}
      </div>

      {/* ════════════════ 四大专项入口 ════════════════ */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-[#1a365d]">核心供需场景</h3>
          <span className="text-[10px] text-gray-400">四大专项入口，精准对接校企资源</span>
        </div>
        <div className="grid grid-cols-4 gap-3">
          <button onClick={() => navigate('/school/match')} className="card-base p-4 hover:shadow-md transition-all group text-left">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
              <Briefcase className="w-5 h-5 text-blue-600" />
            </div>
            <h4 className="text-sm font-semibold text-gray-800">人才招聘供需</h4>
            <p className="text-[11px] text-gray-400 mt-1">发布招聘岗位、管理学生简历</p>
            <div className="flex items-center gap-1 mt-2 text-[10px] text-blue-600">
              <span>进入专区</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
          <button onClick={() => navigate('/school/match')} className="card-base p-4 hover:shadow-md transition-all group text-left">
            <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center mb-3 group-hover:bg-green-100 transition-colors">
              <FlaskConical className="w-5 h-5 text-green-600" />
            </div>
            <h4 className="text-sm font-semibold text-gray-800">科研合作供需</h4>
            <p className="text-[11px] text-gray-400 mt-1">发布项目、展示专利、共享设备</p>
            <div className="flex items-center gap-1 mt-2 text-[10px] text-green-600">
              <span>进入专区</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
          <button onClick={() => navigate('/school/match')} className="card-base p-4 hover:shadow-md transition-all group text-left">
            <div className="w-11 h-11 rounded-xl bg-purple-50 flex items-center justify-center mb-3 group-hover:bg-purple-100 transition-colors">
              <BookOpen className="w-5 h-5 text-purple-600" />
            </div>
            <h4 className="text-sm font-semibold text-gray-800">专利成果展示</h4>
            <p className="text-[11px] text-gray-400 mt-1">集中展示专利、推动成果转化</p>
            <div className="flex items-center gap-1 mt-2 text-[10px] text-purple-600">
              <span>进入专区</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
          <button onClick={() => navigate('/school/match')} className="card-base p-4 hover:shadow-md transition-all group text-left">
            <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center mb-3 group-hover:bg-amber-100 transition-colors">
              <UserCog className="w-5 h-5 text-amber-600" />
            </div>
            <h4 className="text-sm font-semibold text-gray-800">产业教授聘任</h4>
            <p className="text-[11px] text-gray-400 mt-1">发布聘任需求、管理校企教学</p>
            <div className="flex items-center gap-1 mt-2 text-[10px] text-amber-600">
              <span>进入专区</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        </div>
      </div>

      {/* ════════════════ My Stats + Todo ════════════════ */}
      <div className="grid grid-cols-3 gap-4">
        {/* My Stats - 2x3 grid */}
        <div className="col-span-2 card-base">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-[#1a365d]">我的数据概览</h3>
              <p className="text-[10px] text-gray-400 mt-0.5">实时追踪您的需求、供给与合作进展</p>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-gray-400">
              <Activity className="w-3 h-3" />
              数据实时更新
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {myStatCards.map(s => {
              const Icon = s.icon;
              return (
                <button
                  key={s.label}
                  onClick={() => navigate(s.link)}
                  className="p-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all text-left group relative"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${s.color}10` }}>
                      <Icon className="w-4 h-4" style={{ color: s.color }} />
                    </div>
                    {'alert' in s && s.alert && (
                      <span className="min-w-[16px] h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center px-1">{myStats.pendingIntents}</span>
                    )}
                  </div>
                  <p className="text-lg font-bold text-gray-800 leading-tight">{s.value}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{s.label}</p>
                  <ChevronRight className="w-3 h-3 text-gray-300 absolute top-3 right-3 group-hover:text-[#1a365d] group-hover:translate-x-0.5 transition-all" />
                </button>
              );
            })}
          </div>
          
          {/* Mini trend chart */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] text-gray-400">近5个月洽谈趋势</p>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-[10px] text-gray-500"><span className="w-2 h-2 rounded-sm bg-[#1a365d]/20" />新增意向</span>
              </div>
            </div>
            <MiniBarChart data={myTrend} />
          </div>
        </div>

        {/* Todo List */}
        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-[#1a365d]">待办事项</h3>
              {todoCount > 0 && (
                <span className="min-w-[16px] h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center px-1">{todoCount}</span>
              )}
            </div>
            <button onClick={() => navigate('/school/match')} className="text-[10px] text-[#1a365d] hover:underline">查看全部</button>
          </div>
          <div className="space-y-2.5">
            {todoList.map(todo => (
              <button
                key={todo.id}
                onClick={() => navigate('/school/match')}
                className="w-full flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-gray-50 transition-colors text-left group"
              >
                <TodoIcon type={todo.type} />
                <div className="flex-1 min-w-0">
                  <p className={`text-xs leading-relaxed ${todo.priority === 'high' ? 'text-gray-800 font-medium' : 'text-gray-600'}`}>
                    {todo.priority === 'high' && <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 mr-1 align-middle" />}
                    {todo.title}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{todo.time}</p>
                </div>
                <ChevronRight className="w-3 h-3 text-gray-300 shrink-0 mt-2 group-hover:text-[#1a365d] transition-colors" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ════════════════ Platform Stats + Hot Supplies ════════════════ */}
      <div className="grid grid-cols-3 gap-4">
        {/* Platform Stats */}
        <div className="col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#1a365d]">平台数据</h3>
            <span className="text-[10px] text-gray-400">数据统计截至今日</span>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {platformStats.map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="card-base flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${s.color}10` }}>
                    <Icon className="w-5 h-5" style={{ color: s.color }} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">{s.label}</p>
                    <p className="text-base font-bold text-gray-800">{s.value}</p>
                    <p className="text-[10px] text-green-500">{s.change} 本月</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent Activities */}
          <div className="card-base mt-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[#1a365d]">平台动态</h3>
              <Flame className="w-4 h-4 text-orange-400" />
            </div>
            <div className="space-y-3">
              {recentActivities.map(a => {
                const Icon = a.icon;
                return (
                  <div key={a.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-700 leading-relaxed">{a.title}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{a.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Hot Supplies */}
        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-[#c9a84c]" />
              <h3 className="text-sm font-semibold text-[#1a365d]">热门企业供给</h3>
            </div>
            <button onClick={() => navigate('/school/match')} className="text-[10px] text-[#1a365d] hover:underline">更多</button>
          </div>
          <div className="space-y-3">
            {hotSupplies.map(s => (
              <div key={s.id} className="p-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all">
                <div className="flex items-start justify-between">
                  <h4 className="text-xs font-semibold text-gray-800 leading-relaxed">{s.title}</h4>
                  <button
                    onClick={() => toggleFav(s.id)}
                    className={`p-1 rounded transition-colors ${favSupplies.has(s.id) ? 'text-amber-500' : 'text-gray-300 hover:text-amber-400'}`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${favSupplies.has(s.id) ? 'fill-current' : ''}`} />
                  </button>
                </div>
                <p className="text-[10px] text-gray-500 mt-1">{s.org}</p>
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  {s.tags.map(t => <span key={t} className="text-[9px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded">{t}</span>)}
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-50">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-[10px] text-gray-400"><Eye className="w-3 h-3" />{s.views}</span>
                    <span className="flex items-center gap-1 text-[10px] text-gray-400"><Handshake className="w-3 h-3" />{s.intents}条意向</span>
                  </div>
                  <button onClick={() => navigate('/school/match')} className="text-[10px] text-[#1a365d] hover:underline">查看</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
