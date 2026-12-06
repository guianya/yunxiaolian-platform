import { Database, Lock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function SchoolData() {
  const navigate = useNavigate();
  const status = (localStorage.getItem('schoolStatus') as 'none' | 'reviewing' | 'approved') || 'approved';

  if (status !== 'approved') {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <Lock className="w-16 h-16 text-gray-200 mx-auto" />
          <h2 className="text-lg font-semibold text-gray-600 mt-4">功能未解锁</h2>
          <p className="text-sm text-gray-400 mt-2">完成院系入驻审核后，即可使用数据管理功能</p>
          <button onClick={() => navigate('/school/enterprise')} className="mt-4 px-4 py-2 bg-[#1a365d] text-white rounded-lg text-sm hover:bg-[#2c5282] flex items-center gap-1 mx-auto">
            前往入驻 <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-bold text-[#1a365d]">数据管理</h1><p className="text-sm text-gray-500 mt-1">科研数据资产管理、处理流水线与共享设置</p></div>
      <div className="card-base text-center py-16">
        <Database className="w-16 h-16 text-gray-200 mx-auto" />
        <p className="text-gray-400 text-sm mt-4">数据管理模块正在建设中</p>
        <p className="text-gray-300 text-xs mt-1">将包含：数据资产列表、数据处理中心、授权管理、隐私设置、访问日志</p>
      </div>
    </div>
  );
}
