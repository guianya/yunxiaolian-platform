import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Handshake,
  Monitor,
  ShieldCheck,
  Database,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';

const menuItems = [
  { path: '/', icon: LayoutDashboard, label: '首页概览' },
  { path: '/enterprise', icon: Building2, label: '企业入驻' },
  { path: '/match', icon: Handshake, label: '供需撮合' },
  { path: '/operation', icon: Monitor, label: '运营监管' },
  { path: '/compliance', icon: ShieldCheck, label: '安全合规' },
  { path: '/data', icon: Database, label: '数据管理' },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className="fixed left-0 top-0 h-screen flex flex-col transition-all duration-300 z-50"
      style={{
        width: collapsed ? 72 : 240,
        background: '#1a365d',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-white/10">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: '#c9a84c' }}>
          <GraduationCap className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="text-white font-bold text-sm truncate">校友企业平台</div>
            <div className="text-white/40 text-[10px] truncate">数字服务管理系统</div>
          </div>
        )}
      </div>

      {/* Menu */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <div
              key={item.path}
              className={`sidebar-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-3' : ''}`}
              onClick={() => navigate(item.path)}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
            </div>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      <div className="px-4 py-3 border-t border-white/10">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-all"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /><span className="text-xs">收起</span></>}
        </button>
      </div>
    </aside>
  );
}
