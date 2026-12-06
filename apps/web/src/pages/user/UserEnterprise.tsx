import { useState, useMemo, useEffect } from 'react';
import {
  Building2, Upload, CheckCircle, Clock, Plus, FileText, ChevronRight,
  Search, Filter, Trash2, Download, Edit3, Eye, X, HelpCircle, MessageCircle,
  FileQuestion, Shield, AlertTriangle, RotateCcw, ExternalLink, Phone,
  ChevronDown, CheckSquare, Square, MoreHorizontal, Lock, Info,
  Star, ArrowRight, XCircle, Loader2, GraduationCap, Save, FileCheck
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';
import { entryService } from '@/lib/services';

// ═══════════════════════════════════════════
//  Types
// ═══════════════════════════════════════════
type AppStatus = '草稿' | '审核中' | '已通过' | '已驳回' | '已下架';

interface Application {
  id: number;
  name: string;
  type: string;
  typeTag: string;
  status: AppStatus;
  date: string;
  updateTime: string;
  progress: number;
  reviewStage?: '初审' | '复核';
  reviewer?: string;
  alumniYear: string;
  alumniMajor: string;
  rejectReason?: string;
  hasEnterpriseSpace?: boolean;
}

// ═══════════════════════════════════════════
//  Mock Data
// ═══════════════════════════════════════════
const mockAllApplications: Application[] = [
  {
    id: 1, name: '智云科技有限公司', type: '专精特新', typeTag: '专精特新企业',
    status: '已通过', date: '2025-07-10', updateTime: '2025-07-12 09:30',
    progress: 100, reviewer: '运营-王芳', alumniYear: '2015届', alumniMajor: '计算机学院',
    hasEnterpriseSpace: true,
  },
  {
    id: 2, name: '蓝海数据服务有限公司', type: '初创小微', typeTag: '初创小微企业',
    status: '审核中', date: '2025-07-12', updateTime: '2025-07-12 14:20',
    progress: 75, reviewStage: '初审', reviewer: '运营-李明', alumniYear: '2018届', alumniMajor: '电子信息学院',
  },
  {
    id: 3, name: '星辰教育科技（北京）有限公司', type: '初创小微', typeTag: '初创小微企业',
    status: '草稿', date: '2025-07-12', updateTime: '2025-07-12 16:00',
    progress: 0, alumniYear: '2016届', alumniMajor: '经济管理学院',
  },
  {
    id: 4, name: '碳中和环保科技有限公司', type: '专精特新', typeTag: '专精特新企业',
    status: '已驳回', date: '2025-07-08', updateTime: '2025-07-11 10:15',
    progress: 0, reviewer: '运营-张丽', alumniYear: '2014届', alumniMajor: '环境科学与工程学院',
    rejectReason: '营业执照经营范围与申报行业不符，请补充环保科技相关资质证明后重新提交。',
  },
  {
    id: 5, name: '未来智能科技有限公司', type: '初创小微', typeTag: '初创小微企业',
    status: '已下架', date: '2025-06-20', updateTime: '2025-07-10 11:00',
    progress: 100, reviewer: '运营-王芳', alumniYear: '2017届', alumniMajor: '人工智能学院',
    hasEnterpriseSpace: false,
  },
];

const typeOptions = ['初创小微企业', '专精特新企业', '拟上市企业', '上市公司'];
const industryOptions = ['人工智能', '新材料', '物联网', '金融科技', '生物医药', '环保科技', '在线教育', '其他'];

// 标签定义
const typeTagDefinitions: Record<string, { def: string; benefit: string }> = {
  '专精特新': { def: '具有专业化、精细化、特色化、新颖化特征的企业', benefit: '享受优先撮合、专属标识、高校实验室对接权益' },
  '初创小微': { def: '成立3年内或员工规模50人以下的校友创业企业', benefit: '享受创业辅导、免费孵化空间申请、导师对接权益' },
};

// 入驻流程步骤定义
const flowSteps = [
  {
    label: '填写申请',
    desc: '企业信息+校友关联',
    icon: FileText,
    tooltipTitle: '所需材料',
    tooltipContent: '企业全称、统一社会信用代码、企业简介、校友毕业证/学位证',
    status: 'completed' as const,
  },
  {
    label: '上传资质',
    desc: '营业执照+专利证明',
    icon: Upload,
    tooltipTitle: '所需材料',
    tooltipContent: '营业执照扫描件（PDF/图片）、专利/软著证明、融资证明（可选）',
    status: 'completed' as const,
  },
  {
    label: '平台审核',
    desc: '运营人员核验',
    icon: Clock,
    tooltipTitle: '审核规则',
    tooltipContent: '运营人员1-3个工作日内完成审核，初审通过后进入复核',
    status: 'in-progress' as const,
  },
  {
    label: '入驻成功',
    desc: '开通企业空间',
    icon: CheckCircle,
    tooltipTitle: '开通权益',
    tooltipContent: '开通企业空间、发布供需信息、数据资产管理、校企撮合匹配',
    status: 'pending' as const,
  },
];

// 进度段定义
const progressSegments = ['填写申请', '上传资质', '初审', '复核', '入驻成功'];

// ═══════════════════════════════════════════
//  Helper Components
// ═══════════════════════════════════════════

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

function StatusBadge({ status }: { status: AppStatus }) {
  const map: Record<AppStatus, string> = {
    '已通过': 'badge-success',
    '审核中': 'badge-warning',
    '草稿': 'badge-draft',
    '已驳回': 'badge-rejected',
    '已下架': 'badge-offline',
  };
  return <span className={`badge text-xs ${map[status] || 'badge-default'}`}>{status}</span>;
}

function SegmentedProgress({ status, progress, reviewStage }: { status: AppStatus; progress: number; reviewStage?: '初审' | '复核' }) {
  const getSegmentState = (idx: number) => {
    if (status === '已驳回') return idx < 2 ? 'completed' : 'rejected';
    if (status === '草稿') return 'pending';
    if (status === '已下架') return 'completed';
    const thresholds = [25, 50, 62.5, 75, 100];
    if (progress >= thresholds[idx]) return 'completed';
    if (idx === 2 && reviewStage === '初审' && progress >= 50) return 'in-progress';
    if (idx === 3 && reviewStage === '复核' && progress >= 62.5) return 'in-progress';
    return 'pending';
  };

  const stageLabels = ['填写申请', '上传资质', reviewStage === '初审' ? '初审中' : '初审', reviewStage === '复核' ? '复核中' : '复核', '入驻成功'];

  return (
    <TooltipWrapper content={stageLabels.join(' → ')} title="审核流程节点">
      <div className="progress-segmented">
        {progressSegments.map((_, idx) => (
          <div key={idx} className={`progress-segment ${getSegmentState(idx)}`} />
        ))}
      </div>
    </TooltipWrapper>
  );
}

// ═══════════════════════════════════════════
//  Main Component
// ═══════════════════════════════════════════
export default function UserEnterprise() {
  const [showForm, setShowForm] = useState(false);
  const [step, setStep] = useState(1);
  const [activeFilter, setActiveFilter] = useState<string>('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ title: string; desc: string; onConfirm: () => void } | null>(null);
  const [showHelpPanel, setShowHelpPanel] = useState(false);
  const [rejectDetailId, setRejectDetailId] = useState<number | null>(null);
  const [showEnterpriseWarning, setShowEnterpriseWarning] = useState(false);
  const [enterpriseWarningTarget, setEnterpriseWarningTarget] = useState('');
  const [typeTooltip, setTypeTooltip] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false); // 编辑已有申请模式

  const filterOptions = ['全部', '草稿', '审核中', '已通过', '已驳回'];

  // Check if user has an application under review
  const [allApplications, setAllApplications] = useState<Application[]>(mockAllApplications);

  useEffect(() => {
    const statusMap: Record<string, AppStatus> = { reviewing: '审核中', approved: '已通过', rejected: '已驳回' };
    entryService.mine().then(e => {
      if (e) setAllApplications([{
        id: e.id, name: e.name, type: e.typeTag || '初创小微', typeTag: e.typeTag || '初创小微企业',
        status: statusMap[e.status] || '审核中', date: e.createdAt, updateTime: e.createdAt,
        progress: e.status === 'approved' ? 100 : e.status === 'reviewing' ? 75 : 0,
        reviewer: e.reviewer || undefined, alumniYear: e.alumniYear, alumniMajor: e.alumniMajor,
        rejectReason: e.rejectReason || undefined, hasEnterpriseSpace: e.status === 'approved',
      }]);
    }).catch(() => {});
  }, []);

  const hasReviewingApp = allApplications.some(a => a.status === '审核中');

  // Filter & search logic
  const filteredApps = useMemo(() => {
    let result = allApplications;
    if (activeFilter !== '全部') {
      result = result.filter(a => a.status === activeFilter);
    }
    if (searchQuery.trim()) {
      result = result.filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return result;
  }, [activeFilter, searchQuery]);

  // Count by status
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { '全部': allApplications.length, '草稿': 0, '审核中': 0, '已通过': 0, '已驳回': 0 };
    allApplications.forEach(a => { if (counts[a.status] !== undefined) counts[a.status]++; });
    return counts;
  }, []);

  // ── Handlers ──
  const handleApplyClick = () => {
    if (hasReviewingApp) {
      setShowDuplicateModal(true);
    } else {
      setShowNoticeModal(true);
    }
  };

  const handleConfirm = (title: string, desc: string, onConfirm: () => void) => {
    setConfirmAction({ title, desc, onConfirm });
    setShowConfirmModal(true);
  };

  const toggleSelect = (id: number) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedIds(next);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredApps.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredApps.map(a => a.id)));
    }
  };

  const handleBatchDelete = () => {
    handleConfirm(
      '批量删除草稿',
      `确定删除选中的 ${selectedIds.size} 条草稿申请吗？此操作不可撤销。`,
      () => { setSelectedIds(new Set()); setShowConfirmModal(false); }
    );
  };

  const handleBatchExport = () => {
    handleConfirm(
      '批量导出申请材料',
      `将导出选中的 ${selectedIds.size} 条申请记录，格式为Excel。`,
      () => { setSelectedIds(new Set()); setShowConfirmModal(false); }
    );
  };

  const getFlowStepState = (idx: number) => {
    // Simulating current user's progress based on most advanced application
    const activeApp = allApplications.find(a => a.status === '审核中');
    if (!activeApp) {
      const passedApp = allApplications.find(a => a.status === '已通过');
      if (passedApp) return idx <= 3 ? 'completed' : 'pending';
      return idx === 0 ? 'in-progress' : 'pending';
    }
    if (idx < 2) return 'completed';
    if (idx === 2) return 'in-progress';
    return 'pending';
  };

  // ── unused vars workaround (reference for form modal) ──
  void [typeOptions, industryOptions];

  // ═══════════════════════════════════════════
  //  Render
  // ═══════════════════════════════════════════
  return (
    <div className="space-y-6 relative">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1a365d]">企业入驻</h1>
          <p className="text-sm text-gray-500 mt-1">提交校友企业入驻申请，完善企业信息与资质材料</p>
        </div>
        <TooltipWrapper content="仅限本校校友创办企业申请入驻" title="入驻资格">
          <button onClick={handleApplyClick} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> 申请入驻
          </button>
        </TooltipWrapper>
      </div>

      {/* ── 入驻流程区域 ── */}
      <div className="card-base">
        <h3 className="font-semibold text-[#1a365d] mb-5">入驻流程</h3>
        <div className="flex items-start justify-between px-2">
          {flowSteps.map((s, i) => {
            const Icon = s.icon;
            const state = getFlowStepState(i);
            const isClickable = state === 'completed';
            return (
              <div key={s.label} className={`flex items-start gap-2 flex-1 ${i < 3 ? '' : ''}`}>
                <div className="flex flex-col items-center flex-1">
                  <TooltipWrapper content={s.tooltipContent} title={s.tooltipTitle}>
                    <button
                      disabled={!isClickable}
                      onClick={() => isClickable && showToast(`「${s.label}」详情页功能开发中`, 'info')}
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                        state === 'completed' ? 'bg-[#1a365d] hover:bg-[#2c5282] cursor-pointer' :
                        state === 'in-progress' ? 'bg-[#1a365d] ring-4 ring-[#1a365d]/20' :
                        'bg-gray-100'
                      }`}
                    >
                      {state === 'completed' ? (
                        <CheckCircle className="w-6 h-6 text-white" />
                      ) : (
                        <Icon className={`w-5 h-5 ${state === 'in-progress' ? 'text-white' : 'text-gray-400'}`} />
                      )}
                    </button>
                  </TooltipWrapper>
                  <p className={`text-xs font-semibold mt-2 ${state === 'completed' ? 'text-[#1a365d]' : state === 'in-progress' ? 'text-[#1a365d]' : 'text-gray-400'}`}>
                    {s.label}
                  </p>
                  <p className="text-[10px] text-gray-400 text-center w-20 mt-0.5">{s.desc}</p>
                  {s.label === '平台审核' && (
                    <p className="text-[10px] text-amber-600 mt-1">审核时效1-3个工作日</p>
                  )}
                </div>
                {i < 3 && (
                  <div className="flex items-center pt-5">
                    <ChevronRight className={`w-5 h-5 ${state === 'completed' ? 'text-[#1a365d]' : 'text-gray-300'}`} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── 筛选栏 ── */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {filterOptions.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeFilter === f
                  ? 'bg-[#1a365d] text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {f}
              <span className={`ml-1 text-xs ${activeFilter === f ? 'text-white/70' : 'text-gray-400'}`}>
                ({statusCounts[f] || 0})
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索企业名称..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 focus:border-[#1a365d]"
            />
          </div>
        </div>
      </div>

      {/* ── 批量操作栏 ── */}
      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between px-4 py-3 bg-[#1a365d]/5 rounded-xl border border-[#1a365d]/10">
          <div className="flex items-center gap-2 text-sm text-[#1a365d]">
            <CheckSquare className="w-4 h-4" />
            已选择 <span className="font-semibold">{selectedIds.size}</span> 条申请
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleBatchDelete} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors">
              <Trash2 className="w-4 h-4" /> 批量删除草稿
            </button>
            <button onClick={handleBatchExport} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-[#1a365d] hover:bg-[#1a365d]/5 transition-colors">
              <Download className="w-4 h-4" /> 批量导出
            </button>
          </div>
        </div>
      )}

      {/* ── 空状态兜底 ── */}
      {filteredApps.length === 0 && (
        <div className="card-base text-center py-16">
          <Building2 className="w-16 h-16 text-gray-200 mx-auto" />
          <p className="text-gray-400 mt-4 text-sm">暂无入驻申请</p>
          <p className="text-gray-300 text-xs mt-1">点击右上角「申请入驻」提交企业资料</p>
          <button onClick={handleApplyClick} className="btn-primary mt-4 text-sm">
            <Plus className="w-4 h-4 inline mr-1" /> 申请入驻
          </button>
        </div>
      )}

      {/* ── 申请记录列表 ── */}
      {filteredApps.length > 0 && (
        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[#1a365d]">我的申请记录</h3>
            <div className="flex items-center gap-2">
              <button onClick={toggleSelectAll} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-[#1a365d] transition-colors">
                {selectedIds.size === filteredApps.length ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                全选
              </button>
            </div>
          </div>
          <div className="space-y-3">
            {filteredApps.map((app) => (
              <div
                key={app.id}
                className={`p-4 rounded-xl border transition-all card-hover ${
                  selectedIds.has(app.id) ? 'border-[#1a365d]/30 bg-[#1a365d]/[0.02]' : 'border-gray-100 bg-gray-50/50'
                }`}
              >
                {/* Card Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    {/* Checkbox */}
                    <button onClick={() => toggleSelect(app.id)} className="mt-1">
                      {selectedIds.has(app.id) ? (
                        <CheckSquare className="w-4 h-4 text-[#1a365d]" />
                      ) : (
                        <Square className="w-4 h-4 text-gray-300" />
                      )}
                    </button>
                    {/* Icon */}
                    <div className="w-10 h-10 rounded-lg bg-[#1a365d]/10 flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5 text-[#1a365d]" />
                    </div>
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-gray-800">{app.name}</p>
                        <div
                          className="relative"
                          onMouseEnter={() => setTypeTooltip(app.type)}
                          onMouseLeave={() => setTypeTooltip(null)}
                        >
                          <span className="badge badge-default text-[10px] cursor-help">{app.type}</span>
                          {typeTooltip === app.type && typeTagDefinitions[app.type] && (
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-[#1e293b] text-white p-3 rounded-xl text-xs z-30 shadow-lg">
                              <p className="font-semibold mb-1">{typeTagDefinitions[app.type].def}</p>
                              <p className="text-white/70">{typeTagDefinitions[app.type].benefit}</p>
                              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1e293b]" />
                            </div>
                          )}
                        </div>
                        <StatusBadge status={app.status} />
                      </div>
                      {/* Meta info */}
                      <div className="flex items-center gap-4 mt-1.5 text-xs text-gray-400 flex-wrap">
                        <span>申请人：{app.alumniYear} · {app.alumniMajor}</span>
                        {app.reviewer && <span>审核人：{app.reviewer}</span>}
                        <span>更新时间：{app.updateTime}</span>
                      </div>
                      {/* Reject reason */}
                      {app.status === '已驳回' && app.rejectReason && (
                        <div className="mt-2 flex items-start gap-1.5 p-2 bg-red-50 rounded-lg">
                          <XCircle className="w-3.5 h-3.5 text-red-500 mt-0.5 shrink-0" />
                          <p className="text-xs text-red-600">{app.rejectReason}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 ml-4 shrink-0">
                    {app.status === '草稿' && (
                      <>
                        <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">
                          <Edit3 className="w-3.5 h-3.5" /> 编辑申请
                        </button>
                        <button onClick={() => handleConfirm('删除草稿', `确定删除「${app.name}」的草稿申请吗？`, () => setShowConfirmModal(false))}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" /> 删除
                        </button>
                      </>
                    )}
                    {app.status === '审核中' && (
                      <>
                        <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">
                          <Eye className="w-3.5 h-3.5" /> 查看详情
                        </button>
                        <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors">
                          <Edit3 className="w-3.5 h-3.5" /> 修改资质
                        </button>
                        <button onClick={() => handleConfirm('撤销申请', `确定撤销「${app.name}」的入驻申请吗？撤销后可重新提交。`, () => setShowConfirmModal(false))}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors">
                          <X className="w-3.5 h-3.5" /> 撤销
                        </button>
                      </>
                    )}
                    {app.status === '已通过' && (
                      <>
                        {app.hasEnterpriseSpace && (
                          <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#16a34a] hover:bg-[#15803d] transition-colors">
                            <ExternalLink className="w-3.5 h-3.5" /> 进入企业空间
                          </button>
                        )}
                        <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">
                          <Edit3 className="w-3.5 h-3.5" /> 更新资料
                        </button>
                      </>
                    )}
                    {app.status === '已驳回' && (
                      <>
                        <button onClick={() => setRejectDetailId(app.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors">
                          <Info className="w-3.5 h-3.5" /> 驳回原因
                        </button>
                        <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] transition-colors">
                          <RotateCcw className="w-3.5 h-3.5" /> 重新提交
                        </button>
                      </>
                    )}
                    {app.status === '已下架' && (
                      <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:bg-gray-100 transition-colors">
                        <Eye className="w-3.5 h-3.5" /> 查看详情
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress */}
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <SegmentedProgress status={app.status} progress={app.progress} reviewStage={app.reviewStage} />
                    </div>
                    <TooltipWrapper content={`当前进度：${app.progress}%`} title="入驻进度">
                      <span className={`text-xs font-medium w-10 text-right shrink-0 ${
                        app.status === '已通过' ? 'text-green-600' :
                        app.status === '已驳回' ? 'text-red-500' :
                        app.status === '草稿' ? 'text-gray-400' :
                        'text-amber-600'
                      }`}>
                        {app.progress}%
                      </span>
                    </TooltipWrapper>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 底部合规提示 ── */}
      <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg border border-gray-100">
        <Shield className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
        <p className="text-xs text-gray-400">
          企业营业执照、资质文件仅用于校友企业资质审核，平台严格保密不外泄。审核通过后材料将进入加密存储，仅授权审核人员可查看。
        </p>
      </div>

      {/* ═══════════════════════════════════════════
          Modals
      ═══════════════════════════════════════════ */}

      {/* ── 入驻须知弹窗 ── */}
      {showNoticeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowNoticeModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[560px] max-h-[85vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-[#1a365d]">企业入驻须知</h3>
              <button onClick={() => setShowNoticeModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-800">入驻资质要求</p>
                  <p className="text-xs text-amber-600 mt-1">仅限本校校友创办或担任核心管理岗位的企业申请入驻</p>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-800 mb-2">所需材料清单</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> 企业营业执照（加盖公章）</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> 校友身份证明（毕业证/学位证/学信网验证）</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> 企业简介与主营业务说明</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> 专利/软著证明（如有）</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> 融资证明（可选）</li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-800 mb-2">审核规则</h4>
                <div className="grid grid-cols-2 gap-3 text-xs text-gray-500">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-700">审核周期</p>
                    <p className="mt-1">1-3个工作日完成</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-700">驳回规则</p>
                    <p className="mt-1">材料不全/资质不符可重新提交</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-700">重复提交</p>
                    <p className="mt-1">审核中不可重复提交申请</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-700">结果通知</p>
                    <p className="mt-1">站内信+短信双重通知</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowNoticeModal(false)} className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={() => { setShowNoticeModal(false); setShowForm(true); }} className="btn-primary text-sm">我已了解，开始申请</button>
            </div>
          </div>
        </div>
      )}

      {/* ── 重复提交拦截弹窗 ── */}
      {showDuplicateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowDuplicateModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[460px]" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-7 h-7 text-amber-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">存在审核中的申请</h3>
              <p className="text-sm text-gray-500 mt-2">您当前有正在审核的企业入驻申请，不可重复提交。您可以查看或编辑已提交的申请信息。</p>
              <div className="mt-4 p-3 bg-gray-50 rounded-lg text-left">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">申请企业</span>
                  <span className="font-medium text-gray-800">蓝海数据服务有限公司</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-gray-500">当前进度</span>
                  <span className="badge badge-warning text-xs">初审中</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 p-6 pt-0">
              <button onClick={() => setShowDuplicateModal(false)} className="px-5 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button
                onClick={() => {
                  setShowDuplicateModal(false);
                  setShowForm(true);
                  setStep(1);
                  setEditMode(true);
                }}
                className="px-5 py-2.5 rounded-lg text-sm font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors flex items-center gap-1.5"
              >
                <Edit3 className="w-4 h-4" /> 编辑申请
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 驳回原因详情弹窗 ── */}
      {rejectDetailId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setRejectDetailId(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-[480px]" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                  <XCircle className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-800">驳回原因</h3>
                  <p className="text-xs text-gray-400">审核人：{allApplications.find(a => a.id === rejectDetailId)?.reviewer}</p>
                </div>
              </div>
              <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                <p className="text-sm text-red-700 leading-relaxed">
                  {allApplications.find(a => a.id === rejectDetailId)?.rejectReason}
                </p>
              </div>
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 flex items-start gap-2">
                  <Info className="w-4 h-4 text-gray-400 shrink-0" />
                  请根据驳回原因修改后重新提交，如有疑问可联系平台客服。
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 pt-0">
              <button onClick={() => setRejectDetailId(null)} className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">关闭</button>
              <button onClick={() => setRejectDetailId(null)} className="btn-primary text-sm flex items-center gap-1">
                <RotateCcw className="w-4 h-4" /> 重新提交
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 二次确认弹窗 ── */}
      {showConfirmModal && confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowConfirmModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[400px]" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-7 h-7 text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">{confirmAction.title}</h3>
              <p className="text-sm text-gray-500 mt-2">{confirmAction.desc}</p>
            </div>
            <div className="flex items-center justify-center gap-3 p-6 pt-0">
              <button onClick={() => setShowConfirmModal(false)} className="px-5 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={() => { confirmAction.onConfirm(); setShowConfirmModal(false); }} className="px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-red-500 hover:bg-red-600 transition-colors">
                确认
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 申请表单弹窗（保留原功能） ── */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
              <h2 className="text-lg font-bold text-[#1a365d]">{editMode ? '编辑入驻申请' : '企业入驻申请'}</h2>
              <button onClick={() => { setShowForm(false); setStep(1); setEditMode(false); }} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center gap-2">
                {[{ n: 1, l: '基本信息' }, { n: 2, l: '校友关联' }, { n: 3, l: '提交成功' }].map((s) => (
                  <div key={s.n} className="flex items-center gap-2 flex-1">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step >= s.n ? 'bg-[#1a365d] text-white' : 'bg-gray-200 text-gray-400'}`}>{s.n}</div>
                    <span className={`text-xs ${step >= s.n ? 'text-[#1a365d]' : 'text-gray-400'}`}>{s.l}</span>
                    {s.n < 3 && <div className={`flex-1 h-0.5 ${step > s.n ? 'bg-[#1a365d]' : 'bg-gray-200'}`} />}
                  </div>
                ))}
              </div>
              {step === 1 && (
                <div className="space-y-4">
                  <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                    <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                    <p className="text-xs text-blue-700">请确保填写的信息与营业执照一致，审核人员将核对原件</p>
                  </div>

                  <h3 className="font-medium text-gray-800 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#1a365d]" /> 企业基本信息
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">企业全称 <span className="text-red-500">*</span></label>
                      <input type="text" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 focus:border-[#1a365d]" placeholder="请输入营业执照上的企业全称" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">统一社会信用代码 <span className="text-red-500">*</span></label>
                      <input type="text" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" placeholder="如：91110108MA01XXXXXX" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">企业类型 <span className="text-red-500">*</span></label>
                      <select className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                        <option>请选择企业类型</option>
                        {typeOptions.map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">所属行业 <span className="text-red-500">*</span></label>
                      <select className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                        <option>请选择所属行业</option>
                        {industryOptions.map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">法定代表人 <span className="text-red-500">*</span></label>
                      <input type="text" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" placeholder="请输入法定代表人姓名" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">成立时间 <span className="text-red-500">*</span></label>
                      <input type="date" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">员工人数</label>
                      <input type="number" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" placeholder="请输入员工人数" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">企业官网</label>
                      <input type="text" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" placeholder="如：https://www.example.com" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">注册地址 <span className="text-red-500">*</span></label>
                    <input type="text" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" placeholder="请输入企业注册地址（与营业执照一致）" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">企业简介 <span className="text-red-500">*</span></label>
                    <textarea className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 h-24 resize-none" placeholder="请简要描述企业的主营业务、核心产品、技术优势等（200字以内）" />
                    <p className="text-xs text-gray-400 mt-1">已输入 0/200 字</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">联系人姓名 <span className="text-red-500">*</span></label>
                      <input type="text" defaultValue="张明" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">联系人电话 <span className="text-red-500">*</span></label>
                      <input type="text" defaultValue="138****5678" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">联系人邮箱 <span className="text-red-500">*</span></label>
                      <input type="text" defaultValue="zhangming@zhiyun.com" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">联系地址</label>
                      <input type="text" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" placeholder="请输入办公地址" />
                    </div>
                  </div>
                </div>
              )}
              {step === 2 && (
                <div className="space-y-5">
                  {/* 校友关联 */}
                  <div>
                    <h3 className="font-medium text-gray-800 flex items-center gap-2 mb-3">
                      <GraduationCap className="w-4 h-4 text-[#1a365d]" /> 校友关联信息
                    </h3>
                    <div className="p-3 bg-blue-50 rounded-lg mb-3">
                      <p className="text-xs text-blue-700">校友身份是入驻审核的核心条件，请确保信息真实准确，与学校档案一致</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">校友姓名 <span className="text-red-500">*</span></label>
                        <input type="text" defaultValue="张明" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">毕业年份 <span className="text-red-500">*</span></label>
                        <input type="text" defaultValue="2015" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" placeholder="如：2015" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">所属院系 <span className="text-red-500">*</span></label>
                        <input type="text" defaultValue="计算机学院" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" placeholder="如：计算机学院" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">学历层次 <span className="text-red-500">*</span></label>
                        <select className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                          <option>本科</option>
                          <option>硕士</option>
                          <option>博士</option>
                          <option>MBA/EMBA</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">关联角色 <span className="text-red-500">*</span></label>
                        <select className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                          <option>创始人</option>
                          <option>联合创始人</option>
                          <option>持股人（持股≥10%）</option>
                          <option>核心高管（CTO/CEO/VP）</option>
                          <option>技术负责人</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">入学年份</label>
                        <input type="text" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" placeholder="如：2011" />
                      </div>
                    </div>
                  </div>

                  {/* 资质上传 */}
                  <div>
                    <h3 className="font-medium text-gray-800 flex items-center gap-2 mb-3">
                      <Upload className="w-4 h-4 text-[#1a365d]" /> 资质材料上传
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: '营业执照', required: true, desc: '需加盖公章，JPG/PNG/PDF，≤10MB', icon: FileText },
                        { label: '法人身份证', required: true, desc: '正反面扫描件，JPG/PNG，≤5MB', icon: Shield },
                        { label: '校友关系证明', required: true, desc: '毕业证/学位证/学信网验证报告', icon: GraduationCap },
                        { label: '在职/股权证明', required: true, desc: '劳动合同或股权结构证明', icon: FileCheck },
                        { label: '专利/软著证明', required: false, desc: '可选，高新技术企业证书也可', icon: Star },
                        { label: '企业介绍材料', required: false, desc: '可选，PPT/PDF企业介绍', icon: FileText },
                      ].map((doc) => {
                        const DocIcon = doc.icon;
                        return (
                          <div key={doc.label} className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:border-[#1a365d]/40 hover:bg-[#1a365d]/[0.02] transition-colors cursor-pointer group">
                            <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center mx-auto mb-2 group-hover:bg-[#1a365d]/5">
                              <DocIcon className="w-5 h-5 text-gray-400 group-hover:text-[#1a365d]" />
                            </div>
                            <p className="text-sm font-medium text-gray-700">
                              {doc.label}
                              {doc.required && <span className="text-red-500 ml-1">*</span>}
                            </p>
                            <p className="text-[10px] text-gray-400 mt-1">{doc.desc}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 协议确认 */}
                  <div className="p-4 bg-gray-50 rounded-xl space-y-3">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 accent-[#1a365d] mt-0.5 shrink-0" />
                      <span className="text-xs text-gray-600 leading-relaxed">我确认以上填写的所有信息真实、准确、完整，如有虚假愿承担相应法律责任。我授权平台对提交的材料进行审核和存档。</span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 accent-[#1a365d] mt-0.5 shrink-0" />
                      <span className="text-xs text-gray-600 leading-relaxed">我已阅读并同意《校友企业平台入驻服务协议》和《信息保密承诺书》，愿意遵守平台的各项规则和管理制度。</span>
                    </label>
                  </div>
                </div>
              )}
              {step === 3 && (
                <div className="space-y-5 text-center py-6">
                  <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto">
                    <CheckCircle className="w-10 h-10 text-green-500" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{editMode ? '修改已保存' : '入驻申请提交成功'}</h3>
                    <p className="text-sm text-gray-500 mt-2">
                      {editMode
                        ? '您的入驻申请信息已更新，审核人员将按最新资料继续审核'
                        : '您的企业入驻申请已提交，平台运营人员将在3个工作日内完成审核'}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-5 text-left text-sm text-gray-600 space-y-3 max-w-sm mx-auto">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">申请编号</span>
                      <span className="font-medium text-gray-800 font-mono">ENT-20250712-0086</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">审核周期</span>
                      <span className="font-medium text-gray-800">1-3个工作日</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">结果通知</span>
                      <span className="font-medium text-gray-800">站内信 + 短信</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">当前状态</span>
                      <span className="badge badge-warning text-xs">审核中</span>
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-xl max-w-sm mx-auto">
                    <p className="text-xs text-blue-700 flex items-start gap-2">
                      <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                      审核期间您可以正常使用平台基础功能。审核通过后，将解锁企业空间、供需撮合发布、数据资产管理等全部功能。
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button onClick={() => { setShowForm(false); setStep(1); setEditMode(false); }} className="btn-primary">
                      {editMode ? '返回' : '我知道了'}
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-between rounded-b-2xl z-10">
              <div className="flex items-center gap-2">
                {step > 1 && step < 3 && (
                  <button onClick={() => setStep(step - 1)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1">
                    <ArrowRight className="w-4 h-4 rotate-180" /> 上一步
                  </button>
                )}
                {step < 3 && (
                  <button onClick={() => showToast(editMode ? '修改已保存' : '草稿已保存', 'success')} className="px-4 py-2.5 rounded-lg text-sm text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 flex items-center gap-1.5">
                    <Save className="w-4 h-4" /> {editMode ? '保存修改' : '保存草稿'}
                  </button>
                )}
              </div>
              <div>
                {step < 3 ? (
                  <button onClick={() => setStep(step + 1)} className="btn-primary flex items-center gap-1">
                    {step === 2 ? (editMode ? '保存修改' : '提交入驻申请') : '下一步'}
                    {step === 1 && <ArrowRight className="w-4 h-4" />}
                  </button>
                ) : (
                  <button onClick={() => { setShowForm(false); setStep(1); }} className="btn-primary">完成</button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 悬浮帮助按钮 ── */}
      <div className="help-fab">
        <button
          onClick={() => setShowHelpPanel(!showHelpPanel)}
          className="w-12 h-12 rounded-full bg-[#1a365d] text-white flex items-center justify-center shadow-lg hover:bg-[#2c5282] transition-all"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
        {showHelpPanel && (
          <div className="absolute bottom-14 right-0 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-4 bg-[#1a365d] text-white">
              <h4 className="font-semibold text-sm">入驻帮助中心</h4>
              <p className="text-xs text-white/70 mt-1">遇到问题？获取帮助</p>
            </div>
            <div className="p-3 space-y-1">
              {[
                { icon: FileQuestion, label: '材料模板下载', desc: '营业执照/资质模板' },
                { icon: FileText, label: '入驻FAQ', desc: '常见问题解答' },
                { icon: Phone, label: '联系客服', desc: '在线客服 9:00-18:00' },
                { icon: MessageCircle, label: '意见反馈', desc: '提交问题与建议' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.label} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left">
                    <div className="w-9 h-9 rounded-lg bg-[#1a365d]/5 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#1a365d]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">{item.label}</p>
                      <p className="text-xs text-gray-400">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
