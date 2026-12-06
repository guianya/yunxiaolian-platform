import { useState, useMemo, useEffect } from 'react';
import {
  FileText, Eye, Users, Building2, GraduationCap, Globe,
  Plus, Search, Filter, ChevronRight, X, Tag, Calendar,
  Settings, Info, CheckCircle, BookOpen, FlaskConical,
  Wrench, Landmark, Send, Trash2, Archive, Edit3, Lock,
  AlertTriangle, ChevronDown, Layers, Clock, Timer,
  ShieldAlert, AlertOctagon, ArrowDownCircle, History,
  ChevronLeft
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

type ContentTab = 'list' | 'publish';
type VisibilityScope = 'all' | 'students' | 'enterprises' | 'research' | 'alumni';
type ContentType = 'news' | 'activity' | 'service' | 'demand' | 'culture';
type ContentStatus = 'draft' | 'scheduled' | 'published' | 'offline' | 'archived';
type StatsFilter = 'all' | 'published' | 'draft';

interface ContentItem {
  id: number;
  title: string;
  type: ContentType;
  scopes: VisibilityScope[];
  author: string;
  unit: string;
  publishTime: string;      // 实际发布时间（显示用）
  publishAt?: string;       // 定时发布时间
  expireAt?: string;        // 自动下线时间
  views: number;
  status: ContentStatus;
  isImportant: boolean;     // 重要通知标记
}

// ═══════════════════════════════════════════════════════════
// Data
// ═══════════════════════════════════════════════════════════

const contentMockData: ContentItem[] = [
  { id: 1, title: '2025年暑期实习岗位汇总（校友企业专场）', type: 'demand', scopes: ['students', 'alumni'], author: '王处长', unit: '本科教学管理单位', publishTime: '2025-07-18', expireAt: '2025-08-31T23:59', views: 234, status: 'published', isImportant: true },
  { id: 2, title: '校友返校季：校园文创产品上新', type: 'culture', scopes: ['alumni'], author: '李主任', unit: '校友服务综合单位', publishTime: '2025-07-17', expireAt: '2025-07-25T23:59', views: 567, status: 'published', isImportant: false },
  { id: 3, title: '人工智能联合实验室招募合作企业', type: 'demand', scopes: ['research'], author: '张教授', unit: '科研成果转化单位', publishTime: '2025-07-16', views: 189, status: 'published', isImportant: false },
  { id: 4, title: '研究生学术实践周活动安排', type: 'activity', scopes: ['students'], author: '赵老师', unit: '研究生教学管理单位', publishTime: '2025-07-15', expireAt: '2025-09-15T23:59', views: 345, status: 'published', isImportant: true },
  { id: 5, title: '校园导览服务升级通知', type: 'service', scopes: ['all'], author: '刘科长', unit: '后勤保障单位', publishTime: '2025-07-14', views: 123, status: 'published', isImportant: false },
  { id: 6, title: '校友企业家峰会邀请函', type: 'activity', scopes: ['alumni', 'enterprises'], author: '陈处长', unit: '校友服务综合单位', publishTime: '2025-07-13', expireAt: '2025-07-30T12:00', views: 890, status: 'published', isImportant: true },
  { id: 7, title: '新能源汽车电池技术攻关项目', type: 'demand', scopes: ['research', 'enterprises'], author: '周教授', unit: '科研成果转化单位', publishTime: '2025-07-12', views: 156, status: 'draft', isImportant: false },
  { id: 8, title: '校园开放日志愿者招募', type: 'activity', scopes: ['all'], author: '吴老师', unit: '后勤保障单位', publishTime: '', publishAt: '2025-07-25T09:00', views: 0, status: 'scheduled', isImportant: false },
  { id: 9, title: '秋季学期课程调整公告', type: 'news', scopes: ['students'], author: '王处长', unit: '本科教学管理单位', publishTime: '2025-07-10', expireAt: '2025-07-20T23:59', views: 67, status: 'offline', isImportant: true },
  { id: 10, title: '实验室安全培训通知', type: 'news', scopes: ['all'], author: '张教授', unit: '科研成果转化单位', publishTime: '2025-07-01', views: 1200, status: 'archived', isImportant: false },
];

const scopeMap: Record<VisibilityScope, { label: string; color: string; bg: string; dot: string; desc: string }> = {
  all:        { label: '全员可见',   color: '#1a365d', bg: '#dbeafe', dot: '#1a365d', desc: '所有用户可见' },
  students:   { label: '学生可见',   color: '#2c5282', bg: '#dbeafe', dot: '#3b82f6', desc: '仅学生用户可见' },
  enterprises:{ label: '企业可见',   color: '#c9a84c', bg: '#fef3c7', dot: '#c9a84c', desc: '仅入驻企业可见' },
  research:   { label: '研发企业可见', color: '#7c3aed', bg: '#ede9fe', dot: '#7c3aed', desc: '仅科研类企业可见' },
  alumni:     { label: '校友可见',   color: '#0891b2', bg: '#cffafe', dot: '#0891b2', desc: '仅校友身份用户可见' },
};

const typeMap: Record<ContentType, { label: string; icon: typeof FileText }> = {
  news: { label: '新闻资讯', icon: FileText },
  activity: { label: '校友活动', icon: Calendar },
  service: { label: '校园服务', icon: Settings },
  demand: { label: '供需需求', icon: Send },
  culture: { label: '校园文旅', icon: Landmark },
};

// 内容生命周期状态定义
const statusMap: Record<ContentStatus, { label: string; color: string; bg: string; desc: string }> = {
  draft:     { label: '草稿',     color: '#6b7280', bg: '#f3f4f6', desc: '编辑中，未提交' },
  scheduled: { label: '定时发布', color: '#7c3aed', bg: '#ede9fe', desc: '已设定发布时间，等待自动上线' },
  published: { label: '已发布',   color: '#16a34a', bg: '#dcfce7', desc: '已上线，对用户可见' },
  offline:   { label: '已下架',   color: '#dc2626', bg: '#fee2e2', desc: '已手动下架或自动过期' },
  archived:  { label: '已归档',   color: '#64748b', bg: '#f1f5f9', desc: '已归档存档' },
};

// ═══════════════════════════════════════════════════════════
// Utils
// ═══════════════════════════════════════════════════════════

/** 计算距离目标时间的倒计时 */
function getCountdown(targetDate: string): { text: string; isUrgent: boolean } {
  const now = new Date().getTime();
  const target = new Date(targetDate).getTime();
  const diff = target - now;
  if (diff <= 0) return { text: '已过期', isUrgent: true };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return { text: `还剩 ${days} 天`, isUrgent: days <= 3 };
  if (hours > 0) return { text: `还剩 ${hours} 小时`, isUrgent: true };
  return { text: '即将到期', isUrgent: true };
}

/** 计算定时发布时间倒计时 */
function getScheduleCountdown(targetDate: string): string {
  const now = new Date().getTime();
  const target = new Date(targetDate).getTime();
  const diff = target - now;
  if (diff <= 0) return '即将发布';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return `${days} 天后自动发布`;
  if (hours > 0) return `${hours} 小时后自动发布`;
  return '即将自动发布';
}

// ═══════════════════════════════════════════════════════════
// Sub-Components
// ═══════════════════════════════════════════════════════════

/** 删除确认弹窗 */
function DeleteConfirmModal({
  item,
  onClose,
  onConfirm,
}: {
  item: ContentItem;
  onClose: () => void;
  onConfirm: (strategy: 'soft' | 'hard') => void;
}) {
  const [strategy, setStrategy] = useState<'soft' | 'hard'>('soft');

  // 重要通知强制禁止直接删除
  if (item.isImportant) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-800">重要通知不可删除</h3>
              <p className="text-xs text-gray-400">该内容为重要通知，为保障审计追溯，仅允许下架归档</p>
            </div>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg border border-amber-100 mb-4">
            <p className="text-sm text-amber-800 font-medium">{item.title}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 font-medium">重要通知</span>
              <span className="text-[10px] text-amber-600">{statusMap[item.status].label}</span>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors">
              取消
            </button>
            <button
              onClick={() => { onConfirm('soft'); }}
              className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium bg-amber-500 text-white hover:bg-amber-600 flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowDownCircle className="w-4 h-4" />
              下架归档
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
            <AlertOctagon className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-800">确认删除内容</h3>
            <p className="text-xs text-gray-400">删除操作不可撤销，请谨慎选择</p>
          </div>
        </div>

        <div className="p-3 bg-gray-50 rounded-lg mb-4">
          <p className="text-sm text-gray-700 font-medium">{item.title}</p>
          <p className="text-xs text-gray-400 mt-1">{item.unit} · {item.author}</p>
        </div>

        {/* 删除策略选择 */}
        <div className="space-y-2 mb-5">
          <p className="text-xs font-medium text-gray-600 mb-2">删除策略</p>
          <button
            onClick={() => setStrategy('soft')}
            className={`w-full flex items-start gap-3 p-3 rounded-xl border-2 transition-all text-left ${strategy === 'soft' ? 'border-[#1a365d] bg-[#1a365d]/[0.02]' : 'border-gray-100 hover:border-gray-200'}`}
          >
            <Archive className={`w-5 h-5 shrink-0 mt-0.5 ${strategy === 'soft' ? 'text-[#1a365d]' : 'text-gray-400'}`} />
            <div>
              <p className={`text-sm font-medium ${strategy === 'soft' ? 'text-[#1a365d]' : 'text-gray-700'}`}>优先下架隐藏（推荐）</p>
              <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">内容不再对外展示，但保留在历史记录中，可随时恢复或查看。不影响数据审计。</p>
            </div>
          </button>
          <button
            onClick={() => setStrategy('hard')}
            className={`w-full flex items-start gap-3 p-3 rounded-xl border-2 transition-all text-left ${strategy === 'hard' ? 'border-red-300 bg-red-50/[0.3]' : 'border-gray-100 hover:border-gray-200'}`}
          >
            <Trash2 className={`w-5 h-5 shrink-0 mt-0.5 ${strategy === 'hard' ? 'text-red-500' : 'text-gray-400'}`} />
            <div>
              <p className={`text-sm font-medium ${strategy === 'hard' ? 'text-red-600' : 'text-gray-700'}`}>永久物理删除</p>
              <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">内容及其所有数据将被彻底删除，无法恢复。此操作将被记录在操作日志中。</p>
            </div>
          </button>
        </div>

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors">
            取消
          </button>
          <button
            onClick={() => onConfirm(strategy)}
            className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-colors ${
              strategy === 'hard'
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-[#1a365d] text-white hover:bg-[#2c5282]'
            }`}
          >
            {strategy === 'hard' ? <Trash2 className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
            {strategy === 'hard' ? '确认永久删除' : '下架归档'}
          </button>
        </div>
      </div>
    </div>
  );
}

/** 发布弹窗 */
function PublishModal({ onClose, onPublish }: { onClose: () => void; onPublish: (item: ContentItem) => void }) {
  const [title, setTitle] = useState('');
  const [contentType, setContentType] = useState<ContentType>('news');
  const [selectedScopes, setSelectedScopes] = useState<VisibilityScope[]>(['all']);
  const [body, setBody] = useState('');
  const [status, setStatus] = useState<ContentStatus>('published');
  const [publishAt, setPublishAt] = useState('');      // 定时发布时间
  const [expireAt, setExpireAt] = useState('');        // 自动下线时间
  const [isImportant, setIsImportant] = useState(false);

  const toggleScope = (scope: VisibilityScope) => {
    if (scope === 'all') {
      setSelectedScopes(['all']);
    } else {
      setSelectedScopes(prev => {
        const withoutAll = prev.filter(s => s !== 'all');
        if (withoutAll.includes(scope)) return withoutAll.filter(s => s !== scope);
        return [...withoutAll, scope];
      });
    }
  };

  const handlePublish = () => {
    if (!title.trim()) { showToast('请输入内容标题', 'warning'); return; }
    if (selectedScopes.length === 0) { showToast('请至少选择一个可见范围', 'warning'); return; }

    // 如果设置了定时发布，状态为 scheduled
    const finalStatus: ContentStatus = publishAt && status === 'published' ? 'scheduled' : status;

    const newItem: ContentItem = {
      id: Date.now(),
      title: title.trim(),
      type: contentType,
      scopes: selectedScopes,
      author: '当前用户',
      unit: '本科教学管理单位',
      publishTime: finalStatus === 'published' ? new Date().toISOString().split('T')[0] : '',
      publishAt: publishAt || undefined,
      expireAt: expireAt || undefined,
      views: 0,
      status: finalStatus,
      isImportant,
    };
    onPublish(newItem);
    onClose();
    showToast(finalStatus === 'scheduled' ? '定时发布已设置' : finalStatus === 'draft' ? '草稿保存成功' : '内容发布成功', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-[#1a365d] flex items-center gap-2">
            <Plus className="w-5 h-5 text-[#c9a84c]" />
            发布内容
          </h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* 标题 */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">标题 <span className="text-red-500">*</span></label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="请输入内容标题" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
          </div>

          {/* 类型 + 状态 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">内容类型</label>
              <select value={contentType} onChange={e => setContentType(e.target.value as ContentType)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                {Object.entries(typeMap).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">发布状态</label>
              <select value={status} onChange={e => setStatus(e.target.value as ContentStatus)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                <option value="published">立即发布</option>
                <option value="draft">保存草稿</option>
              </select>
            </div>
          </div>

          {/* 可见范围 */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">可见人群范围 <span className="text-red-500">*</span></label>
            <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg border border-blue-100 mb-3">
              <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
              <div className="text-xs text-blue-700 leading-relaxed">
                <p><strong>「全员可见」优先级最高</strong>，选中后将自动清除其余受众选项，无需重复勾选。</p>
                <p className="mt-0.5 text-blue-600">可单独多选学生 / 校友 / 企业人群精准定向。</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(scopeMap) as VisibilityScope[]).map(s => {
                const m = scopeMap[s];
                const isSelected = selectedScopes.includes(s);
                const isAll = s === 'all';
                return (
                  <button key={s} onClick={() => toggleScope(s)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border-2 transition-all duration-150 ${isSelected ? (isAll ? 'border-[#1a365d] bg-[#1a365d] text-white shadow-sm' : 'border-current bg-opacity-15') : 'border-gray-150 bg-white text-gray-500 hover:border-gray-300 hover:bg-gray-50'}`}
                    style={isSelected && !isAll ? { borderColor: m.color, backgroundColor: m.bg, color: m.color } : {}}>
                    <span className={`w-2 h-2 rounded-full ${isSelected ? (isAll ? 'bg-white' : 'bg-current') : 'bg-gray-300'}`} style={!isAll && isSelected ? { background: m.dot } : {}} />
                    {m.label}
                    {isSelected && <CheckCircle className="w-3 h-3 ml-0.5" />}
                  </button>
                );
              })}
            </div>
            {selectedScopes.length > 0 && (
              <p className="text-xs text-gray-400 mt-2">已选择：{selectedScopes.map(s => scopeMap[s].label).join(' + ')}{selectedScopes.includes('all') && <span className="text-blue-600 ml-1">（全部用户可见）</span>}</p>
            )}
          </div>

          {/* 定时发布时间 + 自动下线时间 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                定时发布时间
                <span className="text-[10px] text-gray-400 font-normal">（可选）</span>
              </label>
              <input
                type="datetime-local"
                value={publishAt}
                onChange={e => setPublishAt(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
              />
              {publishAt && status === 'published' && (
                <p className="text-[10px] text-purple-600 mt-1 flex items-center gap-1">
                  <Timer className="w-3 h-3" />
                  设置后将保存为「定时待发布」状态，到时间自动上线
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5 flex items-center gap-1">
                <Timer className="w-3.5 h-3.5 text-gray-400" />
                自动下线时间
                <span className="text-[10px] text-gray-400 font-normal">（可选）</span>
              </label>
              <input
                type="datetime-local"
                value={expireAt}
                onChange={e => setExpireAt(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
              />
              {expireAt && (
                <p className="text-[10px] text-amber-600 mt-1 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  到期后将自动下架，不再对用户可见
                </p>
              )}
            </div>
          </div>

          {/* 重要通知标记 */}
          <div className="flex items-start gap-2 p-3 bg-amber-50/50 rounded-lg border border-amber-100/50">
            <input
              type="checkbox"
              checked={isImportant}
              onChange={e => setIsImportant(e.target.checked)}
              className="w-4 h-4 accent-[#1a365d] mt-0.5 shrink-0"
            />
            <div>
              <p className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                标记为重要通知
              </p>
              <p className="text-xs text-gray-400 mt-0.5">重要通知不可直接物理删除，仅允许下架归档，保障审计追溯</p>
            </div>
          </div>

          {/* 正文 */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">正文内容</label>
            <textarea value={body} onChange={e => setBody(e.target.value)} rows={6} placeholder="请输入正文内容..." className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
          </div>

          {/* 附件 */}
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-5 text-center hover:border-[#1a365d]/30 transition-colors cursor-pointer">
            <FileText className="w-8 h-8 text-gray-300 mx-auto" />
            <p className="text-sm font-medium text-gray-700 mt-2">上传附件</p>
            <p className="text-xs text-gray-400 mt-1">支持图片、PDF、Word 格式</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
          <button onClick={onClose} className="px-5 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors">取消</button>
          <button onClick={handlePublish} className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#1a365d] text-white hover:bg-[#2c5282] flex items-center gap-1.5 transition-colors">
            <CheckCircle className="w-4 h-4" />
            {publishAt && status === 'published' ? '设置定时发布' : status === 'draft' ? '保存草稿' : '发布内容'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════

export default function SchoolContent() {
  const [activeTab, setActiveTab] = useState<ContentTab>('list');
  const [showPublish, setShowPublish] = useState(false);
  const [scopeFilter, setScopeFilter] = useState<VisibilityScope | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<ContentType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatsFilter>('published');
  const [contents, setContents] = useState<ContentItem[]>(contentMockData);
  const [now, setNow] = useState(new Date());

  // 定时刷新倒计时
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // ── 统计口径 ──
  const statsBaseContents = useMemo(() => {
    if (statusFilter === 'published') return contents.filter(c => c.status === 'published');
    if (statusFilter === 'draft') return contents.filter(c => c.status === 'draft');
    return contents;
  }, [contents, statusFilter]);

  const scopeCounts = useMemo(() => {
    const counts: Record<VisibilityScope, number> = { all: 0, students: 0, enterprises: 0, research: 0, alumni: 0 };
    statsBaseContents.forEach(c => { c.scopes.forEach(s => { counts[s]++; }); });
    return counts;
  }, [statsBaseContents]);

  const totalUniqueCount = statsBaseContents.length;

  // ── 列表筛选 ──
  const filtered = useMemo(() => {
    return contents.filter(c => {
      if (scopeFilter !== 'all' && !c.scopes.includes(scopeFilter)) return false;
      if (typeFilter !== 'all' && c.type !== typeFilter) return false;
      return true;
    });
  }, [contents, scopeFilter, typeFilter]);

  // 删除相关
  const [deleteTarget, setDeleteTarget] = useState<ContentItem | null>(null);

  const handlePublish = (item: ContentItem) => {
    setContents(prev => [item, ...prev]);
    setActiveTab('list');
  };

  const handleDeleteConfirm = (strategy: 'soft' | 'hard', item: ContentItem) => {
    if (strategy === 'soft') {
      // 软删除：下架归档
      setContents(prev => prev.map(c => c.id === item.id ? { ...c, status: 'offline' as ContentStatus } : c));
      showToast('内容已下架归档', 'success');
    } else {
      // 物理删除
      setContents(prev => prev.filter(c => c.id !== item.id));
      showToast('内容已永久删除', 'success');
    }
    setDeleteTarget(null);
  };

  const handleOffline = (id: number) => {
    setContents(prev => prev.map(c => c.id === id ? { ...c, status: 'offline' } : c));
    showToast('内容已下架', 'success');
  };

  const tabs = [
    { key: 'list' as ContentTab, label: '内容列表', icon: FileText },
    { key: 'publish' as ContentTab, label: '发布内容', icon: Plus },
  ];

  return (
    <div className="space-y-5">
      {/* 标题 */}
      <div>
        <h1 className="text-2xl font-bold text-[#1a365d]">内容发布与权限管控</h1>
        <p className="text-sm text-gray-500 mt-1">发布资讯、活动、服务等内容，配置可见人群范围，实现定向展示</p>
      </div>

      {/* ═══════════════════════════════════════════
          可见权限范围概览
          ═══════════════════════════════════════════ */}
      <div className="card-base">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-[#1a365d] flex items-center gap-2">
              <Eye className="w-4 h-4" />
              可见权限范围概览
            </h3>
            <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-0.5 rounded border border-gray-100">
              统计口径：{statusFilter === 'published' ? '仅已发布生效内容' : statusFilter === 'draft' ? '仅草稿内容' : '全部内容'}；一条内容多选受众时，会在对应分类分别计数
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-gray-400" />
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as StatsFilter)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
              <option value="published">仅已发布</option>
              <option value="draft">仅草稿</option>
              <option value="all">全部内容</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-3">
          {(Object.keys(scopeMap) as VisibilityScope[]).map(s => {
            const m = scopeMap[s];
            const count = scopeCounts[s];
            const isActive = scopeFilter === s;
            const isAllScope = s === 'all';
            return (
              <button key={s} onClick={() => setScopeFilter(isActive ? 'all' : s)}
                className={`relative p-3 rounded-xl border-2 transition-all duration-150 text-left ${isActive ? (isAllScope ? 'border-[#1a365d] bg-[#1a365d]/[0.04] shadow-sm' : 'border-current shadow-sm') : 'border-gray-100 hover:border-gray-200 hover:shadow-sm'}`}
                style={isActive && !isAllScope ? { borderColor: m.color } : {}} title={`点击筛选「${m.label}」的内容`}>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: m.dot }} />
                  <span className="text-xs font-medium text-gray-700">{m.label}</span>
                </div>
                <p className={`text-xl font-bold ${isAllScope ? 'text-[#1a365d]' : 'text-gray-800'}`}>{count}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{m.desc}</p>
                {isActive && (
                  <div className={`absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center ${isAllScope ? 'bg-[#1a365d]' : ''}`} style={!isAllScope ? { background: m.color } : {}}>
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            当前生效内容总条数：<span className="text-sm font-bold text-[#1a365d]">{totalUniqueCount}</span> 条
            {scopeFilter !== 'all' && <span className="text-gray-400 ml-2">（已筛选「{scopeMap[scopeFilter as VisibilityScope].label}」）</span>}
          </p>
          {scopeFilter !== 'all' && (
            <button onClick={() => setScopeFilter('all')} className="text-xs text-[#1a365d] hover:underline flex items-center gap-1">
              <X className="w-3 h-3" /> 清除筛选
            </button>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          子标签 + 筛选
          ═══════════════════════════════════════════ */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5 w-fit">
          {tabs.map(t => {
            const Icon = t.icon;
            return (
              <button key={t.key}
                onClick={() => { setActiveTab(t.key); if (t.key === 'publish') setShowPublish(true); }}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium transition-all ${activeTab === t.key ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                <Icon className="w-3.5 h-3.5" />{t.label}
              </button>
            );
          })}
        </div>
        {activeTab === 'list' && (
          <div className="flex items-center gap-2">
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value as ContentType | 'all')}
              className="px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
              <option value="all">全部类型</option>
              {Object.entries(typeMap).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════
          内容列表
          ═══════════════════════════════════════════ */}
      {activeTab === 'list' && (
        <div className="space-y-3">
          {filtered.map(c => {
            const t = typeMap[c.type];
            const st = statusMap[c.status];
            const TypeIcon = t.icon;

            // 时效倒计时计算
            const expireCountdown = c.expireAt && (c.status === 'published' || c.status === 'scheduled')
              ? getCountdown(c.expireAt) : null;
            const scheduleCountdown = c.publishAt && c.status === 'scheduled'
              ? getScheduleCountdown(c.publishAt) : null;

            return (
              <div key={c.id} className={`card-base hover:shadow-md transition-all ${c.status === 'offline' ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    {/* 标题行 */}
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <TypeIcon className="w-4 h-4 text-gray-400 shrink-0" />
                      <h4 className="text-sm font-semibold text-gray-800">{c.title}</h4>
                      {/* 重要通知标记 */}
                      {c.isImportant && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 font-medium flex items-center gap-0.5 shrink-0">
                          <ShieldAlert className="w-2.5 h-2.5" />重要
                        </span>
                      )}
                      {/* 权限标签 */}
                      {c.scopes.map(s => {
                        const sm = scopeMap[s];
                        const isAllTag = s === 'all';
                        return (
                          <span key={s}
                            className={`text-[10px] px-2 py-0.5 rounded font-medium shrink-0 ${isAllTag ? 'bg-[#1a365d] text-white border border-[#1a365d]' : ''}`}
                            style={!isAllTag ? { color: sm.color, background: sm.bg } : {}} title={sm.desc}>
                            {isAllTag && <Globe className="w-2.5 h-2.5 inline mr-0.5 -mt-px" />}
                            {sm.label}
                          </span>
                        );
                      })}
                      {/* 状态标签 */}
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0 flex items-center gap-0.5" style={{ color: st.color, background: st.bg }}>
                        {c.status === 'scheduled' && <Clock className="w-2.5 h-2.5" />}
                        {c.status === 'offline' && <ArrowDownCircle className="w-2.5 h-2.5" />}
                        {c.status === 'archived' && <Archive className="w-2.5 h-2.5" />}
                        {st.label}
                      </span>
                    </div>

                    {/* 元信息 */}
                    <div className="flex items-center gap-3 text-[10px] text-gray-400 flex-wrap">
                      <span>{c.unit}</span>
                      <span>{c.author}</span>
                      {c.publishTime && <span>发布于 {c.publishTime}</span>}
                      {c.status === 'published' && c.views > 0 && (
                        <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{c.views} 次浏览</span>
                      )}
                    </div>

                    {/* 时效倒计时 / 定时发布提示 */}
                    {(expireCountdown || scheduleCountdown) && (
                      <div className="flex items-center gap-2 mt-2">
                        {scheduleCountdown && (
                          <span className="text-[10px] flex items-center gap-1 px-2 py-0.5 rounded bg-purple-50 text-purple-600 border border-purple-100">
                            <Timer className="w-2.5 h-2.5" />
                            {scheduleCountdown}
                          </span>
                        )}
                        {expireCountdown && (
                          <span className={`text-[10px] flex items-center gap-1 px-2 py-0.5 rounded border ${expireCountdown.isUrgent ? 'bg-red-50 text-red-600 border-red-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                            <Timer className="w-2.5 h-2.5" />
                            {expireCountdown.text}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex items-center gap-1 shrink-0 ml-3">
                    <button className="p-1.5 rounded hover:bg-gray-100 transition-colors" title="编辑">
                      <Edit3 className="w-3.5 h-3.5 text-gray-400" />
                    </button>
                    {c.status === 'published' && (
                      <button onClick={() => handleOffline(c.id)} className="p-1.5 rounded hover:bg-amber-50 transition-colors" title="下架">
                        <ArrowDownCircle className="w-3.5 h-3.5 text-amber-400" />
                      </button>
                    )}
                    {c.status !== 'published' && (
                      <button className="p-1.5 rounded hover:bg-amber-50 transition-colors" title="归档">
                        <Archive className="w-3.5 h-3.5 text-amber-400" />
                      </button>
                    )}
                    <button onClick={() => setDeleteTarget(c)} className="p-1.5 rounded hover:bg-red-50 transition-colors" title="删除">
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="text-center py-16">
              <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400">暂无符合条件的内容</p>
              <button onClick={() => { setScopeFilter('all'); setTypeFilter('all'); }} className="text-xs text-[#1a365d] mt-2 hover:underline">
                清除所有筛选
              </button>
            </div>
          )}
        </div>
      )}

      {/* 发布弹窗 */}
      {showPublish && (
        <PublishModal
          onClose={() => { setShowPublish(false); setActiveTab('list'); }}
          onPublish={handlePublish}
        />
      )}

      {/* 删除确认弹窗 */}
      {deleteTarget && (
        <DeleteConfirmModal
          item={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={(strategy) => handleDeleteConfirm(strategy, deleteTarget)}
        />
      )}
    </div>
  );
}
