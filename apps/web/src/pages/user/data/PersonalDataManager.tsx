import { useState } from 'react';
import {
  BarChart3, Database, Trash2, Download, Share2, Users,
  ArrowLeft
} from 'lucide-react';
import DataOverview from './DataOverview';
import DataList from './DataList';
import DataRecycle from './DataRecycle';
import DataSharedToMe from './DataSharedToMe';
import DataShareSettings from './DataShareSettings';
import DataGroups from './DataGroups';

type SubPage = 'overview' | 'list' | 'recycle' | 'shared' | 'settings' | 'groups';

const navItems: { key: SubPage; label: string; icon: typeof Database }[] = [
  { key: 'overview', label: '数据总览', icon: BarChart3 },
  { key: 'list', label: '我的数据列表', icon: Database },
  { key: 'recycle', label: '数据回收站', icon: Trash2 },
  { key: 'shared', label: '共享给我的', icon: Download },
  { key: 'settings', label: '我的共享设置', icon: Share2 },
  { key: 'groups', label: '课题群组协作', icon: Users },
];

export default function PersonalDataManager({ onNavigatePipeline }: { onNavigatePipeline: () => void }) {
  const [activePage, setActivePage] = useState<SubPage>('overview');

  const handleNavigate = (target: string) => {
    if (target === 'pipeline') {
      onNavigatePipeline();
      return;
    }
    const pageMap: Record<string, SubPage> = {
      overview: 'overview', list: 'list', recycle: 'recycle',
      shared: 'shared', settings: 'settings', groups: 'groups',
    };
    if (pageMap[target]) setActivePage(pageMap[target]);
  };

  const activeLabel = navItems.find(n => n.key === activePage)?.label || '';

  return (
    <div className="space-y-4">
      {/* Sub Nav */}
      {activePage === 'overview' && (
        <div className="grid grid-cols-6 gap-2">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activePage === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActivePage(item.key)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-all border ${
                  isActive
                    ? 'bg-[#1a365d] text-white border-[#1a365d]'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-[#1a365d]/30 hover:bg-[#1a365d]/[0.02]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Breadcrumb for sub-pages */}
      {activePage !== 'overview' && (
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActivePage('overview')}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-[#1a365d] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> 返回数据总览
          </button>
          <span className="text-gray-300">|</span>
          <span className="text-xs font-medium text-[#1a365d]">{activeLabel}</span>
        </div>
      )}

      {/* Page Content */}
      {activePage === 'overview' && <DataOverview onNavigate={handleNavigate} />}
      {activePage === 'list' && <DataList onNavigate={handleNavigate} />}
      {activePage === 'recycle' && <DataRecycle />}
      {activePage === 'shared' && <DataSharedToMe />}
      {activePage === 'settings' && <DataShareSettings />}
      {activePage === 'groups' && <DataGroups />}
    </div>
  );
}
