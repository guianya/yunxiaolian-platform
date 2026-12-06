import { useState } from 'react';
import { Database, Zap, FileText, BarChart3, Search, Filter, Eye, Edit3, Trash2, Share2, X, MoreHorizontal, CheckSquare, Square, Workflow, Upload, ChevronDown } from 'lucide-react';

type ViewMode = 'card' | 'table';
type PrivacyLevel = '公开' | '内部' | '涉密';
type ProcessStatus = '未处理' | '已清洗' | '已脱敏加工';

interface DataItem {
  id: number;
  name: string;
  type: string;
  size: string;
  privacy: PrivacyLevel;
  processStatus: ProcessStatus;
  updateTime: string;
  icon: typeof Database;
}

const dataItems: DataItem[] = [
  { id: 1, name: '企业人才需求数据集2025', type: '数据集', size: '2.4 MB', privacy: '公开', processStatus: '已脱敏加工', updateTime: '2025-07-10', icon: Database },
  { id: 2, name: 'AI算法能力接口文档', type: 'API接口', size: '156 KB', privacy: '内部', processStatus: '已清洗', updateTime: '2025-07-09', icon: Zap },
  { id: 3, name: '产学研合作意向报告Q2', type: '报告', size: '5.8 MB', privacy: '公开', processStatus: '已脱敏加工', updateTime: '2025-07-08', icon: FileText },
  { id: 4, name: '技术研发投入分析模型', type: '模型', size: '18.2 MB', privacy: '涉密', processStatus: '未处理', updateTime: '2025-07-05', icon: BarChart3 },
  { id: 5, name: '校友人才技能图谱', type: '数据集', size: '8.6 MB', privacy: '内部', processStatus: '已脱敏加工', updateTime: '2025-07-03', icon: Database },
  { id: 6, name: '校企合作项目台账_原始', type: '数据集', size: '12.5 MB', privacy: '公开', processStatus: '未处理', updateTime: '2025-07-12', icon: Database },
];

const privacyBadge: Record<PrivacyLevel, string> = { '公开': 'badge-success', '内部': 'badge-warning', '涉密': 'badge-error' };
const processBadge: Record<ProcessStatus, string> = { '未处理': 'badge-draft', '已清洗': 'badge-info', '已脱敏加工': 'badge-success' };

export default function DataList({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [menuId, setMenuId] = useState<number | null>(null);

  const toggleSelect = (id: number) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedIds(next);
  };
  const toggleAll = () => {
    if (selectedIds.size === dataItems.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(dataItems.map(d => d.id)));
  };

  const filtered = dataItems.filter(d => d.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索资产名称..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
        </div>
        <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"><option>全部分级</option><option>公开</option><option>内部</option><option>涉密</option></select>
        <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"><option>全部类型</option><option>数据集</option><option>API接口</option><option>报告</option><option>模型</option></select>
        <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"><option>处理状态</option><option>未处理</option><option>已清洗</option><option>已脱敏加工</option></select>
        <div className="flex items-center gap-0.5 bg-gray-100 rounded-lg p-0.5 ml-auto">
          <button onClick={() => setViewMode('card')} className={`px-3 py-1.5 rounded-md text-xs ${viewMode === 'card' ? 'bg-white shadow-sm' : 'text-gray-500'}`}>卡片</button>
          <button onClick={() => setViewMode('table')} className={`px-3 py-1.5 rounded-md text-xs ${viewMode === 'table' ? 'bg-white shadow-sm' : 'text-gray-500'}`}>表格</button>
        </div>
      </div>

      {/* Batch actions */}
      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between px-3 py-2 bg-[#1a365d]/5 rounded-lg border border-[#1a365d]/10">
          <span className="text-xs text-[#1a365d]">已选 {selectedIds.size} 条</span>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 rounded-lg text-xs text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10">批量分级</button>
            <button onClick={() => onNavigate('pipeline')} className="px-3 py-1.5 rounded-lg text-xs text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 flex items-center gap-1"><Workflow className="w-3 h-3" />批量处理</button>
            <button className="px-3 py-1.5 rounded-lg text-xs text-[#16a34a] bg-green-50 hover:bg-green-100">批量共享</button>
          </div>
        </div>
      )}

      {/* Card View */}
      {viewMode === 'card' && (
        <div className="grid grid-cols-2 gap-3">
          {filtered.map(item => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="card-base hover:shadow-md transition-shadow relative">
                <div className="flex items-start gap-3">
                  <input type="checkbox" checked={selectedIds.has(item.id)} onChange={() => toggleSelect(item.id)} className="mt-1.5 accent-[#1a365d]" />
                  <div className="w-10 h-10 rounded-lg bg-[#1a365d]/10 flex items-center justify-center shrink-0"><Icon className="w-5 h-5 text-[#1a365d]" /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-gray-800 truncate">{item.name}</h4>
                      <span className="badge badge-default text-[10px] shrink-0">{item.type}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      <span>{item.size}</span><span>{item.updateTime}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`badge text-[10px] ${privacyBadge[item.privacy]}`}>{item.privacy}</span>
                      <span className={`badge text-[10px] ${processBadge[item.processStatus]}`}>{item.processStatus}</span>
                    </div>
                  </div>
                  <div className="relative">
                    <button onClick={() => setMenuId(menuId === item.id ? null : item.id)} className="p-1.5 rounded hover:bg-gray-100"><MoreHorizontal className="w-4 h-4 text-gray-400" /></button>
                    {menuId === item.id && (
                      <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-30">
                        <button className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-600 hover:bg-gray-50"><Eye className="w-3.5 h-3.5" />查看详情</button>
                        <button onClick={() => onNavigate('pipeline')} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#1a365d] hover:bg-[#1a365d]/5"><Workflow className="w-3.5 h-3.5" />发起数据处理</button>
                        <button className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-600 hover:bg-gray-50"><Upload className="w-3.5 h-3.5" />更新文件</button>
                        <button className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-600 hover:bg-gray-50"><Share2 className="w-3.5 h-3.5" />设置共享</button>
                        <button className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50"><Trash2 className="w-3.5 h-3.5" />移至回收站</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="card-base overflow-hidden">
          <table className="w-full">
            <thead><tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="py-2 px-3 text-left"><button onClick={toggleAll}>{selectedIds.size === dataItems.length ? <CheckSquare className="w-4 h-4 text-[#1a365d]" /> : <Square className="w-4 h-4 text-gray-300" />}</button></th>
              {['资产名称', '类型', '大小', '隐私分级', '处理状态', '更新时间', '操作'].map(h => <th key={h} className="text-left text-xs font-semibold text-gray-500 py-2 px-3">{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-2 px-3"><input type="checkbox" checked={selectedIds.has(item.id)} onChange={() => toggleSelect(item.id)} className="accent-[#1a365d]" /></td>
                  <td className="py-2 px-3 text-sm font-medium text-gray-800">{item.name}</td>
                  <td className="py-2 px-3 text-xs text-gray-500">{item.type}</td>
                  <td className="py-2 px-3 text-xs text-gray-500">{item.size}</td>
                  <td className="py-2 px-3"><span className={`badge text-[10px] ${privacyBadge[item.privacy]}`}>{item.privacy}</span></td>
                  <td className="py-2 px-3"><span className={`badge text-[10px] ${processBadge[item.processStatus]}`}>{item.processStatus}</span></td>
                  <td className="py-2 px-3 text-xs text-gray-400">{item.updateTime}</td>
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => onNavigate('pipeline')} className="p-1 rounded hover:bg-gray-100" title="发起处理"><Workflow className="w-3.5 h-3.5 text-[#1a365d]" /></button>
                      <button className="p-1 rounded hover:bg-gray-100" title="共享"><Share2 className="w-3.5 h-3.5 text-gray-400" /></button>
                      <button className="p-1 rounded hover:bg-red-50" title="删除"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
