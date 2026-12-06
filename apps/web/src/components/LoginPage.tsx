import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, Users, ShieldCheck, Eye, EyeOff, Building2, BookOpen,
  ArrowRight, UserPlus, Landmark
} from 'lucide-react';
import { login, register, ApiError } from '@/lib/auth';

type RoleType = 'user' | 'admin' | null;

export default function LoginPage() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<RoleType>(null);
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [userName, setUserName] = useState('');
  const [showRegister, setShowRegister] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // ── 后端不可用时的演示模式降级（保持原演示行为）──
  const mockLoginFallback = () => {
    if (selectedRole === 'admin') {
      navigate('/admin/dashboard');
      return;
    }
    let enterpriseStatus: 'none' | 'reviewing' | 'approved';
    let loginUserName = '张明';
    let loginUserInfo = '2015届计算机学院 · 智云科技有限公司创始人';

    if (account.trim() === 'new') {
      enterpriseStatus = 'none';
      loginUserName = '李华';
      loginUserInfo = '2018届经济管理学院 · 校友';
    } else if (account.trim() === 'review') {
      enterpriseStatus = 'reviewing';
      loginUserName = '王芳';
      loginUserInfo = '2016届电子信息学院 · 待审核校友';
    } else {
      enterpriseStatus = 'approved';
    }
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userRole', 'user');
    localStorage.setItem('enterpriseStatus', enterpriseStatus);
    localStorage.setItem('userName', loginUserName);
    localStorage.setItem('userInfo', loginUserInfo);
    navigate('/user/dashboard');
  };

  // ── Login Handler（真实 API 优先，离线降级演示模式）──
  const handleLogin = async () => {
    if (!selectedRole) return;
    setError('');
    setLoading(true);
    try {
      const res = await login(account.trim(), password, selectedRole);
      const u = res.user;
      if (u.role === 'admin') {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userRole', 'admin');
        localStorage.setItem('userName', u.name);
        localStorage.setItem('userInfo', u.info || '平台运营中心');
        navigate('/admin/dashboard');
        return;
      }
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userRole', 'user');
      localStorage.setItem('enterpriseStatus', u.enterprise_status);
      localStorage.setItem('userName', u.name);
      localStorage.setItem('userInfo', u.info);
      navigate('/user/dashboard');
    } catch (e) {
      if (e instanceof ApiError && e.status === 0) {
        // 后端不可达 → 演示模式
        mockLoginFallback();
      } else {
        setError(e instanceof Error ? e.message : '登录失败');
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Register Handler ──
  const handleRegister = async () => {
    if (!userName || !account || !password) return;
    setError('');
    setLoading(true);
    try {
      const res = await register({ account: account.trim(), password, name: userName, role: 'user' });
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userRole', 'user');
      localStorage.setItem('enterpriseStatus', res.user.enterprise_status);
      localStorage.setItem('userName', res.user.name);
      localStorage.setItem('userInfo', res.user.info || '校友自然人账号');
      navigate('/user/dashboard');
    } catch (e) {
      if (e instanceof ApiError && e.status === 0) {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userRole', 'user');
        localStorage.setItem('enterpriseStatus', 'none');
        localStorage.setItem('userName', userName);
        localStorage.setItem('userInfo', '校友自然人账号');
        navigate('/user/dashboard');
      } else {
        setError(e instanceof Error ? e.message : '注册失败');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#f1f5f9' }}>
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12" style={{ background: '#1a365d' }}>
        <div>
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: '#c9a84c' }}>
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-lg tracking-wide">云校联</div>
              <div className="text-white/50 text-sm">校友企业数字服务与数据共享平台</div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-1">
                <Users className="w-5 h-5 text-[#c9a84c]" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg mb-1">校友自然人注册</h3>
                <p className="text-white/60 text-sm leading-relaxed">以校友身份注册自然人账号，完成实名认证后即可申请企业入驻，享受平台全部服务</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-1">
                <Building2 className="w-5 h-5 text-[#c9a84c]" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg mb-1">校友企业入驻</h3>
                <p className="text-white/60 text-sm leading-relaxed">为校友企业提供分级入驻通道，从初创小微到上市公司，构建完整的校友产业生态</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-1">
                <BookOpen className="w-5 h-5 text-[#c9a84c]" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg mb-1">校企智能撮合</h3>
                <p className="text-white/60 text-sm leading-relaxed">AI驱动的供需匹配引擎，连接校内科研成果与企业产业需求，促进产学研深度合作</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-1">
                <ShieldCheck className="w-5 h-5 text-[#c9a84c]" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg mb-1">数据安全合规</h3>
                <p className="text-white/60 text-sm leading-relaxed">全链路数据分级管控、合规检测，确保数据资产安全可控</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-white/40 text-xs">
          © 2025 云校联 · 校友企业数字服务与数据共享平台
        </div>
      </div>

      {/* Right Panel - Login/Register Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: '#1a365d' }}>
              <GraduationCap className="w-6 h-6 text-[#c9a84c]" />
            </div>
            <div className="font-bold text-[#1a365d] text-lg">云校联</div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            {/* Toggle Login/Register */}
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5 mb-6">
              <button
                onClick={() => setShowRegister(false)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-sm font-medium transition-all ${!showRegister ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}
              >
                <Users className="w-4 h-4" /> 账号登录
              </button>
              <button
                onClick={() => setShowRegister(true)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-sm font-medium transition-all ${showRegister ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}
              >
                <UserPlus className="w-4 h-4" /> 校友注册
              </button>
            </div>

            {!showRegister ? (
              /* ──── LOGIN FORM ──── */
              <>
                <h2 className="text-2xl font-bold text-[#1a365d] text-center mb-2">欢迎登录</h2>
                <p className="text-sm text-gray-400 text-center mb-6">请选择角色并登录平台</p>

                {/* Role Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">选择角色</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setSelectedRole('user')}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        selectedRole === 'user'
                          ? 'border-[#1a365d] bg-[#1a365d]/5 text-[#1a365d]'
                          : 'border-gray-200 text-gray-500 hover:border-gray-300'
                      }`}
                    >
                      <Users className={`w-6 h-6 ${selectedRole === 'user' ? 'text-[#1a365d]' : 'text-gray-400'}`} />
                      <span className="text-sm font-medium">校友/企业</span>
                      <span className="text-xs text-gray-400">用户端</span>
                    </button>

                    <button
                      onClick={() => setSelectedRole('admin')}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        selectedRole === 'admin'
                          ? 'border-[#c9a84c] bg-[#c9a84c]/5 text-[#c9a84c]'
                          : 'border-gray-200 text-gray-500 hover:border-gray-300'
                      }`}
                    >
                      <ShieldCheck className={`w-6 h-6 ${selectedRole === 'admin' ? 'text-[#c9a84c]' : 'text-gray-400'}`} />
                      <span className="text-sm font-medium">平台管理员</span>
                      <span className="text-xs text-gray-400">管理端</span>
                    </button>
                  </div>
                </div>

                {/* Account */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">账号</label>
                  <input
                    type="text"
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    placeholder={selectedRole === 'user' ? '校友学号/手机号/邮箱' : '管理员账号'}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 focus:border-[#1a365d] transition-all"
                  />
                  {selectedRole === 'user' && (
                    <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
                      <Landmark className="w-3 h-3" />
                      演示账号：zhangming（已入驻）/ review（审核中）/ new（未入驻），密码 123456
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">密码</label>
                  <div className="relative">
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="请输入密码"
                      className="w-full px-4 py-2.5 pr-10 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 focus:border-[#1a365d] transition-all"
                    />
                    <button
                      onClick={() => setShowPw(!showPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Login Button */}
                {error && (
                  <div className="mb-3 p-2.5 rounded-lg bg-red-50 text-red-600 text-xs">{error}</div>
                )}
                <button
                  onClick={handleLogin}
                  disabled={!selectedRole || loading}
                  className={`w-full py-3 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                    selectedRole && !loading
                      ? selectedRole === 'admin'
                        ? 'bg-[#c9a84c] text-white hover:bg-[#b8962e]'
                        : 'bg-[#1a365d] text-white hover:bg-[#2c5282]'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {loading ? '登录中…' : '登录'} <ArrowRight className="w-4 h-4" />
                </button>

                {selectedRole === 'user' && (
                  <div className={`mt-4 p-3 rounded-lg text-xs bg-[#1a365d]/5 text-[#2c5282]`}>
                    用户端面向校友个人和校友企业。登录后系统将自动校验您的企业入驻状态，并引导您完成入驻申请。
                  </div>
                )}
                {selectedRole === 'admin' && (
                  <div className={`mt-4 p-3 rounded-lg text-xs bg-[#c9a84c]/10 text-amber-700`}>
                    管理端面向平台运营人员，提供入驻审核、撮合调度、数据监管、合规检查等功能。
                  </div>
                )}
              </>
            ) : (
              /* ──── REGISTER FORM ──── */
              <>
                <h2 className="text-2xl font-bold text-[#1a365d] text-center mb-2">校友注册</h2>
                <p className="text-sm text-gray-400 text-center mb-6">注册校友自然人账号，开启平台服务</p>

                {/* Alumni notice */}
                <div className="p-3 bg-amber-50 rounded-lg mb-5">
                  <p className="text-xs text-amber-700 flex items-start gap-2">
                    <Landmark className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    仅限本校校友注册。注册后需完成实名认证，方可申请企业入驻。
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">真实姓名 <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="请输入真实姓名"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">毕业年份 <span className="text-red-500">*</span></label>
                      <select className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                        {Array.from({ length: 20 }, (_, i) => 2024 - i).map(y => (
                          <option key={y}>{y}届</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">所属院系 <span className="text-red-500">*</span></label>
                      <select className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                        {['计算机学院', '电子信息学院', '经济管理学院', '材料学院', '环境学院', '人工智能学院'].map(d => (
                          <option key={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">手机号 <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      placeholder="请输入手机号"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">学号/校友号 <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      placeholder="请输入在校学号或校友编号"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">设置密码 <span className="text-red-500">*</span></label>
                    <input
                      type="password"
                      placeholder="至少8位，含字母和数字"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">确认密码 <span className="text-red-500">*</span></label>
                    <input
                      type="password"
                      placeholder="请再次输入密码"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
                    />
                  </div>

                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 accent-[#1a365d] mt-0.5 shrink-0" />
                    <span className="text-xs text-gray-500">我已阅读并同意《校友平台用户协议》和《隐私政策》，确认本人为该校校友。</span>
                  </label>
                </div>

                <button
                  onClick={handleRegister}
                  className="w-full mt-6 py-3 rounded-lg font-medium text-sm flex items-center justify-center gap-2 bg-[#1a365d] text-white hover:bg-[#2c5282] transition-all"
                >
                  注册并登录 <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-xs text-gray-400 text-center mt-3">
                  注册即表示您同意平台的《入驻服务协议》和《信息保密条款》
                </p>
              </>
            )}
          </div>

          {/* Footer links */}
          <div className="text-center mt-6 space-y-2">
            <p className="text-xs text-gray-400">
              遇到问题？<button className="text-[#2c5282] hover:underline">联系平台客服</button>
            </p>
            <p className="text-xs text-gray-300">© 2025 高校校友企业数字服务平台</p>
          </div>
        </div>
      </div>
    </div>
  );
}
