import { useState } from 'react';
import {
  Play, Save, Clock, Download, ArrowRight, CheckCircle, Circle,
  Sparkles, ShieldCheck, Workflow, Settings, Database, FileText,
  Zap, ChevronRight, ChevronLeft, SkipForward, RotateCcw, Wrench,
  GitMerge, CheckSquare, Fingerprint, HardDrive, Package, Plug,
  AlertTriangle, X, Plus, GripVertical, EyeOff, KeyRound
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

interface PipelineStep {
  id: string;
  label: string;
  icon: typeof Database;
  desc: string;
  configFields: ConfigField[];
}

interface ConfigField {
  key: string;
  label: string;
  type: 'checkbox' | 'select' | 'text' | 'upload';
  options?: string[];
  placeholder?: string;
  defaultChecked?: boolean;
}

interface ProcessingTemplate {
  id: string;
  label: string;
  desc: string;
  icon: typeof Database;
  color: string;
  steps: string[]; // step ids
  estimatedTime: string;
}

// ═══════════════════════════════════════════════════════════
// Pipeline Steps Definition
// ═══════════════════════════════════════════════════════════

const allSteps: PipelineStep[] = [
  {
    id: 'ingest', label: '数据接入', icon: Plug, desc: '选择数据源并导入',
    configFields: [
      { key: 'source', label: '数据源类型', type: 'select', options: ['本地上传', 'API接口', '数据库'] },
      { key: 'file', label: '上传文件', type: 'upload' },
    ],
  },
  {
    id: 'clean', label: '清洗标准化', icon: Sparkles, desc: '处理缺失值、去重、格式统一',
    configFields: [
      { key: 'fill_missing', label: '缺失值自动填充（均值）', type: 'checkbox', defaultChecked: true },
      { key: 'dedup', label: '自动去重', type: 'checkbox', defaultChecked: true },
      { key: 'format', label: '格式统一', type: 'checkbox', defaultChecked: true },
    ],
  },
  {
    id: 'transform', label: '转换加工', icon: Wrench, desc: '字段运算与数据转换',
    configFields: [
      { key: 'derive', label: '衍生字段表达式', type: 'text', placeholder: '如: revenue * 0.15' },
      { key: 'group', label: '分组聚合', type: 'select', options: ['不分组', '按企业类型', '按年份'] },
    ],
  },
  {
    id: 'integrate', label: '融合集成', icon: GitMerge, desc: '多数据源合并',
    configFields: [
      { key: 'merge', label: '启用多源融合', type: 'checkbox', defaultChecked: false },
      { key: 'join_key', label: '关联字段', type: 'text', placeholder: '如: enterprise_id' },
    ],
  },
  {
    id: 'compose', label: '算子组合', icon: Workflow, desc: '自定义算子编排',
    configFields: [
      { key: 'auto', label: '使用推荐组合', type: 'checkbox', defaultChecked: true },
    ],
  },
  {
    id: 'quality', label: '质量校验', icon: CheckSquare, desc: '数据质量检查',
    configFields: [
      { key: 'complete', label: '完整性检查', type: 'checkbox', defaultChecked: true },
      { key: 'consist', label: '一致性检查', type: 'checkbox', defaultChecked: true },
      { key: 'accuracy', label: '准确性校验', type: 'checkbox', defaultChecked: true },
    ],
  },
  {
    id: 'desensitize', label: '数据脱敏', icon: Fingerprint, desc: '敏感信息处理',
    configFields: [
      { key: 'phone', label: '手机号掩码', type: 'checkbox', defaultChecked: true },
      { key: 'idcard', label: '身份证掩码', type: 'checkbox', defaultChecked: true },
      { key: 'address', label: '地址模糊化', type: 'checkbox', defaultChecked: false },
      { key: 'revenue', label: '营收数据扰动', type: 'checkbox', defaultChecked: false },
    ],
  },
  {
    id: 'storage', label: '存储应用', icon: HardDrive, desc: '存储空间管理',
    configFields: [
      { key: 'storage_type', label: '存储方式', type: 'select', options: ['临时存储', '持久存储'] },
    ],
  },
  {
    id: 'output', label: '建模输出', icon: Package, desc: '生成处理结果',
    configFields: [
      { key: 'name', label: '输出资产名称', type: 'text', placeholder: '处理后数据集名称' },
      { key: 'level', label: '隐私分级', type: 'select', options: ['公开', '内部', '涉密'] },
    ],
  },
  {
    id: 'ops', label: '运维模板', icon: Settings, desc: '保存为可复用模板',
    configFields: [
      { key: 'save_tpl', label: '保存为模板', type: 'checkbox', defaultChecked: false },
      { key: 'tpl_name', label: '模板名称', type: 'text', placeholder: '我的处理模板' },
    ],
  },
];

// ═══════════════════════════════════════════════════════════
// Templates
// ═══════════════════════════════════════════════════════════

const templates: ProcessingTemplate[] = [
  {
    id: 'quick_clean', label: '一键数据清洗', desc: '快速清洗：接入→清洗→输出',
    icon: Sparkles, color: '#16a34a',
    steps: ['ingest', 'clean', 'output'], estimatedTime: '约 2 分钟',
  },
  {
    id: 'standard_desens', label: '标准脱敏流程', desc: '安全脱敏：接入→清洗→脱敏→输出',
    icon: ShieldCheck, color: '#2c5282',
    steps: ['ingest', 'clean', 'desensitize', 'output'], estimatedTime: '约 3 分钟',
  },
  {
    id: 'full_pipeline', label: '完整处理流水线', desc: '全链路处理：10步完整流程',
    icon: Workflow, color: '#1a365d',
    steps: ['ingest', 'clean', 'transform', 'integrate', 'compose', 'quality', 'desensitize', 'storage', 'output', 'ops'],
    estimatedTime: '约 8 分钟',
  },
  {
    id: 'custom', label: '自定义流程', desc: '灵活选择需要的处理步骤',
    icon: Settings, color: '#c9a84c',
    steps: [], estimatedTime: '自定义',
  },
];

// ═══════════════════════════════════════════════════════════
// Step Progress Bar
// ═══════════════════════════════════════════════════════════

function StepProgressBar({
  steps,
  currentIdx,
  onStepClick,
}: {
  steps: PipelineStep[];
  currentIdx: number;
  onStepClick: (idx: number) => void;
}) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between relative">
        {/* Background line */}
        <div className="absolute top-[14px] left-0 right-0 h-0.5 bg-gray-100" />
        {/* Active line */}
        <div
          className="absolute top-[14px] left-0 h-0.5 bg-[#1a365d] transition-all"
          style={{ width: steps.length > 1 ? `${(currentIdx / (steps.length - 1)) * 100}%` : '0%' }}
        />
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isDone = idx < currentIdx;
          const isCurrent = idx === currentIdx;
          const isPending = idx > currentIdx;
          return (
            <button
              key={step.id}
              onClick={() => isDone && onStepClick(idx)}
              disabled={isPending}
              className={`relative z-10 flex flex-col items-center gap-1 group ${isPending ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                  isDone
                    ? 'bg-[#1a365d] border-[#1a365d]'
                    : isCurrent
                    ? 'bg-white border-[#1a365d] ring-2 ring-[#1a365d]/20'
                    : 'bg-white border-gray-200'
                }`}
              >
                {isDone ? (
                  <CheckCircle className="w-4 h-4 text-white" />
                ) : (
                  <Icon className={`w-3.5 h-3.5 ${isCurrent ? 'text-[#1a365d]' : 'text-gray-300'}`} />
                )}
              </div>
              <span className={`text-[10px] font-medium whitespace-nowrap ${isDone || isCurrent ? 'text-[#1a365d]' : 'text-gray-400'}`}>
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Step Config Form
// ═══════════════════════════════════════════════════════════

function StepConfigForm({ step, values, onChange }: {
  step: PipelineStep;
  values: Record<string, any>;
  onChange: (key: string, val: any) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-[#1a365d]/10 flex items-center justify-center">
          <step.icon className="w-4 h-4 text-[#1a365d]" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-gray-800">{step.label}</h4>
          <p className="text-xs text-gray-400">{step.desc}</p>
        </div>
      </div>

      {step.configFields.map(field => (
        <div key={field.key} className="space-y-1.5">
          {field.type === 'checkbox' && (
            <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-gray-100 hover:bg-gray-50/50 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={values[field.key] ?? field.defaultChecked ?? false}
                onChange={e => onChange(field.key, e.target.checked)}
                className="w-4 h-4 accent-[#1a365d] shrink-0"
              />
              <span className="text-sm text-gray-700">{field.label}</span>
            </label>
          )}
          {field.type === 'select' && (
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">{field.label}</label>
              <select
                value={values[field.key] || ''}
                onChange={e => onChange(field.key, e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 focus:border-[#1a365d]"
              >
                <option value="">请选择</option>
                {field.options?.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          )}
          {field.type === 'text' && (
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">{field.label}</label>
              <input
                type="text"
                value={values[field.key] || ''}
                onChange={e => onChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 focus:border-[#1a365d]"
              />
            </div>
          )}
          {field.type === 'upload' && (
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">{field.label}</label>
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-[#1a365d]/30 hover:bg-[#1a365d]/[0.02] transition-colors cursor-pointer">
                <Plus className="w-6 h-6 text-gray-300 mx-auto" />
                <p className="text-xs text-gray-500 mt-1">点击上传或拖拽文件到此处</p>
                <p className="text-[10px] text-gray-400 mt-0.5">支持 CSV、Excel 格式</p>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* 涉密提醒 */}
      {step.id === 'desensitize' && (
        <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg border border-amber-100">
          <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
          <p className="text-xs text-amber-700">涉密资产仅允许本地线下脱敏，线上处理适用于公开/内部数据</p>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Template Selection View
// ═══════════════════════════════════════════════════════════

function TemplateSelection({ onSelect }: { onSelect: (t: ProcessingTemplate) => void }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#1a365d]">选择处理模板</h3>
          <p className="text-xs text-gray-400 mt-0.5">根据您的需求选择预设模板，快速开始数据处理</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {templates.map(tpl => {
          const Icon = tpl.icon;
          return (
            <button
              key={tpl.id}
              onClick={() => onSelect(tpl)}
              className="card-base text-left hover:shadow-md transition-all group p-4"
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${tpl.color}15` }}
                >
                  <Icon className="w-5 h-5" style={{ color: tpl.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-gray-800 group-hover:text-[#1a365d] transition-colors">
                      {tpl.label}
                    </h4>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#1a365d] transition-colors" />
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{tpl.desc}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-[10px] text-gray-400 flex items-center gap-1">
                      <Workflow className="w-3 h-3" /> {tpl.steps.length || '自定义'} 步
                    </span>
                    <span className="text-[10px] text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {tpl.estimatedTime}
                    </span>
                  </div>
                </div>
              </div>
              {/* Step pills */}
              {tpl.steps.length > 0 && (
                <div className="flex items-center gap-1 mt-3 flex-wrap">
                  {tpl.steps.map((sid, idx) => {
                    const s = allSteps.find(s => s.id === sid);
                    if (!s) return null;
                    const StepIcon = s.icon;
                    return (
                      <span key={sid} className="flex items-center gap-0.5">
                        <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-gray-50 text-gray-500">
                          <StepIcon className="w-2.5 h-2.5" /> {s.label}
                        </span>
                        {idx < tpl.steps.length - 1 && <ArrowRight className="w-2.5 h-2.5 text-gray-200" />}
                      </span>
                    );
                  })}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Quick tip */}
      <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-xl border border-blue-100">
        <Zap className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
        <p className="text-xs text-blue-700">推荐使用「一键数据清洗」处理新接入的数据，3步快速完成基础清洗</p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Custom Step Selector (for custom template)
// ═══════════════════════════════════════════════════════════

function CustomStepSelector({ selectedIds, onChange }: {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const toggleStep = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter(s => s !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-[#1a365d]">自定义处理流程</h3>
        <p className="text-xs text-gray-400 mt-0.5">勾选您需要的数据处理步骤</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {allSteps.map(step => {
          const Icon = step.icon;
          const checked = selectedIds.includes(step.id);
          return (
            <label
              key={step.id}
              className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                checked
                  ? 'border-[#1a365d] bg-[#1a365d]/5'
                  : 'border-gray-150 hover:border-gray-200 hover:bg-gray-50/50'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleStep(step.id)}
                className="w-4 h-4 accent-[#1a365d] shrink-0"
              />
              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: checked ? '#1a365d15' : '#f3f4f6' }}>
                <Icon className="w-3.5 h-3.5" style={{ color: checked ? '#1a365d' : '#9ca3af' }} />
              </div>
              <div>
                <span className={`text-sm font-medium ${checked ? 'text-[#1a365d]' : 'text-gray-700'}`}>{step.label}</span>
                <p className="text-[10px] text-gray-400">{step.desc}</p>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Summary Card
// ═══════════════════════════════════════════════════════════

function SummaryCard({ steps, configs }: { steps: PipelineStep[]; configs: Record<string, Record<string, any>> }) {
  const enabledCount = steps.reduce((acc, s) => {
    const cfg = configs[s.id] || {};
    return acc + Object.values(cfg).filter(v => v === true || (v && String(v).trim())).length;
  }, 0);

  return (
    <div className="card-base bg-[#1a365d]/[0.02] border-[#1a365d]/10">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[#1a365d]/10 flex items-center justify-center">
          <CheckCircle className="w-5 h-5 text-[#1a365d]" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-[#1a365d]">配置完成</h4>
          <p className="text-xs text-gray-500">共 {steps.length} 个步骤 · {enabledCount} 项配置已启用</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-gray-600 border border-gray-200 hover:bg-gray-50">
            <Save className="w-3.5 h-3.5" /> 保存为模板
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">
            <Play className="w-3.5 h-3.5" /> 立即执行
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Main CanvasMode Component
// ═══════════════════════════════════════════════════════════

export default function CanvasMode() {
  const [phase, setPhase] = useState<'select' | 'custom' | 'process'>('select');
  const [selectedTemplate, setSelectedTemplate] = useState<ProcessingTemplate | null>(null);
  const [customStepIds, setCustomStepIds] = useState<string[]>(['ingest', 'clean', 'output']);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [stepConfigs, setStepConfigs] = useState<Record<string, Record<string, any>>>({});
  const [showSummary, setShowSummary] = useState(false);

  // Determine active steps
  const activeSteps: PipelineStep[] =
    phase === 'custom'
      ? allSteps.filter(s => customStepIds.includes(s.id))
      : selectedTemplate && selectedTemplate.id !== 'custom'
      ? allSteps.filter(s => selectedTemplate.steps.includes(s.id))
      : allSteps.filter(s => customStepIds.includes(s.id));

  const currentStep = activeSteps[currentStepIdx];

  const handleSelectTemplate = (tpl: ProcessingTemplate) => {
    setSelectedTemplate(tpl);
    if (tpl.id === 'custom') {
      setPhase('custom');
    } else {
      setPhase('process');
      setCurrentStepIdx(0);
      setShowSummary(false);
    }
  };

  const handleStartCustom = () => {
    if (customStepIds.length === 0) return;
    setPhase('process');
    setCurrentStepIdx(0);
    setShowSummary(false);
  };

  const handleConfigChange = (stepId: string, key: string, val: any) => {
    setStepConfigs(prev => ({
      ...prev,
      [stepId]: { ...prev[stepId], [key]: val },
    }));
  };

  const handleNext = () => {
    if (currentStepIdx < activeSteps.length - 1) {
      setCurrentStepIdx(prev => prev + 1);
    } else {
      setShowSummary(true);
    }
  };

  const handlePrev = () => {
    if (currentStepIdx > 0) {
      setCurrentStepIdx(prev => prev - 1);
      setShowSummary(false);
    }
  };

  const handleSkip = () => {
    handleNext();
  };

  const handleBackToSelect = () => {
    setPhase('select');
    setSelectedTemplate(null);
    setCurrentStepIdx(0);
    setShowSummary(false);
    setStepConfigs({});
  };

  return (
    <div className="space-y-4">
      {/* ── Phase: Template Selection ── */}
      {phase === 'select' && (
        <TemplateSelection onSelect={handleSelectTemplate} />
      )}

      {/* ── Phase: Custom Step Selection ── */}
      {phase === 'custom' && (
        <div className="space-y-4">
          <CustomStepSelector selectedIds={customStepIds} onChange={setCustomStepIds} />
          <div className="flex items-center justify-between">
            <button
              onClick={handleBackToSelect}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            >
              <ChevronLeft className="w-4 h-4" /> 返回选择模板
            </button>
            <button
              onClick={handleStartCustom}
              disabled={customStepIds.length === 0}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              开始处理 <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── Phase: Processing Wizard ── */}
      {phase === 'process' && activeSteps.length > 0 && (
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={handleBackToSelect}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div>
                <h3 className="text-sm font-semibold text-[#1a365d]">
                  {selectedTemplate?.label || '自定义流程'}
                </h3>
                <p className="text-xs text-gray-400">
                  步骤 {currentStepIdx + 1} / {activeSteps.length}
                  {showSummary && ' · 配置完成'}
                </p>
              </div>
            </div>
            {!showSummary && (
              <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-1 rounded-full">
                {Math.round(((currentStepIdx) / activeSteps.length) * 100)}% 完成
              </span>
            )}
          </div>

          {/* Step Progress Bar */}
          {!showSummary && (
            <StepProgressBar
              steps={activeSteps}
              currentIdx={currentStepIdx}
              onStepClick={setCurrentStepIdx}
            />
          )}

          {/* Current Step Config or Summary */}
          <div className="card-base">
            {!showSummary && currentStep ? (
              <>
                <StepConfigForm
                  step={currentStep}
                  values={stepConfigs[currentStep.id] || {}}
                  onChange={(key, val) => handleConfigChange(currentStep.id, key, val)}
                />
                {/* Navigation */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                  <button
                    onClick={handlePrev}
                    disabled={currentStepIdx === 0}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> 上一步
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSkip}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-gray-400 hover:text-gray-600 hover:bg-gray-50"
                    >
                      <SkipForward className="w-3.5 h-3.5" /> 跳过
                    </button>
                    <button
                      onClick={handleNext}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]"
                    >
                      {currentStepIdx === activeSteps.length - 1 ? '完成配置' : '确认并下一步'}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </>
            ) : showSummary ? (
              <SummaryCard steps={activeSteps} configs={stepConfigs} />
            ) : null}
          </div>

          {/* Config Summary Preview */}
          {!showSummary && Object.keys(stepConfigs).length > 0 && (
            <div className="card-base bg-gray-50/50 border-gray-100">
              <h4 className="text-xs font-semibold text-gray-500 mb-2">已配置步骤</h4>
              <div className="flex items-center gap-1 flex-wrap">
                {activeSteps.map((s, idx) => {
                  const hasConfig = stepConfigs[s.id] && Object.values(stepConfigs[s.id]).some(v => v === true || (v && String(v).trim()));
                  const isDone = idx < currentStepIdx;
                  const StepIcon = s.icon;
                  return (
                    <span key={s.id} className="flex items-center gap-0.5">
                      <span className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] ${
                        isDone ? 'bg-[#1a365d]/10 text-[#1a365d]' : hasConfig ? 'bg-amber-50 text-amber-600' : 'bg-gray-100 text-gray-400'
                      }`}>
                        <StepIcon className="w-2.5 h-2.5" />
                        {s.label}
                        {isDone && <CheckCircle className="w-2.5 h-2.5" />}
                      </span>
                      {idx < activeSteps.length - 1 && <ChevronRight className="w-2.5 h-2.5 text-gray-200" />}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
