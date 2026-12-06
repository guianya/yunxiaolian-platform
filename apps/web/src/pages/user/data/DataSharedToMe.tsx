import { Download, Eye, Workflow, Clock, Database, FileText, Zap, Ban } from 'lucide-react';

const sharedItems = [
  { id: 1, name: '高校科研成果数据集2025', sharer: '计算机学院AI实验室', sharerType: '高校院系', type: '数据集', size: '15.6 MB', permission: '仅浏览' as const, expiry: '2025-12-31', icon: Database },
  { id: 2, name: '专利技术分析报告', sharer: '蓝海数据服务', sharerType: '校友企业', type: '报告', size: '8.3 MB', permission: '可下载' as const, expiry: '2025-09-30', icon: FileText },
  { id: 3, name: '行业人才流动模型', sharer: '经济管理学院', sharerType: '高校院系', type: '模型', size: '22.1 MB', permission: '允许二次加工' as const, expiry: '2025-11-30', icon: Zap },
];

const permBadge: Record<string, string> = {
  '仅浏览': 'badge-draft',
  '可下载': 'badge-info',
  '允许二次加工': 'badge-success',
};

export default function DataSharedToMe() {
  return (
    <div className="space-y-4">
      {/* Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"><option>全部共享方</option><option>高校院系</option><option>校友企业</option></select>
        <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"><option>全部类型</option><option>数据集</option><option>报告</option><option>模型</option></select>
        <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"><option>全部权限</option><option>仅浏览</option><option>可下载</option><option>允许二次加工</option></select>
      </div>

      {/* Shared List */}
      <div className="space-y-3">
        {sharedItems.map(item => {
          const Icon = item.icon;
          const canProcess = item.permission === '允许二次加工';
          const canDownload = item.permission === '可下载' || item.permission === '允许二次加工';
          return (
            <div key={item.id} className="card-base hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#1a365d]/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#1a365d]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-gray-800">{item.name}</h4>
                    <span className="badge badge-default text-[10px]">{item.type}</span>
                    <span className={`badge text-[10px] ${permBadge[item.permission]}`}>{item.permission}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                    <span>{item.sharer}</span>
                    <span>{item.size}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />有效期至 {item.expiry}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10">
                    <Eye className="w-3.5 h-3.5" /> 查看
                  </button>
                  {canDownload && (
                    <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#16a34a] bg-green-50 hover:bg-green-100">
                      <Download className="w-3.5 h-3.5" /> 下载
                    </button>
                  )}
                  {canProcess ? (
                    <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#c9a84c] bg-amber-50 hover:bg-amber-100">
                      <Workflow className="w-3.5 h-3.5" /> 处理
                    </button>
                  ) : (
                    <button disabled className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-400 bg-gray-50 cursor-not-allowed" title="仅浏览权限，不可处理">
                      <Ban className="w-3.5 h-3.5" /> 处理
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
