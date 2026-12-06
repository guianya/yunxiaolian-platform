import { CheckCircle, AlertTriangle, BarChart3, Users, FileCheck, TrendingUp, ArrowUpRight, Clock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const monthlyData = [
  { month: '1月', review: 45, match: 32, deal: 18 },
  { month: '2月', review: 52, match: 38, deal: 22 },
  { month: '3月', review: 48, match: 35, deal: 20 },
  { month: '4月', review: 60, match: 42, deal: 28 },
  { month: '5月', review: 55, match: 40, deal: 25 },
  { month: '6月', review: 68, match: 50, deal: 32 },
  { month: '7月', review: 72, match: 56, deal: 38 },
];

const kpiCards = [
  { label: '本月入驻审核', value: '72', target: '80', progress: 90, icon: FileCheck, color: '#1a365d' },
  { label: '撮合对接数', value: '56', target: '60', progress: 93, icon: Users, color: '#16a34a' },
  { label: '签约成交额', value: '386万', target: '500万', progress: 77, icon: TrendingUp, color: '#c9a84c' },
  { label: '运营效率指数', value: '92.5', target: '95', progress: 97, icon: BarChart3, color: '#2c5282' },
];

const pendingReviews = [
  { id: 1, company: '星辰生物医药公司', type: '入驻审核', applicant: '周杰', date: '2025-07-11', urgency: '高' },
  { id: 2, company: '校友金融科技公司', type: '入驻审核', applicant: '赵强', date: '2025-07-11', urgency: '中' },
  { id: 3, company: '智云科技有限公司', type: '数据确权', applicant: '张明', date: '2025-07-10', urgency: '高' },
  { id: 4, company: '蓝海数据服务有限公司', type: '授权审批', applicant: '陈静', date: '2025-07-10', urgency: '低' },
  { id: 5, company: '绿能环保科技有限公司', type: '申诉处理', applicant: '刘洋', date: '2025-07-09', urgency: '中' },
];

const distributionData = [
  { name: '技术攻关', value: 35, color: '#1a365d' },
  { name: '联合研发', value: 25, color: '#2c5282' },
  { name: '人才招聘', value: 20, color: '#c9a84c' },
  { name: '项目外包', value: 12, color: '#16a34a' },
  { name: '其他', value: 8, color: '#94a3b8' },
];

export default function OperationMonitor() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1a365d]">运营监管看板</h1>
          <p className="text-sm text-gray-500 mt-1">实时监控平台运营指标、审核任务与运营效率</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Clock className="w-4 h-4" />
          <span>数据实时更新</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="stat-card">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${kpi.color}15` }}>
                    <Icon className="w-4.5 h-4.5" style={{ color: kpi.color }} />
                  </div>
                  <span className="text-sm text-gray-500">{kpi.label}</span>
                </div>
              </div>
              <div className="flex items-end gap-2 mb-2">
                <span className="text-2xl font-bold text-[#1a365d]">{kpi.value}</span>
                <span className="text-xs text-gray-400 mb-1">/ 目标 {kpi.target}</span>
              </div>
              <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${kpi.progress}%`, background: kpi.color }}></div>
              </div>
              <p className="text-xs text-gray-400 mt-1">完成度 {kpi.progress}%</p>
            </div>
          );
        })}
      </div>

      {/* Charts + Pending Tasks */}
      <div className="grid grid-cols-3 gap-4">
        {/* Chart */}
        <div className="card-base col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[#1a365d]">月度运营趋势</h3>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#1a365d]"></span>审核</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#16a34a]"></span>撮合</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#c9a84c]"></span>签约</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Area type="monotone" dataKey="review" name="审核" stroke="#1a365d" fill="#1a365d" fillOpacity={0.1} strokeWidth={2} />
              <Area type="monotone" dataKey="match" name="撮合" stroke="#16a34a" fill="#16a34a" fillOpacity={0.1} strokeWidth={2} />
              <Area type="monotone" dataKey="deal" name="签约" stroke="#c9a84c" fill="#c9a84c" fillOpacity={0.1} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Distribution */}
        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] mb-4">业务分布</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={distributionData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value">
                {distributionData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {distributionData.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{ background: d.color }}></span><span className="text-gray-600">{d.name}</span></div>
                <span className="font-medium">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pending Review Queue */}
      <div className="card-base">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-[#1a365d]">审核任务队列</h3>
          <button className="text-sm text-[#2c5282] hover:underline flex items-center gap-1">
            查看全部 <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">企业/申请人</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">任务类型</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">提交日期</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">紧急程度</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">操作</th>
            </tr>
          </thead>
          <tbody>
            {pendingReviews.map((r) => (
              <tr key={r.id} className="border-b border-gray-50 table-row-hover">
                <td className="py-3 px-4">
                  <p className="text-sm font-medium text-gray-800">{r.company}</p>
                  <p className="text-xs text-gray-400">申请人: {r.applicant}</p>
                </td>
                <td className="py-3 px-4"><span className="badge badge-default text-xs">{r.type}</span></td>
                <td className="py-3 px-4 text-sm text-gray-500">{r.date}</td>
                <td className="py-3 px-4">
                  <span className={`badge text-xs ${r.urgency === '高' ? 'badge-danger' : r.urgency === '中' ? 'badge-warning' : 'badge-default'}`}>
                    {r.urgency === '高' && <AlertTriangle className="w-3 h-3 inline mr-1" />}
                    {r.urgency}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1.5">
                    <button className="p-1.5 rounded-md hover:bg-green-50 text-green-600" title="通过"><CheckCircle className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
