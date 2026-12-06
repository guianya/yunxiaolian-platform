import { useState, useMemo } from 'react';
import {
  Play, Square, Eye, RotateCcw, Trash2, Download, FileText, CheckCircle,
  XCircle, Clock, Zap, BookOpen, Package, AlertTriangle, Workflow,
  Search, Filter, ChevronDown, CheckSquare
} from 'lucide-react';

type TaskStatus = '待调度' | '运行中' | '执行成功' | '执行失败' | '已终止';

interface Task {
  id: number;
  name: string;
  dataSource: string;
  steps: string;
  createTime: string;
  status: TaskStatus;
  dataCount: number;
}

const allTasks: Task[] = [
  { id: 1, name: '人才数据清洗流水线', dataSource: '企业人才需求数据集2025', steps: '接入→清洗→脱敏→输出', createTime: '2025-07-12 10:00', status: '执行成功', dataCount: 1286 },
  { id: 2, name: '合作报告结构化处理', dataSource: '产学研合作意向报告Q2', steps: '接入→清洗→转换→脱敏→输出', createTime: '2025-07-12 09:30', status: '执行成功', dataCount: 86 },
  { id: 3, name: '技能图谱自动更新', dataSource: '校友人才技能图谱', steps: '接入→清洗→脱敏→输出', createTime: '2025-07-12 08:00', status: '运行中', dataCount: 5642 },
  { id: 4, name: '项目台账批量导入', dataSource: '校企合作项目台账_原始', steps: '接入→清洗', createTime: '2025-07-12 07:00', status: '执行失败', dataCount: 0 },
  { id: 5, name: '季度数据定时备份', dataSource: '全部公开数据集', steps: '接入→转换→输出', createTime: '2025-07-11 23:00', status: '待调度', dataCount: 0 },
  { id: 6, name: '营收数据脱敏处理', dataSource: '技术研发投入分析模型', steps: '接入→脱敏→存储', createTime: '2025-07-11 20:00', status: '已终止', dataCount: 156 },
];

function StatusBadge({ status }: { status: TaskStatus }) {
  const styleMap: Record<TaskStatus, string> = {
    '待调度': 'bg-gray-50 text-gray-500 border-gray-150',
    '运行中': 'bg-blue-50 text-blue-600 border-blue-150',
    '执行成功': 'bg-green-50 text-green-600 border-green-150',
    '执行失败': 'bg-red-50 text-red-600 border-red-150',
    '已终止': 'bg-amber-50 text-amber-600 border-amber-150',
  };
  const iconMap: Record<TaskStatus, typeof CheckCircle> = {
    '待调度': Clock,
    '运行中': Play,
    '执行成功': CheckCircle,
    '执行失败': XCircle,
    '已终止': Square,
  };
  const Icon = iconMap[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border ${styleMap[status]}`}>
      <Icon className="w-3 h-3" /> {status}
    </span>
  );
}

export default function TaskListMode() {
  const [statusFilter, setStatusFilter] = useState('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const statusOptions: { label: string; value: string; count: number }[] = [
    { label: '全部', value: '全部', count: allTasks.length },
    { label: '待调度', value: '待调度', count: allTasks.filter(t => t.status === '待调度').length },
    { label: '运行中', value: '运行中', count: allTasks.filter(t => t.status === '运行中').length },
    { label: '执行成功', value: '执行成功', count: allTasks.filter(t => t.status === '执行成功').length },
    { label: '执行失败', value: '执行失败', count: allTasks.filter(t => t.status === '执行失败').length },
    { label: '已终止', value: '已终止', count: allTasks.filter(t => t.status === '已终止').length },
  ];

  const filtered = useMemo(() => {
    let result = [...allTasks];
    if (statusFilter !== '全部') result = result.filter(t => t.status === statusFilter);
    if (searchQuery.trim()) result = result.filter(t => t.name.includes(searchQuery) || t.dataSource.includes(searchQuery));
    return result;
  }, [statusFilter, searchQuery]);

  const toggleSelect = (id: number) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedIds(next);
  };

  const statusActions: Record<TaskStatus, { label: string; icon: typeof Play; variant: 'primary' | 'danger' | 'default' }[]> = {
    '待调度': [
      { label: '启动', icon: Play, variant: 'primary' },
      { label: '编辑', icon: FileText, variant: 'default' },
      { label: '删除', icon: Trash2, variant: 'danger' },
    ],
    '运行中': [
      { label: '查看', icon: Eye, variant: 'default' },
      { label: '终止', icon: Square, variant: 'danger' },
    ],
    '执行成功': [
      { label: '报告', icon: FileText, variant: 'default' },
      { label: '发布', icon: Package, variant: 'primary' },
    ],
    '执行失败': [
      { label: '重试', icon: RotateCcw, variant: 'primary' },
      { label: '日志', icon: AlertTriangle, variant: 'danger' },
    ],
    '已终止': [
      { label: '重试', icon: RotateCcw, variant: 'primary' },
      { label: '删除', icon: Trash2, variant: 'danger' },
    ],
  };

  const selectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(new Set(filtered.map(t => t.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex-1 relative min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="搜索任务名称或数据源..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 focus:border-[#1a365d]"
          />
        </div>
        <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 border border-[#1a365d]/20">
          <Filter className="w-3.5 h-3.5" /> 筛选
        </button>
        <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-gray-600 border border-gray-200 hover:bg-gray-50">
          <Download className="w-3.5 h-3.5" /> 导出
        </button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-1.5">
        {statusOptions.map(opt => (
          <button
            key={opt.value}
            onClick={() => setStatusFilter(opt.value)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${
              statusFilter === opt.value
                ? 'bg-[#1a365d] text-white'
                : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
            }`}
          >
            {opt.label}
            <span className={`text-[10px] px-1 py-0.5 rounded-full ${
              statusFilter === opt.value ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-400'
            }`}>
              {opt.count}
            </span>
          </button>
        ))}
      </div>

      {/* Task List - Card Style */}
      <div className="space-y-2">
        {filtered.map(task => (
          <div
            key={task.id}
            className={`card-base p-0 overflow-hidden transition-all hover:shadow-md ${
              expandedId === task.id ? 'ring-1 ring-[#1a365d]/10' : ''
            }`}
          >
            {/* Main Row */}
            <div className="flex items-center gap-3 px-4 py-3">
              <input
                type="checkbox"
                checked={selectedIds.has(task.id)}
                onChange={() => toggleSelect(task.id)}
                className="accent-[#1a365d] shrink-0"
              />
              <div className="w-8 h-8 rounded-lg bg-[#1a365d]/10 flex items-center justify-center shrink-0">
                <Workflow className="w-4 h-4 text-[#1a365d]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-800">{task.name}</span>
                  <StatusBadge status={task.status} />
                </div>
                <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400">
                  <span>{task.dataSource}</span>
                  <span className="text-gray-200">|</span>
                  <span>{task.steps}</span>
                  <span className="text-gray-200">|</span>
                  <span>{task.createTime}</span>
                  {task.dataCount > 0 && (
                    <>
                      <span className="text-gray-200">|</span>
                      <span>{task.dataCount.toLocaleString()} 条</span>
                    </>
                  )}
                </div>
              </div>
              {/* Quick Actions */}
              <div className="flex items-center gap-1 shrink-0">
                {statusActions[task.status].map(action => (
                  <button
                    key={action.label}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors flex items-center gap-1 ${
                      action.variant === 'primary'
                        ? 'text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10'
                        : action.variant === 'danger'
                        ? 'text-red-600 bg-red-50 hover:bg-red-100'
                        : 'text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    <action.icon className="w-3 h-3" />
                    {action.label}
                  </button>
                ))}
                <button
                  onClick={() => setExpandedId(expandedId === task.id ? null : task.id)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"
                >
                  <ChevronDown className={`w-4 h-4 transition-transform ${expandedId === task.id ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>

            {/* Expanded Detail */}
            {expandedId === task.id && (
              <div className="px-4 pb-4 pt-0">
                <div className="border-t border-gray-100 pt-3 flex items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> 查看完整日志</span>
                  <span className="flex items-center gap-1"><Download className="w-3.5 h-3.5" /> 导出结果</span>
                  <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> 处理报告</span>
                  <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5" /> 重新执行</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filtered.length === 0 && (
        <div className="card-base text-center py-12">
          <Workflow className="w-12 h-12 text-gray-200 mx-auto" />
          <p className="text-gray-400 mt-2 text-sm">未找到匹配的任务</p>
          <p className="text-gray-300 text-xs mt-1">尝试更换筛选条件或搜索关键词</p>
        </div>
      )}

      {/* Batch Actions */}
      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#1a365d]/5 rounded-xl border border-[#1a365d]/10">
          <span className="text-xs text-[#1a365d]">已选 {selectedIds.size} 条任务</span>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 rounded-lg text-xs text-amber-600 bg-amber-50 hover:bg-amber-100 flex items-center gap-1">
              <RotateCcw className="w-3 h-3" /> 批量重试
            </button>
            <button className="px-3 py-1.5 rounded-lg text-xs text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 flex items-center gap-1">
              <Download className="w-3 h-3" /> 批量导出
            </button>
            <button className="px-3 py-1.5 rounded-lg text-xs text-red-600 bg-red-50 hover:bg-red-100 flex items-center gap-1">
              <Trash2 className="w-3 h-3" /> 批量删除
            </button>
          </div>
        </div>
      )}

      {/* Summary Footer */}
      <div className="flex items-center justify-between text-xs text-gray-400 px-1">
        <span>共 {filtered.length} 条任务</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-400" /> 成功 {allTasks.filter(t => t.status === '执行成功').length}</span>
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-blue-400" /> 运行中 {allTasks.filter(t => t.status === '运行中').length}</span>
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-400" /> 失败 {allTasks.filter(t => t.status === '执行失败').length}</span>
        </div>
      </div>
    </div>
  );
}
