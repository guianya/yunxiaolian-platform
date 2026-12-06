import { useState, useEffect } from 'react';
import {
  Building2, Handshake, FileCheck, ArrowRight, Clock, Clock3, Zap, Shield, ShieldCheck,
  Upload, X, CheckCircle, AlertTriangle, Landmark, User, Briefcase,
  FileText, Award, ChevronRight, BadgeCheck, Info, Star, Eye,
  ExternalLink, Lock, TrendingUp, Activity, Bell, Bookmark, Flame,
  Lightbulb, Target, BarChart3, MessageSquare, RotateCcw, Ban,
  ChevronDown, XCircle, RefreshCw,
  FlaskConical, UserCog, BookOpen
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { statsService } from '@/lib/services';
import { matchService } from '@/lib/match';

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

interface MyStats {
  publishedDemands: number;
  publishedSupplies: number;
  pendingIntents: number;
  activeCooperations: number;
  completedProjects: number;
  totalViews: number;
}

interface TodoItem {
  id: number;
  title: string;
  type: 'intent' | 'review' | 'expiry' | 'session';
  time: string;
  priority: 'high' | 'normal';
}

interface CooperationTrend {
  month: string;
  newIntents: number;
  agreed: number;
  completed: number;
}

interface HotDemand {
  id: number;
  title: string;
  org: string;
  tags: string[];
  views: number;
  intents: number;
  budget: string;
  isFaved: boolean;
}

// ═══════════════════════════════════════════════════════════
// Mock Data
// ═══════════════════════════════════════════════════════════

const trendData = [
  { month: '1月', enterprises: 980, matches: 180 },
  { month: '2月', enterprises: 1020, matches: 195 },
  { month: '3月', enterprises: 1050, matches: 210 },
  { month: '4月', enterprises: 1100, matches: 230 },
  { month: '5月', enterprises: 1150, matches: 260 },
  { month: '6月', enterprises: 1200, matches: 290 },
  { month: '7月', enterprises: 1286, matches: 356 },
];

const mockMyStats: MyStats = {
  publishedDemands: 5,
  publishedSupplies: 3,
  pendingIntents: 4,
  activeCooperations: 3,
  completedProjects: 2,
  totalViews: 1523,
};

const myTrend: CooperationTrend[] = [
  { month: '3月', newIntents: 5, agreed: 2, completed: 0 },
  { month: '4月', newIntents: 8, agreed: 3, completed: 1 },
  { month: '5月', newIntents: 12, agreed: 5, completed: 1 },
  { month: '6月', newIntents: 7, agreed: 3, completed: 0 },
  { month: '7月', newIntents: 15, agreed: 8, completed: 2 },
];

const platformStats = [
  { label: '入驻校友企业', value: '1,286', change: '+136', icon: Building2, color: '#1a365d' },
  { label: '成功撮合合作', value: '356', change: '+67', icon: Handshake, color: '#16a34a' },
  { label: '在研合作项目', value: '86', change: '+12', icon: FileText, color: '#c9a84c' },
  { label: '合作高校院系', value: '42', change: '+3', icon: Landmark, color: '#2c5282' },
];

const todoList: TodoItem[] = [
  { id: 1, title: '计算机学院AI实验室 发起「AI视觉算法」洽谈，待处理', type: 'intent', time: '10分钟前', priority: 'high' },
  { id: 2, title: '经济管理学院 同意「人才培养」洽谈，可进入会话', type: 'session', time: '1小时前', priority: 'normal' },
  { id: 3, title: '「边缘计算平台开发」需求将于5天后截止', type: 'expiry', time: '3小时前', priority: 'high' },
  { id: 4, title: '「物联网传感器采购」需求审核已通过', type: 'review', time: '5小时前', priority: 'normal' },
  { id: 5, title: '蓝海数据服务 发起「云计算合作」洽谈意向', type: 'intent', time: '昨天', priority: 'normal' },
];

const mockHotDemands: HotDemand[] = [
  { id: 1, title: '计算机视觉算法研发合作', org: '计算机学院AI实验室', tags: ['计算机视觉', '工业质检'], views: 245, intents: 8, budget: '50-80万', isFaved: true },
  { id: 2, title: '新型纳米材料联合研发', org: '材料科学与工程学院', tags: ['纳米材料', '航空航天'], views: 189, intents: 5, budget: '100-200万', isFaved: false },
  { id: 3, title: '金融科技人才培养计划', org: '经济管理学院', tags: ['金融科技', '人才'], views: 312, intents: 12, budget: '30-50万', isFaved: false },
];

const recentActivities = [
  { id: 1, title: '计算机学院AI实验室 发起【AI视觉算法】合作洽谈', time: '10分钟前', icon: Handshake },
  { id: 2, title: '经济管理学院 同意【人才培养】洽谈意向', time: '1小时前', icon: CheckCircle },
  { id: 3, title: '智联物联科技 完成【传感器采购】项目签约', time: '3小时前', icon: Award },
  { id: 4, title: '「人才招聘」新需求已通过审核并上线招募', time: '5小时前', icon: FileText },
  { id: 5, title: '材料科学与工程学院 发布【纳米材料】新需求', time: '昨天', icon: Zap },
];

// ═══════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════

function TodoIcon({ type }: { type: TodoItem['type'] }) {
  switch (type) {
    case 'intent': return <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0"><Handshake className="w-4 h-4 text-amber-600" /></div>;
    case 'review': return <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0"><CheckCircle className="w-4 h-4 text-blue-600" /></div>;
    case 'expiry': return <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center shrink-0"><AlertTriangle className="w-4 h-4 text-red-500" /></div>;
    case 'session': return <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center shrink-0"><MessageSquare className="w-4 h-4 text-green-600" /></div>;
  }
}

function MiniBarChart({ data }: { data: CooperationTrend[] }) {
  const maxVal = Math.max(...data.map(d => d.newIntents));
  return (
    <div className="flex items-end gap-1.5 h-12">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full bg-[#1a365d]/10 rounded-sm" style={{ height: `${(d.newIntents / maxVal) * 24}px` }} />
          <span className="text-[9px] text-gray-400">{d.month}</span>
        </div>
      ))}
    </div>
  );
}

// ── Tooltip Wrapper ──
function TooltipWrapper({ children, content, title }: { children: React.ReactNode; content: string; title?: string }) {
  return (
    <div className="tooltip-wrapper inline-flex">
      {children}
      <div className="tooltip-content">
        {title && <div className="font-semibold mb-0.5">{title}</div>}
        <div className="whitespace-pre-line">{content}</div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Certification Info Maps & Level Maps
// ═══════════════════════════════════════════════════════════

const certInfoMap = {
  none: {
    enterpriseName: '-',
    status: '未入驻' as const,
    legalPerson: '-',
    alumniYear: '2018届',
    alumniMajor: '经济管理学院',
    alumniRelation: '-',
    annualReviewStatus: '-',
    certDate: '-',
    certExpiry: '-',
  },
  reviewing: {
    enterpriseName: '蓝海数据服务有限公司',
    status: '审核中' as const,
    legalPerson: '王芳',
    alumniYear: '2016届',
    alumniMajor: '电子信息学院',
    alumniRelation: '创始人',
    annualReviewStatus: '-',
    certDate: '-',
    certExpiry: '-',
  },
  approved: {
    enterpriseName: '智云科技有限公司',
    status: '已认证' as const,
    legalPerson: '张明',
    alumniYear: '2015届',
    alumniMajor: '计算机学院',
    alumniRelation: '创始人',
    annualReviewStatus: '已通过',
    certDate: '2025-07-10',
    certExpiry: '2028-07-10',
  },
};

const certLevelMap = {
  '高级校友企业认证': { color: '#16a34a', bg: '#dcfce7', icon: ShieldCheck },
  '标准校友企业认证': { color: '#c9a84c', bg: '#fef3c7', icon: Shield },
  '基础校友企业认证': { color: '#2c5282', bg: '#dbeafe', icon: Shield },
};

const certSteps = [
  { label: '填写企业信息', desc: '企业名称、信用代码等', status: 'completed' as const },
  { label: '上传资质材料', desc: '营业执照、法人身份证', status: 'completed' as const },
  { label: '校友身份验证', desc: '毕业证/学位证验证', status: 'completed' as const },
  { label: '平台审核', desc: '1-3个工作日', status: 'completed' as const },
  { label: '认证完成', desc: '获取认证标识', status: 'completed' as const },
];

// ═══════════════════════════════════════════════════════════
// Certification Card
// ═══════════════════════════════════════════════════════════

function CertificationCard({ onOpenCert }: { onOpenCert: () => void }) {
  const navigate = useNavigate();

  const [status, setStatus] = useState<'none' | 'reviewing' | 'approved'>(() => {
    return (localStorage.getItem('enterpriseStatus') as 'none' | 'reviewing' | 'approved') || 'approved';
  });

  useEffect(() => {
    const s = localStorage.getItem('enterpriseStatus') as 'none' | 'reviewing' | 'approved';
    if (s) setStatus(s);
  }, []);

  const info = certInfoMap[status];

  if (status === 'approved') {
    const cfg = certLevelMap['高级校友企业认证'];
    const LevelIcon = cfg.icon;
    return (
      <div className="card-base relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 opacity-5">
          <ShieldCheck className="w-full h-full" />
        </div>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0" style={{ background: cfg.bg }}>
              <LevelIcon className="w-7 h-7" style={{ color: cfg.color }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-800">{info.enterpriseName}</h3>
                <span className="badge badge-success text-[10px] flex items-center gap-1">
                  <BadgeCheck className="w-3 h-3" /> 已认证
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                认证级别：高级校友企业认证 · 认证时间：{info.certDate} · 有效期至：{info.certExpiry}
              </p>
              <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                <span className="flex items-center gap-1"><User className="w-3 h-3" /> 法人：{info.legalPerson}</span>
                <span className="flex items-center gap-1"><Landmark className="w-3 h-3" /> {info.alumniYear} · {info.alumniMajor}</span>
                <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {info.alumniRelation}</span>
                <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3 text-green-500" /> 年审：{info.annualReviewStatus}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <TooltipWrapper content={`认证级别：高级校友企业认证\n有效期：${info.certDate} 至 ${info.certExpiry}\n年审状态：${info.annualReviewStatus}`} title="认证详情">
              <button onClick={onOpenCert} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">
                <Shield className="w-3.5 h-3.5" /> 查看认证
              </button>
            </TooltipWrapper>
            <button onClick={() => navigate('/user/enterprise')} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors">
              <ExternalLink className="w-3.5 h-3.5" /> 入驻详情
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'reviewing') {
    return (
      <div className="card-base border-amber-200 bg-amber-50/30">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
              <Clock3 className="w-7 h-7 text-amber-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-800">{info.enterpriseName}</h3>
                <span className="badge badge-warning text-[10px] flex items-center gap-1">
                  <Clock3 className="w-3 h-3" /> 审核中
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">入驻申请审核中（1-3个工作日）· 审核通过后将解锁全部平台功能</p>
              <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                <span className="flex items-center gap-1"><User className="w-3 h-3" /> 申请人：{info.legalPerson}</span>
                <span className="flex items-center gap-1"><Landmark className="w-3 h-3" /> {info.alumniYear} · {info.alumniMajor}</span>
                <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {info.alumniRelation}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={() => navigate('/user/enterprise')} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">
              <FileText className="w-3.5 h-3.5" /> 查看进度
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card-base border-gray-200 bg-gray-50/50">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
            <Lock className="w-7 h-7 text-gray-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">企业尚未完成校友认证</h3>
            <p className="text-xs text-gray-500 mt-1">完成认证后可解锁全部平台功能，包括供需撮合、数据资产管理等</p>
            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
              <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3 text-green-500" /> 提升企业可信度</span>
              <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3 text-green-500" /> 解锁全部功能</span>
              <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3 text-green-500" /> 优先撮合推荐</span>
            </div>
          </div>
        </div>
        <button onClick={() => navigate('/user/enterprise')} className="btn-primary text-sm flex items-center gap-1.5 shrink-0">
          <Shield className="w-4 h-4" /> 立即认证
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Certification Modal
// ═══════════════════════════════════════════════════════════

function CertificationModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const totalSteps = 3;

  const handleSubmit = () => { setShowSuccess(true); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[600px] max-h-[85vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h3 className="text-lg font-semibold text-[#1a365d]">企业注册认证</h3>
            <p className="text-xs text-gray-400 mt-0.5">完成校友企业认证，解锁平台全部功能</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        {showSuccess ? (
          <div className="p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">认证申请提交成功</h3>
            <p className="text-sm text-gray-500 mt-2">平台运营人员将在1-3个工作日内完成审核</p>
            <div className="bg-gray-50 rounded-lg p-4 text-left text-sm text-gray-600 space-y-2 mt-4">
              <p><span className="text-gray-400">申请编号：</span> CERT-20250712-0086</p>
              <p><span className="text-gray-400">审核周期：</span>1-3个工作日</p>
              <p><span className="text-gray-400">结果通知：</span>站内信 + 短信</p>
            </div>
            <div className="flex items-center justify-center gap-3 mt-6">
              <button onClick={onClose} className="btn-primary">我知道了</button>
            </div>
          </div>
        ) : (
          <>
            <div className="px-6 pt-5">
              <div className="flex items-center gap-2">
                {[{ n: 1, l: '企业信息' }, { n: 2, l: '资质上传' }, { n: 3, l: '校友验证' }].map((s, i) => (
                  <div key={s.n} className="flex items-center gap-2 flex-1">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${step >= s.n ? 'bg-[#1a365d] text-white' : 'bg-gray-200 text-gray-400'}`}>
                      {step > s.n ? <CheckCircle className="w-4 h-4" /> : s.n}
                    </div>
                    <span className={`text-xs ${step >= s.n ? 'text-[#1a365d] font-medium' : 'text-gray-400'}`}>{s.l}</span>
                    {i < 2 && <div className={`flex-1 h-0.5 ${step > s.n ? 'bg-[#1a365d]' : 'bg-gray-200'}`} />}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 space-y-4">
              {step === 1 && (
                <div className="space-y-4">
                  <div className="p-3 bg-amber-50 rounded-lg">
                    <p className="text-xs text-amber-700 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                      仅限本校校友创办或担任核心管理岗位的企业申请认证
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1.5">企业全称 <span className="text-red-500">*</span></label><input type="text" defaultValue="智云科技有限公司" className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1.5">统一社会信用代码 <span className="text-red-500">*</span></label><input type="text" defaultValue="91110108MA01EXAMPLE" className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1.5">法定代表人 <span className="text-red-500">*</span></label><input type="text" defaultValue="张明" className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1.5">企业类型</label><select className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm">{['专精特新企业', '初创小微企业', '拟上市企业', '上市公司'].map(o => <option key={o}>{o}</option>)}</select></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1.5">所属行业</label><select className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm">{['人工智能', '新材料', '物联网', '金融科技', '生物医药', '环保科技'].map(o => <option key={o}>{o}</option>)}</select></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1.5">成立时间</label><input type="date" defaultValue="2019-03-15" className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm" /></div>
                  </div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-1.5">企业简介</label><textarea defaultValue="专注于计算机视觉和人工智能技术研发的高科技企业" rows={3} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm resize-none" /></div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {[{ label: '营业执照', required: true, desc: '需加盖公章' }, { label: '法人身份证', required: true, desc: '正反面扫描件' }, { label: '校友关系证明', required: true, desc: '毕业证/学位证' }, { label: '企业资质证书', required: false, desc: '专利/软著/高新证书' }].map(doc => (
                      <div key={doc.label} className="border-2 border-dashed border-gray-200 rounded-xl p-5 text-center hover:border-[#1a365d]/30 hover:bg-[#1a365d]/[0.02] transition-colors cursor-pointer">
                        <Upload className="w-8 h-8 text-gray-300 mx-auto" />
                        <p className="text-sm font-medium text-gray-700 mt-2">{doc.label}{doc.required && <span className="text-red-500 ml-1">*</span>}</p>
                        <p className="text-xs text-gray-400 mt-1">{doc.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1.5">校友姓名 <span className="text-red-500">*</span></label><input type="text" defaultValue="张明" className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1.5">毕业年份 <span className="text-red-500">*</span></label><input type="text" defaultValue="2015" className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1.5">所属院系 <span className="text-red-500">*</span></label><input type="text" defaultValue="计算机学院" className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1.5">校友关联角色 <span className="text-red-500">*</span></label><select className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm">{['创始人', '联合创始人', '持股人', '高管'].map(o => <option key={o}>{o}</option>)}</select></div>
                  </div>
                  <label className="flex items-start gap-2">
                    <input type="checkbox" className="w-4 h-4 accent-[#1a365d] mt-0.5" />
                    <span className="text-xs text-gray-500">我确认以上信息真实有效，同意《校友企业认证服务协议》。</span>
                  </label>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-between z-10">
              <div>{step > 1 && <button onClick={() => setStep(step - 1)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1"><ArrowRight className="w-4 h-4 rotate-180" /> 上一步</button>}</div>
              <div>
                {step < totalSteps ? (
                  <button onClick={() => setStep(step + 1)} className="btn-primary text-sm flex items-center gap-1">下一步 <ArrowRight className="w-4 h-4" /></button>
                ) : (
                  <button onClick={handleSubmit} className="btn-primary text-sm flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /> 提交认证申请</button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════

export default function UserDashboard() {
  const navigate = useNavigate();
  const [showCertModal, setShowCertModal] = useState(false);
  const [enterpriseStatus] = useState<'none' | 'reviewing' | 'approved'>(() => {
    return (localStorage.getItem('enterpriseStatus') as 'none' | 'reviewing' | 'approved') || 'approved';
  });
  const [userName] = useState(() => localStorage.getItem('userName') || '张明');
  const [hasDismissedModal, setHasDismissedModal] = useState(false);

  const [favDemands, setFavDemands] = useState<Set<number>>(new Set([1]));
  const [myStats, setMyStats] = useState<MyStats>(mockMyStats);
  const [hotDemands, setHotDemands] = useState<HotDemand[]>(mockHotDemands);

  useEffect(() => {
    statsService.me().then(s => setMyStats(s)).catch(() => {});
    matchService.listDemands('school_supply').then(rows => {
      if (rows.length) setHotDemands(rows.slice(0, 5).map(d => ({
        id: d.id, title: d.title, org: d.org, tags: d.tags || [], views: d.views,
        intents: d.对接企业数 || 0, budget: d.budget, isFaved: false,
      })));
    }).catch(() => {});
  }, []);
  const toggleFav = (id: number) => {
    setFavDemands(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const todoCount = todoList.filter(t => t.priority === 'high').length;

  // Show modal on first load
  const showNoneModal = enterpriseStatus === 'none' && !hasDismissedModal;
  const showReviewModal = enterpriseStatus === 'reviewing' && !hasDismissedModal;

  // Quick actions
  const quickActions = [
    { label: '发布需求', icon: FileText, color: '#1a365d', bg: '#1a365d08', link: '/user/match' },
    { label: '发布供给', icon: Zap, color: '#16a34a', bg: '#16a34a08', link: '/user/match' },
    { label: '供需撮合', icon: Handshake, color: '#c9a84c', bg: '#c9a84c08', link: '/user/match' },
    { label: '洽谈管理', icon: MessageSquare, color: '#2c5282', bg: '#2c528208', link: '/user/match' },
    { label: '数据管理', icon: FileText, color: '#7c3aed', bg: '#7c3aed08', link: '/user/data' },
    { label: '授权管理', icon: ShieldCheck, color: '#dc2626', bg: '#dc262608', link: '/user/data' },
  ];

  // My stat cards
  const myStatCards = [
    { label: '已发布需求', value: myStats.publishedDemands, icon: FileText, color: '#1a365d', link: '/user/match' },
    { label: '已发布供给', value: myStats.publishedSupplies, icon: Zap, color: '#16a34a', link: '/user/match' },
    { label: '待处理意向', value: myStats.pendingIntents, icon: Handshake, color: '#c9a84c', link: '/user/match', alert: true },
    { label: '合作中项目', value: myStats.activeCooperations, icon: Target, color: '#2c5282', link: '/user/match' },
    { label: '已完成合作', value: myStats.completedProjects, icon: CheckCircle, color: '#7c3aed', link: '/user/match' },
    { label: '总浏览量', value: myStats.totalViews, icon: Eye, color: '#0891b2', link: '/user/match' },
  ];

  return (
    <div className="space-y-5">
      {/* ════════════════ Hero Banner ════════════════ */}
      <div className={`card-base text-white relative overflow-hidden ${
        enterpriseStatus === 'approved' ? 'bg-gradient-to-r from-[#1a365d] to-[#2d4a7c]' :
        enterpriseStatus === 'reviewing' ? 'bg-gradient-to-r from-[#c9a84c] to-[#b8962e]' :
        'bg-gradient-to-r from-[#475569] to-[#334155]'
      }`}>
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5" />
        <div className="absolute -bottom-16 -right-16 w-56 h-56 rounded-full bg-white/[0.03]" />
        <div className="absolute top-4 right-20 w-2 h-2 rounded-full bg-[#c9a84c]/60" />
        <div className="absolute bottom-8 right-40 w-1.5 h-1.5 rounded-full bg-white/20" />

        <div className="relative flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold tracking-wider uppercase bg-white/15 px-2 py-0.5 rounded text-white/80">云校联 · 企业端</span>
              <span className="text-[10px] text-white/30">|</span>
              <span className="text-[10px] text-white/50">校友企业数字服务与数据共享平台</span>
            </div>
            <h1 className="text-xl font-bold">{enterpriseStatus === 'none' ? `欢迎加入，${userName}` : `欢迎回来，${userName}`}</h1>
            <p className="text-xs text-white/50 mt-1">
              {enterpriseStatus === 'approved' && (
                <><BadgeCheck className="w-3.5 h-3.5 text-green-400 inline mr-1" />高级校友企业认证 · 2015届计算机学院 · 智云科技有限公司创始人</>
              )}
              {enterpriseStatus === 'reviewing' && '2016届电子信息学院 · 蓝海数据服务有限公司创始人 · 入驻审核中'}
              {enterpriseStatus === 'none' && '2018届经济管理学院 · 完成企业入驻即可解锁全部功能'}
            </p>
            {enterpriseStatus === 'approved' && (
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-lg"><Activity className="w-3 h-3 text-green-400" /><span className="text-[10px] text-white/70">本月新增洽谈 <strong className="text-white">15</strong> 条</span></div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-lg"><TrendingUp className="w-3 h-3 text-[#c9a84c]" /><span className="text-[10px] text-white/70">撮合成功率 <strong className="text-white">72%</strong></span></div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-lg"><Award className="w-3 h-3 text-blue-400" /><span className="text-[10px] text-white/70">已完成项目 <strong className="text-white">2</strong> 个</span></div>
              </div>
            )}
            {enterpriseStatus === 'reviewing' && (
              <div className="flex items-center gap-2 mt-4 px-3 py-1.5 bg-white/10 rounded-lg w-fit">
                <Clock3 className="w-3.5 h-3.5 text-white/70" />
                <span className="text-[11px] text-white/70">审核进度：初审中，预计1-3个工作日完成</span>
              </div>
            )}
            {enterpriseStatus === 'none' && (
              <button onClick={() => navigate('/user/enterprise')} className="flex items-center gap-1.5 px-4 py-2 bg-white/15 hover:bg-white/25 rounded-lg text-xs font-medium transition-colors mt-4">
                <Building2 className="w-4 h-4" /> 立即申请企业入驻
              </button>
            )}
          </div>
          <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
            {enterpriseStatus === 'approved' ? <Zap className="w-8 h-8 text-[#c9a84c]" /> :
             enterpriseStatus === 'reviewing' ? <Clock3 className="w-8 h-8 text-white/80" /> :
             <User className="w-8 h-8 text-white/60" />}
          </div>
        </div>
      </div>

      {/* ════════════════ Quick Actions ════════════════ */}
      <div className="grid grid-cols-6 gap-3">
        {quickActions.map(a => {
          const Icon = a.icon;
          return (
            <button key={a.label} onClick={() => navigate(a.link)} className="card-base p-3 text-center hover:shadow-md transition-all group">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2" style={{ background: a.bg }}>
                <Icon className="w-5 h-5" style={{ color: a.color }} />
              </div>
              <p className="text-xs font-medium text-gray-700">{a.label}</p>
            </button>
          );
        })}
      </div>

      {/* ════════════════ 四大专项入口 ════════════════ */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-[#1a365d]">核心供需场景</h3>
          <span className="text-[10px] text-gray-400">四大专项入口，精准对接校企资源</span>
        </div>
        <div className="grid grid-cols-4 gap-3">
          <button onClick={() => navigate('/user/match')} className="card-base p-4 hover:shadow-md transition-all group text-left">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
              <Briefcase className="w-5 h-5 text-blue-600" />
            </div>
            <h4 className="text-sm font-semibold text-gray-800">人才招聘</h4>
            <p className="text-[11px] text-gray-400 mt-1">浏览岗位、发现人才、校企合作</p>
            <div className="flex items-center gap-1 mt-2 text-[10px] text-blue-600">
              <span>进入专区</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
          <button onClick={() => navigate('/user/match')} className="card-base p-4 hover:shadow-md transition-all group text-left">
            <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center mb-3 group-hover:bg-green-100 transition-colors">
              <FlaskConical className="w-5 h-5 text-green-600" />
            </div>
            <h4 className="text-sm font-semibold text-gray-800">科研合作</h4>
            <p className="text-[11px] text-gray-400 mt-1">发现项目、对接专利、预约设备</p>
            <div className="flex items-center gap-1 mt-2 text-[10px] text-green-600">
              <span>进入专区</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
          <button onClick={() => navigate('/user/match')} className="card-base p-4 hover:shadow-md transition-all group text-left">
            <div className="w-11 h-11 rounded-xl bg-purple-50 flex items-center justify-center mb-3 group-hover:bg-purple-100 transition-colors">
              <BookOpen className="w-5 h-5 text-purple-600" />
            </div>
            <h4 className="text-sm font-semibold text-gray-800">专利成果</h4>
            <p className="text-[11px] text-gray-400 mt-1">浏览高校专利、寻找技术合作</p>
            <div className="flex items-center gap-1 mt-2 text-[10px] text-purple-600">
              <span>进入专区</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
          <button onClick={() => navigate('/user/match')} className="card-base p-4 hover:shadow-md transition-all group text-left">
            <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center mb-3 group-hover:bg-amber-100 transition-colors">
              <UserCog className="w-5 h-5 text-amber-600" />
            </div>
            <h4 className="text-sm font-semibold text-gray-800">产业教授</h4>
            <p className="text-[11px] text-gray-400 mt-1">申请聘任、校企教学合作</p>
            <div className="flex items-center gap-1 mt-2 text-[10px] text-amber-600">
              <span>进入专区</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        </div>
      </div>

      {/* ════════════════ My Stats + Todo ════════════════ */}
      <div className="grid grid-cols-3 gap-4">
        {/* My Stats */}
        <div className="col-span-2 card-base">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-[#1a365d]">我的数据概览</h3>
              <p className="text-[10px] text-gray-400 mt-0.5">实时追踪您的需求、供给与合作进展</p>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-gray-400"><Activity className="w-3 h-3" />数据实时更新</div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {myStatCards.map(s => {
              const Icon = s.icon;
              return (
                <button key={s.label} onClick={() => navigate(s.link)} className="p-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all text-left group relative">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${s.color}10` }}>
                      <Icon className="w-4 h-4" style={{ color: s.color }} />
                    </div>
                    {'alert' in s && s.alert && <span className="min-w-[16px] h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center px-1">{myStats.pendingIntents}</span>}
                  </div>
                  <p className="text-lg font-bold text-gray-800 leading-tight">{s.value}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{s.label}</p>
                  <ChevronRight className="w-3 h-3 text-gray-300 absolute top-3 right-3 group-hover:text-[#1a365d] group-hover:translate-x-0.5 transition-all" />
                </button>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] text-gray-400">近5个月洽谈趋势</p>
              <span className="flex items-center gap-1 text-[10px] text-gray-500"><span className="w-2 h-2 rounded-sm bg-[#1a365d]/20" />新增意向</span>
            </div>
            <MiniBarChart data={myTrend} />
          </div>
        </div>

        {/* Todo */}
        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-[#1a365d]">待办事项</h3>
              {todoCount > 0 && <span className="min-w-[16px] h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center px-1">{todoCount}</span>}
            </div>
            <button onClick={() => navigate('/user/match')} className="text-[10px] text-[#1a365d] hover:underline">查看全部</button>
          </div>
          <div className="space-y-2.5">
            {todoList.map(todo => (
              <button key={todo.id} onClick={() => navigate('/user/match')} className="w-full flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-gray-50 transition-colors text-left group">
                <TodoIcon type={todo.type} />
                <div className="flex-1 min-w-0">
                  <p className={`text-xs leading-relaxed ${todo.priority === 'high' ? 'text-gray-800 font-medium' : 'text-gray-600'}`}>
                    {todo.priority === 'high' && <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 mr-1 align-middle" />}
                    {todo.title}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{todo.time}</p>
                </div>
                <ChevronRight className="w-3 h-3 text-gray-300 shrink-0 mt-2 group-hover:text-[#1a365d] transition-colors" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ════════════════ Platform Stats + Trend + Hot Demands ════════════════ */}
      <div className="grid grid-cols-3 gap-4">
        {/* Platform Stats + Trend */}
        <div className="col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#1a365d]">平台数据</h3>
            <span className="text-[10px] text-gray-400">数据统计截至今日</span>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {platformStats.map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="card-base flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${s.color}10` }}>
                    <Icon className="w-5 h-5" style={{ color: s.color }} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">{s.label}</p>
                    <p className="text-base font-bold text-gray-800">{s.value}</p>
                    <p className="text-[10px] text-green-500">{s.change} 本月</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Trend Chart */}
          <div className="card-base">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-[#1a365d] text-sm">平台发展趋势</h3>
              <span className="text-[10px] text-gray-400">近7个月</span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Line type="monotone" dataKey="enterprises" name="入驻企业" stroke="#1a365d" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="matches" name="撮合数" stroke="#c9a84c" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Activities */}
          <div className="card-base">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[#1a365d]">平台动态</h3>
              <Flame className="w-4 h-4 text-orange-400" />
            </div>
            <div className="space-y-3">
              {recentActivities.map(a => {
                const Icon = a.icon;
                return (
                  <div key={a.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-700 leading-relaxed">{a.title}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{a.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Hot Demands */}
        <div className="space-y-4">
          <div className="card-base">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-[#c9a84c]" />
                <h3 className="text-sm font-semibold text-[#1a365d]">热门校方需求</h3>
              </div>
              <button onClick={() => navigate('/user/match')} className="text-[10px] text-[#1a365d] hover:underline">更多</button>
            </div>
            <div className="space-y-3">
              {hotDemands.map(d => (
                <div key={d.id} className="p-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all">
                  <div className="flex items-start justify-between">
                    <h4 className="text-xs font-semibold text-gray-800 leading-relaxed">{d.title}</h4>
                    <button onClick={() => toggleFav(d.id)} className={`p-1 rounded transition-colors ${favDemands.has(d.id) ? 'text-amber-500' : 'text-gray-300 hover:text-amber-400'}`}>
                      <Bookmark className={`w-3.5 h-3.5 ${favDemands.has(d.id) ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1">{d.org}</p>
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    {d.tags.map(t => <span key={t} className="text-[9px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded">{t}</span>)}
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-50">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 text-[10px] text-gray-400"><Eye className="w-3 h-3" />{d.views}</span>
                      <span className="flex items-center gap-1 text-[10px] text-gray-400"><Handshake className="w-3 h-3" />{d.intents}条意向</span>
                    </div>
                    <span className="text-[10px] text-[#1a365d] font-medium">{d.budget}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cert Card */}
          <div className="card-base">
            <h3 className="text-sm font-semibold text-[#1a365d] mb-3">我的快捷入口</h3>
            <div className="space-y-1.5">
              {[{ label: '企业入驻', icon: Building2, link: '/user/enterprise' }, { label: '发布数据资产', icon: Upload, link: '/user/data' }, { label: '供需撮合中心', icon: Handshake, link: '/user/match' }, { label: '洽谈管理', icon: MessageSquare, link: '/user/match' }, { label: '个人中心', icon: User, link: '/user/profile' }].map(item => {
                const Icon = item.icon;
                return (
                  <button key={item.label} onClick={() => navigate(item.link)} className="w-full flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-gray-50 transition-colors text-left group">
                    <Icon className="w-4 h-4 text-gray-400 group-hover:text-[#1a365d] transition-colors" />
                    <span className="text-xs text-gray-600 group-hover:text-gray-800">{item.label}</span>
                    <ArrowRight className="w-3 h-3 text-gray-300 ml-auto group-hover:text-[#1a365d] group-hover:translate-x-0.5 transition-all" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notifications */}
          <div className="card-base">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[#1a365d]">消息通知</h3>
              <span className="min-w-[16px] h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center px-1">2</span>
            </div>
            <div className="space-y-2">
              {[{ id: 1, title: '【AI视觉算法】收到新的洽谈意向', unread: true }, { id: 2, title: '入驻审核已通过，欢迎入驻', unread: true }, { id: 3, title: '准入资格即将到期（8月15日）', unread: false }].map(n => (
                <div key={n.id} className={`flex items-start gap-2 p-2 rounded-lg ${n.unread ? 'bg-blue-50/50' : ''}`}>
                  {n.unread && <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />}
                  <p className={`text-xs ${n.unread ? 'text-gray-700 font-medium' : 'text-gray-500'}`}>{n.title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════ Certification Card ════════════════ */}
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <CertificationCard onOpenCert={() => setShowCertModal(true)} />
        </div>
        <div className="card-base flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 rounded-xl bg-[#1a365d]/5 flex items-center justify-center mx-auto mb-2">
              <ShieldCheck className="w-6 h-6 text-[#1a365d]" />
            </div>
            <p className="text-xs font-semibold text-gray-700">企业认证状态</p>
            <p className="text-[10px] text-gray-400 mt-0.5">
              {enterpriseStatus === 'approved' ? '高级校友企业认证 · 有效期至2028-07-10' :
               enterpriseStatus === 'reviewing' ? '审核中 · 预计1-3个工作日' :
               '未认证 · 请尽快完成入驻'}
            </p>
          </div>
        </div>
      </div>

      {/* ════════════════ Login Diversion Modals ════════════════ */}

      {/* Scenario 1: Never Applied */}
      {showNoneModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={() => setHasDismissedModal(true)}>
          <div className="bg-white rounded-2xl shadow-xl w-[500px]" onClick={e => e.stopPropagation()}>
            <div className="p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-8 h-8 text-amber-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">您还未提交校友企业入驻申请</h3>
              <p className="text-sm text-gray-500 mt-2">{userName}，欢迎加入校友企业平台！入驻审核通过后，您可使用供需撮合、数据管理等全部功能。</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-left">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-1"><Lock className="w-4 h-4 text-gray-400" /><span className="text-xs font-medium text-gray-500">当前受限功能</span></div>
                  <p className="text-xs text-gray-400">供需撮合、数据管理、企业空间等核心模块暂不开放</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-1"><CheckCircle className="w-4 h-4 text-green-500" /><span className="text-xs font-medium text-green-700">入驻后可解锁</span></div>
                  <p className="text-xs text-green-600">企业空间、供需发布、AI撮合、数据资产管理</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 p-6 pt-0">
              <button onClick={() => setHasDismissedModal(true)} className="px-5 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">先浏览首页（游客模式）</button>
              <button onClick={() => { setHasDismissedModal(true); navigate('/user/enterprise'); }} className="btn-primary text-sm flex items-center gap-1.5"><Building2 className="w-4 h-4" /> 前往企业入驻申请</button>
            </div>
          </div>
        </div>
      )}

      {/* Scenario 2: Under Review */}
      {showReviewModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={() => setHasDismissedModal(true)}>
          <div className="bg-white rounded-2xl shadow-xl w-[500px]" onClick={e => e.stopPropagation()}>
            <div className="p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-blue-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">企业入驻申请审核中</h3>
              <p className="text-sm text-gray-500 mt-2">{userName}，您已有企业入驻申请正在审核，时效为 <span className="font-semibold text-[#1a365d]">1-3 个工作日</span>。</p>
              <div className="mt-4 bg-gray-50 rounded-xl p-4 text-left text-sm text-gray-600 space-y-2">
                <div className="flex items-center justify-between"><span className="text-gray-400">申请编号</span><span className="font-medium text-gray-800 font-mono">ENT-20250712-0087</span></div>
                <div className="flex items-center justify-between"><span className="text-gray-400">申请企业</span><span className="font-medium text-gray-800">蓝海数据服务有限公司</span></div>
                <div className="flex items-center justify-between"><span className="text-gray-400">当前进度</span><span className="badge badge-warning text-xs">初审中</span></div>
                <div className="flex items-center justify-between"><span className="text-gray-400">预计完成</span><span className="font-medium text-gray-800">2025-07-14</span></div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 p-6 pt-0">
              <button onClick={() => setHasDismissedModal(true)} className="px-5 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">我知道了</button>
              <button onClick={() => { setHasDismissedModal(true); navigate('/user/enterprise'); }} className="btn-primary text-sm flex items-center gap-1.5"><Eye className="w-4 h-4" /> 查看审核进度</button>
            </div>
          </div>
        </div>
      )}

      {/* Certification Modal */}
      {showCertModal && <CertificationModal onClose={() => setShowCertModal(false)} />}
    </div>
  );
}
