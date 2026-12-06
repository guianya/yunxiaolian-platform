import { Trash2, RotateCcw, Clock, AlertTriangle, Database, Zap, FileText, BarChart3 } from 'lucide-react';

const recycledItems = [
  { id: 1, name: '旧版人才需求数据集2024', type: '数据集', size: '3.2 MB', deletedAt: '2025-07-08', origin: '我的数据列表', expiryDays: 22, icon: Database },
  { id: 2, name: '临时清洗中间文件', type: '临时文件', size: '156 KB', deletedAt: '2025-07-10', origin: '数据处理任务', expiryDays: 20, icon: Zap },
  { id: 3, name: '过期合作报告Q1', type: '报告', size: '8.1 MB', deletedAt: '2025-07-05', origin: '我的数据列表', expiryDays: 19, icon: FileText },
];

export default function DataRecycle() {
  return (
    <div className="space-y-4">
      {/* Warning Banner */}
      <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg border border-amber-100">
        <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
        <div>
          <p className="text-xs text-amber-700 font-medium">回收站资产保留 30 天后自动永久清除</p>
          <p className="text-[10px] text-amber-600 mt-0.5">涉密文件删除后立即销毁，不可恢复。回收站资产无法发起数据处理。</p>
        </div>
      </div>

      {/* Recycled List */}
      <div className="card-base">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              {['资产名称', '类型', '删除时间', '原始归属', '剩余保留', '操作'].map(h => (
                <th key={h} className="text-left text-xs font-semibold text-gray-500 py-3 px-4">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recycledItems.map(item => {
              const Icon = item.icon;
              return (
                <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-gray-500" />
                      </div>
                      <span className="text-sm text-gray-700">{item.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-500">{item.type} · {item.size}</td>
                  <td className="py-3 px-4 text-xs text-gray-500">{item.deletedAt}</td>
                  <td className="py-3 px-4 text-xs text-gray-500">{item.origin}</td>
                  <td className="py-3 px-4">
                    <span className="flex items-center gap-1 text-xs text-amber-600">
                      <Clock className="w-3 h-3" />{item.expiryDays} 天
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <button className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10">
                        <RotateCcw className="w-3 h-3" /> 恢复
                      </button>
                      <button className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100">
                        <Trash2 className="w-3 h-3" /> 永久删除
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
