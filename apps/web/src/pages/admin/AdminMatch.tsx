import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { matchService } from '@/lib/match';
import {
  Handshake, Zap, MessageSquare, Search, Filter, ArrowRight,
  CheckCircle, XCircle, TrendingUp, Eye, Clock, AlertTriangle,
  ShieldCheck, BarChart3, Users, FileText, Ban, Play, Pause,
  Settings, ChevronDown, RefreshCw, ExternalLink, Lock,
  Unlock, Phone, Mail, Globe, Building2, GraduationCap, CheckCheck
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { DEMAND_STATUS, INTENT_STATUS, getDemandStatusMeta, getIntentStatusMeta } from '../user/match/enums';
import type { DemandStatus, IntentStatus } from '../user/match/enums';
import AdminTalent from './AdminTalent';
import AdminResearch from './AdminResearch';
import AdminProfessor from './AdminProfessor';
import AdminPatent from './AdminPatent';

// ═══════════════════════════════════════════════════════════
// Mock Data
// ═══════════════════════════════════════════════════════════

const matchData = [
  { month: '1月', auto: 25, manual: 8 },
  { month: '2月', auto: 30, manual: 10 },
  { month: '3月', auto: 28, manual: 7 },
  { month: '4月', auto: 35, manual: 12 },
  { month: '5月', auto: 32, manual: 9 },
  { month: '6月', auto: 40, manual: 15 },
  { month: '7月', auto: 48, manual: 11 },
];

const demandFlowData = [
  { stage: '发布', count: 156 },
  { stage: '审核', count: 142 },
  { stage: '招募', count: 128 },
  { stage: '洽谈', count: 86 },
  { stage: '合作', count: 42 },
];

// 需求审核列表
const mockReviewList = [
  { id: 1, title: '计算机视觉算法研发合作', org: '计算机学院AI实验室', orgType: '高校院系', type: 'tech_rnd', submitter: '王教授', submitTime: '2025-07-14 10:30', status: 'reviewing' as DemandStatus, content: '寻求具有计算机视觉研发能力的企业合作，共同开发工业质检场景的视觉检测算法，预计预算50-80万。' },
  { id: 2, title: '金融科技人才培养计划', org: '经济管理学院', orgType: '高校院系', type: 'talent', submitter: '张主任', submitTime: '2025-07-13 16:20', status: 'reviewing' as DemandStatus, content: '面向校友金融科技企业定向培养复合型人才，企业提供实训基地和导师资源。' },
  { id: 3, title: '物联网传感器技术采购', org: '电子信息学院', orgType: '高校院系', type: 'equipment', submitter: '赵教授', submitTime: '2025-07-12 09:15', status: 'rejected' as DemandStatus, content: '采购一批高精度工业级传感器用于实验室建设，要求支持LoRaWAN协议。', rejectReason: '预算超出年度采购计划上限' },
  { id: 4, title: '纳米涂层材料联合研发', org: '材料科学与工程学院', orgType: '高校院系', type: 'joint_research', submitter: '李教授', submitTime: '2025-07-10 14:00', status: 'recruiting' as DemandStatus, content: '联合开展纳米涂层材料在航空航天领域的应用研究，需企业方提供中试场地。' },
  { id: 5, title: '新能源电池测试服务', org: '化工学院', orgType: '高校院系', type: 'consulting', submitter: '陈教授', submitTime: '2025-07-08 11:30', status: 'recruiting' as DemandStatus, content: '寻求企业合作进行新能源电池性能测试，需要专业测试设备和数据分析能力。' },
];

// 匹配记录列表
const matchList = [
  { id: 1, demand: '计算机视觉算法研发合作', supply: '智能风控系统技术攻关', score: 92, org: '计算机学院AI实验室', company: '智云科技有限公司', type: '技术攻关', status: 'recruiting' as DemandStatus, date: '2025-07-12', matchedBy: 'AI' },
  { id: 2, demand: '新型纳米材料联合研发', supply: '高分子材料改性技术', score: 88, org: '材料科学与工程学院', company: '新材股份有限公司', type: '联合研发', status: 'completed' as DemandStatus, date: '2025-07-11', matchedBy: 'AI' },
  { id: 3, demand: '物联网传感器技术采购', supply: '边缘计算平台开发外包', score: 75, org: '电子信息学院', company: '智联物联科技有限公司', type: '技术合作', status: 'negotiating' as DemandStatus, date: '2025-07-10', matchedBy: '人工' },
  { id: 4, demand: '金融科技人才培养', supply: 'AI算法工程师招聘', score: 82, org: '经济管理学院', company: '校友金融科技公司', type: '人才招聘', status: 'negotiating' as DemandStatus, date: '2025-07-09', matchedBy: 'AI' },
  { id: 5, demand: '新能源电池测试', supply: '生物医药检测服务', score: 65, org: '化工学院', company: '星辰生物医药公司', type: '技术服务', status: 'closed' as DemandStatus, date: '2025-07-08', matchedBy: 'AI' },
];

// 洽谈意向列表
const mockIntentList = [
  { id: 1, demandTitle: '计算机视觉算法研发合作', demandOrg: '计算机学院AI实验室', sender: '智云科技有限公司', senderRole: '企业', receiver: '计算机学院AI实验室', status: 'pending' as IntentStatus, createTime: '2025-07-14 10:30', message: '我公司在工业视觉检测领域有多年经验，希望能合作开发质检算法。' },
  { id: 2, demandTitle: '金融科技人才培养计划', demandOrg: '经济管理学院', sender: '蓝海数据服务', senderRole: '企业', receiver: '经济管理学院', status: 'pending' as IntentStatus, createTime: '2025-07-13 16:45', message: '我们有完善的金融科技实训体系，希望能联合培养人才。' },
  { id: 3, demandTitle: '物联网传感器技术采购', demandOrg: '电子信息学院', sender: '智联物联科技', senderRole: '企业', receiver: '电子信息学院', status: 'accepted' as IntentStatus, createTime: '2025-07-12 09:00', message: '可提供高精度工业级传感器，支持LoRaWAN协议。' },
  { id: 4, demandTitle: 'AI算法能力合作', demandOrg: '计算机学院AI实验室', sender: '校友金融科技公司', senderRole: '企业', receiver: '计算机学院AI实验室', status: 'chatting' as IntentStatus, createTime: '2025-07-10 14:20', message: '寻求合作开发智能风控引擎。' },
  { id: 5, demandTitle: '云计算资源与算力共享', demandOrg: '蓝海数据服务', sender: '经济管理学院', senderRole: '高校', receiver: '蓝海数据服务', status: 'cooperated' as IntentStatus, createTime: '2025-07-08 11:30', message: '提供GPU算力租赁和大数据处理平台。' },
  { id: 6, demandTitle: '边缘计算平台开发', demandOrg: '智联物联科技', sender: '电子信息学院', senderRole: '高校', receiver: '智联物联科技', status: 'rejected' as IntentStatus, createTime: '2025-07-05 10:00', message: '外包开发物联网管理平台。', rejectReason: '已有合作供应商' },
];

// 合作会话列表
const mockSessionList = [
  { id: 1, demandTitle: 'AI工业质检联合实验室', partnerA: '计算机学院AI实验室', partnerB: '智云科技有限公司', status: 'in_progress', lastMessage: '好的，那我们下周一开始第一阶段的数据对接工作。', lastTime: '2025-07-14 15:30', messageCount: 28 },
  { id: 2, demandTitle: '云计算资源与算力共享', partnerA: '蓝海数据服务有限公司', partnerB: '经济管理学院', status: 'completed', lastMessage: '合同已签署，请查收附件中的正式合作协议。', lastTime: '2025-07-13 18:20', messageCount: 45 },
  { id: 3, demandTitle: '金融科技人才培养计划', partnerA: '经济管理学院', partnerB: '校友金融科技公司', status: 'in_progress', lastMessage: '我方对合作方案基本认可，能否调整一下培养周期？', lastTime: '2025-07-12 10:15', messageCount: 16 },
];

// 合作项目列表
const mockProjectList = [
  { id: 1, title: 'AI工业质检联合实验室', org: '计算机学院AI实验室', company: '智云科技有限公司', type: '技术攻关', startDate: '2025-07-10', progress: 35, status: 'in_progress' },
  { id: 2, title: '云计算资源与算力共享', org: '经济管理学院', company: '蓝海数据服务有限公司', type: '数据共享', startDate: '2025-06-15', progress: 100, status: 'completed' },
  { id: 3, title: '金融科技人才培养计划', org: '经济管理学院', company: '校友金融科技公司', type: '人才招聘', startDate: '2025-07-01', progress: 60, status: 'in_progress' },
];

const stats = [
  { label: '本月撮合数', value: '59', change: '+18.2%', icon: Handshake },
  { label: 'AI自动匹配', value: '48', change: '+20%', icon: Zap },
  { label: '人工干预', value: '11', change: '-8.3%', icon: MessageSquare },
  { label: '成功率', value: '86.4%', change: '+3.2%', icon: TrendingUp },
];

// ═══════════════════════════════════════════════════════════
// Helper Components
// ═══════════════════════════════════════════════════════════

function StatusBadge({ status }: { status: DemandStatus | IntentStatus | string }) {
  const meta = getDemandStatusMeta(status) || getIntentStatusMeta(status);
  if (!meta) return <span className="text-xs text-gray-400">{status}</span>;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium" style={{ color: meta.color, backgroundColor: meta.bg }}>
      {meta.label}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════
// Sub-tab: 匹配管理
// ═══════════════════════════════════════════════════════════

function MatchManager() {
  const [selectedMatch, setSelectedMatch] = useState<number | null>(null);
  const [aiEnabled, setAiEnabled] = useState(true);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card-base">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#1a365d]/10 flex items-center justify-center"><Icon className="w-5 h-5 text-[#1a365d]" /></div>
                <div>
                  <p className="text-sm text-gray-500">{s.label}</p>
                  <div className="flex items-center gap-2">
                    <p className="text-xl font-bold text-[#1a365d]">{s.value}</p>
                    <span className="text-xs text-green-600">{s.change}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="card-base col-span-2">
          <h3 className="font-semibold text-[#1a365d] text-sm mb-4">撮合方式趋势</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={matchData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Bar dataKey="auto" name="AI自动匹配" fill="#1a365d" radius={[4, 4, 0, 0]} />
              <Bar dataKey="manual" name="人工干预" fill="#c9a84c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card-base space-y-4">
          <h3 className="font-semibold text-[#1a365d] text-sm">匹配引擎状态</h3>
          <div className="p-4 bg-[#1a365d]/5 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-5 h-5 text-[#c9a84c]" />
              <span className="font-medium text-[#1a365d]">AI匹配引擎</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-gray-400 text-xs">已分析需求</p><p className="font-medium">248 个</p></div>
              <div><p className="text-gray-400 text-xs">生成推荐</p><p className="font-medium">36 组</p></div>
              <div><p className="text-gray-400 text-xs">平均匹配度</p><p className="font-medium">85%</p></div>
              <div><p className="text-gray-400 text-xs">响应时间</p><p className="font-medium">&lt;2s</p></div>
            </div>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm text-gray-600">引擎状态</span>
            <button onClick={() => setAiEnabled(!aiEnabled)} className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${aiEnabled ? 'text-green-600 bg-green-50' : 'text-gray-500 bg-gray-100'}`}>
              {aiEnabled ? <><Play className="w-3 h-3" /> 运行中</> : <><Pause className="w-3 h-3" /> 已暂停</>}
            </button>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm text-gray-600">自动匹配</span>
            <span className="text-xs text-green-600 font-medium">开启</span>
          </div>
        </div>
      </div>

      <div className="card-base">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-[#1a365d] text-sm">匹配记录</h3>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="搜索匹配记录..." className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
            </div>
            <button className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"><Filter className="w-4 h-4" /> 筛选</button>
          </div>
        </div>
        <div className="space-y-3">
          {matchList.map((m) => (
            <div key={m.id} className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${selectedMatch === m.id ? 'border-[#1a365d] bg-[#1a365d]/5' : 'border-gray-100 hover:border-gray-200'}`} onClick={() => setSelectedMatch(selectedMatch === m.id ? null : m.id)}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1a365d]/10 flex items-center justify-center">
                    <span className="text-sm font-bold text-[#1a365d]">{m.score}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-600">{m.type}</span>
                    <StatusBadge status={m.status} />
                    <span className={`text-xs px-2 py-0.5 rounded ${m.matchedBy === 'AI' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>{m.matchedBy}匹配</span>
                  </div>
                </div>
                <span className="text-xs text-gray-400">{m.date}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex-1 bg-blue-50/50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 mb-1">校方需求 · {m.org}</p>
                  <p className="text-sm font-medium text-[#1a365d]">{m.demand}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-[#c9a84c] shrink-0" />
                <div className="flex-1 bg-amber-50/50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 mb-1">企业供给 · {m.company}</p>
                  <p className="text-sm font-medium text-[#1a365d]">{m.supply}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Sub-tab: 需求审核
// ═══════════════════════════════════════════════════════════

function DemandReview() {
  const [filter, setFilter] = useState('全部');

  const [reviewList, setReviewList] = useState(mockReviewList);

  const reload = () => {
    api.get<any[]>('/demands?status=reviewing').then(rows => {
      setReviewList(rows.map((d: any) => ({
        id: d.id, title: d.title, org: d.org, orgType: d.orgType, type: d.type,
        submitter: d.contact, submitTime: d.publishTime, status: d.status as DemandStatus,
        content: d.intro, rejectReason: d.rejectReason,
      })));
    }).catch(() => {});
  };
  useEffect(() => { reload(); }, []);

  const reviewDemand = (id: number, approve: boolean) => {
    api.post(`/demands/${id}/review`, { approve, reason: approve ? '' : '信息不完整，请补充后重新提交' })
      .then(() => reload()).catch(() => {});
  };

  const filtered = filter === '全部' ? reviewList : reviewList.filter(r => getDemandStatusMeta(r.status).label === filter);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
          {['全部', '审核中', '已驳回', '已通过'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-md text-xs font-medium transition-all ${filter === f ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}>{f}</button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input type="text" placeholder="搜索需求..." className="pl-9 pr-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 w-48" />
        </div>
      </div>

      <div className="space-y-2">
        {filtered.map(item => (
          <div key={item.id} className="card-base p-0 overflow-hidden">
            <div className="px-4 py-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-800">{item.title}</span>
                  <span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">{item.type}</span>
                  <StatusBadge status={item.status} />
                </div>
                <span className="text-xs text-gray-400">{item.submitTime}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                <span className="flex items-center gap-1"><Building2 className="w-3 h-3" /> {item.org} · {item.orgType}</span>
                <span className="text-gray-200">|</span>
                <span className="flex items-center gap-1"><Users className="w-3 h-3" /> 提交人：{item.submitter}</span>
              </div>
              <p className="text-xs text-gray-500 line-clamp-2">{item.content}</p>
              {item.status === 'rejected' && item.rejectReason && (
                <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1"><XCircle className="w-3 h-3" /> 驳回理由：{item.rejectReason}</p>
              )}
              <div className="flex items-center gap-2 mt-3">
                {item.status === 'reviewing' && (
                  <>
                    <button onClick={() => reviewDemand(item.id, true)} className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] flex items-center gap-1"><CheckCircle className="w-3 h-3" /> 审核通过</button>
                    <button onClick={() => reviewDemand(item.id, false)} className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 flex items-center gap-1"><XCircle className="w-3 h-3" /> 驳回</button>
                  </>
                )}
                <button className="px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:bg-gray-50 flex items-center gap-1"><Eye className="w-3 h-3" /> 查看详情</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Sub-tab: 洽谈意向
// ═══════════════════════════════════════════════════════════

function IntentManager() {
  const [filter, setFilter] = useState('全部');

  const [intentList, setIntentList] = useState(mockIntentList);

  useEffect(() => {
    matchService.listIntents('incoming').then(rows => {
      setIntentList(rows.map((i: any) => ({
        id: i.id, demandTitle: i.title, demandOrg: i.targetOrg,
        sender: i.targetContact, senderRole: i.targetRole, receiver: i.targetOrg,
        status: i.intentStatus as IntentStatus, createTime: i.time, message: i.message,
        rejectReason: undefined,
      })));
    }).catch(() => {});
  }, []);

  const filtered = filter === '全部' ? intentList : intentList.filter(i => getIntentStatusMeta(i.status).label === filter);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
          {['全部', '待响应', '洽谈中', '已合作', '已拒绝'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-md text-xs font-medium transition-all ${filter === f ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}>{f}</button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input type="text" placeholder="搜索意向..." className="pl-9 pr-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 w-48" />
        </div>
      </div>

      <div className="space-y-2">
        {filtered.map(intent => (
          <div key={intent.id} className="card-base p-0 overflow-hidden">
            <div className="px-4 py-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-800">{intent.demandTitle}</span>
                  <StatusBadge status={intent.status} />
                </div>
                <span className="text-xs text-gray-400">{intent.createTime}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-400 mb-2">
                <span className="flex items-center gap-1"><ArrowRight className="w-3 h-3 text-gray-300" /> 发起方：{intent.sender}（{intent.senderRole}）</span>
                <span className="flex items-center gap-1"><ArrowRight className="w-3 h-3 text-gray-300" /> 接收方：{intent.receiver}</span>
              </div>
              <p className="text-xs text-gray-500">{intent.message}</p>
              {intent.rejectReason && (
                <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1"><XCircle className="w-3 h-3" /> 拒绝理由：{intent.rejectReason}</p>
              )}
              <div className="flex items-center gap-2 mt-3">
                <button className="px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:bg-gray-50 flex items-center gap-1"><Eye className="w-3 h-3" /> 查看详情</button>
                {intent.status === 'pending' && (
                  <button className="px-3 py-1.5 rounded-lg text-xs text-amber-600 bg-amber-50 hover:bg-amber-100 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> 人工介入</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Sub-tab: 合作会话
// ═══════════════════════════════════════════════════════════

function SessionMonitor() {
  const [sessionList, setSessionList] = useState(mockSessionList);

  useEffect(() => {
    api.get<any[]>('/sessions').then(rows => {
      setSessionList(rows.map((s: any) => ({
        id: s.id, demandTitle: s.title, partnerA: s.partyA, partnerB: s.partyB,
        status: s.status, lastMessage: s.lastMessage, lastTime: s.lastTime, messageCount: 0,
      })));
    }).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="card-base">
          <p className="text-xs text-gray-400">进行中会话</p>
          <p className="text-2xl font-bold text-[#1a365d]">12</p>
        </div>
        <div className="card-base">
          <p className="text-xs text-gray-400">已完成会话</p>
          <p className="text-2xl font-bold text-green-600">28</p>
        </div>
        <div className="card-base">
          <p className="text-xs text-gray-400">已终止会话</p>
          <p className="text-2xl font-bold text-gray-500">5</p>
        </div>
      </div>

      <div className="space-y-2">
        {sessionList.map(session => (
          <div key={session.id} className="card-base p-0 overflow-hidden">
            <div className="px-4 py-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-800">{session.demandTitle}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${session.status === 'completed' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                    {session.status === 'completed' ? '已完成' : session.status === 'terminated' ? '已终止' : '进行中'}
                  </span>
                </div>
                <span className="text-xs text-gray-400">{session.lastTime}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-400 mb-2">
                <span>{session.partnerA}</span>
                <span className="text-gray-200">↔</span>
                <span>{session.partnerB}</span>
                <span className="text-gray-200">|</span>
                <span>{session.messageCount} 条消息</span>
              </div>
              <p className="text-xs text-gray-500 truncate">最近：{session.lastMessage}</p>
              <div className="flex items-center gap-2 mt-3">
                <button className="px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:bg-gray-50 flex items-center gap-1"><Eye className="w-3 h-3" /> 查看会话</button>
                <button className="px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:bg-gray-50 flex items-center gap-1"><FileText className="w-3 h-3" /> 导出记录</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Sub-tab: 合作项目
// ═══════════════════════════════════════════════════════════

function ProjectTracker() {
  const [projectList, setProjectList] = useState(mockProjectList);

  useEffect(() => {
    matchService.listProjects().then(rows => {
      setProjectList(rows.map((p: any) => ({
        id: p.id, title: p.title, org: '', company: p.partner, type: p.type,
        startDate: p.startDate, progress: p.progress, status: p.statusCode,
      })));
    }).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-3">
        <div className="card-base">
          <p className="text-xs text-gray-400">进行中项目</p>
          <p className="text-2xl font-bold text-[#1a365d]">8</p>
        </div>
        <div className="card-base">
          <p className="text-xs text-gray-400">已完成项目</p>
          <p className="text-2xl font-bold text-green-600">15</p>
        </div>
        <div className="card-base">
          <p className="text-xs text-gray-400">已终止项目</p>
          <p className="text-2xl font-bold text-gray-500">3</p>
        </div>
        <div className="card-base">
          <p className="text-xs text-gray-400">平均合作周期</p>
          <p className="text-2xl font-bold text-[#c9a84c]">45天</p>
        </div>
      </div>

      <div className="space-y-2">
        {projectList.map(project => (
          <div key={project.id} className="card-base p-0 overflow-hidden">
            <div className="px-4 py-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-800">{project.title}</span>
                  <span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">{project.type}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${project.status === 'completed' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                    {project.status === 'completed' ? '已完成' : '进行中'}
                  </span>
                </div>
                <span className="text-xs text-gray-400">启动：{project.startDate}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
                <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" /> {project.org}</span>
                <span className="text-gray-200">|</span>
                <span className="flex items-center gap-1"><Building2 className="w-3 h-3" /> {project.company}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-gray-400">进度</span>
                    <span className="text-gray-600 font-medium">{project.progress}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${project.progress}%`, background: project.status === 'completed' ? '#16a34a' : '#1a365d' }} />
                  </div>
                </div>
                <button className="px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:bg-gray-50 flex items-center gap-1 shrink-0"><Eye className="w-3 h-3" /> 查看</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Sub-tab: 流程漏斗
// ═══════════════════════════════════════════════════════════

function FlowFunnel() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-5 gap-3">
        {demandFlowData.map((d, idx) => (
          <div key={d.stage} className="card-base text-center relative">
            <div className="w-10 h-10 rounded-full bg-[#1a365d]/10 flex items-center justify-center mx-auto mb-2">
              <span className="text-sm font-bold text-[#1a365d]">{idx + 1}</span>
            </div>
            <p className="text-xs text-gray-500">{d.stage}</p>
            <p className="text-xl font-bold text-[#1a365d]">{d.count}</p>
            {idx > 0 && (
              <p className="text-[10px] text-gray-400">转化率 {Math.round((d.count / demandFlowData[idx - 1].count) * 100)}%</p>
            )}
            {idx < demandFlowData.length - 1 && (
              <div className="hidden md:block absolute top-8 -right-4 w-6 h-px bg-gray-200" />
            )}
          </div>
        ))}
      </div>

      <div className="card-base">
        <h3 className="font-semibold text-[#1a365d] text-sm mb-4">端到端转化趋势</h3>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={matchData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
            <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
            <Line type="monotone" dataKey="auto" name="撮合成功" stroke="#16a34a" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="manual" name="洽谈发起" stroke="#1a365d" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Main AdminMatch Component
// ═══════════════════════════════════════════════════════════

export default function AdminMatch() {
  const [activeTab, setActiveTab] = useState('match');
  const [sceneTab, setSceneTab] = useState<'match' | 'talent' | 'research' | 'patent' | 'professor'>('match');

  const tabs = [
    { key: 'match', label: '匹配管理', icon: Zap, desc: 'AI匹配记录与引擎状态' },
    { key: 'review', label: '需求审核', icon: ShieldCheck, desc: '校方需求审核管理' },
    { key: 'intent', label: '洽谈意向', icon: MessageSquare, desc: '全部洽谈意向追踪' },
    { key: 'session', label: '合作会话', icon: Users, desc: '在线沟通会话监管' },
    { key: 'project', label: '合作项目', icon: Handshake, desc: '已达成合作跟踪' },
    { key: 'funnel', label: '流程漏斗', icon: BarChart3, desc: '端到端转化分析' },
  ];

  return (
    <div className="space-y-5">
      {/* 场景切换 */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5 w-fit">
        {[
          { key: 'match' as const, label: '撮合大厅' },
          { key: 'talent' as const, label: '人才招聘' },
          { key: 'research' as const, label: '科研合作' },
          { key: 'patent' as const, label: '专利成果' },
          { key: 'professor' as const, label: '产业教授' },
        ].map(t => (
          <button key={t.key} onClick={() => setSceneTab(t.key)} className={`px-4 py-2 rounded-md text-xs font-medium transition-all ${sceneTab === t.key ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {sceneTab === 'match' && (
      <>
      <div>
        <h1 className="text-2xl font-bold text-[#1a365d]">撮合管理</h1>
        <p className="text-sm text-gray-500 mt-1">管理校企供需匹配结果，人工干预异常匹配，跟踪合作进展</p>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-1 border-b border-gray-200">
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                activeTab === t.key
                  ? 'border-[#1a365d] text-[#1a365d]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'match' && <MatchManager />}
      {activeTab === 'review' && <DemandReview />}
      {activeTab === 'intent' && <IntentManager />}
      {activeTab === 'session' && <SessionMonitor />}
      {activeTab === 'project' && <ProjectTracker />}
      {activeTab === 'funnel' && <FlowFunnel />}
      </>)}

      {sceneTab === 'talent' && <AdminTalent />}
      {sceneTab === 'research' && <AdminResearch />}
      {sceneTab === 'patent' && <AdminPatent />}
      {sceneTab === 'professor' && <AdminProfessor />}
    </div>
  );
}
