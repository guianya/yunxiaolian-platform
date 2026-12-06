import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, FileText, CheckCircle, Clock, AlertTriangle, Upload, Building2, User, Phone, Mail, ChevronRight, Lock, X } from 'lucide-react';

export default function SchoolEnterprise() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'none' | 'reviewing' | 'approved'>(() => {
    return (localStorage.getItem('schoolStatus') as 'none' | 'reviewing' | 'approved') || 'approved';
  });
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [step, setStep] = useState(1);

  const handleSubmit = () => {
    localStorage.setItem('schoolStatus', 'reviewing');
    setStatus('reviewing');
    setShowApplyModal(false);
    setStep(1);
  };

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-bold text-[#1a365d]">院系入驻</h1><p className="text-sm text-gray-500 mt-1">完成院系/科研机构入驻认证，解锁平台全部功能</p></div>

      {/* Status Card */}
      <div className={`card-base ${status === 'approved' ? 'bg-gradient-to-r from-[#1a365d] to-[#2c5282] text-white' : status === 'reviewing' ? 'bg-gradient-to-r from-[#c9a84c] to-[#b8962e] text-white' : ''}`}>
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${status === 'approved' ? 'bg-white/15' : status === 'reviewing' ? 'bg-white/15' : 'bg-gray-100'}`}>
            {status === 'approved' ? <CheckCircle className="w-7 h-7 text-green-400" /> : status === 'reviewing' ? <Clock className="w-7 h-7 text-white" /> : <Landmark className="w-7 h-7 text-gray-400" />}
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold">
              {status === 'approved' ? '已通过院系入驻认证' : status === 'reviewing' ? '入驻审核中' : '尚未完成院系入驻'}
            </h3>
            <p className={`text-sm mt-0.5 ${status === 'approved' || status === 'reviewing' ? 'text-white/70' : 'text-gray-500'}`}>
              {status === 'approved' ? '计算机学院 · AI实验室 · 高级认证' : status === 'reviewing' ? '预计1-3个工作日完成审核，请耐心等待' : '提交院系信息后审核通过即可使用全部功能'}
            </p>
          </div>
          {status === 'none' && (
            <button onClick={() => setShowApplyModal(true)} className="px-5 py-2.5 bg-[#1a365d] text-white rounded-xl text-sm font-medium hover:bg-[#2c5282] flex items-center gap-1.5">
              <Upload className="w-4 h-4" />立即申请入驻
            </button>
          )}
        </div>
      </div>

      {/* Feature Preview */}
      {status === 'none' && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: FileText, title: '发布科研需求', desc: '发布技术攻关、人才招聘、设备采购等需求' },
            { icon: Building2, title: '供需智能撮合', desc: 'AI匹配校友企业资源，在线洽谈合作' },
            { icon: Lock, title: '数据资产管理', desc: '科研数据处理、共享与隐私合规管控' },
          ].map(f => (
            <div key={f.title} className="card-base opacity-50">
              <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center mb-3"><f.icon className="w-5 h-5 text-gray-400" /></div>
              <h4 className="text-sm font-semibold text-gray-600">{f.title}</h4>
              <p className="text-xs text-gray-400 mt-1">{f.desc}</p>
              <div className="mt-3 flex items-center gap-1 text-xs text-gray-300"><Lock className="w-3 h-3" />完成入驻后解锁</div>
            </div>
          ))}
        </div>
      )}

      {status === 'reviewing' && (
        <div className="card-base space-y-4">
          <h3 className="text-sm font-semibold text-[#1a365d]">审核进度</h3>
          <div className="flex items-center gap-0">
            {[{ label: '提交申请', done: true }, { label: '资料初审', done: true }, { label: '资质核验', done: false }, { label: '审核通过', done: false }].map((s, idx, arr) => (
              <div key={s.label} className="flex-1 flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${s.done ? 'bg-[#1a365d] text-white' : 'bg-gray-100 text-gray-400'}`}>{s.done ? <CheckCircle className="w-4 h-4" /> : idx + 1}</div>
                <span className={`text-xs mt-1.5 ${s.done ? 'text-[#1a365d] font-medium' : 'text-gray-400'}`}>{s.label}</span>
                {idx < arr.length - 1 && <div className={`w-full h-0.5 mt-[-52px] ml-[50%] ${s.done ? 'bg-[#1a365d]' : 'bg-gray-100'}`} style={{ width: '100%' }} />}
              </div>
            ))}
          </div>
          <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
            <p className="text-xs text-amber-700 flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" />审核期间您可以浏览平台内容，核心功能将在审核通过后解锁。</p>
          </div>
        </div>
      )}

      {status === 'approved' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="card-base">
            <h3 className="text-sm font-semibold text-[#1a365d] mb-3">院系信息</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">院系名称</span><span className="font-medium">计算机学院</span></div>
              <div className="flex justify-between"><span className="text-gray-500">机构类型</span><span className="font-medium">高校院系</span></div>
              <div className="flex justify-between"><span className="text-gray-500">认证等级</span><span className="font-medium text-green-600">高级认证</span></div>
              <div className="flex justify-between"><span className="text-gray-500">入驻时间</span><span className="font-medium">2025-01-15</span></div>
              <div className="flex justify-between"><span className="text-gray-500">负责人</span><span className="font-medium">王教授</span></div>
            </div>
          </div>
          <div className="card-base">
            <h3 className="text-sm font-semibold text-[#1a365d] mb-3">权限概览</h3>
            <div className="space-y-2">
              {[{ label: '发布科研需求', ok: true }, { label: 'AI智能撮合', ok: true }, { label: '在线洽谈合作', ok: true }, { label: '数据资产管理', ok: true }, { label: '授权管理', ok: true }].map(p => (
                <div key={p.label} className="flex items-center gap-2 text-sm"><CheckCircle className={`w-4 h-4 ${p.ok ? 'text-green-500' : 'text-gray-300'}`} /><span className={p.ok ? 'text-gray-700' : 'text-gray-400'}>{p.label}</span></div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowApplyModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-[560px] max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
              <div><h3 className="text-lg font-semibold text-[#1a365d]">院系入驻申请</h3><p className="text-xs text-gray-400">步骤 {step} / 2</p></div>
              <button onClick={() => setShowApplyModal(false)} className="p-1.5 rounded hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              {step === 1 && (
                <>
                  <div><label className="block text-xs font-medium text-gray-500 mb-1">院系/机构名称 <span className="text-red-500">*</span></label><input placeholder="如：计算机学院" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" /></div>
                  <div><label className="block text-xs font-medium text-gray-500 mb-1">机构类型</label><select className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm"><option>高校院系</option><option>科研机构</option><option>重点实验室</option></select></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="block text-xs font-medium text-gray-500 mb-1">负责人姓名 <span className="text-red-500">*</span></label><input placeholder="真实姓名" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" /></div>
                    <div><label className="block text-xs font-medium text-gray-500 mb-1">负责人职称</label><input placeholder="如：教授/研究员" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="block text-xs font-medium text-gray-500 mb-1">联系电话 <span className="text-red-500">*</span></label><input placeholder="手机号" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" /></div>
                    <div><label className="block text-xs font-medium text-gray-500 mb-1">学校邮箱 <span className="text-red-500">*</span></label><input placeholder="@xxx.edu.cn" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" /></div>
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <div><label className="block text-xs font-medium text-gray-500 mb-1">院系简介</label><textarea rows={3} placeholder="简要介绍院系研究方向和特色..." className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm resize-none" /></div>
                  <div><label className="block text-xs font-medium text-gray-500 mb-1">研究方向标签</label><input placeholder="如：人工智能、计算机视觉、大数据" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" /></div>
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-[#1a365d]/30 cursor-pointer">
                    <Upload className="w-6 h-6 text-gray-300 mx-auto" />
                    <p className="text-xs text-gray-500 mt-1">上传院系资质证明（加盖公章）</p>
                    <p className="text-[10px] text-gray-400">支持 PDF、JPG 格式</p>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer"><input type="checkbox" className="accent-[#1a365d]" /><span>已阅读并同意《云校联高校入驻协议》</span></label>
                </>
              )}
            </div>
            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-end gap-3">
              <button onClick={() => setShowApplyModal(false)} className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50">取消</button>
              {step === 1 ? (
                <button onClick={() => setStep(2)} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">下一步</button>
              ) : (
                <>
                  <button onClick={() => setStep(1)} className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50">上一步</button>
                  <button onClick={handleSubmit} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">提交审核</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
