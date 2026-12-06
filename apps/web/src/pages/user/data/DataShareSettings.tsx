import { useState } from 'react';
import { Share2, X, Plus, Edit3, Ban, Clock, Eye, Download, Workflow, CheckCircle } from 'lucide-react';

const mySharedItems = [
  { id: 1, asset: '企业人才需求数据集2025', receiver: '计算机学院', perm: '仅浏览', start: '2025-07-10', expiry: '2025-12-31', status: '生效中' },
  { id: 2, asset: 'AI算法能力接口文档', receiver: '电子信息学院', perm: '可下载', start: '2025-07-09', expiry: '2025-09-30', status: '生效中' },
  { id: 3, asset: '校友人才技能图谱', receiver: '蓝海数据服务', perm: '允许二次加工', start: '2025-07-03', expiry: '2025-08-15', status: '即将到期' },
];

const permOptions = ['仅浏览', '可下载', '允许二次加工'];

export default function DataShareSettings() {
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <div className="space-y-4">
      {/* Compliance Warning */}
      <div className="flex items-start gap-2 p-3 bg-red-50 rounded-lg border border-red-100">
        <Ban className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
        <p className="text-xs text-red-700">涉密资产禁止对外共享。新增共享时涉密数据自动置灰拦截。</p>
      </div>

      {/* Add Share Button */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">共 <span className="font-semibold text-[#1a365d]">{mySharedItems.length}</span> 条共享记录</p>
        <button onClick={() => setShowAddModal(true)} className="btn-primary text-sm flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> 新增共享
        </button>
      </div>

      {/* Shared List */}
      <div className="card-base overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              {['共享资产', '接收方', '开放权限', '生效时间', '到期时间', '状态', '操作'].map(h => (
                <th key={h} className="text-left text-xs font-semibold text-gray-500 py-3 px-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mySharedItems.map(item => (
              <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="py-3 px-3 text-sm font-medium text-gray-800">{item.asset}</td>
                <td className="py-3 px-3 text-xs text-gray-500">{item.receiver}</td>
                <td className="py-3 px-3">
                  <span className={`badge text-[10px] ${item.perm === '仅浏览' ? 'badge-draft' : item.perm === '可下载' ? 'badge-info' : 'badge-success'}`}>{item.perm}</span>
                </td>
                <td className="py-3 px-3 text-xs text-gray-500">{item.start}</td>
                <td className="py-3 px-3 text-xs text-gray-500">{item.expiry}</td>
                <td className="py-3 px-3">
                  <span className={`badge text-[10px] ${item.status === '生效中' ? 'badge-success' : 'badge-warning'}`}>{item.status}</span>
                </td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-1">
                    <button className="p-1.5 rounded-lg hover:bg-gray-100" title="修改权限"><Edit3 className="w-3.5 h-3.5 text-gray-500" /></button>
                    <button className="p-1.5 rounded-lg hover:bg-gray-100" title="延长有效期"><Clock className="w-3.5 h-3.5 text-gray-500" /></button>
                    <button className="p-1.5 rounded-lg hover:bg-red-50" title="终止共享"><X className="w-3.5 h-3.5 text-red-400" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Share Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowAddModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[500px]" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-[#1a365d]">新增共享</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">选择自有资产</label>
                <select className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                  <option>企业人才需求数据集2025（公开）</option>
                  <option>AI算法能力接口文档（内部）</option>
                  <option>校友人才技能图谱（内部）</option>
                  <option disabled>技术研发投入分析模型（涉密 - 不可共享）</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">选择接收方</label>
                <select className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                  <option>计算机学院</option>
                  <option>电子信息学院</option>
                  <option>经济管理学院</option>
                  <option>蓝海数据服务（校友企业）</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">开放权限</label>
                <div className="flex items-center gap-3">
                  {permOptions.map(p => (
                    <label key={p} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 cursor-pointer hover:border-[#1a365d]/30">
                      <input type="radio" name="perm" defaultChecked={p === '仅浏览'} />
                      <span className="text-xs">{p}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">有效期至</label>
                <input type="date" defaultValue="2025-12-31" className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={() => setShowAddModal(false)} className="btn-primary text-sm flex items-center gap-1.5"><CheckCircle className="w-4 h-4" /> 确认共享</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
