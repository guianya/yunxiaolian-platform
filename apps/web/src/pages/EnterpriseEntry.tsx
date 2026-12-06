import { useState } from 'react';
import { Search, Filter, CheckCircle, XCircle, Eye, Building2, TrendingUp, UserCheck, Clock } from 'lucide-react';

const enterpriseTypes = ['全部类型', '初创小微企业', '专精特新企业', '拟上市企业', '上市公司'];
const statusTypes = ['全部状态', '待审核', '已通过', '已驳回'];

const enterprises = [
  { id: 1, name: '智云科技有限公司', type: '专精特新', founder: '张明 (2015届计算机)', alumniRelation: '创始人', status: '待审核', date: '2025-07-11', industry: '人工智能', employees: 120, patentCount: 15 },
  { id: 2, name: '新材股份有限公司', type: '上市公司', founder: '李华 (2008届材料)', alumniRelation: '创始人+持股人', status: '已通过', date: '2025-07-10', industry: '新材料', employees: 860, patentCount: 42 },
  { id: 3, name: '智联物联科技有限公司', type: '拟上市', founder: '王芳 (2010届电子)', alumniRelation: '联合创始人', status: '已通过', date: '2025-07-09', industry: '物联网', employees: 350, patentCount: 28 },
  { id: 4, name: '校友金融科技公司', type: '初创小微', founder: '赵强 (2018届经管)', alumniRelation: '创始人', status: '待审核', date: '2025-07-09', industry: '金融科技', employees: 25, patentCount: 3 },
  { id: 5, name: '蓝海数据服务有限公司', type: '专精特新', founder: '陈静 (2012届信管)', alumniRelation: 'CEO', status: '已通过', date: '2025-07-08', industry: '数据服务', employees: 200, patentCount: 19 },
  { id: 6, name: '绿能环保科技有限公司', type: '初创小微', founder: '刘洋 (2019届环境)', alumniRelation: '创始人', status: '已驳回', date: '2025-07-07', industry: '环保科技', employees: 18, patentCount: 1 },
  { id: 7, name: '未来教育科技集团', type: '拟上市', founder: '孙丽 (2005届教育)', alumniRelation: '董事长', status: '已通过', date: '2025-07-06', industry: '在线教育', employees: 520, patentCount: 35 },
  { id: 8, name: '星辰生物医药公司', type: '专精特新', founder: '周杰 (2009届生物)', alumniRelation: '创始人+CTO', status: '待审核', date: '2025-07-05', industry: '生物医药', employees: 180, patentCount: 22 },
];

const stats = [
  { label: '入驻企业总数', value: '1,286', icon: Building2, trend: '+12.5%' },
  { label: '待审核', value: '12', icon: Clock, trend: '+3' },
  { label: '本月新增', value: '86', icon: TrendingUp, trend: '+15.2%' },
  { label: '校友关联率', value: '98.2%', icon: UserCheck, trend: '+0.8%' },
];

export default function EnterpriseEntry() {
  const [typeFilter, setTypeFilter] = useState('全部类型');
  const [statusFilter, setStatusFilter] = useState('全部状态');
  const [searchText, setSearchText] = useState('');
  const [selectedRow, setSelectedRow] = useState<number | null>(null);

  const filtered = enterprises.filter((e) => {
    const matchType = typeFilter === '全部类型' || e.type === typeFilter;
    const matchStatus = statusFilter === '全部状态' || e.status === statusFilter;
    const matchSearch = !searchText || e.name.includes(searchText) || e.founder.includes(searchText);
    return matchType && matchStatus && matchSearch;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case '已通过': return 'badge-success';
      case '待审核': return 'badge-warning';
      case '已驳回': return 'badge-danger';
      default: return 'badge-default';
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case '初创小微': return 'badge-info';
      case '专精特新': return 'badge-success';
      case '拟上市': return 'badge-warning';
      case '上市公司': return 'badge-danger';
      default: return 'badge-default';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-[#1a365d]">企业入驻管理</h1>
        <p className="text-sm text-gray-500 mt-1">管理校友企业的入驻申请、资质审核与分级分类</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#1a365d]/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[#1a365d]" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{s.label}</p>
                  <p className="text-xl font-bold text-[#1a365d]">{s.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="card-base">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索企业名称、校友姓名..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 focus:border-[#1a365d]"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            {enterpriseTypes.map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${typeFilter === t ? 'bg-[#1a365d] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            {statusTypes.map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${statusFilter === s ? 'bg-[#c9a84c] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card-base overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">企业名称</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">企业类型</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">校友关联</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">行业</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">员工数</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">专利数</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">状态</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">申请日期</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr
                key={e.id}
                className={`border-b border-gray-50 table-row-hover transition-colors cursor-pointer ${selectedRow === e.id ? 'bg-blue-50/50' : ''}`}
                onClick={() => setSelectedRow(e.id)}
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#1a365d]/10 flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4 text-[#1a365d]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{e.name}</p>
                      <p className="text-xs text-gray-400">{e.founder}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4"><span className={`badge text-xs ${getTypeBadge(e.type)}`}>{e.type}</span></td>
                <td className="py-3 px-4 text-sm text-gray-600">{e.alumniRelation}</td>
                <td className="py-3 px-4 text-sm text-gray-600">{e.industry}</td>
                <td className="py-3 px-4 text-sm text-gray-600">{e.employees}</td>
                <td className="py-3 px-4 text-sm text-gray-600">{e.patentCount}</td>
                <td className="py-3 px-4"><span className={`badge text-xs ${getStatusBadge(e.status)}`}>{e.status}</span></td>
                <td className="py-3 px-4 text-sm text-gray-500">{e.date}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1.5">
                    <button className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500" title="查看"><Eye className="w-4 h-4" /></button>
                    {e.status === '待审核' && (
                      <>
                        <button className="p-1.5 rounded-md hover:bg-green-50 text-green-600" title="通过"><CheckCircle className="w-4 h-4" /></button>
                        <button className="p-1.5 rounded-md hover:bg-red-50 text-red-500" title="驳回"><XCircle className="w-4 h-4" /></button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Building2 className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p>暂无符合条件的企业</p>
          </div>
        )}
      </div>

      {/* Detail Panel */}
      {selectedRow && (
        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] mb-4">企业详情</h3>
          <div className="grid grid-cols-4 gap-4">
            {(() => {
              const e = enterprises.find((x) => x.id === selectedRow);
              if (!e) return null;
              return (
                <>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1">企业全称</p>
                    <p className="text-sm font-medium">{e.name}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1">校友创始人</p>
                    <p className="text-sm font-medium">{e.founder}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1">关联类型</p>
                    <p className="text-sm font-medium">{e.alumniRelation}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1">审核状态</p>
                    <span className={`badge text-xs ${getStatusBadge(e.status)}`}>{e.status}</span>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
