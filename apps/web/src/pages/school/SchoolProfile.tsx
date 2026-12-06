import { useState } from 'react';
import { User, Landmark, Phone, Mail, Lock, Eye, EyeOff, CheckCircle, Save } from 'lucide-react';

export default function SchoolProfile() {
  const [showPw, setShowPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [saved, setSaved] = useState(false);

  const status = (localStorage.getItem('schoolStatus') as 'none' | 'reviewing' | 'approved') || 'approved';
  const userName = localStorage.getItem('schoolUserName') || '王教授';

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-bold text-[#1a365d]">个人中心</h1><p className="text-sm text-gray-500 mt-1">管理账号信息、修改密码</p></div>

      <div className="grid grid-cols-3 gap-4">
        {/* Profile Card */}
        <div className="card-base col-span-2 space-y-5">
          <h3 className="text-sm font-semibold text-[#1a365d]">基本信息</h3>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-[#1a365d]/10 flex items-center justify-center"><User className="w-8 h-8 text-[#1a365d]" /></div>
            <div>
              <p className="text-lg font-semibold text-gray-800">{userName}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xs px-2 py-0.5 rounded-full ${status === 'approved' ? 'bg-green-50 text-green-600' : status === 'reviewing' ? 'bg-amber-50 text-amber-600' : 'bg-gray-100 text-gray-500'}`}>
                  {status === 'approved' ? '已入驻' : status === 'reviewing' ? '审核中' : '未入驻'}
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs text-gray-500 mb-1">姓名</label><input defaultValue={userName} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
            <div><label className="block text-xs text-gray-500 mb-1">所属院系</label><input defaultValue="计算机学院" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
            <div><label className="block text-xs text-gray-500 mb-1">职称</label><input defaultValue="教授/实验室负责人" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
            <div><label className="block text-xs text-gray-500 mb-1">工号</label><input defaultValue="20210001" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50" readOnly /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs text-gray-500 mb-1">手机号</label><input defaultValue="138****5678" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
            <div><label className="block text-xs text-gray-500 mb-1">学校邮箱</label><input defaultValue="wang@cs.edu.cn" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
          </div>
          <button onClick={handleSave} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] flex items-center gap-1.5">
            {saved ? <><CheckCircle className="w-4 h-4" />已保存</> : <><Save className="w-4 h-4" />保存修改</>}
          </button>
        </div>

        {/* Password Change */}
        <div className="card-base space-y-4">
          <h3 className="text-sm font-semibold text-[#1a365d]">修改密码</h3>
          <div>
            <label className="block text-xs text-gray-500 mb-1">当前密码</label>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} placeholder="请输入当前密码" className="w-full px-3 py-2 pr-10 border border-gray-200 rounded-lg text-sm" />
              <button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">新密码</label>
            <div className="relative">
              <input type={showNewPw ? 'text' : 'password'} placeholder="8-20位字母+数字" className="w-full px-3 py-2 pr-10 border border-gray-200 rounded-lg text-sm" />
              <button onClick={() => setShowNewPw(!showNewPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">确认新密码</label>
            <input type="password" placeholder="再次输入新密码" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
          <button className="w-full py-2 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">确认修改</button>
        </div>
      </div>
    </div>
  );
}
