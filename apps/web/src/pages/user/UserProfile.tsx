import { useState, useEffect } from 'react';
import {
  User, Building2, Handshake, Mail, Phone, GraduationCap, Calendar, MapPin,
  Edit3, ShieldCheck, Clock, BookOpen, AlertTriangle, CheckCircle, XCircle,
  Lock, Info, ArrowRight, FileText, Clock3, BadgeCheck, Ban
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// ═══════════════════════════════════════════════════════════════════
//  根据入驻状态匹配的用户数据
// ═══════════════════════════════════════════════════════════════════

const userDataMap = {
  // ── 未入驻 ──
  none: {
    name: '李华',
    email: 'lihua@alumni.edu.cn',
    phone: '139****1234',
    studentId: '2018020345',
    graduationYear: '2018',
    department: '经济管理学院',
    major: '金融学',
    currentRole: '校友',
    company: '-',
    location: '上海市浦东新区',
    joinDate: '2025-07-12',
    certStatus: '未入驻' as const,
    certBadge: 'badge-draft' as const,
    certIcon: Lock as typeof Lock,
    certColor: '#6b7280',
    certDesc: '尚未提交企业入驻申请',
  },
  // ── 审核中 ──
  reviewing: {
    name: '王芳',
    email: 'wangfang@alumni.edu.cn',
    phone: '137****9876',
    studentId: '2016030789',
    graduationYear: '2016',
    department: '电子信息学院',
    major: '通信工程',
    currentRole: '创始人',
    company: '蓝海数据服务有限公司',
    location: '深圳市南山区',
    joinDate: '2025-07-10',
    certStatus: '审核中' as const,
    certBadge: 'badge-warning' as const,
    certIcon: Clock3 as typeof Clock3,
    certColor: '#c9a84c',
    certDesc: '企业入驻申请审核中（1-3个工作日）',
  },
  // ── 已通过 ──
  approved: {
    name: '张明',
    email: 'zhangming@zhiyun.com',
    phone: '138****5678',
    studentId: '2015010456',
    graduationYear: '2015',
    department: '计算机学院',
    major: '计算机科学与技术',
    currentRole: '创始人 & CEO',
    company: '智云科技有限公司',
    location: '北京市海淀区',
    joinDate: '2025-03-15',
    certStatus: '已认证' as const,
    certBadge: 'badge-success' as const,
    certIcon: ShieldCheck as typeof ShieldCheck,
    certColor: '#16a34a',
    certDesc: '校友企业认证已通过',
  },
};

// 根据状态返回统计数据
function getMyStats(status: 'none' | 'reviewing' | 'approved') {
  const base = [
    { label: '入驻企业', value: status === 'approved' ? '2' : status === 'reviewing' ? '1(审核中)' : '0', icon: Building2 },
    { label: '发布需求', value: status === 'approved' ? '5' : '0', icon: Handshake },
    { label: '撮合成功', value: status === 'approved' ? '3' : '0', icon: ShieldCheck },
    { label: '在线时长', value: '128h', icon: Clock },
  ];
  return base;
}

// 根据状态返回操作记录
function getActivities(status: 'none' | 'reviewing' | 'approved') {
  if (status === 'none') {
    return [
      { id: 1, action: '注册了校友平台账号', time: '2025-07-12 09:30', type: '注册' },
      { id: 2, action: '完善了个人资料信息', time: '2025-07-12 10:15', type: '更新' },
      { id: 3, action: '浏览了供需撮合页面', time: '2025-07-12 11:00', type: '浏览' },
    ];
  }
  if (status === 'reviewing') {
    return [
      { id: 1, action: '提交了蓝海数据入驻申请', time: '2025-07-12 14:30', type: '入驻' },
      { id: 2, action: '上传了营业执照和校友关系证明', time: '2025-07-12 14:25', type: '入驻' },
      { id: 3, action: '完善了个人资料信息', time: '2025-07-10 16:45', type: '更新' },
      { id: 4, action: '注册了平台账号', time: '2025-07-10 11:00', type: '注册' },
    ];
  }
  return [
    { id: 1, action: '提交了蓝海数据入驻申请', time: '2025-07-12 14:30', type: '入驻' },
    { id: 2, action: '发布了"AI视觉算法合作"需求', time: '2025-07-11 10:15', type: '需求' },
    { id: 3, action: '与计算机学院AI实验室达成合作意向', time: '2025-07-10 16:45', type: '撮合' },
    { id: 4, action: '更新了企业主页信息', time: '2025-07-09 09:20', type: '更新' },
    { id: 5, action: '注册了平台账号', time: '2025-03-15 11:00', type: '注册' },
  ];
}

// ═══════════════════════════════════════════════════════════════════
//  Main Component
// ═══════════════════════════════════════════════════════════════════

export default function UserProfile() {
  const navigate = useNavigate();

  // Read status from localStorage (set at login)
  const [enterpriseStatus, setEnterpriseStatus] = useState<'none' | 'reviewing' | 'approved'>(() => {
    return (localStorage.getItem('enterpriseStatus') as 'none' | 'reviewing' | 'approved') || 'approved';
  });

  // Re-read on mount (in case user navigated from another page)
  useEffect(() => {
    const status = localStorage.getItem('enterpriseStatus') as 'none' | 'reviewing' | 'approved';
    if (status) setEnterpriseStatus(status);
  }, []);

  const user = userDataMap[enterpriseStatus];
  const myStats = getMyStats(enterpriseStatus);
  const activities = getActivities(enterpriseStatus);
  const CertIcon = user.certIcon;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#1a365d]">个人中心</h1>
        <p className="text-sm text-gray-500 mt-1">管理个人信息、查看操作记录</p>
      </div>

      {/* ── Profile Header ── */}
      <div className="card-base relative overflow-hidden">
        {/* Status banner for non-approved */}
        {enterpriseStatus !== 'approved' && (
          <div className={`px-6 py-2.5 ${enterpriseStatus === 'reviewing' ? 'bg-amber-50' : 'bg-gray-50'} flex items-center gap-2`}>
            {enterpriseStatus === 'reviewing' ? (
              <>
                <Clock3 className="w-4 h-4 text-amber-500 shrink-0" />
                <p className="text-xs text-amber-700">
                  您的企业入驻申请正在审核中（1-3个工作日），审核通过后将解锁全部平台功能
                </p>
              </>
            ) : (
              <>
                <Info className="w-4 h-4 text-gray-400 shrink-0" />
                <p className="text-xs text-gray-500">
                  您尚未提交企业入驻申请，入驻审核通过后可使用供需撮合、数据管理等全部功能
                </p>
                <button
                  onClick={() => navigate('/user/enterprise')}
                  className="ml-auto text-xs font-medium text-[#1a365d] hover:underline flex items-center gap-0.5"
                >
                  前往入驻 <ArrowRight className="w-3 h-3" />
                </button>
              </>
            )}
          </div>
        )}

        <div className="p-6">
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center shrink-0" style={{
              background: enterpriseStatus === 'approved' ? '#1a365d' : enterpriseStatus === 'reviewing' ? '#c9a84c' : '#9ca3af'
            }}>
              <User className="w-10 h-10 text-white" />
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-xl font-bold text-gray-800">{user.name}</h2>
                <span className={`badge text-xs flex items-center gap-1 ${user.certBadge}`}>
                  <CertIcon className="w-3 h-3" /> {user.certStatus}
                </span>
                {enterpriseStatus === 'approved' && (
                  <span className="badge badge-success text-[10px] flex items-center gap-1">
                    <BadgeCheck className="w-3 h-3" /> 高级校友企业认证
                  </span>
                )}
              </div>

              <p className="text-sm text-gray-500 mb-3">
                {user.studentId} · {user.department} · {user.graduationYear}届
                {enterpriseStatus === 'approved' && (
                  <span className="ml-2">· {user.currentRole} · {user.company}</span>
                )}
                {enterpriseStatus === 'reviewing' && (
                  <span className="ml-2">· 创始人 · {user.company}</span>
                )}
              </p>

              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {user.email}</span>
                <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {user.phone}</span>
                <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {user.location}</span>
              </div>
            </div>

            <button className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <Edit3 className="w-4 h-4" /> 编辑资料
            </button>
          </div>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-4 gap-4">
        {myStats.map((s) => {
          const Icon = s.icon;
          const isLocked = (enterpriseStatus !== 'approved' && (s.label === '发布需求' || s.label === '撮合成功'));
          return (
            <div key={s.label} className={`stat-card ${isLocked ? 'opacity-50' : ''}`}>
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

      {/* ── Detail Info + Activity + Enterprise Status ── */}
      <div className="grid grid-cols-2 gap-4">
        {/* Detail Info */}
        <div className="card-base">
          <h3 className="font-semibold text-[#1a365d] mb-4">详细信息</h3>
          <div className="space-y-4">
            {[
              { label: '学号', value: user.studentId, icon: GraduationCap },
              { label: '院系', value: user.department, icon: Building2 },
              { label: '专业', value: user.major, icon: BookOpen },
              { label: '毕业年份', value: user.graduationYear, icon: Calendar },
              { label: '当前职务', value: user.currentRole, icon: User },
              ...(enterpriseStatus !== 'none' ? [{ label: '所属企业', value: user.company, icon: Building2 }] : []),
              { label: '加入时间', value: user.joinDate, icon: Clock },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-400">{item.label}</p>
                    <p className="text-sm text-gray-800">{item.value}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Activity + Enterprise Status */}
        <div className="space-y-4">
          {/* Enterprise Status Card */}
          <div className="card-base">
            <h3 className="font-semibold text-[#1a365d] mb-4">企业入驻状态</h3>
            {enterpriseStatus === 'none' && (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                    <Ban className="w-5 h-5 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">尚未提交入驻申请</p>
                    <p className="text-xs text-gray-400 mt-0.5">完成入驻后可解锁全部平台功能</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/user/enterprise')}
                  className="w-full btn-primary text-sm flex items-center justify-center gap-1.5 py-2.5"
                >
                  <Building2 className="w-4 h-4" /> 立即申请企业入驻
                </button>
                <div className="flex items-start gap-2 p-2 bg-blue-50 rounded-lg">
                  <Info className="w-3.5 h-3.5 text-blue-400 mt-0.5 shrink-0" />
                  <p className="text-[10px] text-blue-600">入驻条件：本校校友创办或担任核心管理岗位的企业</p>
                </div>
              </div>
            )}
            {enterpriseStatus === 'reviewing' && (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg border border-amber-100">
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                    <Clock3 className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">审核中 · 蓝海数据服务有限公司</p>
                    <p className="text-xs text-gray-400 mt-0.5">初审中，预计1-3个工作日完成</p>
                  </div>
                </div>
                {/* Progress steps */}
                <div className="space-y-2">
                  {[
                    { label: '提交申请', done: true },
                    { label: '材料初审', done: true },
                    { label: '资质复核', done: false },
                    { label: '认证完成', done: false },
                  ].map((step, idx) => (
                    <div key={step.label} className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                        step.done ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'
                      }`}>
                        {step.done ? <CheckCircle className="w-3 h-3" /> : idx + 1}
                      </div>
                      <span className={`text-xs ${step.done ? 'text-gray-700' : 'text-gray-400'}`}>{step.label}</span>
                      {step.done && <span className="text-[10px] text-green-500 ml-auto">已完成</span>}
                      {!step.done && idx === 2 && <span className="text-[10px] text-amber-500 ml-auto">进行中</span>}
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => navigate('/user/enterprise')}
                  className="w-full text-sm text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-4 h-4" /> 查看申请详情
                </button>
              </div>
            )}
            {enterpriseStatus === 'approved' && (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">智云科技有限公司 · 已认证</p>
                    <p className="text-xs text-green-600 mt-0.5">高级校友企业认证 · 有效期至 2028-07-10</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 bg-gray-50 rounded-lg text-center">
                    <p className="text-xs text-gray-400">企业类型</p>
                    <p className="text-sm font-medium text-gray-700">专精特新</p>
                  </div>
                  <div className="p-2 bg-gray-50 rounded-lg text-center">
                    <p className="text-xs text-gray-400">年审状态</p>
                    <p className="text-sm font-medium text-green-600">已通过</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/user/enterprise')}
                  className="w-full text-sm text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <Building2 className="w-4 h-4" /> 管理企业信息
                </button>
              </div>
            )}
          </div>

          {/* Activity Log */}
          <div className="card-base">
            <h3 className="font-semibold text-[#1a365d] mb-4">操作记录</h3>
            <div className="space-y-3">
              {activities.map((a) => (
                <div key={a.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    a.type === '入驻' ? 'bg-blue-500' :
                    a.type === '需求' ? 'bg-[#c9a84c]' :
                    a.type === '撮合' ? 'bg-green-500' :
                    a.type === '浏览' ? 'bg-gray-400' :
                    'bg-gray-400'
                  }`}></div>
                  <div>
                    <p className="text-sm text-gray-700">{a.action}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
