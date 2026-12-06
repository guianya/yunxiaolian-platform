import { Database, Eye, EyeOff, Share2, Download, Upload, Clock, AlertTriangle, TrendingUp, Activity, Zap, FileText, Users, Workflow, ArrowRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const trendData = [
  { day: '07-06', assets: 3, tasks: 2, access: 15 },
  { day: '07-07', assets: 5, tasks: 4, access: 22 },
  { day: '07-08', assets: 4, tasks: 3, access: 18 },
  { day: '07-09', assets: 6, tasks: 5, access: 28 },
  { day: '07-10', assets: 8, tasks: 6, access: 35 },
  { day: '07-11', assets: 5, tasks: 4, access: 25 },
  { day: '07-12', assets: 7, tasks: 8, access: 42 },
];

const quickEntries = [
  { label: '上传数据', desc: '新增数据资产', icon: Upload, color: '#1a365d', action: 'upload' },
  { label: '发起处理', desc: '新建流水线', icon: Workflow, color: '#c9a84c', action: 'pipeline' },
  { label: '共享设置', desc: '管理对外共享', icon: Share2, color: '#16a34a', action: 'share' },
];

const recentActivities = [
  { id: 1, type: '上传', title: '企业人才需求数据集2025', time: '10分钟前', icon: Upload },
  { id: 2, type: '处理', title: '人才数据清洗流水线执行成功', time: '30分钟前', icon: Zap },
  { id: 3, type: '共享', title: '向计算机学院共享了技能图谱', time: '1小时前', icon: Share2 },
  { id: 4, type: '上传', title: '校企合作项目台账_原始数据', time: '2小时前', icon: Upload },
  { id: 5, type: '处理', title: '合作报告结构化处理执行成功', time: '3小时前', icon: Zap },
];

export default function DataOverview({ onNavigate }: { onNavigate: (page: string) => void }) {
  return (
    <div className="space-y-4">
      {/* Top Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: '数据资产总量', value: '23', sub: '公开8 · 内部11 · 涉密4', icon: Database, color: '#1a365d' },
          { label: '正在运行任务', value: '2', sub: '今日新增8 · 失败1', icon: Activity, color: '#16a34a' },
          { label: '对外共享', value: '6', sub: '共享给5个合作方', icon: Share2, color: '#c9a84c' },
          { label: '共享给我', value: '3', sub: '来自2个校友企业', icon: Download, color: '#2c5282' },
        ].map(s => (
          <div key={s.label} className="card-base cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate(s.label.includes('共享给我') ? 'shared' : s.label.includes('对外') ? 'settings' : 'list')}>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${s.color}15` }}>
                <s.icon className="w-4 h-4" style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className="text-lg font-bold" style={{ color: s.color }}>{s.value}</p>
              </div>
            </div>
            <p className="text-[10px] text-gray-400 mt-2">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card-base">
          <h4 className="text-xs font-semibold text-[#1a365d] mb-2">资产新增趋势</h4>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: 6, fontSize: 11, border: '1px solid #e2e8f0' }} />
              <Bar dataKey="assets" name="新增资产" fill="#1a365d" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card-base">
          <h4 className="text-xs font-semibold text-[#1a365d] mb-2">数据访问趋势</h4>
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: 6, fontSize: 11, border: '1px solid #e2e8f0' }} />
              <Line type="monotone" dataKey="access" name="访问次数" stroke="#16a34a" strokeWidth={2} dot={{ r: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card-base">
          <h4 className="text-xs font-semibold text-[#1a365d] mb-2">处理任务趋势</h4>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: 6, fontSize: 11, border: '1px solid #e2e8f0' }} />
              <Bar dataKey="tasks" name="处理任务" fill="#c9a84c" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Entries + Recent Activities */}
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-1 space-y-3">
          {quickEntries.map(entry => (
            <button
              key={entry.label}
              onClick={() => onNavigate(entry.action === 'upload' ? 'list' : entry.action === 'pipeline' ? 'pipeline' : 'settings')}
              className="w-full card-base hover:shadow-md transition-shadow flex items-center gap-3 text-left"
            >
              <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${entry.color}15` }}>
                <entry.icon className="w-5 h-5" style={{ color: entry.color }} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-800">{entry.label}</p>
                <p className="text-xs text-gray-400">{entry.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300" />
            </button>
          ))}
        </div>
        <div className="col-span-2 card-base">
          <h4 className="text-xs font-semibold text-[#1a365d] mb-3">最近动态</h4>
          <div className="space-y-2">
            {recentActivities.map(a => (
              <div key={a.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                <div className="w-7 h-7 rounded-lg bg-[#1a365d]/10 flex items-center justify-center shrink-0">
                  <a.icon className="w-3.5 h-3.5 text-[#1a365d]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-700 truncate">{a.title}</p>
                </div>
                <span className="text-[10px] text-gray-400 shrink-0">{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Confidential notice */}
      <div className="flex items-start gap-2 p-2 bg-amber-50 rounded-lg">
        <EyeOff className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
        <p className="text-[10px] text-amber-600">涉密数据统计数值已脱敏展示，明细信息需通过安全通道查看</p>
      </div>
    </div>
  );
}
