import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Handshake, User, Landmark,
  Bell, LogOut, Lock, X, AlertTriangle, Info, MessageSquare,
  FileText, GraduationCap,
  Users, Database
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { ToastContainer } from '@/components/ModalUtils';

const navItems = [
  { path: '/school/dashboard', icon: LayoutDashboard, label: '首页' },
  { path: '/school/institution', icon: GraduationCap, label: '职能机构' },
  { path: '/school/career', icon: Users, label: '实习就业' },
  { path: '/school/content', icon: FileText, label: '内容发布' },
  { path: '/school/enterprise', icon: Building2, label: '院系入驻' },
  { path: '/school/match', icon: Handshake, label: '供需撮合' },
  { path: '/school/dataasset', icon: Database, label: '数据资产' },
  { path: '/school/messages', icon: MessageSquare, label: '消息中心' },
  { path: '/school/profile', icon: User, label: '个人中心' },
];

const enterpriseRequiredPaths = ['/school/match'];

export default function SchoolLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [showNavBlockModal, setShowNavBlockModal] = useState(false);
  const [blockTarget, setBlockTarget] = useState('');

  const [enterpriseStatus, setEnterpriseStatus] = useState<'none' | 'reviewing' | 'approved'>(() => {
    return (localStorage.getItem('schoolStatus') as 'none' | 'reviewing' | 'approved') || 'approved';
  });

  useEffect(() => {
    const status = localStorage.getItem('schoolStatus') as 'none' | 'reviewing' | 'approved';
    if (status) setEnterpriseStatus(status);
  }, [location.pathname]);

  const isApproved = enterpriseStatus === 'approved';
  const userName = localStorage.getItem('schoolUserName') || '王教授';
  const userInfo = localStorage.getItem('schoolUserInfo') || '计算机学院 · AI实验室负责人';

  // School notifications
  const [notifications, setNotifications] = useState([
    { id: 1, type: '洽谈申请', title: '【计算机视觉算法】收到新的洽谈意向', desc: '智云科技有限公司发起合作洽谈', time: '10分钟前', read: false },
    { id: 2, type: '合作达成', title: '云计算资源合作已签约', desc: '蓝海数据服务有限公司 - 已完成签约', time: '2小时前', read: false },
    { id: 3, type: '需求审核', title: '人才招聘需求已通过审核', desc: '您的需求已上线招募', time: '1天前', read: true },
    { id: 4, type: '洽谈申请', title: '【物联网传感器】收到洽谈意向', desc: '智联物联科技有限公司发起合作洽谈', time: '1天前', read: false },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNavClick = (path: string) => {
    if (!isApproved && enterpriseRequiredPaths.includes(path)) {
      setBlockTarget(navItems.find(n => n.path === path)?.label || '');
      setShowNavBlockModal(true);
      return;
    }
    navigate(path);
  };

  const getNotifBadgeColor = (type: string) => {
    if (type.includes('洽谈')) return 'bg-blue-500';
    if (type === '合作达成') return 'bg-green-500';
    if (type === '需求审核') return 'bg-amber-500';
    return 'bg-gray-400';
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9]">
      {!isApproved && (
        <div className={`w-full py-2 px-4 text-center text-xs font-medium ${
          enterpriseStatus === 'reviewing'
            ? 'bg-amber-50 text-amber-700 border-b border-amber-100'
            : 'bg-gray-50 text-gray-500 border-b border-gray-100'
        }`}>
          {enterpriseStatus === 'reviewing' ? (
            <span className="flex items-center justify-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5" />
              您的院系入驻申请正在审核中（1-3个工作日），审核期间核心功能暂不开放
              <button onClick={() => navigate('/school/enterprise')} className="underline hover:no-underline ml-1">查看进度</button>
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <Info className="w-3.5 h-3.5" />
              您尚未完成院系入驻，请前往院系入驻页面提交申请
              <button onClick={() => navigate('/school/enterprise')} className="underline hover:no-underline ml-1 font-semibold">立即入驻</button>
            </span>
          )}
        </div>
      )}

      <header className="sticky top-0 z-50 bg-white border-b border-gray-200" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        <div className="max-w-[1440px] mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/school/dashboard')}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: '#1a365d' }}>
                  <Landmark className="w-5 h-5 text-[#c9a84c]" />
                </div>
                <div>
                  <div className="text-[#1a365d] font-bold text-sm leading-tight">云校联</div>
                  <div className="text-gray-400 text-[10px] leading-tight">校方端</div>
                </div>
                {!isApproved && (
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                    enterpriseStatus === 'reviewing' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {enterpriseStatus === 'reviewing' ? '审核中' : '未入驻'}
                  </span>
                )}
              </div>

              <nav className="flex items-center gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  const requiresApproval = !isApproved && enterpriseRequiredPaths.includes(item.path);
                  return (
                    <button
                      key={item.path}
                      onClick={() => handleNavClick(item.path)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all relative ${
                        isActive ? 'bg-[#1a365d] text-white' : requiresApproval ? 'text-gray-400 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-100 hover:text-[#1a365d]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                      {item.label === '消息中心' && unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 min-w-[16px] h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
                          {unreadCount}
                        </span>
                      )}
                      {requiresApproval && <Lock className="w-3 h-3 text-gray-300 ml-0.5" />}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors" onClick={() => setShowNotifPanel(!showNotifPanel)}>
                  <Bell className="w-5 h-5 text-gray-500" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {showNotifPanel && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-gray-50">
                      <span className="text-sm font-semibold text-gray-700">消息通知</span>
                      <button onClick={markAllRead} className="text-xs text-[#1a365d] hover:underline">全部已读</button>
                    </div>
                    <div className="max-h-[320px] overflow-auto">
                      {notifications.map((notif) => (
                        <div key={notif.id} className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors ${!notif.read ? 'bg-blue-50/30' : ''}`}>
                          <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${getNotifBadgeColor(notif.type)}`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] px-1.5 py-0.5 rounded font-medium bg-blue-100 text-blue-600">{notif.type}</span>
                              {!notif.read && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
                            </div>
                            <p className="text-sm font-medium text-gray-800 mt-1">{notif.title}</p>
                            <p className="text-xs text-gray-400 mt-0.5 truncate">{notif.desc}</p>
                            <p className="text-[10px] text-gray-300 mt-1">{notif.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-gray-50 px-4 py-2">
                      <button onClick={() => { navigate('/school/messages'); setShowNotifPanel(false); }} className="text-xs text-[#1a365d] hover:underline w-full text-center">查看全部消息</button>
                    </div>
                  </div>
                )}
              </div>

              <div className="w-px h-6 bg-gray-200" />

              <div className="relative">
                <button className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-gray-100 transition-colors" onClick={() => setShowUserMenu(!showUserMenu)}>
                  <div className="w-8 h-8 rounded-full bg-[#1a365d]/10 flex items-center justify-center">
                    <User className="w-4 h-4 text-[#1a365d]" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-medium text-gray-800">{userName}</div>
                    <div className="text-[10px] text-gray-400">{userInfo}</div>
                  </div>
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-50">
                      <div className="flex items-center gap-2">
                        {isApproved ? (
                          <><div className="w-2 h-2 rounded-full bg-green-500" /><span className="text-xs text-green-600 font-medium">已入驻</span></>
                        ) : enterpriseStatus === 'reviewing' ? (
                          <><div className="w-2 h-2 rounded-full bg-amber-500" /><span className="text-xs text-amber-600 font-medium">审核中</span></>
                        ) : (
                          <><div className="w-2 h-2 rounded-full bg-gray-400" /><span className="text-xs text-gray-500 font-medium">未入驻</span></>
                        )}
                      </div>
                    </div>
                    <button onClick={() => { navigate('/school/profile'); setShowUserMenu(false); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50"><User className="w-4 h-4" /> 个人中心</button>
                    <button onClick={() => { navigate('/school/enterprise'); setShowUserMenu(false); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50"><Building2 className="w-4 h-4" /> 院系入驻</button>
                    <div className="border-t border-gray-100 my-1" />
                    <button onClick={() => { localStorage.clear(); navigate('/school/login'); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"><LogOut className="w-4 h-4" /> 退出登录</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto p-6">
        <Outlet />
      </main>

      {showNavBlockModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={() => setShowNavBlockModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[440px]" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
                <Lock className="w-7 h-7 text-amber-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">功能未解锁</h3>
              <p className="text-sm text-gray-500 mt-2">请先完成院系入驻审核，解锁「{blockTarget}」等全部平台功能。</p>
              <div className="mt-4 p-3 bg-gray-50 rounded-lg text-left">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{enterpriseStatus === 'reviewing' ? '您的入驻申请正在审核中，请耐心等待。' : '院系入驻审核通过后，即可使用全部功能'}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 p-6 pt-0">
              <button onClick={() => setShowNavBlockModal(false)} className="px-5 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={() => { setShowNavBlockModal(false); navigate('/school/enterprise'); }} className="px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">前往院系入驻</button>
            </div>
          </div>
        </div>
      )}
      <ToastContainer />
    </div>
  );
}
