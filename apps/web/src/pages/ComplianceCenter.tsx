import { ShieldCheck, AlertTriangle, FileCheck, Lock, EyeOff, Scale, ChevronRight } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

const securityScore = [
  { subject: '数据分级', score: 95, fullMark: 100 },
  { subject: '脱敏处理', score: 88, fullMark: 100 },
  { subject: '合规检测', score: 92, fullMark: 100 },
  { subject: '权属管理', score: 85, fullMark: 100 },
  { subject: '交易溯源', score: 90, fullMark: 100 },
  { subject: '知产保护', score: 87, fullMark: 100 },
];

const levelDistribution = [
  { name: '公开数据', value: 45, color: '#16a34a' },
  { name: '内部数据', value: 38, color: '#c9a84c' },
  { name: '涉密数据', value: 17, color: '#dc2626' },
];

const complianceItems = [
  { id: 1, name: '个人信息保护法合规', status: '合规', score: 98, lastCheck: '2025-07-10' },
  { id: 2, name: '数据安全法合规', status: '合规', score: 95, lastCheck: '2025-07-10' },
  { id: 3, name: '区块链存证完整性', status: '合规', score: 100, lastCheck: '2025-07-11' },
  { id: 4, name: '脱敏规则覆盖率', status: '警告', score: 82, lastCheck: '2025-07-09' },
  { id: 5, name: '权属登记完整率', status: '合规', score: 91, lastCheck: '2025-07-08' },
];

const disputeList = [
  { id: 1, title: '智云科技数据权属争议', parties: '智云科技 vs 平台', status: '调解中', date: '2025-07-10' },
  { id: 2, title: '新材股份联合研发成果归属', parties: '新材股份 vs 材料学院', status: '待受理', date: '2025-07-08' },
  { id: 3, title: '蓝海数据服务接口授权纠纷', parties: '蓝海数据 vs 第三方', status: '已结案', date: '2025-07-05' },
];

const desensitizationLogs = [
  { id: 1, field: '手机号', method: '掩码处理', count: 4521, date: '2025-07-12' },
  { id: 2, field: '身份证号', method: '部分遮蔽', count: 3890, date: '2025-07-12' },
  { id: 3, field: '企业营收', method: '范围化', count: 1286, date: '2025-07-11' },
  { id: 4, field: '客户名单', method: '加密存储', count: 876, date: '2025-07-11' },
];

export default function ComplianceCenter() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1a365d]">安全合规中心</h1>
        <p className="text-sm text-gray-500 mt-1">数据分级管控、隐私合规检测、权属纠纷处置与交易监管溯源</p>
      </div>

      {/* Top Row */}
      <div className="grid grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-green-700" />
            </div>
            <div>
              <p className="text-sm text-gray-500">安全评分</p>
              <p className="text-2xl font-bold text-green-700">91.2</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <FileCheck className="w-5 h-5 text-blue-700" />
            </div>
            <div>
              <p className="text-sm text-gray-500">合规检测项</p>
              <p className="text-2xl font-bold text-[#1a365d]">24</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <p className="text-sm text-gray-500">待处理警告</p>
              <p className="text-2xl font-bold text-amber-700">3</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Scale className="w-5 h-5 text-purple-700" />
            </div>
            <div>
              <p className="text-sm text-gray-500">权属争议</p>
              <p className="text-2xl font-bold text-purple-700">2</p>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-3 gap-4">
        {/* Radar Chart */}
        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] mb-4">安全维度评估</h3>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={securityScore}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748b' }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Radar name="安全评分" dataKey="score" stroke="#1a365d" fill="#1a365d" fillOpacity={0.15} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="text-center mt-2">
            <span className="text-sm text-gray-500">综合评分 </span>
            <span className="text-lg font-bold text-[#1a365d]">91.2</span>
            <span className="text-sm text-gray-400"> /100</span>
          </div>
        </div>

        {/* Data Level Distribution */}
        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] mb-4">数据分级分布</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={levelDistribution} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={4} dataKey="value">
                {levelDistribution.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-3">
            {levelDistribution.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-sm p-2 rounded-lg" style={{ background: `${d.color}10` }}>
                <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }}></span><span className="text-gray-700">{d.name}</span></div>
                <span className="font-semibold" style={{ color: d.color }}>{d.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Compliance Check List */}
        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] mb-4">合规检测状态</h3>
          <div className="space-y-3">
            {complianceItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-800">{item.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">检测于 {item.lastCheck}</p>
                </div>
                <div className="text-right">
                  <span className={`badge text-xs ${item.status === '合规' ? 'badge-success' : 'badge-warning'}`}>{item.status}</span>
                  <p className="text-xs text-gray-500 mt-1">{item.score}分</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Dispute List */}
        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[#1a365d]">权属争议列表</h3>
            <button className="text-sm text-[#2c5282] hover:underline flex items-center gap-1">查看全部 <ChevronRight className="w-3.5 h-3.5" /></button>
          </div>
          <div className="space-y-3">
            {disputeList.map((d) => (
              <div key={d.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-800">{d.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{d.parties} · {d.date}</p>
                </div>
                <span className={`badge text-xs ${d.status === '已结案' ? 'badge-success' : d.status === '调解中' ? 'badge-warning' : 'badge-info'}`}>{d.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Desensitization Logs */}
        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[#1a365d]">脱敏处理记录</h3>
            <div className="flex items-center gap-1 text-sm text-green-600">
              <Lock className="w-3.5 h-3.5" />
              <span>处理中</span>
            </div>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 py-2 px-2">字段</th>
                <th className="text-left text-xs font-semibold text-gray-500 py-2 px-2">处理方式</th>
                <th className="text-left text-xs font-semibold text-gray-500 py-2 px-2">处理量</th>
                <th className="text-left text-xs font-semibold text-gray-500 py-2 px-2">日期</th>
              </tr>
            </thead>
            <tbody>
              {desensitizationLogs.map((log) => (
                <tr key={log.id} className="border-b border-gray-50">
                  <td className="py-2.5 px-2 text-sm text-gray-700">{log.field}</td>
                  <td className="py-2.5 px-2">
                    <span className="flex items-center gap-1 text-xs">
                      {log.method.includes('加密') ? <Lock className="w-3 h-3 text-purple-500" /> : <EyeOff className="w-3 h-3 text-blue-500" />}
                      <span className="text-gray-600">{log.method}</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-2 text-sm font-medium text-gray-800">{log.count.toLocaleString()}</td>
                  <td className="py-2.5 px-2 text-xs text-gray-400">{log.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
