import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, Search, ArrowRight, MessageSquare, ShieldCheck,
  Handshake, FileText, BarChart3, Users, Database, Sparkles,
  Landmark, Zap, ChevronRight, Globe, Lock, TrendingUp, X,
  Building2, Eye, HelpCircle, ChevronDown, CheckCircle, BookOpen,
  Phone, Mail, MapPin, ExternalLink, Info, Clock, Shield,
  MousePointer, Route, Layers, FileSearch, Bell, Star, Compass
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════
// Tooltip Component
// ═══════════════════════════════════════════════════════════

function Tooltip({ children, content }: { children: React.ReactNode; content: string }) {
  return (
    <div className="group relative inline-flex">
      {children}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none max-w-xs">
        <div className="whitespace-pre-line leading-relaxed">{content}</div>
        <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-gray-800" />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// First-Visit Identity Modal (P2)
// ═══════════════════════════════════════════════════════════

function FirstVisitModal({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-[540px] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="p-8 text-center relative">
          <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
          <div className="w-16 h-16 rounded-2xl bg-[#1a365d]/5 flex items-center justify-center mx-auto mb-4">
            <Compass className="w-8 h-8 text-[#1a365d]" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">欢迎来到云校联</h3>
          <p className="text-sm text-gray-500 mt-2">请选择您的身份，我们将为您匹配最合适的功能与服务</p>
        </div>
        <div className="grid grid-cols-2 gap-4 px-8 pb-8">
          <button
            onClick={() => { onClose(); navigate('/login'); }}
            className="p-6 rounded-2xl border-2 border-gray-100 hover:border-[#1a365d]/30 hover:bg-[#1a365d]/[0.02] transition-all text-center group"
          >
            <div className="w-14 h-14 rounded-xl bg-[#1a365d]/5 flex items-center justify-center mx-auto mb-3 group-hover:bg-[#1a365d]/10 transition-colors">
              <Building2 className="w-7 h-7 text-[#1a365d]" />
            </div>
            <h4 className="text-sm font-semibold text-gray-800">我是校友企业</h4>
            <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">发布需求与供给<br />管理数据资产<br />参与校企撮合</p>
          </button>
          <button
            onClick={() => { onClose(); navigate('/school/login'); }}
            className="p-6 rounded-2xl border-2 border-gray-100 hover:border-[#16a34a]/30 hover:bg-green-50/30 transition-all text-center group"
          >
            <div className="w-14 h-14 rounded-xl bg-green-50 flex items-center justify-center mx-auto mb-3 group-hover:bg-green-100 transition-colors">
              <Landmark className="w-7 h-7 text-[#16a34a]" />
            </div>
            <h4 className="text-sm font-semibold text-gray-800">我是高校/院系</h4>
            <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">发布科研需求<br />共享技术能力<br />管理校企合作</p>
          </button>
        </div>
        <div className="px-8 pb-6">
          <button onClick={onClose} className="w-full py-2.5 text-xs text-gray-400 hover:text-gray-600 transition-colors flex items-center justify-center gap-1">
            <Eye className="w-3.5 h-3.5" /> 暂不选择，先浏览了解
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Guest Intercept Modal (P0)
// ═══════════════════════════════════════════════════════════

function GuestInterceptModal({ onClose, feature }: { onClose: () => void; feature: string }) {
  const navigate = useNavigate();
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[420px] p-6" onClick={e => e.stopPropagation()}>
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-[#1a365d]/5 flex items-center justify-center mx-auto mb-3">
            <Lock className="w-7 h-7 text-[#1a365d]" />
          </div>
          <h3 className="text-base font-semibold text-gray-900">登录后即可使用「{feature}」</h3>
          <p className="text-xs text-gray-500 mt-2">{feature}功能需要登录后才能访问。云校联支持校友企业和高校院系两种身份入驻。</p>
        </div>
        <div className="flex items-center gap-3 mt-5">
          <button onClick={() => { onClose(); navigate('/login'); }} className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#1a365d] text-white text-xs font-medium rounded-lg hover:bg-[#2c5282] transition-colors">
            <Building2 className="w-3.5 h-3.5" /> 企业登录
          </button>
          <button onClick={() => { onClose(); navigate('/school/login'); }} className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#16a34a] text-white text-xs font-medium rounded-lg hover:bg-[#15803d] transition-colors">
            <Landmark className="w-3.5 h-3.5" /> 校方登录
          </button>
        </div>
        <button onClick={onClose} className="w-full mt-2 py-2 text-xs text-gray-400 hover:text-gray-600 transition-colors">继续浏览</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Landing Page
// ═══════════════════════════════════════════════════════════

export default function LandingPage() {
  const navigate = useNavigate();
  const [showIntercept, setShowIntercept] = useState<string | null>(null);
  const [showFirstVisit, setShowFirstVisit] = useState(false);

  // P2: Show first-visit modal
  useEffect(() => {
    const hasVisited = localStorage.getItem('yunxiaolian_visited');
    if (!hasVisited) {
      const timer = setTimeout(() => setShowFirstVisit(true), 800);
      localStorage.setItem('yunxiaolian_visited', 'true');
      return () => clearTimeout(timer);
    }
  }, []);

  // P0: Nav items with intercept for guests
  const navItems = [
    { label: '首页', active: true, route: null },
    { label: '供需撮合', active: false, route: null, tooltip: '发布和浏览校企供需，AI智能匹配' },
    { label: '数据管理', active: false, route: null, tooltip: '数据接入、清洗、脱敏与资产管理' },
    { label: '授权管理', active: false, route: null, tooltip: '主体准入授权与资产共享权限管控' },
    { label: '隐私合规', active: false, route: null, tooltip: '资产分级、脱敏规则、合规审计' },
    { label: '校友咨询', active: false, route: null, tooltip: '智能问答与校友服务咨询' },
  ];

  // P0 + P1: Stats with definitions
  const stats = [
    { value: '1,286+', label: '入驻校友企业', sub: '校友企业已认证入驻', tooltip: '口径：已完成校友企业认证并通过审核的注册企业数量，含高级/标准/基础三级认证' },
    { value: '42+', label: '合作高校院系', sub: '高校院系深度合作', tooltip: '口径：已开通平台账号并完成院系入驻认证的高校二级单位数量' },
    { value: '356+', label: '成功撮合合作', sub: '校企合作项目达成', tooltip: '口径：双方在平台上完成意向确认并进入合作执行阶段的项目总数' },
    { value: '86+', label: '在研合作项目', sub: '正在推进中的产学研合作', tooltip: '口径：当前状态为「签约中」或「执行中」的校企合作项目数量' },
  ];

  // P1: Detailed feature cards with sub-items
  const features = [
    {
      icon: Handshake, title: '供需智能撮合', color: '#1a365d',
      desc: 'AI驱动的企业需求与高校资源精准匹配，支持在线洽谈与会话管理',
      items: ['需求/供给发布与管理', 'AI智能匹配推荐', '在线洽谈与会话', '合作项目管理', '意向跟踪与提醒'],
    },
    {
      icon: Database, title: '数据资产管理', color: '#16a34a',
      desc: '全链路数据处理流水线，从接入、清洗、脱敏到输出的标准化管理',
      items: ['数据接入与融合', '自动清洗与转换', '敏感数据脱敏', '个人数据管理', '数据质量监控'],
    },
    {
      icon: ShieldCheck, title: '授权分级管控', color: '#2c5282',
      desc: '主体准入授权 + 资产共享管理双层模型，细粒度权限控制',
      items: ['合作主体准入审批', '资产共享权限配置', '访问日志追踪', '批量授权管理', '分级权限模型'],
    },
    {
      icon: Sparkles, title: 'AI 智能助手', color: '#c9a84c',
      desc: '智能问答、数据质量洞察、合作意向推荐，全方位AI赋能',
      items: ['智能问答助手', '匹配度分析', '数据质量报告', '合作意向预测', '智能续期提醒'],
    },
    {
      icon: Lock, title: '隐私合规保障', color: '#475569',
      desc: '资产分级（公开/内部/涉密）、脱敏规则、合规审计、水印溯源',
      items: ['资产分级标记', '自动脱敏处理', '合规规则引擎', '水印溯源保护', '隐私设置中心'],
    },
    {
      icon: TrendingUp, title: '运营分析看板', color: '#059669',
      desc: '全链路访问日志、平台趋势分析、数据合规评分与质量监控',
      items: ['平台数据统计', '访问日志审计', '撮合成功率分析', '合规评分看板', '趋势预测报告'],
    },
  ];

  // P1: School-side stats for balance
  const schoolStats = [
    { value: '200+', label: '科研需求发布', sub: '高校发布的科研合作需求' },
    { value: '150+', label: '技术供给能力', sub: '高校可对外提供的技术服务' },
    { value: '68%', label: '撮合成功率', sub: '校企双方达成合作意向的比例' },
    { value: '3.2万', label: '月均浏览量', sub: '平台供需内容月均浏览次数' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* ═══════════════════════════════════════════
          P0: Top Navigation — Split Registration
      ═══════════════════════════════════════════ */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#1a365d] flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-[#1a365d] font-bold text-sm">云校联</span>
            <span className="text-gray-300 text-xs">|</span>
            <span className="text-gray-400 text-xs hidden sm:inline">校企双向数字服务与数据共享平台</span>
          </div>

          {/* P0: Nav with intercept */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <Tooltip key={item.label} content={item.tooltip || item.label}>
                <button
                  onClick={() => {
                    if (item.active) return;
                    setShowIntercept(item.label);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    item.active
                      ? 'text-[#1a365d]'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {item.label}
                </button>
              </Tooltip>
            ))}
          </nav>

          {/* P0: Split Auth Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/school/login')}
              className="text-sm text-gray-600 hover:text-[#16a34a] transition-colors px-3 py-1.5 flex items-center gap-1"
            >
              <Landmark className="w-3.5 h-3.5" /> 校方登录
            </button>
            <div className="w-px h-4 bg-gray-200" />
            <button
              onClick={() => navigate('/login')}
              className="text-sm text-gray-600 hover:text-[#1a365d] transition-colors px-3 py-1.5 flex items-center gap-1"
            >
              <Building2 className="w-3.5 h-3.5" /> 企业登录
            </button>
            <div className="w-px h-4 bg-gray-200" />
            {/* Split registration dropdown */}
            <div className="relative group">
              <button className="text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] px-4 py-2 rounded-lg transition-colors flex items-center gap-1">
                注册 <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <button onClick={() => navigate('/login')} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-[#1a365d]/5 hover:text-[#1a365d] flex items-center gap-2 transition-colors">
                  <Building2 className="w-4 h-4" /> 校友企业注册
                </button>
                <button onClick={() => navigate('/school/login')} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-green-50 hover:text-[#16a34a] flex items-center gap-2 transition-colors">
                  <Landmark className="w-4 h-4" /> 高校院系注册
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ═══════════════════════════════════════════
          P0: Hero — Dual Perspective Copy
      ═══════════════════════════════════════════ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 right-20 w-72 h-72 rounded-full bg-[#1a365d]/[0.02]" />
          <div className="absolute top-40 right-60 w-48 h-48 rounded-full bg-[#c9a84c]/[0.03]" />
          <div className="absolute bottom-20 left-10 w-96 h-96 rounded-full bg-[#1a365d]/[0.015]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-20 pb-16 relative">
          {/* Tag Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 bg-gray-50/80 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1a365d]" />
            <span className="text-xs text-gray-600">校企双向数字服务与数据共享智能体平台</span>
          </div>

          {/* P0: Main Title — Dual Perspective */}
          <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
            <span className="text-gray-900">连接校企资源</span>
            <br />
            <span
              className="text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(135deg, #1a365d 0%, #2c5282 40%, #16a34a 100%)' }}
            >
              共创产学研新生态
            </span>
          </h1>

          {/* P0: Description — Dual Perspective */}
          <p className="text-gray-500 text-base md:text-lg leading-relaxed max-w-2xl mb-10">
            面向校友企业与高校院系的双向服务平台。企业可发布技术需求、共享数据资产；
            高校可发布科研课题、开放技术供给。AI智能撮合，让校企合作更高效。
          </p>

          {/* P1: CTA Buttons with Tooltips */}
          <div className="flex items-center gap-4">
            <Tooltip content="与AI助手对话，快速了解平台功能、查询供需信息、获取合作建议">
              <button
                onClick={() => navigate('/login')}
                className="flex items-center gap-2 px-6 py-3 bg-[#1a365d] hover:bg-[#2c5282] text-white text-sm font-medium rounded-xl transition-colors shadow-lg shadow-[#1a365d]/20"
              >
                <MessageSquare className="w-4 h-4" /> 开始智能问答
              </button>
            </Tooltip>
            <Tooltip content="一键搜索全校企供需内容，支持关键词、标签、类型多维筛选">
              <button
                onClick={() => navigate('/login')}
                className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 hover:border-[#1a365d]/30 hover:bg-gray-50/50 text-gray-700 text-sm font-medium rounded-xl transition-all"
              >
                <Search className="w-4 h-4" /> 统一数据检索 <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </Tooltip>
            <Tooltip content="高校院系入驻通道，发布科研需求与技术供给">
              <button
                onClick={() => navigate('/school/login')}
                className="flex items-center gap-2 px-5 py-3 bg-green-50 border border-green-200 hover:bg-green-100 text-[#16a34a] text-sm font-medium rounded-xl transition-all"
              >
                <Landmark className="w-4 h-4" /> 校方入口
              </button>
            </Tooltip>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          P0+P1: Stats Bar with Definitions
      ═══════════════════════════════════════════ */}
      <section className="border-t border-gray-100 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map(s => (
              <Tooltip key={s.label} content={s.tooltip}>
                <div className="text-center cursor-help">
                  <p
                    className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text"
                    style={{ backgroundImage: 'linear-gradient(135deg, #1a365d, #2c5282)' }}
                  >
                    {s.value}
                  </p>
                  <p className="text-sm font-medium text-gray-700 mt-1">{s.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
                </div>
              </Tooltip>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          P1: Feature Modules — Detailed Cards
      ═══════════════════════════════════════════ */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-xs text-[#1a365d] font-medium tracking-wider uppercase mb-2">CORE FEATURES</p>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">六大核心能力</h2>
            <p className="text-sm text-gray-400 mt-2">覆盖校友企业与高校院系从入驻、撮合、数据管理到授权合规的完整业务闭环</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(f => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="group p-6 rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-lg transition-all cursor-pointer bg-white"
                >
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ background: `${f.color}10` }}>
                    <Icon className="w-6 h-6" style={{ color: f.color }} />
                  </div>
                  <h3 className="text-base font-semibold text-gray-800 mb-1.5">{f.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed mb-4">{f.desc}</p>
                  {/* P1: Sub-feature items */}
                  <div className="space-y-1.5 pt-3 border-t border-gray-50">
                    {f.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-gray-500">
                        <CheckCircle className="w-3 h-3 shrink-0" style={{ color: f.color }} />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: f.color }}>
                    了解更多 <ChevronRight className="w-3 h-3" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          P1: School-side Stats Section
      ═══════════════════════════════════════════ */}
      <section className="py-16 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-10">
            <p className="text-xs text-[#16a34a] font-medium tracking-wider uppercase mb-2">SCHOOL PERSPECTIVE</p>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">高校侧数据一览</h2>
            <p className="text-sm text-gray-400 mt-2">从高校视角看校企合作的活跃数据</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {schoolStats.map(s => (
              <div key={s.label} className="card-base text-center p-6">
                <p className="text-3xl font-bold text-[#16a34a]">{s.value}</p>
                <p className="text-sm font-medium text-gray-700 mt-1">{s.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          How It Works
      ═══════════════════════════════════════════ */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-xs text-[#1a365d] font-medium tracking-wider uppercase mb-2">WORKFLOW</p>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">四步入驻，即刻开启</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '01', title: '注册账号', desc: '校友或高校身份验证，创建平台账号', icon: Users },
              { step: '02', title: '资质入驻', desc: '提交企业/院系材料，完成认证审核', icon: Landmark },
              { step: '03', title: '发布内容', desc: '发布技术需求、科研课题或数据资产', icon: FileText },
              { step: '04', title: '智能撮合', desc: 'AI匹配、在线洽谈、达成合作', icon: Zap },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative text-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#1a365d]/5 flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-6 h-6 text-[#1a365d]" />
                  </div>
                  <span className="text-[10px] font-bold text-[#1a365d]/30 tracking-wider">STEP {item.step}</span>
                  <h4 className="text-sm font-semibold text-gray-800 mt-1">{item.title}</h4>
                  <p className="text-xs text-gray-400 mt-1">{item.desc}</p>
                  {idx < 3 && <div className="hidden md:block absolute top-7 left-[60%] right-[-40%] h-px bg-gray-200" />}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          CTA Banner
      ═══════════════════════════════════════════ */}
      <section className="py-16 bg-gray-50/50">
        <div className="max-w-5xl mx-auto px-6">
          <div className="rounded-3xl p-10 md:p-14 text-center text-white relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #1a365d 0%, #2c5282 50%, #1e40af 100%)' }}>
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white/[0.03] translate-y-1/2 -translate-x-1/2" />
            <div className="relative">
              <h2 className="text-2xl md:text-3xl font-bold mb-3">开启校企数字化合作之旅</h2>
              <p className="text-white/60 text-sm mb-8 max-w-lg mx-auto">
                无论您是校友企业还是高校院系，云校联都为您提供专业的数字化合作服务
              </p>
              <div className="flex items-center justify-center gap-4">
                <button onClick={() => navigate('/login')} className="px-6 py-3 bg-white text-[#1a365d] text-sm font-semibold rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-2">
                  <Building2 className="w-4 h-4" /> 企业注册入驻
                </button>
                <button onClick={() => navigate('/school/login')} className="px-6 py-3 bg-[#16a34a] text-white text-sm font-semibold rounded-xl hover:bg-[#15803d] transition-colors flex items-center gap-2">
                  <Landmark className="w-4 h-4" /> 校方注册入驻
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          P2: Footer with Auxiliary Info
      ═══════════════════════════════════════════ */}
      <footer className="bg-[#1a365d] text-white">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-4 gap-8">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-sm">云校联</span>
              </div>
              <p className="text-xs text-white/50 leading-relaxed">
                校企双向数字服务与数据共享平台<br />
                连接校友企业与高校院系<br />
                共创产学研合作新生态
              </p>
            </div>
            {/* Quick Links */}
            <div>
              <h4 className="text-xs font-semibold mb-3 text-white/70">平台功能</h4>
              <div className="space-y-2">
                {['供需撮合', '数据管理', '授权管控', '隐私合规', 'AI助手'].map(l => (
                  <button key={l} onClick={() => setShowIntercept(l)} className="block text-xs text-white/40 hover:text-white/80 transition-colors">{l}</button>
                ))}
              </div>
            </div>
            {/* Support */}
            <div>
              <h4 className="text-xs font-semibold mb-3 text-white/70">帮助支持</h4>
              <div className="space-y-2">
                {['入驻指南', '使用手册', '常见问题', '联系客服', '意见反馈'].map(l => (
                  <button key={l} onClick={() => setShowIntercept(l)} className="block text-xs text-white/40 hover:text-white/80 transition-colors">{l}</button>
                ))}
              </div>
            </div>
            {/* Contact */}
            <div>
              <h4 className="text-xs font-semibold mb-3 text-white/70">联系我们</h4>
              <div className="space-y-2">
                <p className="text-xs text-white/40 flex items-center gap-1.5"><Phone className="w-3 h-3" /> 400-888-0000</p>
                <p className="text-xs text-white/40 flex items-center gap-1.5"><Mail className="w-3 h-3" /> support@yunxiaolian.edu</p>
                <p className="text-xs text-white/40 flex items-center gap-1.5"><MapPin className="w-3 h-3" /> 北京市海淀区</p>
              </div>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/10 flex items-center justify-between">
            <p className="text-xs text-white/30"> 云校联 · 校企双向数字服务与数据共享平台 · 版权所有</p>
            <div className="flex items-center gap-4">
              <button onClick={() => setShowIntercept('隐私政策')} className="text-xs text-white/30 hover:text-white/60 transition-colors">隐私政策</button>
              <button onClick={() => setShowIntercept('服务协议')} className="text-xs text-white/30 hover:text-white/60 transition-colors">服务协议</button>
              <button onClick={() => setShowIntercept('数据安全')} className="text-xs text-white/30 hover:text-white/60 transition-colors">数据安全</button>
            </div>
          </div>
        </div>
      </footer>

      {/* ═══════════════════════════════════════════
          Global Modals
      ═══════════════════════════════════════════ */}
      {showIntercept && (
        <GuestInterceptModal onClose={() => setShowIntercept(null)} feature={showIntercept} />
      )}
      {showFirstVisit && (
        <FirstVisitModal onClose={() => setShowFirstVisit(false)} />
      )}
    </div>
  );
}
