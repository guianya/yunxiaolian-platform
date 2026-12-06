import { useState, useMemo } from 'react';
import PersonalDataManager from './data/PersonalDataManager';
import CanvasMode from './data/CanvasMode';
import TaskListMode from './data/TaskListMode';
import AuthPage from './data/AuthPage';
import AssetSharePage from './data/AssetSharePage';
import PrivacyPage from './data/PrivacyPage';
import LogsPage from './data/LogsPage';
import {
  Database, Upload, Shield, Share2, Eye, FileText, BarChart3, CheckCircle,
  AlertTriangle, Lock, Globe, User, Users, Clock, ChevronRight, TrendingUp, Package,
  Zap, Search, Filter, MoreHorizontal, X, Plus, Play, Square, RotateCcw,
  Trash2, Download, FileSpreadsheet, Code, Table, Settings, Layers,
  GitBranch, GitMerge, RefreshCw, Save, Pause, ChevronDown, ArrowRight, Info,
  Workflow, HardDrive, Timer, Bell, XCircle, CheckSquare, Loader2, Minimize2,
  BrainCircuit, Brain, Network, Telescope, Lightbulb, PieChart as PieChartIcon,
  Sigma, Scissors, SlidersHorizontal, Target, BarChart4,
  FolderOpen, DatabaseBackup, FileCode, Server, Plug, Wrench, Puzzle,
  Fingerprint, KeyRound, BookOpen, EyeOff, Sparkles, Copy, GripVertical,
  Ban, AlertCircle
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

// ═══════════════════════════════════════════════════════════════════
//  Types
// ═══════════════════════════════════════════════════════════════════

type PrivacyLevel = '公开' | '内部' | '涉密';
type TaskStatus = '待调度' | '运行中' | '执行成功' | '执行失败' | '已终止';
type DataAssetStatus = '待处理' | '已清洗' | '已脱敏加工' | '已发布';

interface DataAsset {
  id: number;
  name: string;
  type: string;
  size: string;
  privacy: PrivacyLevel;
  status: DataAssetStatus;
  publishStatus: string;
  views: number;
  downloads: number;
  updateTime: string;
  icon: typeof Database;
  processingHistory: ProcessingRecord[];
}

interface ProcessingRecord {
  step: string;
  time: string;
  operator: string;
  result: string;
}

interface AuthPartner {
  id: number;
  name: string;
  type: string;
  authScope: string;
  authType: string;
  expireDate: string;
  status: string;
}

interface AccessLog {
  id: number;
  accessor: string;
  accessorType: string;
  asset: string;
  action: string;
  time: string;
  purpose: string;
}

interface ProcessingTask {
  id: number;
  name: string;
  dataSource: string;
  steps: string;
  createTime: string;
  status: TaskStatus;
  dataCount: number;
  icon: typeof Play;
}

interface PipelineNode {
  id: string;
  type: string;
  label: string;
  icon: typeof Database;
  x: number;
  y: number;
  status: 'idle' | 'running' | 'success' | 'error';
}

// ═══════════════════════════════════════════════════════════════════
//  Constants
// ═══════════════════════════════════════════════════════════════════

const PRIVACY_BLOCKED_MESSAGE = '涉密数据禁止线上全流程处理。涉密资产必须在本地线下环境完成加工，处理后通过安全通道提交。如需帮助请联系平台安全管理员。';

const privacyColors: Record<PrivacyLevel, { text: string; bg: string; border: string; badge: string }> = {
  '公开': { text: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', badge: 'badge-success' },
  '内部': { text: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', badge: 'badge-warning' },
  '涉密': { text: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', badge: 'badge-error' },
};

// 数据处理流程 11 大环节（对应左图完整链路）
const pipelineTabs = [
  { id: 'ingest', label: '数据接入', icon: Plug, desc: '多源数据导入', step: '①' },
  { id: 'clean', label: '清洗标准化', icon: Sparkles, desc: '脏数据治理', step: '②' },
  { id: 'transform', label: '转换加工', icon: Wrench, desc: '深度加工重组', step: '③' },
  { id: 'integrate', label: '融合集成', icon: GitMerge, desc: '多源数据融合', step: '④' },
  { id: 'reduce', label: '降维规约', icon: Minimize2, desc: '数据压缩降维', step: '⑤' },
  { id: 'quality', label: '质量校验', icon: CheckSquare, desc: '数据质量管控', step: '⑥' },
  { id: 'desensitize', label: '脱敏加密', icon: Fingerprint, desc: '隐私安全处理', step: '⑦' },
  { id: 'storage', label: '存储应用', icon: HardDrive, desc: '存储计算导出', step: '⑧' },
  { id: 'output', label: '建模输出', icon: Package, desc: '成果生成发布', step: '⑨' },
  { id: 'analysis', label: '智能分析', icon: BrainCircuit, desc: 'AI智能分析', step: '⑩' },
  { id: 'ops', label: '运维模板', icon: Settings, desc: '任务管控复用', step: '⑪' },
];

const mainTabs = [
  { id: 'assets', label: '数据资产', icon: Database },
  { id: 'pipeline', label: '数据处理中心', icon: Workflow },
  { id: 'auth', label: '授权管理', icon: Share2 },
  { id: 'privacy', label: '隐私设置', icon: Shield },
  { id: 'logs', label: '访问日志', icon: Eye },
];


// ═══════════════════════════════════════════════════════════════════
//  Mock Data
// ═══════════════════════════════════════════════════════════════════

const trend7d = [
  { day: '07-06', tasks: 8, success: 7, fail: 1 },
  { day: '07-07', tasks: 12, success: 10, fail: 2 },
  { day: '07-08', tasks: 15, success: 14, fail: 1 },
  { day: '07-09', tasks: 10, success: 9, fail: 1 },
  { day: '07-10', tasks: 18, success: 16, fail: 2 },
  { day: '07-11', tasks: 22, success: 20, fail: 2 },
  { day: '07-12', tasks: 14, success: 13, fail: 1 },
];

const myDataAssets: DataAsset[] = [
  {
    id: 1, name: '企业人才需求数据集2025', type: '数据集', size: '2.4 MB',
    privacy: '公开', status: '已脱敏加工', publishStatus: '已发布',
    views: 45, downloads: 12, updateTime: '2025-07-10', icon: Database,
    processingHistory: [
      { step: '数据接入', time: '2025-07-08 10:00', operator: '系统自动', result: '成功导入1286条' },
      { step: '数据清洗', time: '2025-07-09 14:30', operator: '运营-王芳', result: '去重32条，填充缺失值156处' },
      { step: '数据脱敏', time: '2025-07-10 09:00', operator: '系统自动', result: '手机号脱敏完成' },
      { step: '成果输出', time: '2025-07-10 10:00', operator: '系统自动', result: '发布为公开资产' },
    ],
  },
  {
    id: 2, name: 'AI算法能力接口文档', type: 'API接口', size: '156 KB',
    privacy: '内部', status: '已清洗', publishStatus: '已授权',
    views: 32, downloads: 8, updateTime: '2025-07-09', icon: Zap,
    processingHistory: [
      { step: '数据接入', time: '2025-07-07 11:00', operator: '系统自动', result: 'API文档导入成功' },
      { step: '数据清洗', time: '2025-07-09 16:00', operator: '运营-李明', result: '格式标准化完成' },
    ],
  },
  {
    id: 3, name: '产学研合作意向报告Q2', type: '报告', size: '5.8 MB',
    privacy: '公开', status: '已脱敏加工', publishStatus: '已发布',
    views: 28, downloads: 15, updateTime: '2025-07-08', icon: FileText,
    processingHistory: [
      { step: '数据接入', time: '2025-07-05 09:00', operator: '用户上传', result: 'PDF导入成功' },
      { step: '数据清洗', time: '2025-07-06 10:00', operator: '系统自动', result: '文本提取完成' },
      { step: '数据转换', time: '2025-07-07 11:00', operator: '系统自动', result: '结构化处理完成' },
      { step: '数据脱敏', time: '2025-07-08 08:00', operator: '运营-王芳', result: '企业营收模糊化' },
      { step: '成果输出', time: '2025-07-08 09:00', operator: '系统自动', result: '发布为公开资产' },
    ],
  },
  {
    id: 4, name: '技术研发投入分析模型', type: '模型', size: '18.2 MB',
    privacy: '涉密', status: '待处理', publishStatus: '已加密',
    views: 8, downloads: 2, updateTime: '2025-07-05', icon: BarChart3,
    processingHistory: [],
  },
  {
    id: 5, name: '校友人才技能图谱', type: '数据集', size: '8.6 MB',
    privacy: '内部', status: '已脱敏加工', publishStatus: '已授权',
    views: 56, downloads: 20, updateTime: '2025-07-03', icon: Database,
    processingHistory: [
      { step: '数据接入', time: '2025-07-01 10:00', operator: '系统自动', result: '导入5642条' },
      { step: '数据清洗', time: '2025-07-02 14:00', operator: '系统自动', result: '去重89条' },
      { step: '数据脱敏', time: '2025-07-03 09:00', operator: '运营-张丽', result: '身份证号脱敏' },
      { step: '成果输出', time: '2025-07-03 10:00', operator: '系统自动', result: '发布为内部资产' },
    ],
  },
  {
    id: 6, name: '校企合作项目台账_原始数据', type: '数据集', size: '12.5 MB',
    privacy: '公开', status: '待处理', publishStatus: '草稿',
    views: 0, downloads: 0, updateTime: '2025-07-12', icon: FolderOpen,
    processingHistory: [],
  },
];

const authPartners: AuthPartner[] = [
  { id: 1, name: '计算机学院', type: '高校院系', authScope: '人才需求数据集、技能图谱', authType: '只读', expireDate: '2025-12-31', status: '生效中' },
  { id: 2, name: '电子信息学院', type: '高校院系', authScope: '算法接口文档', authType: '调用', expireDate: '2025-09-30', status: '生效中' },
  { id: 3, name: '蓝海数据服务', type: '校友企业', authScope: '合作项目台账', authType: '只读', expireDate: '2025-08-15', status: '即将到期' },
  { id: 4, name: '经济管理学院', type: '高校院系', authScope: '投入分析模型', authType: '只读', expireDate: '2025-11-30', status: '生效中' },
  { id: 5, name: '智能制造实验室', type: '科研机构', authScope: '技能图谱', authType: '调用', expireDate: '2025-10-20', status: '生效中' },
];

const accessLogs: AccessLog[] = [
  { id: 1, accessor: '计算机学院', accessorType: '高校院系', asset: '企业人才需求数据集2025', action: '查看', time: '2025-07-12 14:30', purpose: '人才推荐匹配' },
  { id: 2, accessor: '李明（校友）', accessorType: '个人用户', asset: '校企合作项目台账', action: '下载', time: '2025-07-12 11:15', purpose: '合作调研' },
  { id: 3, accessor: '蓝海数据服务', accessorType: '校友企业', asset: '合作项目台账', action: '查看', time: '2025-07-12 09:45', purpose: '市场分析' },
  { id: 4, accessor: '电子信息学院', accessorType: '高校院系', asset: 'AI算法能力接口文档', action: 'API调用', time: '2025-07-11 16:20', purpose: '课程开发' },
  { id: 5, accessor: '经济管理学院', accessorType: '高校院系', asset: '技术研发投入分析模型', action: '查看', time: '2025-07-11 10:30', purpose: '学术研究' },
  { id: 6, accessor: '智能制造实验室', accessorType: '科研机构', asset: '校友人才技能图谱', action: '下载', time: '2025-07-10 15:00', purpose: '项目评估' },
];

const processingTasks: ProcessingTask[] = [
  { id: 1, name: '人才数据清洗流水线', dataSource: '企业人才需求数据集2025', steps: '接入→清洗→脱敏→输出', createTime: '2025-07-12 10:00', status: '执行成功', dataCount: 1286, icon: CheckCircle },
  { id: 2, name: '合作报告结构化处理', dataSource: '产学研合作意向报告Q2', steps: '接入→清洗→转换→脱敏→输出', createTime: '2025-07-12 09:30', status: '执行成功', dataCount: 86, icon: CheckCircle },
  { id: 3, name: '技能图谱自动更新', dataSource: '校友人才技能图谱', steps: '接入→清洗→脱敏→输出', createTime: '2025-07-12 08:00', status: '运行中', dataCount: 5642, icon: Play },
  { id: 4, name: '项目台账批量导入', dataSource: '校企合作项目台账_原始数据', steps: '接入→清洗', createTime: '2025-07-12 07:00', status: '执行失败', dataCount: 0, icon: XCircle },
  { id: 5, name: '季度数据定时备份', dataSource: '全部公开数据集', steps: '接入→转换→输出', createTime: '2025-07-11 23:00', status: '待调度', dataCount: 0, icon: Timer },
];

const canvasNodes: PipelineNode[] = [
  { id: 'n1', type: 'ingest', label: '数据接入', icon: Plug, x: 50, y: 50, status: 'success' },
  { id: 'n2', type: 'clean', label: '清洗标准化', icon: Sparkles, x: 250, y: 50, status: 'success' },
  { id: 'n3', type: 'transform', label: '转换加工', icon: Wrench, x: 450, y: 50, status: 'success' },
  { id: 'n4', type: 'desensitize', label: '脱敏加密', icon: Fingerprint, x: 650, y: 50, status: 'running' },
  { id: 'n5', type: 'output', label: '成果输出', icon: Package, x: 850, y: 50, status: 'idle' },
];

const pipelineTemplates = [
  { id: 1, name: '标准数据集加工模板', steps: '接入→清洗→脱敏→输出', usedCount: 12, createTime: '2025-06-15' },
  { id: 2, name: 'API文档标准化模板', steps: '接入→清洗→转换→输出', usedCount: 5, createTime: '2025-06-20' },
  { id: 3, name: '报告结构化处理模板', steps: '接入→清洗→转换→脱敏→输出', usedCount: 8, createTime: '2025-07-01' },
];

const privacyDistribution = [
  { name: '公开数据', value: 8, color: '#16a34a' },
  { name: '内部数据', value: 11, color: '#c9a84c' },
  { name: '涉密数据', value: 4, color: '#1a365d' },
];

const desensitizationRules = [
  { field: '手机号码', rule: '保留前3位和后4位，中间脱敏', status: '已启用', example: '138****5678' },
  { field: '身份证号', rule: '保留前6位和后4位，中间脱敏', status: '已启用', example: '110101********1234' },
  { field: '企业营收', rule: '按数量级模糊化', status: '已启用', example: '约5000万级别' },
  { field: '个人地址', rule: '精确到区/县级别', status: '已启用', example: '北京市海淀区' },
  { field: '邮箱地址', rule: '保留域名，用户名脱敏', status: '待配置', example: '***@example.com' },
];


// ═══════════════════════════════════════════════════════════════════
//  Helper Components
// ═══════════════════════════════════════════════════════════════════

function PrivacyBadge({ level }: { level: PrivacyLevel }) {
  const cfg = privacyColors[level];
  const Icon = level === '公开' ? Globe : level === '内部' ? Users : Lock;
  return (
    <span className={`badge text-xs flex items-center gap-1 w-fit ${cfg.badge}`}>
      <Icon className="w-3 h-3" /> {level}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    '已发布': 'badge-success', '已授权': 'badge-info', '已加密': 'badge-default',
    '草稿': 'badge-draft', '生效中': 'badge-success', '即将到期': 'badge-warning',
    '已上架': 'badge-success', '已下架': 'badge-offline',
  };
  return <span className={`badge text-xs ${map[status] || 'badge-default'}`}>{status}</span>;
}

function AssetStatusBadge({ status }: { status: DataAssetStatus }) {
  const map: Record<DataAssetStatus, string> = {
    '待处理': 'badge-draft',
    '已清洗': 'badge-info',
    '已脱敏加工': 'badge-success',
    '已发布': 'badge-success',
  };
  return <span className={`badge text-xs ${map[status] || 'badge-default'}`}>{status}</span>;
}

function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const map: Record<TaskStatus, string> = {
    '待调度': 'badge-draft',
    '运行中': 'badge-info',
    '执行成功': 'badge-success',
    '执行失败': 'badge-error',
    '已终止': 'badge-offline',
  };
  return <span className={`badge text-xs ${map[status]}`}>{status}</span>;
}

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

// ── Privacy Block Modal ──
function PrivacyBlockModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[480px]" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
              <Ban className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">涉密数据操作受限</h3>
              <p className="text-xs text-gray-400">安全策略拦截</p>
            </div>
          </div>
          <div className="p-4 bg-red-50 rounded-xl border border-red-100">
            <p className="text-sm text-red-700 leading-relaxed">{PRIVACY_BLOCKED_MESSAGE}</p>
          </div>
          <div className="mt-4 space-y-2">
            {[
              { icon: Lock, text: '涉密资产禁止在线采集、清洗、脱敏等全流程操作' },
              { icon: EyeOff, text: '仅允许查看和授权管理，所有处理功能已置灰禁用' },
              { icon: DatabaseBackup, text: '如需处理涉密数据，请导出后在本地安全环境操作' },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-gray-500">
                <item.icon className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 p-6 pt-0">
          <button onClick={onClose} className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">关闭</button>
          <button onClick={onClose} className="btn-primary text-sm">了解</button>
        </div>
      </div>
    </div>
  );
}

// ── Processing History Modal ──
function HistoryModal({ asset, onClose }: { asset: DataAsset; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[600px] max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h3 className="text-lg font-semibold text-[#1a365d]">处理链路日志</h3>
            <p className="text-xs text-gray-400 mt-0.5">{asset.name}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-6">
          {asset.processingHistory.length === 0 ? (
            <div className="text-center py-12">
              <FolderOpen className="w-12 h-12 text-gray-200 mx-auto" />
              <p className="text-gray-400 mt-3 text-sm">暂无处理记录</p>
              <p className="text-gray-300 text-xs mt-1">该资产尚未经过任何加工处理</p>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-100" />
              <div className="space-y-6">
                {asset.processingHistory.map((record, idx) => (
                  <div key={idx} className="flex items-start gap-4 relative pl-10">
                    <div className="absolute left-2.5 top-1 w-3 h-3 rounded-full bg-[#1a365d] border-2 border-white shadow-sm" />
                    <div className="flex-1 p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-800">{record.step}</span>
                        <span className="text-xs text-gray-400">{record.time}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">操作人：{record.operator}</p>
                      <p className="text-xs text-[#1a365d] mt-1 font-medium">{record.result}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════════
//  Sub-Page: Data Assets (改造版)
// ═══════════════════════════════════════════════════════════════════

function AssetsPage({
  assets,
  onSelectAsset,
  onStartPipeline,
  onOpenHistory,
  onShowBlock,
}: {
  assets: DataAsset[];
  onSelectAsset: (a: DataAsset) => void;
  onStartPipeline: (a: DataAsset) => void;
  onOpenHistory: (a: DataAsset) => void;
  onShowBlock: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [privacyFilter, setPrivacyFilter] = useState('全部');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [autoProcess, setAutoProcess] = useState(false);
  const [moreMenuId, setMoreMenuId] = useState<number | null>(null);

  const statusOptions = ['全部', '待处理', '已清洗', '已脱敏加工', '已发布'];

  const filteredAssets = useMemo(() => {
    let result = [...assets];
    if (searchQuery.trim()) {
      result = result.filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (statusFilter !== '全部') {
      result = result.filter(a => a.status === statusFilter);
    }
    if (privacyFilter !== '全部') {
      result = result.filter(a => a.privacy === privacyFilter);
    }
    return result;
  }, [searchQuery, statusFilter, privacyFilter, assets]);

  return (
    <div className="space-y-4">
      {/* Search + Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex-1 relative min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索数据资产名称..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 focus:border-[#1a365d]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
        >
          {statusOptions.map(o => <option key={o}>{o}</option>)}
        </select>
        <select
          value={privacyFilter}
          onChange={e => setPrivacyFilter(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
        >
          {['全部', '公开', '内部', '涉密'].map(o => <option key={o}>{o}</option>)}
        </select>
        <button
          onClick={() => setShowUploadModal(true)}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <Upload className="w-4 h-4" /> 发布数据资产
        </button>
      </div>

      {/* Asset Cards Grid */}
      <div className="grid grid-cols-2 gap-4">
        {filteredAssets.map(asset => {
          const Icon = asset.icon;
          return (
            <div key={asset.id} className="card-base hover:shadow-md transition-shadow relative">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: '#1a365d10' }}>
                  <Icon className="w-5 h-5 text-[#1a365d]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-gray-800 truncate">{asset.name}</h4>
                    <span className="badge badge-default text-[10px] shrink-0">{asset.type}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                    <span>{asset.size}</span>
                    <span>更新于 {asset.updateTime}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <PrivacyBadge level={asset.privacy} />
                    <AssetStatusBadge status={asset.status} />
                    <StatusBadge status={asset.publishStatus} />
                  </div>
                </div>
                {/* More Menu */}
                <div className="relative">
                  <button
                    onClick={() => setMoreMenuId(moreMenuId === asset.id ? null : asset.id)}
                    className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <MoreHorizontal className="w-4 h-4 text-gray-400" />
                  </button>
                  {moreMenuId === asset.id && (
                    <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-30">
                      {asset.privacy === '涉密' ? (
                        <>
                          <button onClick={() => { onShowBlock(); setMoreMenuId(null); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                            <Ban className="w-4 h-4" /> 涉密资产-处理受限
                          </button>
                          <button onClick={() => { onOpenHistory(asset); setMoreMenuId(null); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
                            <BookOpen className="w-4 h-4" /> 查看处理记录
                          </button>
                        </>
                      ) : (
                        <>
                          {asset.status === '待处理' && (
                            <button onClick={() => { onStartPipeline(asset); setMoreMenuId(null); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-[#1a365d] hover:bg-[#1a365d]/5">
                              <Workflow className="w-4 h-4" /> 新建完整处理流水线
                            </button>
                          )}
                          <button onClick={() => { onSelectAsset(asset); setMoreMenuId(null); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-[#1a365d] hover:bg-[#1a365d]/5">
                            <Sparkles className="w-4 h-4" /> 发起单步清洗
                          </button>
                          <button onClick={() => { onOpenHistory(asset); setMoreMenuId(null); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
                            <BookOpen className="w-4 h-4" /> 查看处理记录
                          </button>
                          <button onClick={() => { onStartPipeline(asset); setMoreMenuId(null); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
                            <RotateCcw className="w-4 h-4" /> 重新接入更新数据
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {asset.views}</span>
                  <span className="flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" /> {asset.downloads}</span>
                </div>
                {asset.processingHistory.length > 0 && (
                  <TooltipWrapper
                    content={asset.processingHistory.map(h => `${h.step}: ${h.result}`).join('\n')}
                    title="最近处理"
                  >
                    <span className="text-xs text-[#1a365d] cursor-help flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> 已处理
                    </span>
                  </TooltipWrapper>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredAssets.length === 0 && (
        <div className="card-base text-center py-12">
          <Database className="w-12 h-12 text-gray-300 mx-auto" />
          <p className="text-gray-400 mt-2">未找到匹配的数据资产</p>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowUploadModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[520px] max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-[#1a365d]">发布数据资产</h3>
              <button onClick={() => setShowUploadModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">资产名称</label>
                <input type="text" placeholder="请输入数据资产名称" className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 focus:border-[#1a365d]" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">资产类型</label>
                  <select className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                    {['数据集', 'API接口', '报告', '模型'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">隐私级别</label>
                  <select className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                    {['公开', '内部', '涉密'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">资产描述</label>
                <textarea placeholder="描述数据资产的内容、用途、更新频率等" rows={3} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 resize-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">上传文件</label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-[#1a365d]/30 hover:bg-[#1a365d]/[0.02] transition-colors cursor-pointer">
                  <Upload className="w-8 h-8 text-gray-300 mx-auto" />
                  <p className="text-sm text-gray-500 mt-2">点击上传或拖拽文件到此处</p>
                  <p className="text-xs text-gray-400 mt-1">支持 CSV、JSON、PDF、ZIP 格式，单个文件最大 100MB</p>
                </div>
              </div>
              <label className="flex items-center gap-3 p-3 bg-[#1a365d]/5 rounded-lg cursor-pointer">
                <input type="checkbox" checked={autoProcess} onChange={e => setAutoProcess(e.target.checked)} className="w-4 h-4 accent-[#1a365d]" />
                <div>
                  <p className="text-sm font-medium text-[#1a365d]">上传后启动全流程自动处理</p>
                  <p className="text-xs text-gray-500">自动跳转数据处理画布，配置清洗、脱敏规则</p>
                </div>
              </label>
              <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                <p className="text-xs text-amber-700">上传前请确认数据已按照脱敏规则处理，涉密数据需额外提交审批</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowUploadModal(false)} className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={() => setShowUploadModal(false)} className="btn-primary text-sm">确认发布</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════════
//  Sub-Page: Auth Management
// ═══════════════════════════════════════════════════════════════════





// ═══════════════════════════════════════════════════════════════════
//  Main Component
// ═══════════════════════════════════════════════════════════════════

export default function UserData() {
  const [activeTab, setActiveTab] = useState('pipeline');
  const [pipelineViewMode, setPipelineViewMode] = useState<'canvas' | 'list'>('canvas');
  const [authSubTab, setAuthSubTab] = useState<'access' | 'share'>('access');
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [historyAsset, setHistoryAsset] = useState<DataAsset | null>(null);

  // Pipeline task counts for badge
  const runningCount = processingTasks.filter(t => t.status === '运行中').length;
  const failedCount = processingTasks.filter(t => t.status === '执行失败').length;

  const handleShowBlock = () => setShowBlockModal(true);

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '数据资产总数', value: '23', icon: Database, color: '#1a365d', change: '+3 本月新增' },
          { label: '授权合作方', value: '8', icon: Share2, color: '#16a34a', change: '2 待审批' },
          { label: '本月访问次数', value: '156', icon: Eye, color: '#c9a84c', change: '+12% 环比增长' },
          { label: '隐私合规评分', value: '96', icon: Shield, color: '#2c5282', change: '优秀' },
        ].map(s => (
          <div key={s.label} className="card-base">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${s.color}15` }}>
                <s.icon className="w-5 h-5" style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-sm text-gray-500">{s.label}</p>
                <p className="text-xl font-bold" style={{ color: s.color }}>{s.value}</p>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-2">{s.change}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-gray-200">
        {mainTabs.map(t => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          const isPipeline = t.id === 'pipeline';
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-all relative ${
                isActive
                  ? 'border-[#1a365d] text-[#1a365d]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
              {isPipeline && (runningCount > 0 || failedCount > 0) && (
                <span className="flex items-center gap-1 ml-1">
                  {runningCount > 0 && (
                    <span className="min-w-[16px] h-4 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
                      {runningCount}
                    </span>
                  )}
                  {failedCount > 0 && (
                    <span className="min-w-[16px] h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
                      {failedCount}
                    </span>
                  )}
                </span>
              )}
              {isPipeline && (
                <TooltipWrapper content="运行中任务/失败任务角标提醒" title="任务状态">
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400" />
                </TooltipWrapper>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'assets' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#1a365d]">我的数据资产</h3>
            <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">
              <Upload className="w-3.5 h-3.5" /> 发布数据资产
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {myDataAssets.map(asset => {
              const Icon = asset.icon;
              return (
                <div key={asset.id} className="card-base hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: '#1a365d10' }}>
                      <Icon className="w-5 h-5 text-[#1a365d]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-gray-800 truncate">{asset.name}</h4>
                        <span className="badge badge-default text-[10px] shrink-0">{asset.type}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span>{asset.size}</span>
                        <span>{asset.privacy}</span>
                        <span>{asset.status}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`badge text-xs ${asset.privacy === '公开' ? 'badge-success' : asset.privacy === '内部' ? 'badge-warning' : 'badge-error'}`}>{asset.privacy}</span>
                        <span className="badge text-xs badge-info">{asset.publishStatus}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {activeTab === 'pipeline' && (
        <div className="space-y-4">
          {/* ── 个人数据管理（6个二级页面） ── */}
          <PersonalDataManager onNavigatePipeline={() => setActiveTab('pipeline')} />

          {/* ── 数据处理中心：画布/列表 双模式切换 ── */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#1a365d]">数据处理中心</h3>
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
              <button
                onClick={() => setPipelineViewMode('canvas')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1 ${
                  pipelineViewMode === 'canvas' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'
                }`}
              >
                <Workflow className="w-3.5 h-3.5" /> 画布模式
              </button>
              <button
                onClick={() => setPipelineViewMode('list')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1 ${
                  pipelineViewMode === 'list' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'
                }`}
              >
                <Table className="w-3.5 h-3.5" /> 任务列表
              </button>
            </div>
          </div>

          {pipelineViewMode === 'canvas' ? <CanvasMode /> : <TaskListMode />}
        </div>
      )}
      {activeTab === 'auth' && (
        <div className="space-y-4">
          {/* Auth Sub Tabs */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5 w-fit">
            <button
              onClick={() => setAuthSubTab('access')}
              className={`px-4 py-2 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                authSubTab === 'access' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'
              }`}
            >
              <Shield className="w-3.5 h-3.5" /> 主体准入授权
            </button>
            <button
              onClick={() => setAuthSubTab('share')}
              className={`px-4 py-2 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                authSubTab === 'share' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" /> 资产共享管理
            </button>
          </div>
          {authSubTab === 'access' && <AuthPage />}
          {authSubTab === 'share' && <AssetSharePage />}
        </div>
      )}
      {activeTab === 'privacy' && <PrivacyPage />}
      {activeTab === 'logs' && <LogsPage />}

      {/* ── Global Modals ── */}
      <PrivacyBlockModal isOpen={showBlockModal} onClose={() => setShowBlockModal(false)} />

      {historyAsset && (
        <HistoryModal asset={historyAsset} onClose={() => setHistoryAsset(null)} />
      )}
    </div>
  );
}
