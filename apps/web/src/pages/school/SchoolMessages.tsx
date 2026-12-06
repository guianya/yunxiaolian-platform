import { useState, useEffect } from 'react';
import { notifyService } from '@/lib/services';
import {
  MessageSquare, Handshake, CheckCircle, XCircle, ShieldCheck, Clock,
  AlertTriangle, Filter, Search, CheckCheck, Bell, Trash2, Archive
} from 'lucide-react';

type MsgType = '洽谈申请' | '合作达成' | '需求审核' | '系统通知' | '洽谈回复';
type MsgStatus = 'unread' | 'read' | 'archived';

interface Message {
  id: number; type: MsgType; title: string; desc: string; time: string;
  status: MsgStatus; action?: string; actionLink?: string; sender: string;
}

const initialMessages: Message[] = [
  { id: 1, type: '洽谈申请', title: '【计算机视觉算法研发】收到新的洽谈意向', desc: '智云科技有限公司发起合作洽谈，寻求联合开发工业质检算法。', time: '10分钟前', status: 'unread', sender: '智云科技有限公司', action: '查看意向', actionLink: '/school/match' },
  { id: 2, type: '洽谈回复', title: '【云计算资源合作】洽谈意向已被同意', desc: '蓝海数据服务有限公司已同意您的洽谈意向，可以进入合作会话。', time: '1小时前', status: 'unread', sender: '蓝海数据服务有限公司', action: '进入会话', actionLink: '/school/match' },
  { id: 3, type: '需求审核', title: '【人才招聘需求】已通过平台审核', desc: '您的「金融科技人才培养计划」需求已通过审核，现已上线招募。', time: '2小时前', status: 'unread', sender: '云校联平台', action: '查看需求', actionLink: '/school/match' },
  { id: 4, type: '洽谈申请', title: '【物联网传感器采购】收到新的洽谈意向', desc: '智联物联科技有限公司发起合作洽谈，可提供高精度工业级传感器。', time: '3小时前', status: 'unread', sender: '智联物联科技有限公司', action: '查看意向' },
  { id: 5, type: '合作达成', title: '【云计算资源合作】已成功签约', desc: '您与蓝海数据服务有限公司的云计算资源合作已正式签约。', time: '昨天', status: 'read', sender: '蓝海数据服务有限公司' },
  { id: 6, type: '系统通知', title: '平台发布《数据共享规范 V2.0》', desc: '新版规范已生效，请及时了解更新内容。', time: '昨天', status: 'read', sender: '云校联平台' },
  { id: 7, type: '洽谈回复', title: '【纳米材料研发】洽谈意向被拒绝', desc: '新材料股份有限公司拒绝了您的洽谈意向。拒绝理由：研究方向不匹配。', time: '2天前', status: 'read', sender: '新材料股份有限公司' },
  { id: 8, type: '需求审核', title: '【传感器采购需求】审核未通过', desc: '审核未通过，原因：预算信息不完整，请补充后重新提交。', time: '3天前', status: 'read', sender: '云校联平台', action: '编辑需求' },
  { id: 9, type: '洽谈申请', title: '【AI算法合作】收到新的洽谈意向', desc: '星辰数据科技有限公司发起合作洽谈，寻求共同开发智能风控引擎。', time: '3天前', status: 'read', sender: '星辰数据科技有限公司' },
  { id: 10, type: '系统通知', title: '您的账号安全提醒', desc: '检测到新设备登录，如非本人操作请及时修改密码。', time: '5天前', status: 'archived', sender: '云校联平台' },
];

const typeFilters = ['全部', '洽谈申请', '洽谈回复', '合作达成', '需求审核', '系统通知'] as const;

function TypeBadge({ type }: { type: MsgType }) {
  const colors: Record<MsgType, string> = {
    '洽谈申请': 'bg-blue-50 text-blue-600',
    '洽谈回复': 'bg-purple-50 text-purple-600',
    '合作达成': 'bg-green-50 text-green-600',
    '需求审核': 'bg-amber-50 text-amber-600',
    '系统通知': 'bg-gray-50 text-gray-500',
  };
  return <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${colors[type]}`}>{type}</span>;
}

export default function SchoolMessages() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);

  useEffect(() => {
    notifyService.list().then(rows => {
      if (rows.length) setMessages(rows as unknown as Message[]);
    }).catch(() => {});
  }, []);
  const [activeFilter, setActiveFilter] = useState<string>('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMsg, setSelectedMsg] = useState<number | null>(null);

  const filtered = messages.filter(m => {
    if (activeFilter !== '全部' && m.type !== activeFilter) return false;
    if (searchQuery && !m.title.includes(searchQuery) && !m.desc.includes(searchQuery)) return false;
    return true;
  });

  const unreadCount = messages.filter(m => m.status === 'unread').length;

  const markRead = (id: number) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, status: 'read' as MsgStatus } : m));
    notifyService.markRead(id).catch(() => {});
  };

  const markAllRead = () => {
    setMessages(prev => prev.map(m => m.status === 'unread' ? { ...m, status: 'read' as MsgStatus } : m));
    notifyService.markAllRead().catch(() => {});
  };

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold text-[#1a365d]">消息中心</h1><p className="text-sm text-gray-500 mt-1">统一查看洽谈申请、合作进展、需求审核等各类业务通知</p></div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        <div className="card-base flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center"><Bell className="w-5 h-5 text-red-500" /></div>
          <div><p className="text-xs text-gray-400">未读消息</p><p className="text-xl font-bold text-gray-800">{unreadCount}</p></div>
        </div>
        <div className="card-base flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><MessageSquare className="w-5 h-5 text-blue-500" /></div>
          <div><p className="text-xs text-gray-400">洽谈相关</p><p className="text-xl font-bold text-gray-800">{messages.filter(m => m.type === '洽谈申请' || m.type === '洽谈回复').length}</p></div>
        </div>
        <div className="card-base flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-500" /></div>
          <div><p className="text-xs text-gray-400">合作达成</p><p className="text-xl font-bold text-gray-800">{messages.filter(m => m.type === '合作达成').length}</p></div>
        </div>
        <div className="card-base flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><ShieldCheck className="w-5 h-5 text-amber-500" /></div>
          <div><p className="text-xs text-gray-400">审核通知</p><p className="text-xl font-bold text-gray-800">{messages.filter(m => m.type === '需求审核').length}</p></div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
          {typeFilters.map(f => (
            <button key={f} onClick={() => setActiveFilter(f)} className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${activeFilter === f ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}>
              {f} {f !== '全部' && <span className="text-gray-400">{messages.filter(m => m.type === f).length}</span>}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="搜索消息..." className="pl-9 pr-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 w-48" />
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10"><CheckCheck className="w-3.5 h-3.5" />全部已读</button>
          )}
        </div>
      </div>

      {/* Message List */}
      <div className="space-y-2">
        {filtered.map(msg => (
          <div key={msg.id} onClick={() => { setSelectedMsg(selectedMsg === msg.id ? null : msg.id); if (msg.status === 'unread') markRead(msg.id); }}
            className={`card-base p-0 overflow-hidden cursor-pointer transition-all ${msg.status === 'unread' ? 'border-l-4 border-l-blue-400' : 'hover:shadow-sm'}`}>
            <div className="px-4 py-3">
              <div className="flex items-start gap-3">
                {msg.status === 'unread' && <span className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0" />}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <TypeBadge type={msg.type} />
                    <span className="text-xs text-gray-400">{msg.sender}</span>
                    <span className="text-xs text-gray-300 ml-auto">{msg.time}</span>
                  </div>
                  <p className={`text-sm ${msg.status === 'unread' ? 'font-semibold text-gray-800' : 'text-gray-600'}`}>{msg.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{msg.desc}</p>
                  {selectedMsg === msg.id && msg.action && (
                    <div className="mt-3 flex items-center gap-2">
                      <button className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">{msg.action}</button>
                      {msg.type === '洽谈申请' && (
                        <>
                          <button className="px-3 py-1.5 rounded-lg text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100"><CheckCircle className="w-3 h-3 inline mr-1" />同意洽谈</button>
                          <button className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100"><XCircle className="w-3 h-3 inline mr-1" />拒绝</button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card-base text-center py-12"><MessageSquare className="w-12 h-12 text-gray-200 mx-auto" /><p className="text-gray-400 text-sm mt-2">暂无消息</p></div>
      )}
    </div>
  );
}
