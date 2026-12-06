import { useState, useMemo } from 'react';
import {
  Eye, Download, FileText, Search, Filter, Calendar,
  CheckCircle, XCircle, AlertTriangle, Clock, FileSpreadsheet,
  ChevronDown, Activity, User, Globe, HardDrive, Share2,
  Workflow, Zap, Shield, ArrowRight, Database
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// ═══════════════════════════════════════════════════════════
// Types & Mock Data
// ═══════════════════════════════════════════════════════════

type LogAction = '查看' | '下载' | '数据处理' | '共享' | '授权' | '登录';
type LogResult = '成功' | '失败' | '告警';

interface LogRecord {
  id: number;
  time: string;
  operator: string;
  operatorType: string;
  targetAsset: string;
  action: LogAction;
  ip: string;
  result: LogResult;
  source: string;
  detail?: string;
}

const allLogs: LogRecord[] = [
  { id: 1, time: '2025-07-14 14:32:18', operator: '王芳', operatorType: '企业管理员', targetAsset: '企业人才需求数据集2025', action: '数据处理', ip: '192.168.1.45', result: '成功', source: 'Web端', detail: '执行清洗流水线，处理1286条数据' },
  { id: 2, time: '2025-07-14 13:15:42', operator: '李明', operatorType: '数据分析师', targetAsset: '校友人才技能图谱', action: '查看', ip: '192.168.1.32', result: '成功', source: 'Web端' },
  { id: 3, time: '2025-07-14 12:08:55', operator: '张丽', operatorType: '运营人员', targetAsset: '产学研合作意向报告Q2', action: '下载', ip: '192.168.1.28', result: '成功', source: 'Web端' },
  { id: 4, time: '2025-07-14 11:45:30', operator: '赵强', operatorType: '外部合作方', targetAsset: 'AI算法能力接口文档', action: '查看', ip: '10.0.3.12', result: '告警', source: 'API调用', detail: '非工作时间访问，触发安全告警' },
  { id: 5, time: '2025-07-14 10:22:17', operator: '系统自动', operatorType: '系统', targetAsset: '技术研发投入分析模型', action: '数据处理', ip: '127.0.0.1', result: '失败', source: '定时任务', detail: '脱敏规则冲突，处理中断' },
  { id: 6, time: '2025-07-14 09:58:03', operator: '刘洋', operatorType: '企业管理员', targetAsset: '校企合作项目台账', action: '共享', ip: '192.168.1.45', result: '成功', source: 'Web端', detail: '授权蓝海数据服务查看权限' },
  { id: 7, time: '2025-07-14 08:30:00', operator: '陈静', operatorType: '数据分析师', targetAsset: '企业人才需求数据集2025', action: '查看', ip: '192.168.1.56', result: '成功', source: '移动端' },
  { id: 8, time: '2025-07-13 22:15:38', operator: '赵强', operatorType: '外部合作方', targetAsset: '校友人才技能图谱', action: '下载', ip: '10.0.3.12', result: '成功', source: 'API调用' },
  { id: 9, time: '2025-07-13 18:42:21', operator: '系统自动', operatorType: '系统', targetAsset: '全部数据集', action: '数据处理', ip: '127.0.0.1', result: '成功', source: '定时任务', detail: '每日凌晨备份任务完成' },
  { id: 10, time: '2025-07-13 16:20:05', operator: '王芳', operatorType: '企业管理员', targetAsset: '核心专利清单', action: '查看', ip: '192.168.1.45', result: '失败', source: 'Web端', detail: '涉密资产权限不足' },
  { id: 11, time: '2025-07-13 14:10:33', operator: '李明', operatorType: '数据分析师', targetAsset: '企业营收预测数据', action: '共享', ip: '192.168.1.32', result: '告警', source: 'Web端', detail: '尝试共享涉密资产，已被拦截' },
  { id: 12, time: '2025-07-13 11:05:48', operator: '张丽', operatorType: '运营人员', targetAsset: '校友企业名录', action: '下载', ip: '192.168.1.28', result: '成功', source: 'Web端' },
];

const accessTrend = [
  { day: '07-08', views: 18, downloads: 5, processing: 3 },
  { day: '07-09', views: 22, downloads: 7, processing: 4 },
  { day: '07-10', views: 15, downloads: 4, processing: 2 },
  { day: '07-11', views: 28, downloads: 9, processing: 5 },
  { day: '07-12', views: 25, downloads: 8, processing: 6 },
  { day: '07-13', views: 30, downloads: 11, processing: 4 },
  { day: '07-14', views: 20, downloads: 6, processing: 5 },
];

// ═══════════════════════════════════════════════════════════
// Result Badge
// ═══════════════════════════════════════════════════════════

function ResultBadge({ result }: { result: LogResult }) {
  const map: Record<LogResult, { cls: string; icon: typeof CheckCircle }> = {
    '成功': { cls: 'bg-green-50 text-green-600', icon: CheckCircle },
    '失败': { cls: 'bg-red-50 text-red-600', icon: XCircle },
    '告警': { cls: 'bg-amber-50 text-amber-600', icon: AlertTriangle },
  };
  const { cls, icon: Icon } = map[result];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${cls}`}>
      <Icon className="w-3 h-3" /> {result}
    </span>
  );
}

function ActionBadge({ action }: { action: LogAction }) {
  const map: Record<LogAction, { cls: string; icon: typeof Eye }> = {
    '查看': { cls: 'bg-blue-50 text-blue-600', icon: Eye },
    '下载': { cls: 'bg-purple-50 text-purple-600', icon: Download },
    '数据处理': { cls: 'bg-[#1a365d]/10 text-[#1a365d]', icon: Zap },
    '共享': { cls: 'bg-green-50 text-green-600', icon: Share2 },
    '授权': { cls: 'bg-amber-50 text-amber-600', icon: Shield },
    '登录': { cls: 'bg-gray-50 text-gray-500', icon: User },
  };
  const { cls, icon: Icon } = map[action];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${cls}`}>
      <Icon className="w-3 h-3" /> {action}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════
// Main LogsPage Component
// ═══════════════════════════════════════════════════════════

export default function LogsPage() {
  const [timeRange, setTimeRange] = useState('7');
  const [actionFilter, setActionFilter] = useState('全部');
  const [resultFilter, setResultFilter] = useState('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showExport, setShowExport] = useState(false);

  const filtered = useMemo(() => {
    let result = [...allLogs];
    if (actionFilter !== '全部') result = result.filter(l => l.action === actionFilter);
    if (resultFilter !== '全部') result = result.filter(l => l.result === resultFilter);
    if (searchQuery.trim()) {
      result = result.filter(l =>
        l.operator.includes(searchQuery) || l.targetAsset.includes(searchQuery) || l.ip.includes(searchQuery)
      );
    }
    return result;
  }, [actionFilter, resultFilter, searchQuery]);

  const actionOptions: { label: string; value: string; count: number }[] = [
    { label: '全部', value: '全部', count: allLogs.length },
    { label: '查看', value: '查看', count: allLogs.filter(l => l.action === '查看').length },
    { label: '下载', value: '下载', count: allLogs.filter(l => l.action === '下载').length },
    { label: '数据处理', value: '数据处理', count: allLogs.filter(l => l.action === '数据处理').length },
    { label: '共享', value: '共享', count: allLogs.filter(l => l.action === '共享').length },
    { label: '授权', value: '授权', count: allLogs.filter(l => l.action === '授权').length },
  ];

  return (
    <div className="space-y-4">
      {/* ── Trend Chart ── */}
      <div className="card-base">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-[#1a365d]">访问趋势</h3>
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
            {[
              { label: '近7天', value: '7' },
              { label: '近30天', value: '30' },
              { label: '自定义', value: 'custom' },
            ].map(opt => (
              <button
                key={opt.value}
                onClick={() => setTimeRange(opt.value)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  timeRange === opt.value ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={accessTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
            <Line type="monotone" dataKey="views" name="查看" stroke="#1a365d" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="downloads" name="下载" stroke="#c9a84c" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="processing" name="数据处理" stroke="#16a34a" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex items-center justify-center gap-6 mt-2">
          {[
            { label: '查看', color: '#1a365d' },
            { label: '下载', color: '#c9a84c' },
            { label: '数据处理', color: '#16a34a' },
          ].map(item => (
            <span key={item.label} className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="flex items-center gap-2 flex-wrap">
        {actionOptions.map(opt => (
          <button
            key={opt.value}
            onClick={() => setActionFilter(opt.value)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${
              actionFilter === opt.value ? 'bg-[#1a365d] text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
            }`}
          >
            {opt.label}
            <span className={`text-[10px] px-1 py-0.5 rounded-full ${
              actionFilter === opt.value ? 'bg-white/20' : 'bg-gray-200 text-gray-400'
            }`}>
              {opt.count}
            </span>
          </button>
        ))}
        <div className="w-px h-4 bg-gray-200 mx-1" />
        {['全部', '成功', '失败', '告警'].map(r => (
          <button
            key={r}
            onClick={() => setResultFilter(r as LogResult | '全部')}
            className={`px-3 py-1 rounded-full text-xs transition-all ${
              resultFilter === r ? 'text-[#1a365d] bg-[#1a365d]/5 font-medium' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            {r}
          </button>
        ))}
        <div className="flex-1" />
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="搜索操作人、资产、IP..."
            className="pl-9 pr-3 py-1.5 rounded-lg border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 w-48"
          />
        </div>
        <div className="relative">
          <button
            onClick={() => setShowExport(!showExport)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 border border-gray-200 hover:bg-gray-50"
          >
            <Download className="w-3.5 h-3.5" /> 导出
          </button>
          {showExport && (
            <div className="absolute right-0 top-full mt-1 w-36 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-30">
              <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
                <FileSpreadsheet className="w-4 h-4 text-green-600" /> Excel
              </button>
              <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
                <FileText className="w-4 h-4 text-red-500" /> PDF
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Log List ── */}
      <div className="card-base overflow-hidden p-0">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              {['操作时间', '操作人', '目标资产', '操作行为', 'IP地址', '操作结果', '来源'].map(h => (
                <th key={h} className="text-left text-xs font-semibold text-gray-500 py-3 px-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(log => (
              <>
                <tr
                  key={log.id}
                  onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
                  className={`border-b border-gray-50 transition-colors cursor-pointer ${
                    expandedId === log.id ? 'bg-[#1a365d]/[0.02]' : 'hover:bg-gray-50/50'
                  }`}
                >
                  <td className="py-3 px-3 text-xs text-gray-500 whitespace-nowrap font-mono">{log.time}</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                        <User className="w-3 h-3 text-gray-400" />
                      </div>
                      <div>
                        <span className="text-xs font-medium text-gray-700">{log.operator}</span>
                        <span className="text-[10px] text-gray-400 ml-1">{log.operatorType}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-xs text-gray-600 max-w-[160px] truncate" title={log.targetAsset}>
                    {log.targetAsset}
                  </td>
                  <td className="py-3 px-3"><ActionBadge action={log.action} /></td>
                  <td className="py-3 px-3 text-xs text-gray-400 font-mono">{log.ip}</td>
                  <td className="py-3 px-3"><ResultBadge result={log.result} /></td>
                  <td className="py-3 px-3 text-xs text-gray-400">{log.source}</td>
                </tr>
                {expandedId === log.id && log.detail && (
                  <tr className="bg-[#1a365d]/[0.02]">
                    <td colSpan={7} className="px-3 pb-3">
                      <div className="flex items-center gap-2 pl-[1px]">
                        <ArrowRight className="w-3 h-3 text-gray-300" />
                        <span className="text-xs text-gray-500">{log.detail}</span>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12">
            <Activity className="w-10 h-10 text-gray-200 mx-auto" />
            <p className="text-gray-400 text-sm mt-2">未找到匹配的日志记录</p>
          </div>
        )}
      </div>

      {/* ── Summary Footer ── */}
      <div className="flex items-center justify-between text-xs text-gray-400 px-1">
        <span>共 {filtered.length} 条记录</span>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3 text-green-400" /> 成功 {filtered.filter(l => l.result === '成功').length}</span>
          <span className="flex items-center gap-1"><XCircle className="w-3 h-3 text-red-400" /> 失败 {filtered.filter(l => l.result === '失败').length}</span>
          <span className="flex items-center gap-1"><AlertTriangle className="w-3 h-3 text-amber-400" /> 告警 {filtered.filter(l => l.result === '告警').length}</span>
        </div>
      </div>

      {/* Pipeline Log Note */}
      <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-xl border border-blue-100">
        <Workflow className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
        <p className="text-xs text-blue-700">
          数据处理流水线的所有执行记录已自动同步汇总至本页面。操作类型为「数据处理」的日志即来自流水线执行记录。
        </p>
      </div>
    </div>
  );
}
