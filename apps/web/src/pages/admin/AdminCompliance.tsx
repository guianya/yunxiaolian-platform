import { useState, useMemo } from 'react';
import {
  ShieldCheck, ShieldAlert, Shield, AlertTriangle, BarChart3,
  EyeOff, FileText, Lock, Unlock, Search, CheckCircle, XCircle,
  Ban, Settings, Eye, Download, Share2, ClipboardList,
  Send, ChevronRight, X, Clock, RotateCcw, Archive,
  FolderOpen, Info, Stethoscope, Bell, Image,
  HardDrive, Calendar, CheckSquare, Square
} from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart,
  Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { ConfirmModal, useConfirmModal, showToast } from '@/components/ModalUtils';

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

type TabKey = 'dashboard' | 'privacy' | 'inspection' | 'config';
type PrivacyLevel = 'public' | 'internal' | 'secret';
type InspectionStatus = 'pass' | 'warn' | 'fail';

interface ComplianceScore {
  id: number; org: string; type: '企业' | '院系';
  score: number; totalAssets: number; secretAssets: number;
  desensitized: number; sharedAssets: number; lastCheck: string;
}

interface PrivacyLevelDict {
  key: PrivacyLevel; label: string; color: string; bgColor: string;
  rules: { allowOnlineProcess: boolean; allowDownload: boolean; allowShare: boolean; requireDesensitize: boolean };
}

interface InspectionTask {
  id: number; name: string; type: string; status: InspectionStatus;
  targetCount: number; issueCount: number; lastRun: string; nextRun: string; autoRun: boolean;
}

interface ViolationRecord {
  id: number; org: string; type: '企业' | '院系';
  issue: string; severity: 'high' | 'medium' | 'low';
  status: 'pending' | 'rectified' | 'restricted';
  foundDate: string; rectifiedDate?: string;
}

// ═══════════════════════════════════════════════════════════
// Mock Data
// ═══════════════════════════════════════════════════════════

const complianceScores: ComplianceScore[] = [
  { id: 1, org: '智云科技有限公司', type: '企业', score: 96, totalAssets: 286, secretAssets: 12, desensitized: 45, sharedAssets: 34, lastCheck: '2025-07-18' },
  { id: 2, org: '计算机学院AI实验室', type: '院系', score: 94, totalAssets: 245, secretAssets: 28, desensitized: 67, sharedAssets: 12, lastCheck: '2025-07-17' },
  { id: 3, org: '蓝海数据服务有限公司', type: '企业', score: 88, totalAssets: 198, secretAssets: 5, desensitized: 23, sharedAssets: 45, lastCheck: '2025-07-16' },
  { id: 4, org: '经济管理学院', type: '院系', score: 85, totalAssets: 176, secretAssets: 8, desensitized: 34, sharedAssets: 23, lastCheck: '2025-07-15' },
  { id: 5, org: '智联物联科技有限公司', type: '企业', score: 82, totalAssets: 154, secretAssets: 3, desensitized: 12, sharedAssets: 56, lastCheck: '2025-07-14' },
  { id: 6, org: '材料科学与工程学院', type: '院系', score: 78, totalAssets: 134, secretAssets: 15, desensitized: 28, sharedAssets: 18, lastCheck: '2025-07-13' },
  { id: 7, org: '校友金融科技公司', type: '企业', score: 72, totalAssets: 98, secretAssets: 6, desensitized: 8, sharedAssets: 67, lastCheck: '2025-07-12' },
  { id: 8, org: '电子信息学院', type: '院系', score: 68, totalAssets: 87, secretAssets: 9, desensitized: 15, sharedAssets: 34, lastCheck: '2025-07-11' },
];

const levelDistribution = [
  { name: '公开', value: 1856, color: '#16a34a' },
  { name: '内部', value: 2234, color: '#2c5282' },
  { name: '涉密', value: 431, color: '#dc2626' },
];

const securityDimensions = [
  { subject: '数据分级', score: 95, fullMark: 100 },
  { subject: '脱敏处理', score: 88, fullMark: 100 },
  { subject: '合规检测', score: 92, fullMark: 100 },
  { subject: '权属管理', score: 85, fullMark: 100 },
  { subject: '交易溯源', score: 90, fullMark: 100 },
  { subject: '知产保护', score: 87, fullMark: 100 },
];

const privacyDictDefault: PrivacyLevelDict[] = [
  { key: 'public', label: '公开', color: '#16a34a', bgColor: '#dcfce7', rules: { allowOnlineProcess: true, allowDownload: true, allowShare: true, requireDesensitize: false } },
  { key: 'internal', label: '内部', color: '#2c5282', bgColor: '#dbeafe', rules: { allowOnlineProcess: true, allowDownload: true, allowShare: false, requireDesensitize: false } },
  { key: 'secret', label: '涉密', color: '#dc2626', bgColor: '#fee2e2', rules: { allowOnlineProcess: false, allowDownload: false, allowShare: false, requireDesensitize: true } },
];

const inspectionTasks: InspectionTask[] = [
  { id: 1, name: '敏感字段识别检测', type: '字段扫描', status: 'pass', targetCount: 4521, issueCount: 0, lastRun: '2025-07-18 02:00', nextRun: '2025-07-19 02:00', autoRun: true },
  { id: 2, name: '涉密数据外流检测', type: '流向监控', status: 'warn', targetCount: 431, issueCount: 3, lastRun: '2025-07-18 03:00', nextRun: '2025-07-19 03:00', autoRun: true },
  { id: 3, name: '未脱敏共享检测', type: '共享审计', status: 'fail', targetCount: 892, issueCount: 12, lastRun: '2025-07-18 04:00', nextRun: '2025-07-19 04:00', autoRun: true },
  { id: 4, name: '授权过期检测', type: '时效检查', status: 'pass', targetCount: 596, issueCount: 0, lastRun: '2025-07-18 05:00', nextRun: '2025-07-19 05:00', autoRun: true },
  { id: 5, name: '权限越级检测', type: '权限审计', status: 'warn', targetCount: 342, issueCount: 8, lastRun: '2025-07-17 06:00', nextRun: '2025-07-19 06:00', autoRun: false },
];

const violationRecords: ViolationRecord[] = [
  { id: 1, org: '智联物联科技有限公司', type: '企业', issue: '未脱敏个人信息即对外共享', severity: 'high', status: 'pending', foundDate: '2025-07-18' },
  { id: 2, org: '校友金融科技公司', type: '企业', issue: '涉密资产权限设置错误，被设为公开', severity: 'high', status: 'restricted', foundDate: '2025-07-17' },
  { id: 3, org: '电子信息学院', type: '院系', issue: '接口文档未标注数据分级', severity: 'medium', status: 'pending', foundDate: '2025-07-16' },
  { id: 4, org: '材料科学与工程学院', type: '院系', issue: '过期授权未清理，共3条', severity: 'medium', status: 'rectified', foundDate: '2025-07-15', rectifiedDate: '2025-07-17' },
  { id: 5, org: '蓝海数据服务有限公司', type: '企业', issue: '客户数据下载日志缺失', severity: 'low', status: 'pending', foundDate: '2025-07-14' },
];

// ═══════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════

function PrivacyBadge({ level }: { level: PrivacyLevel }) {
  const map = { public: { l: '公开', c: '#16a34a', b: '#dcfce7' }, internal: { l: '内部', c: '#2c5282', b: '#dbeafe' }, secret: { l: '涉密', c: '#dc2626', b: '#fee2e2' } };
  const m = map[level];
  return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium" style={{ color: m.c, background: m.b }}>{m.l}</span>;
}

function ScoreBadge({ score }: { score: number }) {
  if (score >= 90) return <span className="text-xs font-bold text-green-600">{score}</span>;
  if (score >= 75) return <span className="text-xs font-bold text-amber-600">{score}</span>;
  return <span className="text-xs font-bold text-red-600">{score}</span>;
}

function InspStatusBadge({ status }: { status: InspectionStatus }) {
  const map = { pass: { l: '通过', c: 'text-green-600', bg: 'bg-green-50' }, warn: { l: '警告', c: 'text-amber-600', bg: 'bg-amber-50' }, fail: { l: '未通过', c: 'text-red-600', bg: 'bg-red-50' } };
  const m = map[status];
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${m.c} ${m.bg}`}>{status === 'pass' ? <CheckCircle className="w-3 h-3" /> : status === 'warn' ? <AlertTriangle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}{m.l}</span>;
}

function SevBadge({ s }: { s: string }) {
  const m = s === 'high' ? { c: 'text-red-600', bg: 'bg-red-50', t: '高' } : s === 'medium' ? { c: 'text-amber-600', bg: 'bg-amber-50', t: '中' } : { c: 'text-blue-600', bg: 'bg-blue-50', t: '低' };
  return <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${m.c} ${m.bg}`}>{m.t}</span>;
}


// ═══════════════════════════════════════════════════════════
// Tab 1: Compliance Dashboard
// ═══════════════════════════════════════════════════════════

function DashboardTab() {
  const avgScore = Math.round(complianceScores.reduce((a, b) => a + b.score, 0) / complianceScores.length);
  const lowScoreCount = complianceScores.filter(c => c.score < 75).length;
  const lowScoreOrgs = complianceScores.filter(c => c.score < 75);

  return (
    <div className="space-y-5">
      {/* Top Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '平均合规评分', value: avgScore, sub: '全平台企业/院系', icon: ShieldCheck, color: avgScore >= 80 ? '#16a34a' : '#dc2626' },
          { label: '参评主体', value: complianceScores.length, sub: '企业+院系', icon: Shield, color: '#1a365d' },
          { label: '低分预警', value: lowScoreCount, sub: '评分低于75分', icon: AlertTriangle, color: '#dc2626', alert: true },
          { label: '安全综合分', value: '91.2', sub: '平台安全维度', icon: BarChart3, color: '#2c5282' },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card-base relative overflow-hidden">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${s.color}10` }}>
                  <Icon className="w-5 h-5" style={{ color: s.color }} />
                </div>
                <div>
                  <p className="text-xs text-gray-400">{s.label}</p>
                  <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-[10px] text-gray-400">{s.sub}</p>
                </div>
              </div>
              {'alert' in s && s.alert && lowScoreCount > 0 && (
                <div className="absolute top-2 right-2"><span className="animate-pulse w-2 h-2 rounded-full bg-red-500 block" /></div>
              )}
            </div>
          );
        })}
      </div>

      {/* Radar + Distribution */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] text-sm mb-4">安全维度评估</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={securityDimensions}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748b' }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Radar name="安全评分" dataKey="score" stroke="#1a365d" fill="#1a365d" fillOpacity={0.15} strokeWidth={2} />
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="text-center mt-1">
            <span className="text-xs text-gray-400">综合评分 </span>
            <span className="text-base font-bold text-[#1a365d]">{avgScore}</span>
            <span className="text-xs text-gray-400"> /100</span>
          </div>
        </div>

        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] text-sm mb-4">资产分级分布</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={levelDistribution} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={4} dataKey="value">
                {levelDistribution.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {levelDistribution.map(d => (
              <div key={d.name} className="flex items-center justify-between text-sm p-2 rounded-lg" style={{ background: `${d.color}10` }}>
                <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} /><span className="text-gray-700">{d.name}</span></div>
                <span className="font-semibold" style={{ color: d.color }}>{d.value} ({Math.round(d.value / 4521 * 100)}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ranking Table */}
      <div className="card-base">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-[#1a365d] text-sm">企业合规评分排行</h3>
          <span className="text-[10px] text-gray-400">共 {complianceScores.length} 家</span>
        </div>
        <div className="overflow-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['排名', '企业/院系', '合规评分', '资产总量', '涉密资产', '脱敏处理', '对外共享', '最近检测'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 py-2.5 px-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...complianceScores].sort((a, b) => b.score - a.score).map((c, idx) => (
                <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="py-2.5 px-3">
                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold ${idx < 3 ? 'bg-[#1a365d] text-white' : 'bg-gray-100 text-gray-500'}`}>{idx + 1}</span>
                  </td>
                  <td className="py-2.5 px-3 text-sm text-gray-800">{c.org} <span className="text-[10px] text-gray-400">({c.type})</span></td>
                  <td className="py-2.5 px-3"><ScoreBadge score={c.score} /></td>
                  <td className="py-2.5 px-3 text-xs text-gray-500">{c.totalAssets}</td>
                  <td className="py-2.5 px-3 text-xs text-red-500">{c.secretAssets}</td>
                  <td className="py-2.5 px-3 text-xs text-green-600">{c.desensitized}</td>
                  <td className="py-2.5 px-3 text-xs text-blue-600">{c.sharedAssets}</td>
                  <td className="py-2.5 px-3 text-xs text-gray-400">{c.lastCheck}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Low Score Alert */}
      {lowScoreOrgs.length > 0 && (
        <div className="card-base border-red-200 bg-red-50/30">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h3 className="font-semibold text-red-700 text-sm">低分企业预警（评分低于75分）</h3>
          </div>
          <div className="space-y-2">
            {lowScoreOrgs.map(o => (
              <div key={o.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-red-100">
                <div className="flex items-center gap-3">
                  <span className="text-base font-bold text-red-600">{o.score}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{o.org}</p>
                    <p className="text-[10px] text-gray-400">{o.type} · {o.totalAssets}项资产 · 上次检测 {o.lastCheck}</p>
                  </div>
                </div>
                <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100">
                  <Send className="w-3 h-3" /> 下发整改
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Tab 2: Privacy Level Dict & Control
// ═══════════════════════════════════════════════════════════

function PrivacyControlTab() {
  const [levels, setLevels] = useState<PrivacyLevelDict[]>(privacyDictDefault);
  const [editing, setEditing] = useState<PrivacyLevel | null>(null);
  const [editLabel, setEditLabel] = useState('');

  const toggleRule = (levelKey: PrivacyLevel, ruleKey: keyof PrivacyLevelDict['rules']) => {
    setLevels(prev => prev.map(l => l.key === levelKey ? { ...l, rules: { ...l.rules, [ruleKey]: !l.rules[ruleKey] } } : l));
  };

  return (
    <div className="space-y-5">
      {/* Privacy Level Cards */}
      <div className="grid grid-cols-3 gap-4">
        {levels.map(l => (
          <div key={l.key} className="card-base" style={{ borderColor: l.color, borderWidth: '1px' }}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: l.bgColor }}>
                  <Shield className="w-4 h-4" style={{ color: l.color }} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold" style={{ color: l.color }}>{l.label}</h4>
                  <p className="text-[10px] text-gray-400">{l.key}</p>
                </div>
              </div>
              <button onClick={() => { setEditing(l.key); setEditLabel(l.label); }} className="p-1.5 rounded hover:bg-gray-100">
                <Settings className="w-3.5 h-3.5 text-gray-400" />
              </button>
            </div>
            <div className="space-y-2">
              {[
                { key: 'allowOnlineProcess' as const, label: '允许在线处理' },
                { key: 'allowDownload' as const, label: '允许下载' },
                { key: 'allowShare' as const, label: '允许对外共享' },
                { key: 'requireDesensitize' as const, label: '需脱敏处理' },
              ].map(rule => (
                <div key={rule.key} className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                  <span className="text-xs text-gray-600">{rule.label}</span>
                  <button onClick={() => toggleRule(l.key, rule.key)} className={`relative w-9 h-5 rounded-full transition-colors ${l.rules[rule.key] ? 'bg-green-500' : 'bg-gray-300'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all`} style={{ left: l.rules[rule.key] ? '20px' : '2px' }} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setEditing(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-[360px]" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#1a365d]">编辑分级名称</h3>
              <button onClick={() => setEditing(null)} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
            </div>
            <div className="p-5">
              <label className="block text-xs text-gray-500 mb-1.5">分级名称</label>
              <input value={editLabel} onChange={e => setEditLabel(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
            </div>
            <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-100">
              <button onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg text-xs text-gray-500 hover:bg-gray-100">取消</button>
              <button onClick={() => { if (editing && editLabel.trim()) { setLevels(prev => prev.map(l => l.key === editing ? { ...l, label: editLabel.trim() } : l)); setEditing(null); } }} className="px-4 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">保存</button>
            </div>
          </div>
        </div>
      )}

      {/* Secret Asset Strong Control */}
      <div className="card-base border-red-200">
        <div className="flex items-center gap-2 mb-4">
          <ShieldAlert className="w-5 h-5 text-red-500" />
          <h3 className="font-semibold text-red-700 text-sm">涉密资产强管控配置</h3>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: '禁止在线处理', desc: '涉密资产不可在线预览、编辑' },
            { label: '禁止下载', desc: '涉密资产不可下载到本地' },
            { label: '禁止对外共享', desc: '涉密资产不可共享给任何主体' },
          ].map(item => (
            <div key={item.label} className="p-4 rounded-xl border border-red-100 bg-red-50/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-red-700">{item.label}</span>
                <span className="text-[10px] text-red-500 bg-red-100 px-1.5 py-0.5 rounded font-medium">已启用</span>
              </div>
              <p className="text-xs text-red-500/70">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════════
// Tab 3: Compliance Inspection Task Management
// ═══════════════════════════════════════════════════════════

function InspectionTab() {
  const { confirm, isOpen, options, handleClose, onConfirm } = useConfirmModal();
  const [tasks, setTasks] = useState<InspectionTask[]>(inspectionTasks);
  const [violations, setViolations] = useState<ViolationRecord[]>(violationRecords);
  const [vioFilter, setVioFilter] = useState<'all' | 'pending' | 'rectified' | 'restricted'>('all');
  const [showNotifyModal, setShowNotifyModal] = useState<number | null>(null);
  const [notifyContent, setNotifyContent] = useState('');

  const handleRunNow = async (id: number) => {
    const ok = await confirm({ title: '确认执行检测', message: '将立即执行合规检测任务，可能耗时数秒。', confirmText: '立即执行', cancelText: '取消', confirmColor: 'blue', icon: 'info' });
    if (!ok) return;
    setTasks(prev => prev.map(t => t.id === id ? { ...t, lastRun: '2025-07-18 14:00', status: 'pass' as InspectionStatus, issueCount: 0 } : t));
    showToast('检测执行完成', 'success');
  };

  const handleNotify = (id: number) => {
    if (notifyContent.trim()) {
      setViolations(prev => prev.map(v => v.id === id ? { ...v, status: 'restricted' as const } : v));
      setShowNotifyModal(null);
      setNotifyContent('');
      showToast('整改通知已下发，企业共享功能已限制', 'warning');
    }
  };

  const handleRectified = async (id: number) => {
    const v = violations.find(x => x.id === id);
    const ok = await confirm({ title: '确认整改完成', message: `确认「${v?.org || '该企业'}」已完成整改吗？将解除其数据共享限制。`, confirmText: '确认完成', cancelText: '取消', confirmColor: 'blue', icon: 'info' });
    if (!ok) return;
    setViolations(prev => prev.map(v => v.id === id ? { ...v, status: 'rectified' as const, rectifiedDate: '2025-07-18' } : v));
    showToast('整改确认完成，已解除限制', 'success');
  };

  const filteredViolations = vioFilter === 'all' ? violations : violations.filter(v => v.status === vioFilter);

  return (
    <div className="space-y-5">
      {/* Inspection Tasks */}
      <div className="space-y-3">
        {tasks.map(t => (
          <div key={t.id} className={`card-base ${t.status === 'fail' ? 'border-red-100' : t.status === 'warn' ? 'border-amber-100' : ''}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${t.status === 'pass' ? 'bg-green-50' : t.status === 'warn' ? 'bg-amber-50' : 'bg-red-50'}`}>
                  <Stethoscope className={`w-5 h-5 ${t.status === 'pass' ? 'text-green-600' : t.status === 'warn' ? 'text-amber-600' : 'text-red-600'}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-gray-800">{t.name}</h4>
                    <InspStatusBadge status={t.status} />
                    {t.autoRun && <span className="text-[10px] text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded flex items-center gap-0.5"><Clock className="w-3 h-3" />自动</span>}
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-gray-400">
                    <span>检测类型：{t.type}</span>
                    <span>检测对象：{t.targetCount.toLocaleString()} 项</span>
                    {t.issueCount > 0 && <span className="text-red-500">发现 {t.issueCount} 个问题</span>}
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-[10px] text-gray-400">
                    <span>上次执行：{t.lastRun}</span>
                    <span>下次执行：{t.nextRun}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => handleRunNow(t.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10">
                  <RotateCcw className="w-3.5 h-3.5" /> 立即执行
                </button>
                <button className="p-1.5 rounded hover:bg-gray-100"><Settings className="w-3.5 h-3.5 text-gray-400" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Violation Records */}
      <div className="card-base">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#1a365d]" />
            <h3 className="font-semibold text-[#1a365d] text-sm">违规记录与处置</h3>
          </div>
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
            {[{ k: 'all' as const, l: '全部' }, { k: 'pending' as const, l: '待整改' }, { k: 'restricted' as const, l: '已限制' }, { k: 'rectified' as const, l: '已整改' }].map(f => (
              <button key={f.k} onClick={() => setVioFilter(f.k)} className={`px-3 py-1 rounded text-[10px] font-medium transition-colors ${vioFilter === f.k ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}>{f.l}</button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {filteredViolations.map(v => (
            <div key={v.id} className={`p-3 rounded-xl border ${v.status === 'restricted' ? 'border-red-100 bg-red-50/20' : v.status === 'rectified' ? 'border-green-100 bg-green-50/20' : 'border-gray-100'}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-gray-800">{v.org}</span>
                    <span className="text-[10px] text-gray-400">({v.type})</span>
                    <SevBadge s={v.severity} />
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                      v.status === 'pending' ? 'text-amber-600 bg-amber-50' : v.status === 'restricted' ? 'text-red-600 bg-red-50' : 'text-green-600 bg-green-50'
                    }`}>{v.status === 'pending' ? '待整改' : v.status === 'restricted' ? '已限制共享' : '已整改'}</span>
                  </div>
                  <p className="text-xs text-gray-500">{v.issue}</p>
                  <p className="text-[10px] text-gray-400 mt-1">发现于 {v.foundDate}{v.rectifiedDate && ` · 整改于 ${v.rectifiedDate}`}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 ml-3">
                  {v.status === 'pending' && (
                    <>
                      <button onClick={() => setShowNotifyModal(v.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100">
                        <Send className="w-3 h-3" /> 下发整改
                      </button>
                      <button onClick={() => handleRectified(v.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100">
                        <CheckCircle className="w-3 h-3" /> 确认整改
                      </button>
                    </>
                  )}
                  {v.status === 'restricted' && (
                    <button onClick={() => handleRectified(v.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100">
                      <Unlock className="w-3 h-3" /> 解除限制
                    </button>
                  )}
                  {v.status === 'rectified' && (
                    <span className="flex items-center gap-1 text-xs text-green-600"><CheckCircle className="w-3.5 h-3.5" />已完成</span>
                  )}
                </div>
              </div>
            </div>
          ))}
          {filteredViolations.length === 0 && <div className="text-center py-8 text-gray-400 text-sm">无违规记录</div>}
        </div>
      </div>

      {/* Notify Modal */}
      {showNotifyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowNotifyModal(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-[440px]" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#1a365d]">下发整改通知</h3>
              <button onClick={() => setShowNotifyModal(null)} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="p-3 bg-amber-50 rounded-lg border border-amber-100">
                <p className="text-xs text-amber-700">整改通知将发送至企业/院系管理员，同时限制该主体的数据共享功能直至整改完成。</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">整改要求 <span className="text-red-500">*</span></label>
                <textarea value={notifyContent} onChange={e => setNotifyContent(e.target.value)} rows={4} placeholder="请填写具体的整改要求..." className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-200" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-100">
              <button onClick={() => setShowNotifyModal(null)} className="px-4 py-2 rounded-lg text-xs text-gray-500 hover:bg-gray-100">取消</button>
              <button onClick={() => handleNotify(showNotifyModal)} disabled={!notifyContent.trim()} className={`px-4 py-2 rounded-lg text-xs font-medium text-white bg-red-500 hover:bg-red-600 ${!notifyContent.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}>下发并限制共享</button>
            </div>
          </div>
        </div>
      )}
      <ConfirmModal isOpen={isOpen} onClose={handleClose} onConfirm={onConfirm || (() => {})} options={options} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Tab 4: Watermark & Log Audit Global Config
// ═══════════════════════════════════════════════════════════

function ConfigTab() {
  const [watermarkEnabled, setWatermarkEnabled] = useState(true);
  const [watermarkText, setWatermarkText] = useState('{user_name} · {org} · {datetime}');
  const [previewWatermark, setPreviewWatermark] = useState(true);
  const [downloadWatermark, setDownloadWatermark] = useState(true);
  const [logRetention, setLogRetention] = useState(365);
  const [autoArchive, setAutoArchive] = useState(180);

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Watermark Config */}
      <div className="card-base">
        <div className="flex items-center gap-2 mb-4">
          <Image className="w-5 h-5 text-[#1a365d]" />
          <h3 className="font-semibold text-[#1a365d] text-sm">数据水印配置</h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="text-sm font-medium text-gray-800">启用数据水印</p>
              <p className="text-xs text-gray-400 mt-0.5">开启后在数据预览和下载时自动附加水印</p>
            </div>
            <button onClick={() => setWatermarkEnabled(!watermarkEnabled)} className="relative w-12 h-6 rounded-full transition-colors" style={{ background: watermarkEnabled ? '#16a34a' : '#d1d5db' }}>
              <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all" style={{ left: watermarkEnabled ? '26px' : '2px' }} />
            </button>
          </div>

          {watermarkEnabled && (
            <>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">水印模板</label>
                <input value={watermarkText} onChange={e => setWatermarkText(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
                <p className="text-[10px] text-gray-400 mt-1">可用变量：{'{user_name}'}、{'{org}'}、{'{datetime}'}、{'{ip}'}、{'{asset_name}'}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-400 mb-2">水印预览</p>
                <div className="relative h-24 bg-white rounded-lg border border-gray-200 flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                    <span className="text-lg font-bold text-gray-800 transform -rotate-12">张三 · 智云科技 · 2025-07-18 14:30</span>
                  </div>
                  <p className="text-xs text-gray-400">数据预览区域（水印以半透明方式叠加）</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2"><Eye className="w-4 h-4 text-gray-400" /><span className="text-xs text-gray-600">预览时附加水印</span></div>
                  <button onClick={() => setPreviewWatermark(!previewWatermark)} className="relative w-9 h-5 rounded-full transition-colors" style={{ background: previewWatermark ? '#16a34a' : '#d1d5db' }}>
                    <span className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all" style={{ left: previewWatermark ? '20px' : '2px' }} />
                  </button>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2"><Download className="w-4 h-4 text-gray-400" /><span className="text-xs text-gray-600">下载时附加水印</span></div>
                  <button onClick={() => setDownloadWatermark(!downloadWatermark)} className="relative w-9 h-5 rounded-full transition-colors" style={{ background: downloadWatermark ? '#16a34a' : '#d1d5db' }}>
                    <span className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all" style={{ left: downloadWatermark ? '20px' : '2px' }} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Log Retention */}
      <div className="card-base">
        <div className="flex items-center gap-2 mb-4">
          <HardDrive className="w-5 h-5 text-[#1a365d]" />
          <h3 className="font-semibold text-[#1a365d] text-sm">操作日志留存配置</h3>
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">日志留存时长</p>
              <p className="text-xs text-gray-400 mt-0.5">超过此时长的操作日志将被自动归档或删除</p>
            </div>
            <div className="flex items-center gap-2">
              <input type="range" min={30} max={1095} value={logRetention} onChange={e => setLogRetention(Number(e.target.value))} className="w-32" />
              <span className="text-sm font-medium text-[#1a365d] w-16">{logRetention} 天</span>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">自动归档周期</p>
              <p className="text-xs text-gray-400 mt-0.5">超过此天数的日志自动归档到冷存储</p>
            </div>
            <div className="flex items-center gap-2">
              <input type="range" min={30} max={730} value={autoArchive} onChange={e => setAutoArchive(Number(e.target.value))} className="w-32" />
              <span className="text-sm font-medium text-[#1a365d] w-16">{autoArchive} 天</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button className="px-5 py-2.5 rounded-lg text-sm text-gray-500 hover:bg-gray-100 border border-gray-200">恢复默认</button>
        <button className="px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">保存配置</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════

export default function AdminCompliance() {
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');

  const tabs = [
    { key: 'dashboard' as TabKey, label: '合规看板', icon: BarChart3 },
    { key: 'privacy' as TabKey, label: '隐私分级', icon: Lock },
    { key: 'inspection' as TabKey, label: '合规检测', icon: Stethoscope },
    { key: 'config' as TabKey, label: '水印日志', icon: Settings },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1a365d]">安全合规中心</h1>
        <p className="text-sm text-gray-500 mt-1">隐私合规全局看板、分级权限管控、合规检测任务、水印日志审计</p>
      </div>

      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5 w-fit">
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button key={t.key} onClick={() => setActiveTab(t.key)} className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium transition-all ${activeTab === t.key ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              <Icon className="w-3.5 h-3.5" />{t.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'dashboard' && <DashboardTab />}
      {activeTab === 'privacy' && <PrivacyControlTab />}
      {activeTab === 'inspection' && <InspectionTab />}
      {activeTab === 'config' && <ConfigTab />}
    </div>
  );
}
