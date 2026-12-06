import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Landmark, GraduationCap, BookOpen, FlaskConical, Users,
  Wrench, ChevronRight, CheckCircle,
  ArrowRight, X, HelpCircle, MessageCircle,
  AlertTriangle, Info, Home, Shield, ClipboardList,
  Clock, FileCheck, UserCheck, Sparkles, Plus, Upload
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

type InstitutionType = 'undergraduate' | 'graduate' | 'research' | 'alumni' | 'logistics' | 'other';
type ApplyStep = 'select' | 'form' | 'success';

interface InstitutionDef {
  key: InstitutionType;
  label: string;
  originalNames: string;
  description: string;
  responsibilities: string[];
  icon: typeof Landmark;
  bgOpacity: string;
}

// ═══════════════════════════════════════════════════════════
// Data
// ═══════════════════════════════════════════════════════════

const PRIMARY_COLOR = '#1a365d';

const institutionTypes: InstitutionDef[] = [
  {
    key: 'undergraduate',
    label: '本科教学管理单位',
    originalNames: '归属：教务处（原本科生院）',
    description: '负责学生实习、就业相关需求发布、学生实习简历归集流转',
    responsibilities: ['实习需求发布', '简历归集流转', '岗位匹配对接', '就业数据分析'],
    icon: BookOpen,
    bgOpacity: '14',
  },
  {
    key: 'graduate',
    label: '研究生教学管理单位',
    originalNames: '归属：研究生院（原研工部）',
    description: '研究生实习、就业、科研实践对接',
    responsibilities: ['发布实习需求', '科研实践对接', '人才企业匹配', '学术实践管理'],
    icon: GraduationCap,
    bgOpacity: '12',
  },
  {
    key: 'research',
    label: '科研成果转化单位',
    originalNames: '归属：科发院 / 科技处',
    description: '发布校企联合研发、专利技术转化、科研攻关类校方需求',
    responsibilities: ['校企联合研发', '专利技术转化', '科研攻关管理', '成果推广'],
    icon: FlaskConical,
    bgOpacity: '10',
  },
  {
    key: 'alumni',
    label: '校友服务综合单位',
    originalNames: '归属：校友工作处',
    description: '发布校友活动、校园服务、校园文旅、会员服务、校内新闻资讯',
    responsibilities: ['活动策划发布', '文旅推广', '会员服务', '资讯发布'],
    icon: Users,
    bgOpacity: '10',
  },
  {
    key: 'logistics',
    label: '后勤保障单位',
    originalNames: '归属：后勤集团 / 国资处',
    description: '校园文旅、校友返校配套服务类内容发布',
    responsibilities: ['返校配套服务', '文旅资源发布', '后勤需求', '场地预约'],
    icon: Wrench,
    bgOpacity: '08',
  },
  // ── 预留卡片 ──
  {
    key: 'other',
    label: '更多职能机构',
    originalNames: '其他校内职能单位',
    description: '实验室管理中心、研究生院、国际交流处等更多职能机构即将开放',
    responsibilities: ['敬请期待'],
    icon: Plus,
    bgOpacity: '06',
  },
];

// 入驻流程步骤
const processSteps = [
  { num: '01', title: '选择机构类型', desc: '从列表中选择您所属的职能机构类型', icon: ClipboardList },
  { num: '02', title: '填写机构信息', desc: '完善机构名称、联系人、联系方式等基本信息', icon: FileCheck },
  { num: '03', title: '上传审批材料', desc: '上传机构资质证明及相关审批文件', icon: Upload },
  { num: '04', title: '校方管理员审核', desc: '平台将在1-3个工作日内完成审核', icon: Clock },
  { num: '05', title: '开通账号与权限', desc: '审核通过后自动开通机构账号及对应权限', icon: UserCheck },
];

// FAQ 数据
const faqItems = [
  { q: '哪些机构可以通过此通道入驻？', a: '校内各职能院系、行政部门，如教务处、研究生院、科发院、校友处等均可申请入驻。' },
  { q: '审核需要多长时间？', a: '一般情况下，平台运营人员将在1-3个工作日内完成审核，审核结果将通过站内信和邮件通知。' },
  { q: '入驻后可以发布哪些内容？', a: '根据机构类型，可发布对应业务领域的供需需求、活动资讯、服务推广等内容，并可配置可见人群范围。' },
  { q: '教师个人可以申请入驻吗？', a: '本通道仅限校内职能机构集体入驻，教师个人请通过个人认证通道申请。' },
  { q: '可以修改已提交的申请吗？', a: '审核中的申请暂不支持修改，如需修改请先撤回后重新提交。已通过审核的机构信息可在个人中心修改。' },
];

// ═══════════════════════════════════════════════════════════
// Sub-components
// ═══════════════════════════════════════════════════════════

/** 入驻流程弹窗 */
function ProcessModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6 animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-[#1a365d] flex items-center gap-2">
            <Info className="w-5 h-5 text-[#c9a84c]" />
            入驻流程说明
          </h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>
        <div className="space-y-4">
          {processSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="flex items-start gap-3">
                <div className="flex flex-col items-center self-stretch">
                  <div className="w-8 h-8 rounded-lg bg-[#1a365d] flex items-center justify-center text-white text-xs font-bold shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  {idx < processSteps.length - 1 && (
                    <div className="w-px flex-1 bg-gray-200 my-1" />
                  )}
                </div>
                <div className="pb-1">
                  <p className="text-sm font-semibold text-gray-800">{step.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 pt-4 border-t border-gray-100 flex justify-end">
          <button onClick={onClose} className="px-5 py-2 rounded-lg text-sm font-medium bg-[#1a365d] text-white hover:bg-[#2c5282] transition-colors">
            我知道了
          </button>
        </div>
      </div>
    </div>
  );
}

/** 类型说明弹窗 */
function TypeInfoModal({ inst, onClose }: { inst: InstitutionDef; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${PRIMARY_COLOR}${inst.bgOpacity}` }}>
            <inst.icon className="w-5 h-5" style={{ color: PRIMARY_COLOR }} />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-800">{inst.label}</h3>
            <p className="text-xs text-gray-400">{inst.originalNames}</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-2">适用场景</p>
            <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 rounded-lg p-3">{inst.description}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-2">入驻后可获得权限</p>
            <div className="flex flex-wrap gap-2">
              {inst.responsibilities.map(r => (
                <span key={r} className="text-xs bg-[#1a365d]/5 text-[#1a365d] px-2.5 py-1 rounded-md font-medium">{r}</span>
              ))}
            </div>
          </div>
          {inst.key !== 'other' && (
            <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg border border-blue-100">
              <Sparkles className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700 leading-relaxed">入驻审核通过后，您将可以在平台发布对应业务类型的供需需求，并配置内容可见人群范围。</p>
            </div>
          )}
        </div>
        <div className="mt-5 pt-4 border-t border-gray-100 flex justify-end">
          <button onClick={onClose} className="px-5 py-2 rounded-lg text-sm font-medium bg-[#1a365d] text-white hover:bg-[#2c5282] transition-colors">
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}

/** 入驻咨询弹窗 */
function HelpModal({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<'faq' | 'contact'>('faq');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6 animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-[#1a365d] flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-[#c9a84c]" />
            入驻咨询
          </h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>
        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-4">
          <button onClick={() => setTab('faq')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${tab === 'faq' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            常见问题
          </button>
          <button onClick={() => setTab('contact')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${tab === 'contact' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            联系管理员
          </button>
        </div>
        {tab === 'faq' ? (
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {faqItems.map((item, idx) => (
              <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-800 mb-1 flex items-start gap-1.5">
                  <HelpCircle className="w-4 h-4 text-[#c9a84c] shrink-0 mt-0.5" />
                  {item.q}
                </p>
                <p className="text-xs text-gray-500 leading-relaxed pl-5">{item.a}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4 p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#1a365d] flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">平台运营管理员</p>
                <p className="text-xs text-gray-500">负责机构入驻审核与权限开通</p>
              </div>
            </div>
            <div className="space-y-2 text-sm text-gray-600">
              <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-gray-400" /> 工作时间：周一至周五 9:00-17:30</p>
              <p className="flex items-center gap-2"><MessageCircle className="w-4 h-4 text-gray-400" /> 站内信：联系平台管理员</p>
            </div>
            <button onClick={() => { showToast('已跳转至站内信页面', 'success'); onClose(); }} className="w-full py-2.5 rounded-lg text-sm font-medium bg-[#1a365d] text-white hover:bg-[#2c5282] transition-colors">
              发送站内信咨询
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════

export default function SchoolInstitution() {
  const navigate = useNavigate();
  const [step, setStep] = useState<ApplyStep>('select');
  const [selectedType, setSelectedType] = useState<InstitutionType | null>(null);

  // UI 状态
  const [showProcess, setShowProcess] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [infoType, setInfoType] = useState<InstitutionType | null>(null);

  // 模拟：当前用户是否已提交入驻申请（审核中）
  // 实际开发中此状态应从后端获取
  const [hasPendingApplication] = useState(false);

  // Form state
  const [form, setForm] = useState({
    deptName: '',
    contactName: '',
    contactTitle: '',
    phone: '',
    email: '',
    address: '',
    description: '',
    businessLicense: false,
  });

  const selectedInst = institutionTypes.find(i => i.key === selectedType);
  const infoInst = institutionTypes.find(i => i.key === infoType);

  const handleSubmit = () => {
    if (!form.deptName || !form.contactName || !form.phone || !form.email) {
      showToast('请填写必填项', 'warning');
      return;
    }
    setStep('success');
  };

  // ── Step 1: Select Institution Type ──
  if (step === 'select') {
    return (
      <div className="space-y-5">
        {/* 面包屑导航 */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-400">
          <button onClick={() => navigate('/school/dashboard')} className="flex items-center gap-1 hover:text-[#1a365d] transition-colors">
            <Home className="w-3.5 h-3.5" />
            首页
          </button>
          <ChevronRight className="w-3 h-3" />
          <span className="text-gray-500">职能机构</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-[#1a365d] font-medium">机构入驻申请</span>
        </nav>

        {/* 标题区域 */}
        <div>
          <h1 className="text-2xl font-bold text-[#1a365d]">校内职能机构入驻</h1>
          <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
            选择对应业务单元，提交机构入驻申请；入驻后将获得对应板块内容发布、权限管理、供需对接能力
          </p>
          <p className="text-xs text-amber-600 mt-2 flex items-start gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>本通道仅限校内职能院系/行政部门；教师个人、校外企业请切换对应入口</span>
          </p>
        </div>

        {/* 审核中状态通知条 */}
        {hasPendingApplication && (
          <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-xl border border-amber-200">
            <Clock className="w-5 h-5 text-amber-500 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-800">您已提交入驻申请，正在审核中</p>
              <p className="text-xs text-amber-600 mt-0.5">请勿重复提交，审核结果将通过站内信通知。如需修改请联系管理员。</p>
            </div>
          </div>
        )}

        {/* Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1a365d] to-[#2c5282] text-white px-6 py-5">
          {/* 装饰背景 */}
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/[0.03] -translate-y-1/2 translate-x-1/4" />
          <div className="absolute bottom-0 left-1/4 w-20 h-20 rounded-full bg-white/[0.02] translate-y-1/2" />
          <div className="relative flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <Landmark className="w-4.5 h-4.5 text-[#c9a84c]" />
                </div>
                <h2 className="text-base font-bold tracking-wide">校内职能院系 / 部门独立入驻通道</h2>
              </div>
              <p className="text-sm text-white/60 leading-relaxed max-w-xl">
                区别于教师个人账号和校友企业账号，校内职能机构采用标准化业务单元分类，统一入驻流程，区分发布内容类型和可见人群权限
              </p>
            </div>
            <button
              onClick={() => setShowProcess(true)}
              className="shrink-0 ml-4 flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-all border border-white/10 hover:border-white/20"
            >
              <Info className="w-4 h-4" />
              入驻流程说明
            </button>
          </div>
        </div>

        {/* 机构类型卡片 */}
        <div className="grid grid-cols-1 gap-4">
          {institutionTypes.map(inst => {
            const Icon = inst.icon;
            const isOther = inst.key === 'other';
            const isDisabled = hasPendingApplication && !isOther;

            return (
              <div
                key={inst.key}
                onClick={() => {
                  if (isDisabled) {
                    showToast('您已有入驻申请在审核中，请勿重复提交', 'warning');
                    return;
                  }
                  if (isOther) {
                    showToast('更多职能机构类型即将开放，敬请期待', 'info');
                    return;
                  }
                  setSelectedType(inst.key);
                  setStep('form');
                }}
                className={`
                  relative group rounded-2xl border bg-white p-5 cursor-pointer
                  transition-all duration-200
                  ${isDisabled
                    ? 'opacity-50 cursor-not-allowed border-gray-100 bg-gray-50'
                    : isOther
                      ? 'border-dashed border-gray-200 hover:border-[#1a365d]/30 hover:bg-[#1a365d]/[0.02]'
                      : 'border-gray-100 hover:border-[#1a365d]/20 hover:bg-[#1a365d]/[0.015] hover:shadow-md'
                  }
                `}
              >
                <div className="flex items-center gap-4">
                  {/* 图标区域 */}
                  <div
                    className={`
                      w-14 h-14 rounded-xl flex items-center justify-center shrink-0
                      transition-transform duration-200
                      ${!isDisabled && !isOther ? 'group-hover:scale-105' : ''}
                    `}
                    style={{ background: isOther ? '#f1f5f9' : `${PRIMARY_COLOR}${inst.bgOpacity}` }}
                  >
                    <Icon className="w-7 h-7" style={{ color: isOther ? '#94a3b8' : PRIMARY_COLOR }} />
                  </div>

                  {/* 内容区域 */}
                  <div className="flex-1 min-w-0">
                    {/* 标题行 */}
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className={`text-base font-semibold ${isOther ? 'text-gray-400' : 'text-gray-800'}`}>
                        {inst.label}
                      </h3>
                      {/* 说明图标 */}
                      {!isOther && (
                        <button
                          onClick={e => { e.stopPropagation(); setInfoType(inst.key); }}
                          className="w-5 h-5 rounded-full bg-gray-100 hover:bg-[#1a365d]/10 flex items-center justify-center transition-colors shrink-0"
                          title="查看说明"
                        >
                          <HelpCircle className="w-3 h-3 text-gray-400 hover:text-[#1a365d]" />
                        </button>
                      )}
                    </div>

                    {/* 归属行（弱化） */}
                    {!isOther && (
                      <p className="text-xs text-gray-400 mb-1">{inst.originalNames}</p>
                    )}

                    {/* 描述 */}
                    <p className={`text-sm mb-3 ${isOther ? 'text-gray-400' : 'text-gray-500'}`}>
                      {inst.description}
                    </p>

                    {/* 标签区域 - 单行展示，超出折叠 */}
                    {!isOther && (
                      <div className="flex items-center gap-1.5 flex-nowrap overflow-hidden">
                        {inst.responsibilities.slice(0, 4).map(r => (
                          <span
                            key={r}
                            className="text-[10px] text-gray-500 bg-gray-50 px-2 py-0.5 rounded border border-gray-100 whitespace-nowrap shrink-0"
                            title={r}
                          >
                            {r}
                          </span>
                        ))}
                        {inst.responsibilities.length > 4 && (
                          <span
                            className="text-[10px] text-[#1a365d] bg-[#1a365d]/5 px-2 py-0.5 rounded border border-[#1a365d]/10 whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#1a365d]/10 transition-colors"
                            title={inst.responsibilities.slice(4).join('、')}
                          >
                            +{inst.responsibilities.length - 4}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 右侧箭头 */}
                  <div className="shrink-0 self-center">
                    {isOther ? (
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                        <Plus className="w-4 h-4 text-gray-400" />
                      </div>
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-300 transition-all duration-200 group-hover:text-[#1a365d] group-hover:translate-x-1" />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 底部提示 */}
        <div className="flex items-start gap-2 p-3 bg-blue-50/50 rounded-xl border border-blue-100/50">
          <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <p className="text-xs text-blue-600 leading-relaxed">入驻审核通过后，机构管理员可在平台发布对应业务类型的供需需求，并配置内容可见人群范围。如有疑问，请点击右下角咨询按钮。</p>
        </div>

        {/* 悬浮咨询按钮 */}
        <button
          onClick={() => setShowHelp(true)}
          className="fixed bottom-8 right-8 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-[#1a365d] text-white shadow-lg hover:bg-[#2c5282] hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5"
          title="入驻咨询"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm font-medium">入驻咨询</span>
        </button>

        {/* 弹窗层 */}
        {showProcess && <ProcessModal onClose={() => setShowProcess(false)} />}
        {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
        {infoInst && <TypeInfoModal inst={infoInst} onClose={() => setInfoType(null)} />}
      </div>
    );
  }

  // ── Step 2: Application Form ──
  if (step === 'form' && selectedInst) {
    const Icon = selectedInst.icon;
    return (
      <div className="space-y-5 max-w-3xl">
        <div>
          <button onClick={() => setStep('select')} className="text-xs text-gray-400 hover:text-[#1a365d] flex items-center gap-1 mb-2">
            <ArrowRight className="w-3 h-3 rotate-180" /> 返回选择
          </button>
          <h1 className="text-2xl font-bold text-[#1a365d]">{selectedInst.label} 入驻申请</h1>
          <p className="text-sm text-gray-500 mt-1">{selectedInst.originalNames} · {selectedInst.description}</p>
        </div>

        <div className="card-base space-y-5">
          {/* Institution Type Indicator */}
          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: `${PRIMARY_COLOR}08` }}>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${PRIMARY_COLOR}${selectedInst.bgOpacity}` }}>
              <Icon className="w-5 h-5" style={{ color: PRIMARY_COLOR }} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">{selectedInst.label}</p>
              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                {selectedInst.responsibilities.map(r => (
                  <span key={r} className="text-[10px] text-gray-400 bg-white/60 px-1.5 py-0.5 rounded border border-gray-100/50">{r}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">机构全称 <span className="text-red-500">*</span></label>
              <input value={form.deptName} onChange={e => setForm({ ...form, deptName: e.target.value })} placeholder="如：教务处" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">负责人姓名 <span className="text-red-500">*</span></label>
              <input value={form.contactName} onChange={e => setForm({ ...form, contactName: e.target.value })} placeholder="负责人姓名" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">负责人职务</label>
              <input value={form.contactTitle} onChange={e => setForm({ ...form, contactTitle: e.target.value })} placeholder="如：处长" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">联系电话 <span className="text-red-500">*</span></label>
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="手机号码" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">邮箱 <span className="text-red-500">*</span></label>
              <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="邮箱地址" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">办公地址</label>
              <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="办公地址" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">机构简介</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} placeholder="请简要介绍机构职能..." className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
          </div>

          {/* Upload */}
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-5 text-center hover:border-[#1a365d]/30 transition-colors cursor-pointer">
            <Upload className="w-8 h-8 text-gray-300 mx-auto" />
            <p className="text-sm font-medium text-gray-700 mt-2">上传机构资质证明</p>
            <p className="text-xs text-gray-400 mt-1">支持 PDF、JPG、PNG 格式，不超过 10MB</p>
          </div>

          <label className="flex items-start gap-2">
            <input type="checkbox" checked={form.businessLicense} onChange={e => setForm({ ...form, businessLicense: e.target.checked })} className="w-4 h-4 accent-[#1a365d] mt-0.5" />
            <span className="text-xs text-gray-500">我确认以上信息真实有效，同意《校内职能机构入驻协议》。</span>
          </label>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button onClick={() => setStep('select')} className="px-5 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors">返回</button>
            <button onClick={handleSubmit} className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#1a365d] text-white hover:bg-[#2c5282] flex items-center gap-1.5 transition-colors">
              <CheckCircle className="w-4 h-4" /> 提交审核
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Step 3: Success ──
  return (
    <div className="max-w-lg mx-auto text-center py-16">
      <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="w-10 h-10 text-green-500" />
      </div>
      <h2 className="text-xl font-bold text-gray-800 mb-2">入驻申请提交成功</h2>
      <p className="text-sm text-gray-500 mb-2">{selectedInst?.label} 的入驻申请已提交</p>
      <p className="text-xs text-gray-400 mb-8">平台运营人员将在 1-3 个工作日内完成审核，审核结果将通过站内信通知。</p>
      <div className="bg-gray-50 rounded-xl p-4 text-left text-sm text-gray-600 space-y-2 mb-8">
        <p><span className="text-gray-400">申请编号：</span><span className="font-mono">INST-20250722-{String(Math.floor(Math.random() * 900) + 100)}</span></p>
        <p><span className="text-gray-400">审核周期：</span>1-3个工作日</p>
        <p><span className="text-gray-400">结果通知：</span>站内信 + 邮件</p>
      </div>
      <button onClick={() => navigate('/school/dashboard')} className="px-6 py-2.5 rounded-lg text-sm font-medium bg-[#1a365d] text-white hover:bg-[#2c5282] transition-colors">
        返回工作台
      </button>
    </div>
  );
}
