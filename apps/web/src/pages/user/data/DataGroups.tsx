import { useState } from 'react';
import { Users, UserPlus, Eye, Upload, Workflow, Clock, Plus, X, CheckCircle, Database, FileText, Zap, ChevronRight, Settings } from 'lucide-react';

const myGroups = [
  { id: 1, name: '校企AI联合研发课题组', role: '群主', members: 8, dataCount: 12, taskCount: 3, icon: '🔬' },
  { id: 2, name: '物联网技术攻关项目组', role: '成员', members: 5, dataCount: 6, taskCount: 1, icon: '🌐' },
  { id: 3, name: '校友人才共享数据分析组', role: '成员', members: 12, dataCount: 20, taskCount: 5, icon: '📊' },
];

const groupDataPool = [
  { id: 1, name: '联合研发数据集v3.2', type: '数据集', size: '45.2 MB', uploader: '王教授（计算机学院）', time: '2025-07-10', icon: Database },
  { id: 2, name: '实验结果汇总报告', type: '报告', size: '12.8 MB', uploader: '李明（蓝海数据）', time: '2025-07-09', icon: FileText },
  { id: 3, name: '算法模型checkpoint', type: '模型', size: '128.5 MB', uploader: '张明（智云科技）', time: '2025-07-08', icon: Zap },
];

const groupTasks = [
  { id: 1, name: '数据清洗标准化流程', status: '运行中', progress: 65, operator: '系统' },
  { id: 2, name: '特征工程处理', status: '执行成功', progress: 100, operator: '王教授' },
  { id: 3, name: '模型训练任务', status: '待调度', progress: 0, operator: '-' },
];

const memberRoles = ['浏览', '上传', '数据加工'];

export default function DataGroups() {
  const [activeGroup, setActiveGroup] = useState<number | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Group list view
  if (!activeGroup) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">我参与的群组 <span className="font-semibold text-[#1a365d]">{myGroups.length}</span> 个</p>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary text-sm flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> 创建群组
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {myGroups.map(g => (
            <button
              key={g.id}
              onClick={() => setActiveGroup(g.id)}
              className="card-base hover:shadow-md transition-shadow text-left group"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-2xl">{g.icon}</span>
                <span className={`badge text-[10px] ${g.role === '群主' ? 'badge-success' : 'badge-info'}`}>{g.role}</span>
              </div>
              <h4 className="text-sm font-semibold text-gray-800 group-hover:text-[#1a365d]">{g.name}</h4>
              <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                <span className="flex items-center gap-1"><Users className="w-3 h-3" />{g.members}人</span>
                <span className="flex items-center gap-1"><Database className="w-3 h-3" />{g.dataCount}个</span>
                <span className="flex items-center gap-1"><Workflow className="w-3 h-3" />{g.taskCount}任务</span>
              </div>
              <div className="flex items-center gap-1 mt-3 text-xs text-[#1a365d]">
                进入群组 <ChevronRight className="w-3 h-3" />
              </div>
            </button>
          ))}
        </div>

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowCreateModal(false)}>
            <div className="bg-white rounded-2xl shadow-xl w-[460px]" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-[#1a365d]">创建课题群组</h3>
                <button onClick={() => setShowCreateModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">群组名称</label>
                  <input type="text" placeholder="如：校企AI联合研发课题组" className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">课题描述</label>
                  <textarea placeholder="简要描述课题目标和协作内容" rows={3} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">邀请成员</label>
                  <select className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                    <option>从合作企业/院系中选择...</option>
                    <option>计算机学院 AI实验室</option>
                    <option>蓝海数据服务有限公司</option>
                    <option>经济管理学院</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100">
                <button onClick={() => setShowCreateModal(false)} className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
                <button onClick={() => setShowCreateModal(false)} className="btn-primary text-sm"><CheckCircle className="w-4 h-4 inline mr-1" /> 创建</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Group detail view
  const group = myGroups.find(g => g.id === activeGroup);
  if (!group) return null;

  return (
    <div className="space-y-4">
      {/* Group Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => setActiveGroup(null)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
            <ChevronRight className="w-4 h-4 rotate-180" />
          </button>
          <div>
            <h3 className="text-lg font-semibold text-[#1a365d]">{group.icon} {group.name}</h3>
            <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400">
              <span className="flex items-center gap-1"><Users className="w-3 h-3" />{group.members}人</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />创建于2025-06-15</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 flex items-center gap-1">
            <UserPlus className="w-3.5 h-3.5" /> 邀请成员
          </button>
          <button className="p-1.5 rounded-lg hover:bg-gray-100">
            <Settings className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Data Pool */}
      <div className="card-base">
        <h4 className="text-sm font-semibold text-[#1a365d] mb-3">群组共享数据池</h4>
        <div className="space-y-2">
          {groupDataPool.map(d => {
            const Icon = d.icon;
            return (
              <div key={d.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1a365d]/10 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#1a365d]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{d.name}</p>
                    <p className="text-xs text-gray-400">{d.type} · {d.size} · 上传者：{d.uploader}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400">{d.time}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tasks */}
      <div className="card-base">
        <h4 className="text-sm font-semibold text-[#1a365d] mb-3">群组数据处理任务</h4>
        <div className="space-y-2">
          {groupTasks.map(t => (
            <div key={t.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Workflow className="w-4 h-4 text-[#1a365d]" />
                <div>
                  <p className="text-sm text-gray-700">{t.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`badge text-[10px] ${t.status === '运行中' ? 'badge-info' : t.status === '执行成功' ? 'badge-success' : 'badge-draft'}`}>{t.status}</span>
                    <span className="text-xs text-gray-400">执行人：{t.operator}</span>
                  </div>
                </div>
              </div>
              <div className="w-24">
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-[#1a365d]" style={{ width: `${t.progress}%` }} />
                </div>
                <p className="text-[10px] text-gray-400 mt-0.5 text-right">{t.progress}%</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Member Permissions */}
      <div className="card-base">
        <h4 className="text-sm font-semibold text-[#1a365d] mb-3">成员权限管理</h4>
        <table className="w-full">
          <thead><tr className="border-b border-gray-100"><th className="text-left text-xs font-semibold text-gray-500 py-2 px-3">成员</th><th className="text-left text-xs font-semibold text-gray-500 py-2 px-3">角色</th>{memberRoles.map(r => <th key={r} className="text-left text-xs font-semibold text-gray-500 py-2 px-3">{r}</th>)}</tr></thead>
          <tbody>
            {[
              { name: '张明（智云科技）', role: '群主', perms: [true, true, true] },
              { name: '王教授（计算机学院）', role: '成员', perms: [true, true, true] },
              { name: '李明（蓝海数据）', role: '成员', perms: [true, false, false] },
              { name: '赵同学（经济管理学院）', role: '成员', perms: [true, false, false] },
            ].map((m, idx) => (
              <tr key={idx} className="border-b border-gray-50">
                <td className="py-2 px-3 text-sm text-gray-700">{m.name}</td>
                <td className="py-2 px-3"><span className={`badge text-[10px] ${m.role === '群主' ? 'badge-success' : 'badge-info'}`}>{m.role}</span></td>
                {m.perms.map((p, i) => (
                  <td key={i} className="py-2 px-3">
                    {p ? <CheckCircle className="w-4 h-4 text-green-500" /> : <span className="text-gray-300">-</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
