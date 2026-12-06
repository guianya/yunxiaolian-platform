import { useState, useEffect } from 'react';
import { Building2, Users, Handshake, Database, TrendingUp, TrendingDown, ArrowUpRight, Clock, AlertTriangle } from 'lucide-react';
import { adminService } from '@/lib/services';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const mockStats = [
  { label: '入驻企业', value: '1,286', change: '+12.5%', up: true, icon: Building2, color: '#1a365d' },
  { label: '活跃校友', value: '8,642', change: '+8.3%', up: true, icon: Users, color: '#2c5282' },
  { label: '撮合成功', value: '356', change: '+23.1%', up: true, icon: Handshake, color: '#16a34a' },
  { label: '数据资产', value: '4,521', change: '-2.4%', up: false, icon: Database, color: '#c9a84c' },
];

const trendData = [
  { month: '1月', enterprises: 980, alumni: 6200, matches: 180 },
  { month: '2月', enterprises: 1020, alumni: 6500, matches: 195 },
  { month: '3月', enterprises: 1050, alumni: 6800, matches: 210 },
  { month: '4月', enterprises: 1100, alumni: 7100, matches: 230 },
  { month: '5月', enterprises: 1150, alumni: 7500, matches: 260 },
  { month: '6月', enterprises: 1200, alumni: 8000, matches: 290 },
  { month: '7月', enterprises: 1286, alumni: 8642, matches: 356 },
];

const matchRateData = [
  { name: '技术攻关', value: 35, color: '#1a365d' },
  { name: '人才招聘', value: 25, color: '#2c5282' },
  { name: '联合研发', value: 20, color: '#c9a84c' },
  { name: '项目外包', value: 12, color: '#16a34a' },
  { name: '其他', value: 8, color: '#94a3b8' },
];

const mockPendingTasks = [
  { id: 1, title: '待审核企业入驻申请', count: 12, type: '审核', time: '2小时前', urgency: '高' },
  { id: 2, title: '数据确权待复核', count: 5, type: '复核', time: '4小时前', urgency: '高' },
  { id: 3, title: '撮合异常待处理', count: 3, type: '异常', time: '6小时前', urgency: '中' },
  { id: 4, title: '合规检测报告待查看', count: 2, type: '报告', time: '1天前', urgency: '低' },
];

const recentMatches = [
  { id: 1, org: '计算机学院AI实验室', company: '智云科技有限公司', type: '技术攻关', status: '洽谈中', date: '2025-07-10' },
  { id: 2, org: '材料科学与工程学院', company: '新材股份有限公司', type: '联合研发', status: '已签约', date: '2025-07-09' },
  { id: 3, org: '经济管理学院', company: '校友金融科技公司', type: '人才招聘', status: '匹配成功', date: '2025-07-08' },
  { id: 4, org: '电子信息学院', company: '智联物联科技有限公司', type: '项目外包', status: '洽谈中', date: '2025-07-07' },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(mockStats);
  const [pendingTasks, setPendingTasks] = useState(mockPendingTasks);

  useEffect(() => {
    adminService.stats().then(s => {
      setStats([
        { label: '入驻企业', value: String(s.enterprises.total), change: '', up: true, icon: Building2, color: '#1a365d' },
        { label: '活跃校友', value: String(s.users.total), change: '', up: true, icon: Users, color: '#2c5282' },
        { label: '撮合成功', value: String(s.intents.cooperated), change: '', up: true, icon: Handshake, color: '#16a34a' },
        { label: '数据资产', value: String(s.assets.total), change: '', up: true, icon: Database, color: '#c9a84c' },
      ]);
    }).catch(() => {});
    adminService.reviewQueue().then(q => {
      const tasks: typeof mockPendingTasks = [];
      if (q.enterprises.length) tasks.push({ id: 1, title: '待审核企业入驻申请', count: q.enterprises.length, type: '审核', time: '实时', urgency: '高' });
      if (q.demands.length) tasks.push({ id: 2, title: '待审核供需信息', count: q.demands.length, type: '审核', time: '实时', urgency: '高' });
      setPendingTasks(tasks.length ? tasks : [{ id: 0, title: '暂无待办审核任务', count: 0, type: '完成', time: '实时', urgency: '低' }]);
    }).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1a365d]">管理首页</h1>
          <p className="text-sm text-gray-500 mt-1">平台运营数据总览，实时监控关键指标</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Clock className="w-4 h-4" />
          <span>数据更新于 2025-07-12 14:30</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="stat-card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500">{s.label}</p>
                  <p className="text-2xl font-bold text-[#1a365d] mt-1">{s.value}</p>
                </div>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${s.color}15` }}>
                  <Icon className="w-5 h-5" style={{ color: s.color }} />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-3">
                {s.up ? <TrendingUp className="w-3.5 h-3.5 text-green-600" /> : <TrendingDown className="w-3.5 h-3.5 text-red-500" />}
                <span className={`text-xs font-medium ${s.up ? 'text-green-600' : 'text-red-500'}`}>{s.change}</span>
                <span className="text-xs text-gray-400 ml-1">较上月</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="card-base col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[#1a365d]">平台增长趋势</h3>
            <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-gray-50">
              <option>近7个月</option>
              <option>近12个月</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Line type="monotone" dataKey="enterprises" name="入驻企业" stroke="#1a365d" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="matches" name="撮合数" stroke="#c9a84c" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="alumni" name="活跃校友" stroke="#16a34a" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] mb-4">撮合类型分布</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={matchRateData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value">
                {matchRateData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {matchRateData.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }}></span><span className="text-gray-600">{d.name}</span></div>
                <span className="font-medium text-gray-800">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[#1a365d]">待办任务</h3>
            <button className="text-sm text-[#2c5282] hover:underline flex items-center gap-1">查看全部 <ArrowUpRight className="w-3.5 h-3.5" /></button>
          </div>
          <div className="space-y-3">
            {pendingTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#c9a84c]"></span>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{task.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{task.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge text-xs ${task.urgency === '高' ? 'badge-danger' : task.urgency === '中' ? 'badge-warning' : 'badge-default'}`}>
                    {task.urgency === '高' && <AlertTriangle className="w-3 h-3 inline mr-0.5" />}
                    {task.urgency}
                  </span>
                  <span className="badge badge-warning text-xs">{task.count} 项</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[#1a365d]">最新撮合记录</h3>
            <button className="text-sm text-[#2c5282] hover:underline flex items-center gap-1">查看全部 <ArrowUpRight className="w-3.5 h-3.5" /></button>
          </div>
          <div className="space-y-3">
            {recentMatches.map((m) => (
              <div key={m.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-800 truncate">{m.org}</span>
                    <span className="text-gray-300">→</span>
                    <span className="text-sm font-medium text-gray-800 truncate">{m.company}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="badge badge-default text-[10px] py-0.5">{m.type}</span>
                    <span className="text-xs text-gray-400">{m.date}</span>
                  </div>
                </div>
                <span className={`badge text-xs ${m.status === '已签约' ? 'badge-success' : m.status === '洽谈中' ? 'badge-info' : 'badge-warning'}`}>{m.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
