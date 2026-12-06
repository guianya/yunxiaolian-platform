import { useState } from 'react';
import { Database, Upload, RefreshCw, Shield, BarChart3, GitBranch, Archive, Share2, CheckCircle, AlertCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const qualityTrend = [
  { day: '07-05', score: 88, issues: 12 },
  { day: '07-06', score: 89, issues: 10 },
  { day: '07-07', score: 87, issues: 14 },
  { day: '07-08', score: 90, issues: 8 },
  { day: '07-09', score: 91, issues: 7 },
  { day: '07-10', score: 90, issues: 9 },
  { day: '07-11', score: 92, issues: 5 },
  { day: '07-12', score: 93, issues: 4 },
];

const lifecycleSteps = [
  { id: 1, name: '数据采集录入', desc: '批量导入 · 表单录入 · API对接', icon: Upload, status: 'active', color: '#1a365d' },
  { id: 2, name: '数据清洗加工', desc: '去重 · 标准化 · 异常检测', icon: RefreshCw, status: 'active', color: '#2c5282' },
  { id: 3, name: '数据分级分类', desc: '公开 / 内部 / 涉密 三级分类', icon: Shield, status: 'active', color: '#16a34a' },
  { id: 4, name: '数据脱敏加密', desc: '敏感识别 · 脱敏规则 · 加密存储', icon: Shield, status: 'active', color: '#c9a84c' },
  { id: 5, name: '数据质量监控', desc: '质量评分 · 异常告警 · 报告', icon: BarChart3, status: 'active', color: '#1a365d' },
  { id: 6, name: '数据资产台账', desc: '自动归集 · 资产目录 · 血缘', icon: GitBranch, status: 'active', color: '#2c5282' },
  { id: 7, name: '数据更新维护', desc: '定期同步 · 版本管理 · 留痕', icon: RefreshCw, status: 'pending', color: '#64748b' },
  { id: 8, name: '数据授权共享', desc: '申请 · 审批 · 执行 · 溯源', icon: Share2, status: 'pending', color: '#64748b' },
  { id: 9, name: '数据归档销毁', desc: '生命周期策略 · 归档 · 销毁', icon: Archive, status: 'pending', color: '#64748b' },
];

const dataStats = [
  { label: '数据总量', value: '45.2万条', icon: Database, color: '#1a365d' },
  { label: '质量评分', value: '93.0', icon: BarChart3, color: '#16a34a' },
  { label: '清洗完成率', value: '96.5%', icon: CheckCircle, color: '#2c5282' },
  { label: '异常告警', value: '4项', icon: AlertCircle, color: '#c9a84c' },
];

const recentOperations = [
  { id: 1, action: '数据导入', target: '企业工商信息表', count: 1286, operator: '系统自动', time: '2025-07-12 14:30', status: '成功' },
  { id: 2, action: '数据清洗', target: '校友联系方式表', count: 8642, operator: '系统自动', time: '2025-07-12 13:00', status: '成功' },
  { id: 3, action: '分级分类', target: '企业财务数据表', count: 452, operator: '运营-王芳', time: '2025-07-12 11:20', status: '成功' },
  { id: 4, action: '脱敏处理', target: '个人信息表', count: 3890, operator: '系统自动', time: '2025-07-12 10:45', status: '成功' },
  { id: 5, action: '授权审批', target: '蓝海数据共享申请', count: 156, operator: '运营-李华', time: '2025-07-12 09:30', status: '待审批' },
];

const moduleStatus = [
  { name: '采集与录入', status: '正常', progress: 100, records: 4521 },
  { name: '清洗与加工', status: '正常', progress: 96.5, records: 4521 },
  { name: '分级分类', status: '正常', progress: 100, records: 4521 },
  { name: '脱敏加密', status: '正常', progress: 100, records: 4521 },
  { name: '质量监控', status: '正常', progress: 93, records: 4521 },
  { name: '资产台账', status: '正常', progress: 100, records: 1286 },
  { name: '授权共享', status: '处理中', progress: 78, records: 324 },
  { name: '归档销毁', status: '正常', progress: 100, records: 890 },
];

export default function DataManagement() {
  const [activeStep, setActiveStep] = useState(5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1a365d]">数据管理台</h1>
        <p className="text-sm text-gray-500 mt-1">企业数据全生命周期管理：采集、清洗、分级、脱敏、监控、授权、归档</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {dataStats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${s.color}15` }}>
                  <Icon className="w-5 h-5" style={{ color: s.color }} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{s.label}</p>
                  <p className="text-xl font-bold" style={{ color: s.color }}>{s.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lifecycle Flow */}
      <div className="card-base">
        <h3 className="font-semibold text-[#1a365d] mb-5">数据全生命周期流程</h3>
        <div className="grid grid-cols-3 gap-4">
          {/* Column 1: 数据处理层 */}
          <div>
            <div className="flex items-center gap-2 mb-4 text-sm font-medium text-[#1a365d]">
              <div className="w-1 h-4 bg-[#1a365d] rounded-full"></div>
              数据处理层
            </div>
            <div className="space-y-3">
              {lifecycleSteps.slice(0, 4).map((step) => {
                const Icon = step.icon;
                const isActive = step.id <= activeStep;
                return (
                  <div
                    key={step.id}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${isActive ? 'border-[#1a365d] bg-[#1a365d]/5' : 'border-gray-100 bg-gray-50/50'}`}
                    onClick={() => setActiveStep(step.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isActive ? 'bg-[#1a365d]' : 'bg-gray-200'}`}>
                        <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${isActive ? 'text-[#1a365d]' : 'text-gray-400'}`}>{step.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column 2: 资产管理层 */}
          <div>
            <div className="flex items-center gap-2 mb-4 text-sm font-medium text-[#c9a84c]">
              <div className="w-1 h-4 bg-[#c9a84c] rounded-full"></div>
              资产管理层
            </div>
            <div className="space-y-3">
              {lifecycleSteps.slice(4, 7).map((step) => {
                const Icon = step.icon;
                const isActive = step.id <= activeStep;
                return (
                  <div
                    key={step.id}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${isActive ? 'border-[#c9a84c] bg-[#c9a84c]/5' : 'border-gray-100 bg-gray-50/50'}`}
                    onClick={() => setActiveStep(step.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isActive ? 'bg-[#c9a84c]' : 'bg-gray-200'}`}>
                        <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${isActive ? 'text-[#1a365d]' : 'text-gray-400'}`}>{step.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column 3: 授权与生命周期层 */}
          <div>
            <div className="flex items-center gap-2 mb-4 text-sm font-medium text-[#16a34a]">
              <div className="w-1 h-4 bg-[#16a34a] rounded-full"></div>
              授权与生命周期层
            </div>
            <div className="space-y-3">
              {lifecycleSteps.slice(7, 9).map((step) => {
                const Icon = step.icon;
                const isActive = step.id <= activeStep;
                return (
                  <div
                    key={step.id}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${isActive ? 'border-[#16a34a] bg-[#16a34a]/5' : 'border-gray-100 bg-gray-50/50'}`}
                    onClick={() => setActiveStep(step.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isActive ? 'bg-[#16a34a]' : 'bg-gray-200'}`}>
                        <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${isActive ? 'text-[#1a365d]' : 'text-gray-400'}`}>{step.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Progress arrows between columns */}
        <div className="flex items-center justify-center gap-4 mt-4 text-xs text-gray-400">
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[#1a365d]"></span>数据处理完成 →</span>
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[#c9a84c]"></span>资产管理就绪 →</span>
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]"></span>授权流转就绪</span>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Quality Chart */}
        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[#1a365d]">数据质量趋势</h3>
            <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5" /> 质量稳步提升</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={qualityTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis domain={[80, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Line type="monotone" dataKey="score" name="质量评分" stroke="#16a34a" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Module Status */}
        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] mb-4">模块运行状态</h3>
          <div className="space-y-3">
            {moduleStatus.map((m) => (
              <div key={m.name} className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-24 shrink-0">{m.name}</span>
                <div className="flex-1 progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${m.progress}%`, background: m.status === '处理中' ? '#c9a84c' : '#16a34a' }}></div>
                </div>
                <span className={`text-xs shrink-0 ${m.status === '处理中' ? 'text-amber-600' : 'text-green-600'}`}>{m.status}</span>
                <span className="text-xs text-gray-400 w-12 text-right shrink-0">{m.progress}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Operations */}
      <div className="card-base">
        <h3 className="font-semibold text-[#1a365d] mb-4">最近操作日志</h3>
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">操作类型</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">操作对象</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">数据量</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">操作人</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">时间</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">状态</th>
            </tr>
          </thead>
          <tbody>
            {recentOperations.map((op) => (
              <tr key={op.id} className="border-b border-gray-50 table-row-hover">
                <td className="py-3 px-4 text-sm font-medium text-gray-800">{op.action}</td>
                <td className="py-3 px-4 text-sm text-gray-600">{op.target}</td>
                <td className="py-3 px-4 text-sm text-gray-600">{op.count.toLocaleString()} 条</td>
                <td className="py-3 px-4 text-sm text-gray-600">{op.operator}</td>
                <td className="py-3 px-4 text-xs text-gray-400">{op.time}</td>
                <td className="py-3 px-4"><span className={`badge text-xs ${op.status === '成功' ? 'badge-success' : 'badge-warning'}`}>{op.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
