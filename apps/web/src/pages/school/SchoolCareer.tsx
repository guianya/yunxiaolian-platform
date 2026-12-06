import { useState, useMemo, useCallback } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import {
  Briefcase, Users, QrCode, FileText, Send, Search, Filter,
  ChevronRight, Download, Eye, CheckCircle, XCircle, Clock,
  Building2, GraduationCap, BookOpen, Plus, Trash2, Archive,
  BarChart3, TrendingUp, ClipboardList, Mail, Phone, MapPin,
  Award, Calendar, ArrowRight, X, Info, Upload, Star, Layers,
  Link as LinkIcon, CheckSquare, AlertTriangle, Edit3
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';

// ═══════════════════════════════════════════════════════════
// Time filter helper
// ═══════════════════════════════════════════════════════════

type TimeFilter = 'all' | '30days' | 'month';

function isWithinTimeFilter(dateStr: string, filter: TimeFilter): boolean {
  if (filter === 'all') return true;
  const date = new Date(dateStr);
  const now = new Date();
  if (filter === '30days') {
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    return date >= thirtyDaysAgo;
  }
  if (filter === 'month') {
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }
  return true;
}

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

type CareerTab = 'collect' | 'resumes' | 'publish' | 'matches';
type StudentLevel = 'undergraduate' | 'graduate';
type TrendPeriod = 'week' | 'month' | 'quarter';

interface FieldConfig {
  name: string;
  enabled: boolean;
  custom?: boolean;
}
type TaskStatus = 'active' | 'expired' | 'closed';

interface CollectTask {
  id: number;
  name: string;
  description: string;
  targetGroup: string[];      // 面向人群：本科生、研究生等
  fields: string[];           // 采集字段
  expireAt: string;           // 采集截止时间
  status: TaskStatus;
  collectedCount: number;     // 已收集数量
  createdAt: string;
}

interface StudentResume {
  id: number;
  name: string;
  level: StudentLevel;
  major: string;
  grade: string;
  phone: string;
  email: string;
  skills: string[];
  intentPosition: string;
  intentCity: string;
  status: 'pending' | 'matched' | 'hired';
  submitTime: string;
  selfIntro: string;
}

interface CareerDemand {
  id: number;
  title: string;
  position: string;
  salary: string;
  location: string;
  requirements: string[];
  contactCount: number;
  status: 'recruiting' | 'closed';
  publishTime: string;
}

// ═══════════════════════════════════════════════════════════
// Mock Data
// ═══════════════════════════════════════════════════════════

// 采集任务状态定义
const taskStatusMap: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  active:  { label: '采集中', color: '#16a34a', bg: '#dcfce7' },
  expired: { label: '已截止', color: '#dc2626', bg: '#fee2e2' },
  closed:  { label: '已关闭', color: '#64748b', bg: '#f1f5f9' },
};

// 采集任务 mock 数据（原有两套二维码升级为任务列表）
const collectTasksMock: CollectTask[] = [
  {
    id: 1, name: '本科生简历采集', description: '2025届本科生实习/就业简历收集',
    targetGroup: ['本科生'], fields: ['姓名','专业','年级','联系方式','意向岗位','意向城市','技能标签','自我介绍'],
    expireAt: '2025-09-30T23:59', status: 'active', collectedCount: 12, createdAt: '2025-07-01',
  },
  {
    id: 2, name: '研究生简历采集', description: '2025届研究生实习/科研实践信息收集',
    targetGroup: ['研究生'], fields: ['姓名','专业','年级','联系方式','意向岗位','意向城市','技能标签','论文成果','自我介绍'],
    expireAt: '2025-10-15T23:59', status: 'active', collectedCount: 8, createdAt: '2025-07-01',
  },
  {
    id: 3, name: '暑期实训专项采集', description: '2025年暑期企业实训项目报名',
    targetGroup: ['本科生','研究生'], fields: ['姓名','专业','年级','联系方式','意向企业','实训方向','可实习时间'],
    expireAt: '2025-08-15T23:59', status: 'active', collectedCount: 25, createdAt: '2025-07-10',
  },
  {
    id: 4, name: '春招提前批采集', description: '2026春招提前批意向收集（已截止）',
    targetGroup: ['本科生','研究生'], fields: ['姓名','专业','年级','联系方式','意向岗位','意向城市'],
    expireAt: '2025-06-30T23:59', status: 'expired', collectedCount: 43, createdAt: '2025-05-01',
  },
];

const resumeMockData: StudentResume[] = [
  { id: 1, name: '张明', level: 'undergraduate', major: '计算机科学与技术', grade: '大三', phone: '138****1234', email: 'zhang@edu.cn', skills: ['Python', 'React', '数据分析'], intentPosition: '前端开发实习生', intentCity: '北京/上海', status: 'pending', submitTime: '2025-07-18', selfIntro: '熟悉前端开发，有React项目经验' },
  { id: 2, name: '李婷', level: 'graduate', major: '金融学', grade: '研二', phone: '139****5678', email: 'li@edu.cn', skills: ['财务分析', 'Excel', 'Python'], intentPosition: '金融分析实习生', intentCity: '上海', status: 'matched', submitTime: '2025-07-17', selfIntro: '金融专业背景，有证券实习经验' },
  { id: 3, name: '王浩', level: 'undergraduate', major: '电子信息工程', grade: '大四', phone: '137****9012', email: 'wang@edu.cn', skills: ['嵌入式', 'C++', '物联网'], intentPosition: '嵌入式开发实习生', intentCity: '深圳/杭州', status: 'pending', submitTime: '2025-07-16', selfIntro: '嵌入式开发方向，熟悉ARM架构' },
  { id: 4, name: '赵雪', level: 'graduate', major: '人工智能', grade: '研一', phone: '136****3456', email: 'zhao@edu.cn', skills: ['PyTorch', 'NLP', '机器学习'], intentPosition: '算法实习生', intentCity: '北京', status: 'hired', submitTime: '2025-07-15', selfIntro: 'AI方向研究，发表2篇论文' },
  { id: 5, name: '陈磊', level: 'undergraduate', major: '工商管理', grade: '大三', phone: '135****7890', email: 'chen@edu.cn', skills: ['市场调研', 'PPT', '英语'], intentPosition: '市场实习生', intentCity: '上海/广州', status: 'pending', submitTime: '2025-07-14', selfIntro: '市场营销方向，有社团运营经验' },
];

const demandMockData: CareerDemand[] = [
  { id: 1, title: '招聘前端开发实习生（5名）', position: '前端开发实习生', salary: '200-250/天', location: '北京', requirements: ['计算机相关专业', '熟悉React/Vue', '实习3个月以上'], contactCount: 12, status: 'recruiting', publishTime: '2025-07-18' },
  { id: 2, title: '金融数据分析实习生（3名）', position: '数据分析实习生', salary: '180-220/天', location: '上海', requirements: ['金融/统计专业', '熟悉Python/Excel', '实习3个月以上'], contactCount: 8, status: 'recruiting', publishTime: '2025-07-17' },
  { id: 3, title: 'AI算法实习生（2名）', position: '算法实习生', salary: '300-400/天', location: '北京/深圳', requirements: ['AI/计算机专业', '熟悉PyTorch/TensorFlow', '实习6个月以上'], contactCount: 15, status: 'recruiting', publishTime: '2025-07-16' },
  { id: 4, title: '嵌入式开发实习生（4名）', position: '嵌入式开发实习生', salary: '200-280/天', location: '杭州', requirements: ['电子/自动化专业', '熟悉C/C++', '实习3个月以上'], contactCount: 6, status: 'recruiting', publishTime: '2025-07-15' },
];

// ═══════════════════════════════════════════════════════════
// Component
// ═══════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// Stat config
// ═══════════════════════════════════════════════════════════

interface StatConfig {
  key: string;
  label: string;
  icon: typeof ClipboardList;
  color: string;
  getValue: (opts: { timeFilter: TimeFilter }) => number;
  filter: { tab: CareerTab; resumeStatus?: 'all' | 'pending' | 'matched' | 'hired' };
}

const statConfigs: StatConfig[] = [
  {
    key: 'collected',
    label: '已收集简历',
    icon: ClipboardList,
    color: '#1a365d',
    getValue: ({ timeFilter }) => resumeMockData.filter(r => isWithinTimeFilter(r.submitTime, timeFilter)).length,
    filter: { tab: 'resumes', resumeStatus: 'all' },
  },
  {
    key: 'pending',
    label: '待匹配简历',
    icon: Clock,
    color: '#c9a84c',
    getValue: ({ timeFilter }) => resumeMockData.filter(r => r.status === 'pending' && isWithinTimeFilter(r.submitTime, timeFilter)).length,
    filter: { tab: 'resumes', resumeStatus: 'pending' },
  },
  {
    key: 'matched',
    label: '已匹配简历',
    icon: CheckCircle,
    color: '#16a34a',
    getValue: ({ timeFilter }) => resumeMockData.filter(r => r.status === 'matched' && isWithinTimeFilter(r.submitTime, timeFilter)).length,
    filter: { tab: 'resumes', resumeStatus: 'matched' },
  },
  {
    key: 'hired',
    label: '已录用学生',
    icon: Award,
    color: '#2c5282',
    getValue: ({ timeFilter }) => resumeMockData.filter(r => r.status === 'hired' && isWithinTimeFilter(r.submitTime, timeFilter)).length,
    filter: { tab: 'resumes', resumeStatus: 'hired' },
  },
  {
    key: 'demands',
    label: '有效岗位需求',
    icon: FileText,
    color: '#7c3aed',
    getValue: ({ timeFilter }) => demandMockData.filter(d => d.status === 'recruiting' && isWithinTimeFilter(d.publishTime, timeFilter)).length,
    filter: { tab: 'publish' },
  },
  {
    key: 'enterprises',
    label: '对接企业数量',
    icon: Building2,
    color: '#0891b2',
    getValue: ({ timeFilter }) => {
      const filtered = demandMockData.filter(d => isWithinTimeFilter(d.publishTime, timeFilter));
      return filtered.reduce((a, b) => a + b.contactCount, 0);
    },
    filter: { tab: 'matches' },
  },
];

const timeFilterLabels: Record<TimeFilter, string> = {
  all: '全部时间',
  '30days': '近 30 天',
  month: '本月',
};

// ═══════════════════════════════════════════════════════════
// Component
// ═══════════════════════════════════════════════════════════

export default function SchoolCareer() {
  const [activeTab, setActiveTab] = useState<CareerTab>('collect');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [resumeStatusFilter, setResumeStatusFilter] = useState<'all' | 'pending' | 'matched' | 'hired'>('all');
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showDetail, setShowDetail] = useState<StudentResume | null>(null);

  // 采集任务状态
  const [tasks, setTasks] = useState<CollectTask[]>(collectTasksMock);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [qrViewTask, setQrViewTask] = useState<CollectTask | null>(null);

  // 采集字段配置（两套表单）
  const defaultFields: FieldConfig[] = [
    { name: '姓名', enabled: true }, { name: '专业', enabled: true },
    { name: '年级', enabled: true }, { name: '联系方式', enabled: true },
    { name: '意向岗位', enabled: true }, { name: '意向城市', enabled: true },
    { name: '技能标签', enabled: true }, { name: '自我介绍', enabled: true },
    { name: '论文成果', enabled: false }, { name: '可实习时间', enabled: false },
    { name: '意向企业', enabled: false }, { name: '实训方向', enabled: false },
  ];
  const [undergradFields, setUndergradFields] = useState<FieldConfig[]>(defaultFields.map(f => ({ ...f, enabled: f.name !== '论文成果' })));
  const [gradFields, setGradFields] = useState<FieldConfig[]>(defaultFields.map(f => ({ ...f, enabled: true })));
  const [showFieldEditor, setShowFieldEditor] = useState(false);

  // 趋势图表状态
  const [trendPeriod, setTrendPeriod] = useState<TrendPeriod>('month');

  // 趋势数据生成
  const trendData = useMemo(() => {
    const base = trendPeriod === 'week' ? 7 : trendPeriod === 'month' ? 30 : 12;
    const labels = trendPeriod === 'week'
      ? ['周一','周二','周三','周四','周五','周六','周日']
      : trendPeriod === 'month'
        ? Array.from({ length: 10 }, (_, i) => `${i * 3 + 1}日`)
        : ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
    return labels.map((label, i) => ({
      label,
      undergrad: [3, 5, 4, 8, 12, 9, 6, 7, 10, 8, 5, 11][i % 12] + Math.floor(Math.random() * 3),
      graduate: [2, 3, 5, 6, 8, 7, 4, 5, 9, 6, 4, 8][i % 12] + Math.floor(Math.random() * 2),
    }));
  }, [trendPeriod]);

  const trendSummary = useMemo(() => {
    const totalU = trendData.reduce((s, d) => s + d.undergrad, 0);
    const totalG = trendData.reduce((s, d) => s + d.graduate, 0);
    return { wow: 12, yoy: 28, totalU, totalG };
  }, [trendData]);

  // 简历库查重：按姓名+专业匹配
  const duplicateGroups = useMemo(() => {
    const map = new Map<string, StudentResume[]>();
    resumeMockData.forEach(r => {
      const key = `${r.name}-${r.major}`;
      const existing = map.get(key) || [];
      existing.push(r);
      map.set(key, existing);
    });
    return Array.from(map.entries()).filter(([, list]) => list.length > 1);
  }, []);

  // 指标值（根据时间筛选计算）
  const stats = useMemo(() =>
    statConfigs.map(s => ({ ...s, value: s.getValue({ timeFilter }) })),
  [timeFilter]);

  // 点击指标卡片 → 切换 tab + 设置筛选
  const handleStatClick = (config: StatConfig) => {
    setActiveTab(config.filter.tab);
    if (config.filter.resumeStatus) {
      setResumeStatusFilter(config.filter.resumeStatus);
    }
  };

  // 时间筛选后过滤的简历数据
  const filteredResumes = useMemo(() =>
    resumeMockData.filter(r => isWithinTimeFilter(r.submitTime, timeFilter)),
  [timeFilter]);

  const tabs = [
    { key: 'collect' as CareerTab, label: '简历采集', icon: QrCode },
    { key: 'resumes' as CareerTab, label: '简历库', icon: ClipboardList },
    { key: 'publish' as CareerTab, label: '发布需求', icon: FileText },
    { key: 'matches' as CareerTab, label: '匹配对接', icon: Users },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1a365d]">实习就业管理</h1>
        <p className="text-sm text-gray-500 mt-1">学生实习/就业简历采集、需求发布、校友企业双向匹配</p>
      </div>

      {/* ═══════════════════════════════════════════
          顶部指标卡片（统计口径优化版）
          ═══════════════════════════════════════════ */}
      <div className="card-base">
        {/* 标题行：标题 + 口径说明 + 时间筛选 */}
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-[#1a365d] flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              实习就业数据概览
            </h3>
            <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-0.5 rounded border border-gray-100">
              统计范围：本机构 | {timeFilterLabels[timeFilter]}；点击卡片可快速筛选对应数据
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-gray-400" />
            <select
              value={timeFilter}
              onChange={e => setTimeFilter(e.target.value as TimeFilter)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
            >
              {(Object.keys(timeFilterLabels) as TimeFilter[]).map(k => (
                <option key={k} value={k}>{timeFilterLabels[k]}</option>
              ))}
            </select>
          </div>
        </div>

        {/* 指标卡片 */}
        <div className="grid grid-cols-6 gap-3">
          {stats.map(s => {
            const Icon = s.icon;
            const isResumeStat = s.filter.tab === 'resumes';
            const isActive = isResumeStat && s.filter.resumeStatus === resumeStatusFilter && activeTab === 'resumes';
            return (
              <button
                key={s.key}
                onClick={() => handleStatClick(s)}
                className={`
                  relative p-3 rounded-xl border-2 transition-all duration-150 text-center
                  ${isActive
                    ? 'border-current shadow-sm'
                    : 'border-gray-100 hover:border-gray-200 hover:shadow-sm'
                  }
                `}
                style={isActive ? { borderColor: s.color } : {}}
                title={`点击查看「${s.label}」详细数据`}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-1.5 transition-transform"
                  style={{ background: `${s.color}10` }}
                >
                  <Icon className="w-4 h-4" style={{ color: s.color }} />
                </div>
                <p className="text-xl font-bold text-gray-800">{s.value}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{s.label}</p>
                {/* 选中指示 */}
                {isActive && (
                  <div className="absolute top-1.5 right-1.5 w-3.5 h-3.5 rounded-full flex items-center justify-center" style={{ background: s.color }}>
                    <CheckCircle className="w-2.5 h-2.5 text-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* 汇总行 */}
        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            简历总数：<span className="font-bold text-[#1a365d]">{filteredResumes.length}</span> 份
            <span className="mx-2 text-gray-300">|</span>
            有效需求：<span className="font-bold text-[#1a365d]">{demandMockData.filter(d => d.status === 'recruiting').length}</span> 条
            <span className="mx-2 text-gray-300">|</span>
            时间范围：<span className="text-gray-600">{timeFilterLabels[timeFilter]}</span>
          </p>
          {activeTab === 'resumes' && resumeStatusFilter !== 'all' && (
            <button
              onClick={() => setResumeStatusFilter('all')}
              className="text-xs text-[#1a365d] hover:underline flex items-center gap-1"
            >
              <X className="w-3 h-3" /> 清除状态筛选
            </button>
          )}
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5 w-fit">
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button key={t.key} onClick={() => setActiveTab(t.key)} className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium transition-all ${activeTab === t.key ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}>
              <Icon className="w-3.5 h-3.5" />{t.label}
            </button>
          );
        })}
      </div>

      {/* ═══════════════════════════════════════════
          Tab Content: 简历采集（采集任务列表版）
          ═══════════════════════════════════════════ */}
      {activeTab === 'collect' && (
        <div className="space-y-5">
          {/* 标题 + 新建按钮 */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#1a365d] flex items-center gap-2">
                <QrCode className="w-4 h-4" />
                简历采集任务
                <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-0.5 rounded border border-gray-100 font-normal">
                  共 {tasks.length} 个任务，{tasks.filter(t => t.status === 'active').length} 个采集中
                </span>
              </h3>
            </div>
            <button
              onClick={() => setShowCreateTask(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> 新建采集任务
            </button>
          </div>

          {/* 说明提示 + 快捷入口 */}
          <div className="flex items-start justify-between gap-4 p-3 bg-blue-50 rounded-xl border border-blue-100 flex-wrap">
            <div className="flex items-start gap-2 flex-1">
              <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
              <div className="text-xs text-blue-700 leading-relaxed">
                <p><strong>各采集任务表单字段独立，简历数据互不互通</strong>。不同任务收集的简历分别存储，请在对应任务下查看和管理。</p>
                <p className="mt-0.5 text-blue-600">学生身份发生变动（如本科升学读研）时，建议在新的采集任务中重新提交简历。</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('resumes')}
              className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] transition-colors"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              前往简历库批量导出
            </button>
          </div>

          {/* 采集任务卡片列表 */}
          <div className="grid grid-cols-2 gap-4">
            {tasks.map(task => {
              const ts = taskStatusMap[task.status];
              const expireDate = new Date(task.expireAt);
              const isExpired = expireDate < new Date();
              const daysLeft = Math.ceil((expireDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

              return (
                <div key={task.id} className={`card-base p-4 ${task.status !== 'active' ? 'opacity-60' : ''}`}>
                  {/* 标题行 */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-semibold text-gray-800">{task.name}</h4>
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0" style={{ color: ts.color, background: ts.bg }}>{ts.label}</span>
                      </div>
                      <p className="text-xs text-gray-500">{task.description}</p>
                    </div>
                  </div>

                  {/* 信息行 */}
                  <div className="flex items-center gap-3 text-[10px] text-gray-400 mb-3 flex-wrap">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />截止：{task.expireAt.split('T')[0]}</span>
                    {task.status === 'active' && (
                      <span className={`flex items-center gap-1 ${daysLeft <= 7 ? 'text-red-500' : daysLeft <= 30 ? 'text-amber-500' : 'text-green-500'}`}>
                        <Clock className="w-3 h-3" />
                        {isExpired ? '已到期' : `还剩 ${daysLeft} 天`}
                      </span>
                    )}
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" />面向：{task.targetGroup.join('、')}</span>
                    <span className="flex items-center gap-1"><ClipboardList className="w-3 h-3" />已收集 {task.collectedCount} 份</span>
                  </div>

                  {/* 字段标签 */}
                  <div className="flex items-center gap-1.5 flex-wrap mb-4">
                    {task.fields.slice(0, 6).map(f => (
                      <span key={f} className="text-[10px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100">{f}</span>
                    ))}
                    {task.fields.length > 6 && (
                      <span className="text-[10px] text-gray-400">+{task.fields.length - 6}</span>
                    )}
                  </div>

                  {/* 二维码 + 操作按钮 */}
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-200 shrink-0">
                      <QrCode className="w-10 h-10 text-gray-300" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => setQrViewTask(task)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors"
                          disabled={task.status !== 'active'}
                        >
                          <Eye className="w-3.5 h-3.5" /> 查看二维码
                        </button>
                        <button
                          onClick={() => { navigator.clipboard.writeText(`https://yunxiaolian.edu.cn/collect/${task.id}`); showToast('链接已复制到剪贴板', 'success'); }}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 transition-colors"
                          title="复制采集链接"
                        >
                          <LinkIcon className="w-3.5 h-3.5" /> 复制链接
                        </button>
                        <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100 transition-colors">
                          <Download className="w-3.5 h-3.5" /> 下载图片
                        </button>
                      </div>
                      {task.status === 'expired' && (
                        <p className="text-[10px] text-red-500 mt-2 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> 该采集任务已截止，学生无法继续提交
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 底部信息 */}
          <div className="grid grid-cols-3 gap-4">
            <div className="card-base">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen className="w-4 h-4 text-[#1a365d]" />
                <h4 className="text-sm font-semibold text-gray-800">采集流程</h4>
              </div>
              <div className="space-y-3">
                {['新建采集任务并配置字段', '设置采集截止时间', '生成二维码/链接下发', '学生扫码填写，数据自动汇总'].map((s, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#1a365d]/10 text-[#1a365d] text-[10px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                    <p className="text-xs text-gray-600">{s}</p>
                  </div>
                ))}
              </div>
            </div>
            {/* 采集字段卡片（可编辑版） */}
            <div className="card-base">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#16a34a]" />
                  <h4 className="text-sm font-semibold text-gray-800">采集字段配置</h4>
                </div>
                <button onClick={() => setShowFieldEditor(true)} className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">
                  <Edit3 className="w-3 h-3" /> 编辑字段
                </button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded font-medium shrink-0">本科</span>
                  {undergradFields.filter(f => f.enabled).slice(0, 5).map(f => (
                    <span key={f.name} className="text-[10px] text-gray-500 bg-gray-50 px-2 py-0.5 rounded">{f.name}</span>
                  ))}
                  {undergradFields.filter(f => f.enabled).length > 5 && (
                    <span className="text-[10px] text-gray-400">+{undergradFields.filter(f => f.enabled).length - 5}</span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded font-medium shrink-0">研究生</span>
                  {gradFields.filter(f => f.enabled).slice(0, 5).map(f => (
                    <span key={f.name} className="text-[10px] text-gray-500 bg-gray-50 px-2 py-0.5 rounded">{f.name}</span>
                  ))}
                  {gradFields.filter(f => f.enabled).length > 5 && (
                    <span className="text-[10px] text-gray-400">+{gradFields.filter(f => f.enabled).length - 5}</span>
                  )}
                </div>
              </div>
            </div>

            {/* 趋势图表卡片（recharts 双系列版） */}
            <div className="card-base">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#c9a84c]" />
                  <h4 className="text-sm font-semibold text-gray-800">采集趋势</h4>
                </div>
                <div className="flex items-center gap-1 bg-gray-100 rounded-md p-0.5">
                  {(['week','month','quarter'] as const).map(p => (
                    <button key={p} onClick={() => setTrendPeriod(p)}
                      className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${trendPeriod === p ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                      {p === 'week' ? '本周' : p === 'month' ? '本月' : '本季'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-28">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 2, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradU" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient>
                      <linearGradient id="gradG" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#a855f7" stopOpacity={0.15}/><stop offset="95%" stopColor="#a855f7" stopOpacity={0}/></linearGradient>
                    </defs>
                    <XAxis dataKey="label" tick={{ fontSize: 8, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 8, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e5e7eb', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
                      formatter={(value: number, name: string) => [`${value} 份`, name === 'undergrad' ? '本科生' : '研究生']}
                    />
                    <Area type="monotone" dataKey="undergrad" name="undergrad" stroke="#3b82f6" strokeWidth={1.5} fill="url(#gradU)" dot={{ r: 2 }} />
                    <Area type="monotone" dataKey="graduate" name="graduate" stroke="#a855f7" strokeWidth={1.5} fill="url(#gradG)" dot={{ r: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-[10px] text-gray-500"><span className="w-2 h-2 rounded-full bg-blue-500" />本科</span>
                  <span className="flex items-center gap-1 text-[10px] text-gray-500"><span className="w-2 h-2 rounded-full bg-purple-500" />研究生</span>
                </div>
                <p className="text-[10px] text-gray-400">
                  环比 {trendSummary.wow >= 0 ? '+' : ''}{trendSummary.wow}% | 同比 {trendSummary.yoy >= 0 ? '+' : ''}{trendSummary.yoy}%
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'resumes' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input placeholder="搜索姓名、专业、意向岗位..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
            </div>
            <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
              <option>全部学历</option><option>本科生</option><option>研究生</option>
            </select>
            <select
              value={resumeStatusFilter}
              onChange={e => setResumeStatusFilter(e.target.value as 'all' | 'pending' | 'matched' | 'hired')}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
            >
              <option value="all">全部状态</option>
              <option value="pending">待匹配</option>
              <option value="matched">已匹配</option>
              <option value="hired">已录用</option>
            </select>
            <button className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100">
              <Download className="w-3.5 h-3.5" /> 导出
            </button>
          </div>

          {/* 筛选激活提示 */}
          {resumeStatusFilter !== 'all' && (
            <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg border border-blue-100">
              <Info className="w-3.5 h-3.5 text-blue-500" />
              <p className="text-xs text-blue-700">
                当前展示：<strong>{resumeStatusFilter === 'pending' ? '待匹配简历' : resumeStatusFilter === 'matched' ? '已匹配简历' : '已录用学生'}</strong>
                （通过点击上方指标卡片自动切换）
              </p>
            </div>
          )}

          <div className="card-base overflow-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="border-b border-gray-100">
                  {['姓名', '学历', '专业/年级', '意向岗位', '意向城市', '技能', '状态', '操作'].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-gray-500 py-2.5 px-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredResumes
                  .filter(r => resumeStatusFilter === 'all' || r.status === resumeStatusFilter)
                  .map(r => (
                  <tr key={r.id} className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${duplicateGroups.some(([key]) => key === `${r.name}-${r.major}`) ? 'bg-amber-50/30' : ''}`}>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium text-gray-800">{r.name}</span>
                        {duplicateGroups.some(([key]) => key === `${r.name}-${r.major}`) && (
                          <span className="text-[9px] px-1 py-0.5 rounded bg-amber-100 text-amber-700 font-medium shrink-0" title="该学生有重复提交记录">重复</span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3"><span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${r.level === 'undergraduate' ? 'text-blue-600 bg-blue-50' : 'text-purple-600 bg-purple-50'}`}>{r.level === 'undergraduate' ? '本科' : '研究生'}</span></td>
                    <td className="py-2.5 px-3 text-xs text-gray-600">{r.major}<br /><span className="text-gray-400">{r.grade}</span></td>
                    <td className="py-2.5 px-3 text-xs text-gray-700">{r.intentPosition}</td>
                    <td className="py-2.5 px-3 text-xs text-gray-500">{r.intentCity}</td>
                    <td className="py-2.5 px-3"><div className="flex items-center gap-1 flex-wrap">{r.skills.map(s => <span key={s} className="text-[9px] text-gray-500 bg-gray-50 px-1 py-0.5 rounded">{s}</span>)}</div></td>
                    <td className="py-2.5 px-3">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${r.status === 'pending' ? 'text-amber-600 bg-amber-50' : r.status === 'matched' ? 'text-blue-600 bg-blue-50' : 'text-green-600 bg-green-50'}`}>
                        {r.status === 'pending' ? '待匹配' : r.status === 'matched' ? '已匹配' : '已录用'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <button onClick={() => setShowDetail(r)} className="p-1.5 rounded hover:bg-gray-100"><Eye className="w-3.5 h-3.5 text-gray-500" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'publish' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-[#1a365d]">已发布需求</h3>
              <span className="text-[10px] text-gray-400">{demandMockData.length} 条</span>
            </div>
            <button onClick={() => setShowPublishModal(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">
              <Plus className="w-3.5 h-3.5" /> 发布实习需求
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {demandMockData.map(d => (
              <div key={d.id} className="card-base hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-sm font-semibold text-gray-800">{d.title}</h4>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${d.status === 'recruiting' ? 'text-green-600 bg-green-50' : 'text-gray-500 bg-gray-50'}`}>{d.status === 'recruiting' ? '招募中' : '已关闭'}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{d.location}</span>
                  <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{d.salary}</span>
                  <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{d.contactCount} 家企业对接</span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap mb-3">
                  {d.requirements.map(r => <span key={r} className="text-[10px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100">{r}</span>)}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                  <span className="text-[10px] text-gray-400">发布于 {d.publishTime}</span>
                  <div className="flex items-center gap-1">
                    <button className="p-1.5 rounded hover:bg-gray-100"><Eye className="w-3.5 h-3.5 text-gray-500" /></button>
                    <button className="p-1.5 rounded hover:bg-gray-100"><Archive className="w-3.5 h-3.5 text-gray-400" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'matches' && (
        <div className="space-y-4">
          <div className="card-base text-center py-12">
            <Users className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-500 mb-1">双向匹配功能</p>
            <p className="text-xs text-gray-400 max-w-md mx-auto mb-4">校友企业浏览学生简历后主动发起对接，或学生查看企业需求后主动投递。匹配成功后进入实习就业流程。</p>
            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto text-left">
              <div className="p-3 bg-blue-50 rounded-xl">
                <p className="text-xs text-blue-600 font-medium">企业主动</p>
                <p className="text-[10px] text-blue-400 mt-1">校友企业浏览简历库，发起实习邀请</p>
              </div>
              <div className="p-3 bg-green-50 rounded-xl">
                <p className="text-xs text-green-600 font-medium">学生主动</p>
                <p className="text-[10px] text-green-400 mt-1">学生查看企业需求，主动投递简历</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-xl">
                <p className="text-xs text-purple-600 font-medium">院系推荐</p>
                <p className="text-[10px] text-purple-400 mt-1">院系根据企业需求推荐合适学生</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* QR Modal */}
      {(showQRModal || qrViewTask) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => { setShowQRModal(false); setQrViewTask(null); }}>
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center w-full max-w-sm mx-4" onClick={e => e.stopPropagation()}>
            <div className="w-48 h-48 bg-gray-100 rounded-xl mx-auto mb-4 flex items-center justify-center border border-gray-200">
              <QrCode className="w-24 h-24 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-800">{qrViewTask?.name || '学生简历采集二维码'}</p>
            <p className="text-xs text-gray-400 mt-1">{qrViewTask?.description || '扫码即可填写实习/就业信息'}</p>
            {qrViewTask && (
              <div className="mt-3 flex items-center justify-center gap-2 text-[10px] text-gray-400">
                <span>截止：{qrViewTask.expireAt.split('T')[0]}</span>
                <span>|</span>
                <span>已收集 {qrViewTask.collectedCount} 份</span>
              </div>
            )}
            <div className="flex items-center gap-2 justify-center mt-4">
              {qrViewTask && (
                <button
                  onClick={() => { navigator.clipboard.writeText(`https://yunxiaolian.edu.cn/collect/${qrViewTask.id}`); showToast('链接已复制', 'success'); }}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100"
                >
                  <LinkIcon className="w-3.5 h-3.5" /> 复制链接
                </button>
              )}
              <button onClick={() => { setShowQRModal(false); setQrViewTask(null); }} className="px-4 py-2 rounded-lg text-xs text-gray-500 hover:bg-gray-100">关闭</button>
            </div>
          </div>
        </div>
      )}

      {/* Publish Modal */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowPublishModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[520px] max-h-[85vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
              <h3 className="text-lg font-semibold text-[#1a365d]">发布实习需求</h3>
              <button onClick={() => setShowPublishModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div><label className="block text-xs font-medium text-gray-700 mb-1.5">需求标题 <span className="text-red-500">*</span></label><input placeholder="如：招聘前端开发实习生（5名）" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs font-medium text-gray-700 mb-1.5">岗位名称</label><input placeholder="前端开发实习生" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" /></div>
                <div><label className="block text-xs font-medium text-gray-700 mb-1.5">薪资范围</label><input placeholder="200-250/天" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" /></div>
                <div><label className="block text-xs font-medium text-gray-700 mb-1.5">工作地点</label><input placeholder="北京" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" /></div>
                <div><label className="block text-xs font-medium text-gray-700 mb-1.5">招聘人数</label><input type="number" placeholder="5" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" /></div>
              </div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1.5">岗位要求</label><textarea rows={3} placeholder="专业要求、技能要求、实习时长..." className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm resize-none" /></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1.5">面向人群</label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs text-gray-600"><input type="checkbox" className="accent-[#1a365d]" defaultChecked /> 本科生</label>
                  <label className="flex items-center gap-1.5 text-xs text-gray-600"><input type="checkbox" className="accent-[#1a365d]" defaultChecked /> 研究生</label>
                  <label className="flex items-center gap-1.5 text-xs text-gray-600"><input type="checkbox" className="accent-[#1a365d]" /> 博士生</label>
                </div>
              </div>
            </div>
            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-end gap-3 z-10">
              <button onClick={() => setShowPublishModal(false)} className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={() => { setShowPublishModal(false); showToast('实习需求发布成功', 'success'); }} className="btn-primary text-sm">发布需求</button>
            </div>
          </div>
        </div>
      )}

      {/* Field Editor Modal */}
      <FieldEditorInline
        open={showFieldEditor}
        onClose={() => setShowFieldEditor(false)}
        undergradFields={undergradFields}
        gradFields={gradFields}
        onSave={(u, g) => { setUndergradFields(u); setGradFields(g); showToast('字段配置已保存', 'success'); setShowFieldEditor(false); }}
      />

      {/* Create Task Modal */}
      <CreateTaskInline
        open={showCreateTask}
        onClose={() => setShowCreateTask(false)}
        onCreate={(task) => { setTasks(prev => [task, ...prev]); showToast('采集任务创建成功', 'success'); setShowCreateTask(false); }}
      />

      {/* Resume Detail Modal */}
      {showDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowDetail(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-[480px] max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#1a365d]">学生简历详情</h3>
              <button onClick={() => setShowDetail(null)} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#1a365d]/10 flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-[#1a365d]" />
                </div>
                <div>
                  <p className="text-base font-semibold text-gray-800">{showDetail.name}</p>
                  <p className="text-xs text-gray-500">{showDetail.major} · {showDetail.grade}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">电话</p><p className="text-sm text-gray-800 mt-0.5">{showDetail.phone}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">邮箱</p><p className="text-sm text-gray-800 mt-0.5">{showDetail.email}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">意向岗位</p><p className="text-sm text-gray-800 mt-0.5">{showDetail.intentPosition}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-400">意向城市</p><p className="text-sm text-gray-800 mt-0.5">{showDetail.intentCity}</p></div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400 mb-1.5">技能标签</p>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {showDetail.skills.map(s => <span key={s} className="text-xs text-[#1a365d] bg-[#1a365d]/5 px-2 py-0.5 rounded">{s}</span>)}
                </div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400 mb-1">自我介绍</p>
                <p className="text-sm text-gray-700">{showDetail.selfIntro}</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-100">
              <button onClick={() => setShowDetail(null)} className="px-4 py-2 rounded-lg text-xs text-gray-500 hover:bg-gray-100">关闭</button>
              <button onClick={() => { setShowDetail(null); showToast('已标记为推荐', 'success'); }} className="px-4 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">推荐至企业</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Create Task Modal (defined outside main component)
// ═══════════════════════════════════════════════════════════

const ALL_FIELDS = ['姓名','专业','年级','联系方式','意向岗位','意向城市','技能标签','自我介绍','论文成果','可实习时间','意向企业','实训方向'];
const ALL_GROUPS = ['本科生','研究生','博士生'];

function CreateTaskInline({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (task: CollectTask) => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedGroups, setSelectedGroups] = useState<string[]>(['本科生']);
  const [selectedFields, setSelectedFields] = useState<string[]>(['姓名','专业','年级','联系方式','意向岗位','意向城市','技能标签','自我介绍']);
  const [expireAt, setExpireAt] = useState('');

  if (!open) return null;

  const toggleGroup = (g: string) => {
    setSelectedGroups(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);
  };

  const toggleField = (f: string) => {
    setSelectedFields(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]);
  };

  const handleCreate = () => {
    if (!name.trim()) { showToast('请输入任务名称', 'warning'); return; }
    if (selectedGroups.length === 0) { showToast('请至少选择一个面向人群', 'warning'); return; }
    if (selectedFields.length === 0) { showToast('请至少选择一个采集字段', 'warning'); return; }
    if (!expireAt) { showToast('请设置采集截止时间', 'warning'); return; }

    const newTask: CollectTask = {
      id: Date.now(),
      name: name.trim(),
      description: description.trim() || name.trim(),
      targetGroup: selectedGroups,
      fields: selectedFields,
      expireAt: new Date(expireAt).toISOString(),
      status: 'active',
      collectedCount: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    onCreate(newTask);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-[#1a365d] flex items-center gap-2">
            <Plus className="w-5 h-5 text-[#c9a84c]" />
            新建采集任务
          </h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* 任务名称 */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">任务名称 <span className="text-red-500">*</span></label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="如：2025暑期实训专项采集" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
          </div>

          {/* 任务描述 */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">任务描述</label>
            <input value={description} onChange={e => setDescription(e.target.value)} placeholder="简要说明采集目的..." className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
          </div>

          {/* 采集截止时间 */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              采集截止时间 <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              value={expireAt}
              onChange={e => setExpireAt(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
            />
            <p className="text-[10px] text-amber-600 mt-1 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              到期后二维码将自动失效，学生无法继续提交
            </p>
          </div>

          {/* 面向人群 */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">面向人群 <span className="text-red-500">*</span></label>
            <div className="flex flex-wrap gap-2">
              {ALL_GROUPS.map(g => {
                const selected = selectedGroups.includes(g);
                return (
                  <button key={g} onClick={() => toggleGroup(g)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border-2 transition-all ${selected ? 'border-[#1a365d] bg-[#1a365d]/[0.04] text-[#1a365d]' : 'border-gray-150 bg-white text-gray-500 hover:border-gray-300'}`}>
                    {selected && <CheckCircle className="w-3 h-3" />}
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 采集字段 */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">采集字段 <span className="text-red-500">*</span></label>
            <div className="flex flex-wrap gap-2">
              {ALL_FIELDS.map(f => {
                const selected = selectedFields.includes(f);
                return (
                  <button key={f} onClick={() => toggleField(f)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${selected ? 'border-[#1a365d] bg-[#1a365d]/[0.04] text-[#1a365d]' : 'border-gray-150 bg-white text-gray-500 hover:border-gray-300'}`}>
                    {selected && <CheckSquare className="w-3 h-3" />}
                    {f}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-gray-400 mt-2">已选择 {selectedFields.length} 个字段</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
          <button onClick={onClose} className="px-5 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors">取消</button>
          <button onClick={handleCreate} className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#1a365d] text-white hover:bg-[#2c5282] flex items-center gap-1.5 transition-colors">
            <CheckCircle className="w-4 h-4" /> 创建任务
          </button>
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════════
// Field Editor Modal
// ═══════════════════════════════════════════════════════════

function FieldEditorInline({
  open,
  onClose,
  undergradFields,
  gradFields,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  undergradFields: FieldConfig[];
  gradFields: FieldConfig[];
  onSave: (u: FieldConfig[], g: FieldConfig[]) => void;
}) {
  const [uFields, setUFields] = useState<FieldConfig[]>(undergradFields);
  const [gFields, setGFields] = useState<FieldConfig[]>(gradFields);
  const [activeForm, setActiveForm] = useState<'undergrad' | 'grad'>('undergrad');
  const [customField, setCustomField] = useState('');

  if (!open) return null;

  const currentFields = activeForm === 'undergrad' ? uFields : gFields;
  const setCurrentFields = activeForm === 'undergrad' ? setUFields : setGFields;

  const toggleField = (idx: number) => {
    setCurrentFields(prev => prev.map((f, i) => i === idx ? { ...f, enabled: !f.enabled } : f));
  };

  const addCustomField = () => {
    const name = customField.trim();
    if (!name) { showToast('请输入字段名称', 'warning'); return; }
    if (currentFields.some(f => f.name === name)) { showToast('该字段已存在', 'warning'); return; }
    setCurrentFields(prev => [...prev, { name, enabled: true, custom: true }]);
    setCustomField('');
    showToast('自定义字段已添加', 'success');
  };

  const removeField = (idx: number) => {
    const f = currentFields[idx];
    if (!f.custom) { showToast('预设字段不能删除，只能取消勾选', 'warning'); return; }
    setCurrentFields(prev => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-[#1a365d] flex items-center gap-2">
            <Edit3 className="w-5 h-5 text-[#c9a84c]" />
            编辑采集字段
          </h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* 表单切换 */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
            <button onClick={() => setActiveForm('undergrad')}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${activeForm === 'undergrad' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              <GraduationCap className="w-4 h-4" /> 本科生表单
            </button>
            <button onClick={() => setActiveForm('grad')}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${activeForm === 'grad' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              <BookOpen className="w-4 h-4" /> 研究生表单
            </button>
          </div>

          {/* 字段列表 */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-gray-700">
                {activeForm === 'undergrad' ? '本科生' : '研究生'}采集字段
                <span className="text-gray-400 font-normal ml-1">（已启用 {currentFields.filter(f => f.enabled).length} / {currentFields.length}）</span>
              </p>
            </div>
            <div className="space-y-2">
              {currentFields.map((f, idx) => (
                <div key={`${f.name}-${idx}`} className="flex items-center justify-between p-2.5 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                  <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={f.enabled}
                      onChange={() => toggleField(idx)}
                      className="w-4 h-4 accent-[#1a365d]"
                    />
                    <span className={`text-sm ${f.enabled ? 'text-gray-800 font-medium' : 'text-gray-400'}`}>{f.name}</span>
                    {f.custom && <span className="text-[9px] px-1 py-0.5 rounded bg-amber-50 text-amber-600 font-medium">自定义</span>}
                  </label>
                  {f.custom && (
                    <button onClick={() => removeField(idx)} className="p-1 rounded hover:bg-red-50 transition-colors" title="删除自定义字段">
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 新增自定义字段 */}
          <div className="pt-3 border-t border-gray-100">
            <p className="text-xs font-medium text-gray-700 mb-2">新增自定义字段</p>
            <div className="flex items-center gap-2">
              <input
                value={customField}
                onChange={e => setCustomField(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') addCustomField(); }}
                placeholder="输入字段名称，如：获奖经历"
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
              />
              <button onClick={addCustomField} className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">
                <Plus className="w-3.5 h-3.5" /> 添加
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
          <button onClick={onClose} className="px-5 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors">取消</button>
          <button onClick={() => onSave(uFields, gFields)} className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#1a365d] text-white hover:bg-[#2c5282] flex items-center gap-1.5 transition-colors">
            <CheckCircle className="w-4 h-4" /> 保存配置
          </button>
        </div>
      </div>
    </div>
  );
}
