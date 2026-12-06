import { useState, useEffect } from 'react';
import { Handshake, Plus, Zap, MessageSquare, FileCheck, Search, Filter, ArrowRight } from 'lucide-react';
import { matchService } from '@/lib/match';

const mockSchoolDemands = [
  { id: 1, title: '计算机视觉算法研发合作', org: '计算机学院AI实验室', type: '技术攻关', tags: ['AI', '视觉识别'], budget: '50-80万', deadline: '2025-09-30', status: '进行中' },
  { id: 2, title: '新型纳米材料联合研发', org: '材料科学与工程学院', type: '联合研发', tags: ['新材料', '纳米'], budget: '100-200万', deadline: '2025-12-31', status: '进行中' },
  { id: 3, title: '金融科技人才培养计划', org: '经济管理学院', type: '人才招聘', tags: ['金融科技', '人才'], budget: '面议', deadline: '2025-08-15', status: '新发布' },
  { id: 4, title: '物联网传感器技术采购', org: '电子信息学院', type: '技术采购', tags: ['IoT', '传感器'], budget: '30-50万', deadline: '2025-08-30', status: '进行中' },
  { id: 5, title: '新能源电池测试服务', org: '化工学院', type: '项目外包', tags: ['新能源', '测试'], budget: '20-40万', deadline: '2025-10-15', status: '新发布' },
];

const mockEnterpriseDemands = [
  { id: 1, title: '智能风控系统技术攻关', company: '校友金融科技公司', type: '技术攻关', tags: ['FinTech', '风控'], budget: '80-120万', deadline: '2025-10-30', status: '新发布' },
  { id: 2, title: '高分子材料改性技术', company: '新材股份有限公司', type: '联合研发', tags: ['材料', '改性'], budget: '150-300万', deadline: '2025-12-31', status: '进行中' },
  { id: 3, title: 'AI算法工程师招聘', company: '智云科技有限公司', type: '人才招聘', tags: ['AI', '算法'], budget: '面议', deadline: '2025-08-20', status: '进行中' },
  { id: 4, title: '边缘计算平台开发外包', company: '智联物联科技有限公司', type: '项目外包', tags: ['边缘计算', 'IoT'], budget: '60-100万', deadline: '2025-11-30', status: '新发布' },
  { id: 5, title: '生物医药检测技术服务', company: '星辰生物医药公司', type: '技术采购', tags: ['生物医药', '检测'], budget: '40-60万', deadline: '2025-09-15', status: '进行中' },
];

type HallItem = { id: number; title: string; org?: string; company?: string; type: string; tags: string[]; budget: string; deadline: string; status: string };

// 后端需求状态 → 大厅标签
function statusLabel(s: string): string {
  return s === 'recruiting' ? '新发布' : s === 'negotiating' ? '进行中' : '进行中';
}

const matchResults = [
  { id: 1, demand: '计算机视觉算法研发合作', supply: '智能风控系统技术攻关', score: 92, org: '计算机学院AI实验室', company: '智云科技有限公司', type: '技术攻关' },
  { id: 2, demand: '新型纳米材料联合研发', supply: '高分子材料改性技术', score: 88, org: '材料科学与工程学院', company: '新材股份有限公司', type: '联合研发' },
  { id: 3, demand: '物联网传感器技术采购', supply: '边缘计算平台开发外包', score: 75, org: '电子信息学院', company: '智联物联科技有限公司', type: '技术合作' },
];

export default function MatchHall() {
  const [activeTab, setActiveTab] = useState<'school' | 'enterprise' | 'match'>('school');
  const [schoolDemands, setSchoolDemands] = useState<HallItem[]>(mockSchoolDemands);
  const [enterpriseDemands, setEnterpriseDemands] = useState<HallItem[]>(mockEnterpriseDemands);

  // 后端在线时加载真实供需数据，离线保留演示数据
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [sch, ent] = await Promise.all([
          matchService.listDemands('school'),
          matchService.listDemands('enterprise'),
        ]);
        if (cancelled) return;
        setSchoolDemands(sch.map(d => ({ id: d.id, title: d.title, org: d.org, type: d.type, tags: d.tags, budget: d.budget, deadline: d.deadline, status: statusLabel(d.status) })));
        setEnterpriseDemands(ent.map(d => ({ id: d.id, title: d.title, company: d.org, type: d.type, tags: d.tags, budget: d.budget, deadline: d.deadline, status: statusLabel(d.status) })));
      } catch { /* 离线降级 */ }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1a365d]">供需撮合大厅</h1>
          <p className="text-sm text-gray-500 mt-1">AI智能匹配校企供需，促进产学研深度合作</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> 发布需求
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-white rounded-xl p-1.5 border border-gray-200 shadow-sm w-fit">
        {[
          { key: 'school' as const, label: '校方需求', count: schoolDemands.length },
          { key: 'enterprise' as const, label: '企业需求', count: enterpriseDemands.length },
          { key: 'match' as const, label: 'AI智能匹配', count: matchResults.length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === tab.key ? 'bg-[#1a365d] text-white' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            {tab.label}
            <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="搜索需求标题、关键词..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
        </div>
        <button className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
          <Filter className="w-4 h-4" /> 筛选
        </button>
      </div>

      {/* Content */}
      {activeTab === 'school' && (
        <div className="grid grid-cols-1 gap-3">
          {schoolDemands.map((d) => (
            <div key={d.id} className="card-base flex items-start gap-4 hover:shadow-md transition-shadow cursor-pointer">
              <div className="w-12 h-12 rounded-xl bg-[#1a365d]/10 flex items-center justify-center shrink-0">
                <Handshake className="w-6 h-6 text-[#1a365d]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-800">{d.title}</h3>
                  <span className={`badge text-xs ${d.status === '新发布' ? 'badge-info' : 'badge-success'}`}>{d.status}</span>
                </div>
                <p className="text-sm text-gray-500 mb-2">{d.org}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="badge badge-default text-xs">{d.type}</span>
                  {d.tags.map((t) => <span key={t} className="badge badge-default text-xs">{t}</span>)}
                  <span className="text-xs text-gray-400 ml-2">预算: {d.budget}</span>
                  <span className="text-xs text-gray-400">截止: {d.deadline}</span>
                </div>
              </div>
              <button className="btn-accent flex items-center gap-1.5 shrink-0">
                <Zap className="w-4 h-4" /> AI匹配
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'enterprise' && (
        <div className="grid grid-cols-1 gap-3">
          {enterpriseDemands.map((d) => (
            <div key={d.id} className="card-base flex items-start gap-4 hover:shadow-md transition-shadow cursor-pointer">
              <div className="w-12 h-12 rounded-xl bg-[#c9a84c]/10 flex items-center justify-center shrink-0">
                <Handshake className="w-6 h-6 text-[#c9a84c]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-800">{d.title}</h3>
                  <span className={`badge text-xs ${d.status === '新发布' ? 'badge-info' : 'badge-success'}`}>{d.status}</span>
                </div>
                <p className="text-sm text-gray-500 mb-2">{d.company}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="badge badge-default text-xs">{d.type}</span>
                  {d.tags.map((t) => <span key={t} className="badge badge-default text-xs">{t}</span>)}
                  <span className="text-xs text-gray-400 ml-2">预算: {d.budget}</span>
                  <span className="text-xs text-gray-400">截止: {d.deadline}</span>
                </div>
              </div>
              <button className="btn-accent flex items-center gap-1.5 shrink-0">
                <Zap className="w-4 h-4" /> AI匹配
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'match' && (
        <div className="space-y-4">
          {/* AI Match Banner */}
          <div className="card-base bg-gradient-to-r from-[#1a365d] to-[#2c5282] text-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <Zap className="w-5 h-5 text-[#c9a84c]" />
              </div>
              <div>
                <h3 className="font-semibold">AI 智能匹配引擎</h3>
                <p className="text-sm text-white/70">基于行业、技术关键词、发展阶段自动双向推送</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-white/60">
              <span>已分析 248 个需求</span>
              <span>·</span>
              <span>生成 36 组匹配推荐</span>
              <span>·</span>
              <span>平均匹配度 85%</span>
            </div>
          </div>

          {/* Match Results */}
          {matchResults.map((m) => (
            <div key={m.id} className="card-base hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                    <span className="text-sm font-bold text-green-700">{m.score}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-600">匹配度</span>
                  <span className="badge badge-success text-xs">{m.type}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" /> 沟通
                  </button>
                  <button className="px-3 py-1.5 rounded-lg bg-[#1a365d] text-white text-sm hover:bg-[#2c5282] flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4" /> 生成意向单
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex-1 bg-blue-50/50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 mb-1">校方需求</p>
                  <p className="text-sm font-medium text-[#1a365d]">{m.demand}</p>
                  <p className="text-xs text-gray-500 mt-1">{m.org}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-[#c9a84c] shrink-0" />
                <div className="flex-1 bg-amber-50/50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 mb-1">企业供给</p>
                  <p className="text-sm font-medium text-[#1a365d]">{m.supply}</p>
                  <p className="text-xs text-gray-500 mt-1">{m.company}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
