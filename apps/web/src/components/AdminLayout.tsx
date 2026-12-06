import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Handshake, Monitor,
  ShieldCheck, Shield, LogOut, Bell, Settings, Database,
  KeyRound
} from 'lucide-react';
import { useState } from 'react';
import { ToastContainer } from '@/components/ModalUtils';

const navItems = [
  { path: '/admin/dashboard', icon: LayoutDashboard, label: '首页概览' },
  { path: '/admin/enterprise', icon: Building2, label: '入驻审核' },
  { path: '/admin/match', icon: Handshake, label: '撮合管理' },
  { path: '/admin/data', icon: Database, label: '数据资产' },
  { path: '/admin/auth', icon: KeyRound, label: '授权管理' },
  { path: '/admin/operation', icon: Monitor, label: '运营监管' },
  { path: '/admin/compliance', icon: ShieldCheck, label: '安全合规' },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <div className="min-h-screen bg-[#f1f5f9]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        <div className="max-w-[1440px] mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo + Nav */}
            <div className="flex items-center gap-6">
              {/* Logo */}
              <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/admin/dashboard')}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: '#c9a84c' }}>
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-[#1a365d] font-bold text-sm leading-tight">校友企业平台</div>
                  <div className="text-[#c9a84c] text-[10px] font-medium leading-tight">管理端</div>
                </div>
              </div>

              {/* Nav Items */}
              <nav className="flex items-center gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <button
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-[#1a365d] text-white'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-[#1a365d]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <Settings className="w-5 h-5 text-gray-500" />
              </button>
              <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <Bell className="w-5 h-5 text-gray-500" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500"></span>
              </button>
              <div className="w-px h-6 bg-gray-200"></div>
              <div className="relative">
                <button
                  className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                >
                  <div className="w-8 h-8 rounded-full bg-[#c9a84c]/15 flex items-center justify-center">
                    <Shield className="w-4 h-4 text-[#c9a84c]" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-medium text-gray-800">运营中心</div>
                    <div className="text-[10px] text-gray-400">超级管理员</div>
                  </div>
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                    <div className="px-4 py-2 text-xs text-gray-400 border-b border-gray-100">运营部 · 王芳</div>
                    <button
                      onClick={() => navigate('/login')}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" /> 退出登录
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] mx-auto p-6">
        <Outlet />
      </main>
      <ToastContainer />
    </div>
  );
}
