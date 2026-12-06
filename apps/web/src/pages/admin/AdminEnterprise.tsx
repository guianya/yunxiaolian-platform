import { useState, useEffect } from 'react';
import { entryService } from '@/lib/services';
import { Search, Filter, CheckCircle, XCircle, Eye, Building2, Clock, TrendingUp, UserCheck, AlertTriangle } from 'lucide-react';

const enterpriseTypes = ['全部类型', '初创小微企业', '专精特新企业', '拟上市企业', '上市公司'];
const statusTypes = ['全部状态', '待审核', '已通过', '已驳回'];

const mockEnterprises = [
  { id: 1, name: '智云科技有限公司', type: '专精特新', founder: '张明 (2015届计算机)', relation: '创始人', status: '待审核', date: '2025-07-11', industry: '人工智能', employees: 120, patents: 15, materials: 3 },
  { id: 2, name: '星辰生物医药公司', type: '专精特新', founder: '周杰 (2009届生物)', relation: '创始人+CTO', status: '待审核', date: '2025-07-11', industry: '生物医药', employees: 180, patents: 22, materials: 3 },
  { id: 3, name: '校友金融科技公司', type: '初创小微', founder: '赵强 (2018届经管)', relation: '创始人', status: '待审核', date: '2025-07-10', industry: '金融科技', employees: 25, patents: 3, materials: 2 },
  { id: 4, name: '新材股份有限公司', type: '上市公司', founder: '李华 (2008届材料)', relation: '创始人+持股人', status: '已通过', date: '2025-07-10', industry: '新材料', employees: 860, patents: 42, materials: 4 },
  { id: 5, name: '智联物联科技有限公司', type: '拟上市', founder: '王芳 (2010届电子)', relation: '联合创始人', status: '已通过', date: '2025-07-09', industry: '物联网', employees: 350, patents: 28, materials: 3 },
  { id: 6, name: '蓝海数据服务有限公司', type: '专精特新', founder: '陈静 (2012届信管)', relation: 'CEO', status: '已通过', date: '2025-07-08', industry: '数据服务', employees: 200, patents: 19, materials: 3 },
  { id: 7, name: '绿能环保科技有限公司', type: '初创小微', founder: '刘洋 (2019届环境)', relation: '创始人', status: '已驳回', date: '2025-07-07', industry: '环保科技', employees: 18, patents: 1, materials: 1 },
  { id: 8, name: '未来教育科技集团', type: '拟上市', founder: '孙丽 (2005届教育)', relation: '董事长', status: '已通过', date: '2025-07-06', industry: '在线教育', employees: 520, patents: 35, materials: 4 },
];

const stats = [
  { label: '入驻企业总数', value: '1,286', icon: Building2 },
  { label: '待审核', value: '3', icon: Clock, alert: true },
  { label: '本月新增', value: '86', icon: TrendingUp },
  { label: '校友关联率', value: '98.2%', icon: UserCheck },
];

export default function AdminEnterprise() {
  const [typeFilter, setTypeFilter] = useState('全部类型');
  const [statusFilter, setStatusFilter] = useState('全部状态');
  const [searchText, setSearchText] = useState('');
  const [detailId, setDetailId] = useState<number | null>(null);
  const [enterprises, setEnterprises] = useState(mockEnterprises);

  const statusMap: Record<string, string> = { reviewing: '待审核', approved: '已通过', rejected: '已驳回' };
  const reload = () => {
    entryService.enterprises('all').then((rows: any[]) => {
      setEnterprises(rows.map((e: any) => ({
        id: e.id, name: e.name, type: e.typeTag || '初创小微',
        founder: `${e.contactPerson || '-'}（${e.alumniYear || ''}${e.alumniMajor || ''}）`,
        relation: '创始人', status: statusMap[e.status] || e.status, date: e.createdAt,
        industry: e.industry, employees: e.scale || '-', patents: 0, materials: 0,
      })));
    }).catch(() => {});
  };
  useEffect(() => { reload(); }, []);

  const reviewEnterprise = (id: number, approve: boolean) => {
    entryService.review(id, approve, approve ? '' : '资质材料不完整，请补充后重新提交')
      .then(() => reload()).catch(() => {});
  };

  const filtered = enterprises.filter((e) => {
    const matchType = typeFilter === '全部类型' || e.type === typeFilter;
    const matchStatus = statusFilter === '全部状态' || e.status === statusFilter;
    const matchSearch = !searchText || e.name.includes(searchText) || e.founder.includes(searchText);
    return matchType && matchStatus && matchSearch;
  });

  const getStatusBadge = (s: string) => s === '已通过' ? 'badge-success' : s === '待审核' ? 'badge-warning' : 'badge-danger';
  const getTypeBadge = (t: string) => t === '初创小微' ? 'badge-info' : t === '专精特新' ? 'badge-success' : t === '拟上市' ? 'badge-warning' : 'badge-danger';
  const detail = enterprises.find((e) => e.id === detailId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1a365d]">入驻审核</h1>
          <p className="text-sm text-gray-500 mt-1">审核校友企业入驻申请，核验资质与校友关联关系</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="stat-card">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.alert ? 'bg-red-100' : 'bg-[#1a365d]/10'}`}>
                  <Icon className={`w-5 h-5 ${s.alert ? 'text-red-600' : 'text-[#1a365d]'}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{s.label}</p>
                  <p className={`text-xl font-bold ${s.alert ? 'text-red-600' : 'text-[#1a365d]'}`}>{s.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card-base">
        <div className="flex items-center gap-4 flex-wrap mb-4">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="搜索企业名称、校友姓名..." value={searchText} onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            {enterpriseTypes.map((t) => (
              <button key={t} onClick={() => setTypeFilter(t)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${typeFilter === t ? 'bg-[#1a365d] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{t}</button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            {statusTypes.map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${statusFilter === s ? 'bg-[#c9a84c] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{s}</button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['企业名称', '类型', '校友关联', '行业', '员工', '专利', '状态', '日期', '操作'].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id} className="border-b border-gray-50 table-row-hover">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-[#1a365d]/10 flex items-center justify-center shrink-0"><Building2 className="w-4 h-4 text-[#1a365d]" /></div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{e.name}</p>
                        <p className="text-xs text-gray-400">{e.founder}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3"><span className={`badge text-xs ${getTypeBadge(e.type)}`}>{e.type}</span></td>
                  <td className="py-3 px-3 text-sm text-gray-600">{e.relation}</td>
                  <td className="py-3 px-3 text-sm text-gray-600">{e.industry}</td>
                  <td className="py-3 px-3 text-sm text-gray-600">{e.employees}</td>
                  <td className="py-3 px-3 text-sm text-gray-600">{e.patents}</td>
                  <td className="py-3 px-3"><span className={`badge text-xs ${getStatusBadge(e.status)}`}>{e.status}</span></td>
                  <td className="py-3 px-3 text-sm text-gray-500">{e.date}</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setDetailId(detailId === e.id ? null : e.id)} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500" title="查看"><Eye className="w-4 h-4" /></button>
                      {e.status === '待审核' && (
                        <>
                          <button onClick={() => reviewEnterprise(e.id, true)} className="p-1.5 rounded-md hover:bg-green-50 text-green-600" title="通过"><CheckCircle className="w-4 h-4" /></button>
                          <button onClick={() => reviewEnterprise(e.id, false)} className="p-1.5 rounded-md hover:bg-red-50 text-red-500" title="驳回"><XCircle className="w-4 h-4" /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Panel */}
      {detail && (
        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[#1a365d]">审核详情 · {detail.name}</h3>
            {detail.status === '待审核' && (
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-xs text-amber-600"><AlertTriangle className="w-3.5 h-3.5" /> 待审核</span>
                <button onClick={() => reviewEnterprise(detail.id, true)} className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 flex items-center gap-1.5"><CheckCircle className="w-4 h-4" /> 通过</button>
                <button onClick={() => reviewEnterprise(detail.id, false)} className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 flex items-center gap-1.5"><XCircle className="w-4 h-4" /> 驳回</button>
              </div>
            )}
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-lg p-4"><p className="text-xs text-gray-500 mb-1">企业全称</p><p className="text-sm font-medium">{detail.name}</p></div>
            <div className="bg-gray-50 rounded-lg p-4"><p className="text-xs text-gray-500 mb-1">校友创始人</p><p className="text-sm font-medium">{detail.founder}</p></div>
            <div className="bg-gray-50 rounded-lg p-4"><p className="text-xs text-gray-500 mb-1">关联类型</p><p className="text-sm font-medium">{detail.relation}</p></div>
            <div className="bg-gray-50 rounded-lg p-4"><p className="text-xs text-gray-500 mb-1">审核状态</p><span className={`badge text-xs ${getStatusBadge(detail.status)}`}>{detail.status}</span></div>
            <div className="bg-gray-50 rounded-lg p-4"><p className="text-xs text-gray-500 mb-1">所属行业</p><p className="text-sm font-medium">{detail.industry}</p></div>
            <div className="bg-gray-50 rounded-lg p-4"><p className="text-xs text-gray-500 mb-1">员工人数</p><p className="text-sm font-medium">{detail.employees}</p></div>
            <div className="bg-gray-50 rounded-lg p-4"><p className="text-xs text-gray-500 mb-1">专利数量</p><p className="text-sm font-medium">{detail.patents}</p></div>
            <div className="bg-gray-50 rounded-lg p-4"><p className="text-xs text-gray-500 mb-1">资质材料</p><p className="text-sm font-medium">{detail.materials} 份</p></div>
          </div>
        </div>
      )}
    </div>
  );
}
