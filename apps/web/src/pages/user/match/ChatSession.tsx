import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft, Send, Paperclip, FileText, Download, MoreHorizontal,
  CheckCircle, XCircle, Ban, Clock, User, Building2, Phone, Mail,
  CheckCheck, FileSpreadsheet, FileCode, Image, AlertTriangle,
  ChevronDown, X, Archive
} from 'lucide-react';
import { matchService } from '@/lib/match';
import { showToast } from '@/components/ModalUtils';

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

interface ChatMessage {
  id: number;
  sender: 'me' | 'partner';
  senderName: string;
  content: string;
  time: string;
  type: 'text' | 'file';
  fileName?: string;
  fileSize?: string;
  read: boolean;
}

interface SessionInfo {
  id: number;
  demandTitle: string;
  partnerName: string;
  partnerType: string;
  contactName: string;
  contactRole: string;
  status: '洽谈中' | '已达成合作' | '已终止';
  startDate: string;
}

// ═══════════════════════════════════════════════════════════
// Mock Data
// ═══════════════════════════════════════════════════════════

const mockSessionInfo: SessionInfo = {
  id: 1, demandTitle: 'AI工业质检联合实验室',
  partnerName: '计算机学院AI实验室', partnerType: '高校院系',
  contactName: '王教授', contactRole: '实验室负责人',
  status: '洽谈中', startDate: '2025-07-10',
};

const mockMessages: ChatMessage[] = [
  { id: 1, sender: 'partner', senderName: '王教授', content: '您好！感谢贵公司对计算机视觉算法的关注。我们实验室在工业质检领域确实有深入研究，想了解一下贵公司的具体需求场景。', time: '2025-07-10 10:00', type: 'text', read: true },
  { id: 2, sender: 'me', senderName: '张明', content: '王教授好！我们主要是做电子元器件质检，目前产线上有很多外观缺陷检测的需求，比如焊点不良、元件错位等。', time: '2025-07-10 10:15', type: 'text', read: true },
  { id: 3, sender: 'partner', senderName: '王教授', content: '这个方向我们很擅长。我们之前做过类似的PCB缺陷检测项目，准确率达到了99.2%。可以发一份技术方案给您参考。', time: '2025-07-10 10:30', type: 'text', read: true },
  { id: 4, sender: 'partner', senderName: '王教授', content: '工业视觉质检技术方案_v2.pdf', time: '2025-07-10 10:31', type: 'file', fileName: '工业视觉质检技术方案_v2.pdf', fileSize: '3.2 MB', read: true },
  { id: 5, sender: 'me', senderName: '张明', content: '太好了！这份方案很详细。我们这边可以提供GPU算力支持和工程化落地团队。关于合作模式，您倾向于技术授权还是联合研发？', time: '2025-07-10 14:20', type: 'text', read: true },
  { id: 6, sender: 'partner', senderName: '王教授', content: '建议采用联合研发模式，我们可以共享知识产权。具体分成比例可以进一步协商。另外，我们下周有一个技术交流会议，方便的话您可以派团队参加。', time: '2025-07-11 09:00', type: 'text', read: true },
  { id: 7, sender: 'me', senderName: '张明', content: '没问题！我安排技术团队参加。请问会议时间和地点是？', time: '2025-07-11 09:30', type: 'text', read: true },
  { id: 8, sender: 'partner', senderName: '王教授', content: '好的，那我们下周一（7月21日）上午9点在学院三楼会议室。我会安排课题组核心成员参加。', time: '2025-07-14 15:30', type: 'text', read: false },
  { id: 9, sender: 'partner', senderName: '王教授', content: '对了，能否请您提前发一下产线样本数据，我们可以先做一些初步分析。', time: '2025-07-14 15:32', type: 'text', read: false },
];

// ═══════════════════════════════════════════════════════════
// File Icon Helper
// ═══════════════════════════════════════════════════════════

function FileIcon({ name }: { name: string }) {
  if (name.endsWith('.pdf')) return <FileText className="w-8 h-8 text-red-400" />;
  if (name.endsWith('.xls') || name.endsWith('.xlsx') || name.endsWith('.csv')) return <FileSpreadsheet className="w-8 h-8 text-green-500" />;
  if (name.endsWith('.py') || name.endsWith('.js') || name.endsWith('.ts')) return <FileCode className="w-8 h-8 text-blue-400" />;
  if (name.endsWith('.jpg') || name.endsWith('.png')) return <Image className="w-8 h-8 text-purple-400" />;
  return <FileText className="w-8 h-8 text-gray-400" />;
}

// ═══════════════════════════════════════════════════════════
// Export Modal
// ═══════════════════════════════════════════════════════════

function ExportModal({ isOpen, onClose, messages }: { isOpen: boolean; onClose: () => void; messages: ChatMessage[] }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[420px] p-6" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-gray-800 mb-1">导出洽谈记录</h3>
        <p className="text-xs text-gray-400 mb-4">共 {messages.length} 条消息</p>
        <div className="space-y-2">
          <button className="w-full flex items-center gap-3 p-3 rounded-xl border border-gray-150 hover:border-[#1a365d]/30 hover:bg-[#1a365d]/[0.02] transition-all text-left">
            <FileSpreadsheet className="w-5 h-5 text-green-600" />
            <div>
              <p className="text-sm font-medium text-gray-700">导出为 Excel</p>
              <p className="text-xs text-gray-400">包含时间、发送人、内容等完整字段</p>
            </div>
          </button>
          <button className="w-full flex items-center gap-3 p-3 rounded-xl border border-gray-150 hover:border-[#1a365d]/30 hover:bg-[#1a365d]/[0.02] transition-all text-left">
            <FileText className="w-5 h-5 text-red-500" />
            <div>
              <p className="text-sm font-medium text-gray-700">导出为 PDF</p>
              <p className="text-xs text-gray-400">适合打印归档，含格式排版</p>
            </div>
          </button>
        </div>
        <div className="flex justify-end mt-4">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50">关闭</button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Status Update Modal
// ═══════════════════════════════════════════════════════════

function StatusUpdateModal({
  isOpen, onClose, currentStatus, onUpdate,
}: {
  isOpen: boolean; onClose: () => void; currentStatus: string;
  onUpdate: (status: '洽谈中' | '已达成合作' | '已终止') => void;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[360px] p-6" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">更新洽谈状态</h3>
        <div className="space-y-2">
          {[
            { status: '洽谈中' as const, label: '洽谈中', desc: '双方正在沟通协商', icon: Clock, color: 'text-amber-600' },
            { status: '已达成合作' as const, label: '已达成合作', desc: '双方已确认合作，进入执行阶段', icon: CheckCircle, color: 'text-green-600' },
            { status: '已终止' as const, label: '已终止', desc: '洽谈结束，不再继续', icon: Ban, color: 'text-gray-500' },
          ].map(opt => (
            <button
              key={opt.status}
              onClick={() => { onUpdate(opt.status); onClose(); }}
              disabled={currentStatus === opt.status}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                currentStatus === opt.status
                  ? 'border-[#1a365d] bg-[#1a365d]/5'
                  : 'border-gray-150 hover:border-[#1a365d]/30 hover:bg-[#1a365d]/[0.02]'
              }`}
            >
              <opt.icon className={`w-5 h-5 ${opt.color}`} />
              <div>
                <p className="text-sm font-medium text-gray-700">{opt.label}</p>
                <p className="text-xs text-gray-400">{opt.desc}</p>
              </div>
              {currentStatus === opt.status && <CheckCircle className="w-4 h-4 text-[#1a365d] ml-auto" />}
            </button>
          ))}
        </div>
        <div className="flex justify-end mt-4">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50">取消</button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Main ChatSession Component
// ═══════════════════════════════════════════════════════════

const SESSION_STATUS_LABEL: Record<string, SessionInfo['status']> = {
  chatting: '洽谈中', cooperated: '已达成合作', terminated: '已终止',
};

export default function ChatSession({ sessionId, onBack }: { sessionId: number; onBack: () => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>(mockMessages);
  const [inputText, setInputText] = useState('');
  const [info, setInfo] = useState<SessionInfo>(mockSessionInfo);
  const [apiMode, setApiMode] = useState(false);

  // 加载后端会话与消息；后端不可达时保留演示数据
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [session, msgs] = await Promise.all([
          matchService.getSession(sessionId),
          matchService.listMessages(sessionId),
        ]);
        if (cancelled) return;
        setInfo({
          id: session.id,
          demandTitle: session.title,
          partnerName: session.partnerName,
          partnerType: session.partnerType,
          contactName: session.contactName,
          contactRole: session.contactRole,
          status: SESSION_STATUS_LABEL[session.status] ?? '洽谈中',
          startDate: '',
        });
        setMessages(msgs.filter(m => m.type !== 'system').map(m => ({
          id: m.id,
          sender: m.isMine ? 'me' : 'partner',
          senderName: m.senderName,
          content: m.content,
          time: m.time,
          type: m.type === 'file' ? 'file' : 'text',
          read: true,
        })));
        setApiMode(true);
      } catch { /* 离线降级 */ }
    })();
    return () => { cancelled = true; };
  }, [sessionId]);
  const [showExport, setShowExport] = useState(false);
  const [showStatusUpdate, setShowStatusUpdate] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text) return;
    setInputText('');
    if (apiMode) {
      try {
        const m = await matchService.sendMessage(sessionId, text);
        setMessages(prev => [...prev, {
          id: m.id, sender: 'me', senderName: m.senderName, content: m.content,
          time: m.time, type: 'text', read: false,
        }]);
        return;
      } catch (e) {
        showToast(e instanceof Error ? e.message : '发送失败', 'error');
        return;
      }
    }
    const newMsg: ChatMessage = {
      id: Date.now(),
      sender: 'me',
      senderName: '张明',
      content: text,
      time: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '-'),
      type: 'text',
      read: false,
    };
    setMessages(prev => [...prev, newMsg]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleStatusUpdate = async (status: '洽谈中' | '已达成合作' | '已终止') => {
    if (apiMode && status !== '洽谈中') {
      try {
        await matchService.updateSessionStatus(sessionId, status === '已达成合作' ? 'cooperated' : 'terminated');
        showToast(status === '已达成合作' ? '合作已达成，已生成合作项目' : '洽谈已终止', 'success');
      } catch (e) {
        showToast(e instanceof Error ? e.message : '状态更新失败', 'error');
        return;
      }
    }
    setInfo(prev => ({ ...prev, status }));
  };

  // Mark unread messages as read
  useEffect(() => {
    setMessages(prev => prev.map(m => ({ ...m, read: true })));
  }, []);

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white rounded-2xl border border-gray-200 overflow-hidden">
      {/* ── Header ── */}
      <div className="shrink-0 px-4 py-3 border-b border-gray-100 flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="w-9 h-9 rounded-full bg-[#1a365d]/10 flex items-center justify-center shrink-0">
          <User className="w-4 h-4 text-[#1a365d]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-800 truncate">{info.demandTitle}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
              info.status === '已达成合作' ? 'bg-green-50 text-green-600' :
              info.status === '已终止' ? 'bg-gray-50 text-gray-500' :
              'bg-amber-50 text-amber-600'
            }`}>
              {info.status}
            </span>
          </div>
          <p className="text-xs text-gray-400 flex items-center gap-1">
            <Building2 className="w-3 h-3" /> {info.partnerName} · {info.contactName}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setShowStatusUpdate(true)}
            className="px-2.5 py-1.5 rounded-lg text-xs text-gray-500 hover:bg-gray-50 flex items-center gap-1"
          >
            <Clock className="w-3 h-3" /> 更新状态
          </button>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-30">
                <button onClick={() => { setShowExport(true); setShowMenu(false); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
                  <Download className="w-4 h-4" /> 导出记录
                </button>
                <button onClick={() => setShowMenu(false)} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
                  <Archive className="w-4 h-4" /> 归档会话
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Messages Area ── */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Session Start Notice */}
        <div className="text-center">
          <span className="text-[10px] text-gray-400 bg-gray-50 px-3 py-1 rounded-full">
            洽谈会话已开启 · {info.startDate}
          </span>
        </div>

        {messages.map((msg, idx) => {
          const isMe = msg.sender === 'me';
          const showAvatar = idx === 0 || messages[idx - 1].sender !== msg.sender;

          if (msg.type === 'file') {
            return (
              <div key={msg.id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
                {!isMe && showAvatar && (
                  <div className="w-7 h-7 rounded-full bg-[#1a365d]/10 flex items-center justify-center shrink-0 self-end">
                    <User className="w-3.5 h-3.5 text-[#1a365d]" />
                  </div>
                )}
                {!isMe && !showAvatar && <div className="w-7 shrink-0" />}
                <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                  {showAvatar && (
                    <p className={`text-[10px] text-gray-400 mb-1 ${isMe ? 'text-right' : ''}`}>{msg.senderName}</p>
                  )}
                  <div className={`p-3 rounded-xl border ${
                    isMe ? 'bg-[#1a365d]/5 border-[#1a365d]/10' : 'bg-gray-50 border-gray-100'
                  }`}>
                    <div className="flex items-center gap-3">
                      <FileIcon name={msg.fileName || ''} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-700 truncate">{msg.fileName}</p>
                        <p className="text-xs text-gray-400">{msg.fileSize}</p>
                      </div>
                      <button className="p-1.5 rounded-lg hover:bg-white/50 text-gray-400 hover:text-[#1a365d]">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className={`text-[10px] text-gray-300 mt-1 flex items-center gap-1 ${isMe ? 'justify-end' : ''}`}>
                    {msg.time}
                    {isMe && msg.read && <CheckCheck className="w-3 h-3 text-blue-400" />}
                  </p>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
              {!isMe && showAvatar && (
                <div className="w-7 h-7 rounded-full bg-[#1a365d]/10 flex items-center justify-center shrink-0 self-end">
                  <User className="w-3.5 h-3.5 text-[#1a365d]" />
                </div>
              )}
              {!isMe && !showAvatar && <div className="w-7 shrink-0" />}
              <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                {showAvatar && (
                  <p className={`text-[10px] text-gray-400 mb-1 ${isMe ? 'text-right' : ''}`}>{msg.senderName}</p>
                )}
                <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  isMe
                    ? 'bg-[#1a365d] text-white rounded-br-sm'
                    : 'bg-gray-100 text-gray-700 rounded-bl-sm'
                }`}>
                  {msg.content}
                </div>
                <p className={`text-[10px] text-gray-300 mt-1 flex items-center gap-1 ${isMe ? 'justify-end' : ''}`}>
                  {msg.time}
                  {isMe && msg.read && <CheckCheck className="w-3 h-3 text-blue-400" />}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Input Area ── */}
      <div className="shrink-0 border-t border-gray-100 px-4 py-3">
        <div className="flex items-end gap-2">
          <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors shrink-0">
            <Paperclip className="w-5 h-5" />
          </button>
          <div className="flex-1 relative">
            <textarea
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入消息...（Enter发送，Shift+Enter换行）"
              rows={1}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 focus:border-[#1a365d] resize-none max-h-[100px]"
              style={{ minHeight: 40 }}
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!inputText.trim()}
            className="p-2.5 rounded-xl text-white bg-[#1a365d] hover:bg-[#2c5282] disabled:opacity-30 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-gray-300 mt-1.5 text-center">
          所有消息将永久留存作为审计凭证 · 洽谈内容受《信息保密协议》保护
        </p>
      </div>

      {/* ── Modals ── */}
      <ExportModal isOpen={showExport} onClose={() => setShowExport(false)} messages={messages} />
      <StatusUpdateModal
        isOpen={showStatusUpdate}
        onClose={() => setShowStatusUpdate(false)}
        currentStatus={info.status}
        onUpdate={handleStatusUpdate}
      />
    </div>
  );
}
