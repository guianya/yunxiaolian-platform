import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, User, Lock, ArrowRight, Eye, EyeOff, GraduationCap } from 'lucide-react';
import { showToast } from '@/components/ModalUtils';
import { login, register, ApiError } from '@/lib/auth';

export default function SchoolLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ name: '', dept: '', phone: '', email: '', password: '' });
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // 后端不可达时的演示模式降级
  const mockLoginFallback = () => {
    localStorage.setItem('schoolUserName', account === 'new' ? '李教授' : '王教授');
    localStorage.setItem('schoolUserInfo', account === 'new' ? '经济管理学院 · 系主任' : '计算机学院 · AI实验室负责人');
    localStorage.setItem('schoolStatus', account === 'new' ? 'reviewing' : 'approved');
    localStorage.setItem('isSchoolLoggedIn', 'true');
    navigate('/school/dashboard');
  };

  const handleLogin = async () => {
    if (!account || !password) { showToast('请填写账号和密码', 'warning'); return; }
    setLoading(true);
    try {
      const res = await login(account.trim(), password, 'school');
      const u = res.user;
      localStorage.setItem('schoolUserName', u.name);
      localStorage.setItem('schoolUserInfo', u.info);
      localStorage.setItem('schoolStatus', u.school_status);
      localStorage.setItem('isSchoolLoggedIn', 'true');
      navigate('/school/dashboard');
    } catch (e) {
      if (e instanceof ApiError && e.status === 0) mockLoginFallback();
      else showToast(e instanceof Error ? e.message : '登录失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!form.name || !form.dept || !form.phone || !form.password) { showToast('请填写完整信息', 'warning'); return; }
    setLoading(true);
    try {
      const res = await register({
        account: form.phone.trim(), password: form.password, name: form.name,
        role: 'school', department: form.dept, phone: form.phone, email: form.email,
      });
      localStorage.setItem('schoolUserName', res.user.name);
      localStorage.setItem('schoolUserInfo', res.user.info || form.dept + ' · 申请入驻中');
      localStorage.setItem('schoolStatus', res.user.school_status);
      localStorage.setItem('isSchoolLoggedIn', 'true');
      navigate('/school/dashboard');
    } catch (e) {
      if (e instanceof ApiError && e.status === 0) {
        localStorage.setItem('schoolUserName', form.name);
        localStorage.setItem('schoolUserInfo', form.dept + ' · 申请入驻中');
        localStorage.setItem('schoolStatus', 'reviewing');
        localStorage.setItem('isSchoolLoggedIn', 'true');
        navigate('/school/dashboard');
      } else {
        showToast(e instanceof Error ? e.message : '注册失败', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      <div className="hidden lg:flex flex-1 flex-col justify-between p-12" style={{ background: 'linear-gradient(135deg, #1a365d 0%, #2c5282 100%)' }}>
        <div>
          <div className="flex items-center gap-2.5 mb-16">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center"><GraduationCap className="w-6 h-6 text-[#c9a84c]" /></div>
            <div>
              <div className="text-white font-bold text-lg">云校联</div>
              <div className="text-white/50 text-xs">校友企业数字服务与数据共享平台</div>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">高校院系入驻通道</h2>
          <p className="text-white/60 text-sm leading-relaxed max-w-md">为高校院系提供产学研合作对接、数据资源共享、技术攻关协作等一站式数字化服务。入驻后即可发布科研需求、对接校友企业资源。</p>
        </div>
        <div className="text-white/30 text-xs">© 2025 云校联 · 版权所有</div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <Landmark className="w-8 h-8 text-[#1a365d]" />
            <div>
              <h1 className="text-xl font-bold text-[#1a365d]">{mode === 'login' ? '校方登录' : '校方注册'}</h1>
              <p className="text-xs text-gray-400">{mode === 'login' ? '高校院系/科研机构专用入口' : '填写院系信息完成注册'}</p>
            </div>
          </div>

          {mode === 'login' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">账号</label>
                <input value={account} onChange={e => setAccount(e.target.value)} placeholder="请输入工号/手机号" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">密码</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="请输入密码" className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
                  <button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">{showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                </div>
              </div>
              <button onClick={handleLogin} disabled={loading} className="w-full py-3 bg-[#1a365d] text-white rounded-xl text-sm font-medium hover:bg-[#2c5282] transition-colors disabled:opacity-60">{loading ? '登录中…' : '登录'}</button>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <button className="hover:text-[#1a365d]">忘记密码？</button>
                <button onClick={() => setMode('register')} className="text-[#1a365d] font-medium hover:underline flex items-center gap-1">注册校方账号 <ArrowRight className="w-3 h-3" /></button>
              </div>
              <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                <p className="text-xs text-blue-600">演示账号：school_wang（已入驻）/ school_new（审核中），密码 123456。后端未启动时输入任意账号密码进入演示模式。</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {[{ key: 'name', label: '姓名', icon: User, placeholder: '请输入真实姓名' }, { key: 'dept', label: '所属院系/机构', icon: Landmark, placeholder: '如：计算机学院' }, { key: 'phone', label: '手机号', icon: User, placeholder: '请输入手机号' }, { key: 'email', label: '邮箱（选填）', icon: User, placeholder: '学校邮箱' }].map(f => (
                <div key={f.key}>
                  <label className="block text-xs text-gray-500 mb-1.5">{f.label}</label>
                  <input value={form[f.key as keyof typeof form]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
                </div>
              ))}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">密码</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="设置登录密码" className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
                  <button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                </div>
              </div>
              <button onClick={handleRegister} className="w-full py-3 bg-[#1a365d] text-white rounded-xl text-sm font-medium hover:bg-[#2c5282] transition-colors">注册并提交审核</button>
              <button onClick={() => setMode('login')} className="w-full text-center text-xs text-gray-400 hover:text-[#1a365d]">已有账号？返回登录</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
