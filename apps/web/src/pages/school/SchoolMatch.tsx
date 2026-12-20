import { useState, useMemo, useEffect } from 'react';
import {
  Handshake, Plus, Zap, MessageSquare, Search, Building2,
  FileText, Eye, X, Clock, DollarSign, User, Send,
  CheckCircle, XCircle, ArrowRight, Star, Bookmark,
  Users, BarChart3, TrendingUp, Tag, Bell, RotateCcw,
  Calendar, ChevronDown, Ban, Info
} from 'lucide-react';
import {
  COOPERATION_TYPES, BUDGET_RANGES, DEMAND_STATUS,
  getCoopTypeLabel, getBudgetLabel, getDemandStatusMeta,
  canStartNegotiation, canAiMatch,
} from '../user/match/enums';
import type { DemandStatus } from '../user/match/enums';
import ChatSession from '../user/match/ChatSession';
import { matchService } from '@/lib/match';
import { showToast } from '@/components/ModalUtils';
import SchoolTalent from './SchoolTalent';
import SchoolResearch from './SchoolResearch';
import SchoolProfessor from './SchoolProfessor';
import SchoolPatent from './SchoolPatent';

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

type SortField = 'default' | 'deadline' | 'budget' | 'time' | 'matches';
type TabKey = 'my_demands' | 'my_supplies' | 'enterprise_demands' | 'enterprise_supply' | 'negotiations' | 'projects';
type NegoSubTab = 'pending_me' | 'my_sent' | 'chatting';
type ValidityFilter = '全部' | '7天内' | '30天内' | '已过期';
type TalkCountFilter = '全部' | '0条' | '1-5条' | '5条以上';

interface Demand {
  id: number; title: string; org: string; orgType: string;
  contact: string; contactRole: string; type: string;
  tags: string[]; budget: string; budgetNote: string;
  deadline: string; status: DemandStatus;
  intro: string; publishTime: string;
  对接企业数: number; 我方已洽谈: boolean;
  isSupply?: boolean; matched?: boolean; views: number;
  unread?: boolean;
  rejectReason?: string;
}

interface NegotiationItem {
  id: number;
  title: string;
  targetOrg: string;
  targetContact: string;
  targetRole: string;
  type: string;
  direction: 'incoming' | 'outgoing';
  intentStatus: 'pending' | 'accepted' | 'rejected' | 'chatting';
  message: string;
  time: string;
  unread: boolean;
  isSupply: boolean;
  budget: string;
  sessionId: number;
}

// ═══════════════════════════════════════════════════════════
// Mock Data
// ═══════════════════════════════════════════════════════════

const myDemands: Demand[] = [
  { id: 101, title: '计算机视觉算法研发合作', org: '计算机学院AI实验室', orgType: '高校院系', contact: '王教授', contactRole: '实验室负责人', type: 'tech_rnd', tags: ['计算机视觉', '工业质检'], budget: '50-80万', budgetNote: '', deadline: '2025-09-30', status: 'recruiting', intro: '寻求具有计算机视觉研发能力的企业合作，共同开发工业质检场景的视觉检测算法。', publishTime: '2025-07-11', 对接企业数: 3, 我方已洽谈: false, matched: false, views: 45, unread: false },
  { id: 102, title: '新型纳米材料联合研发', org: '材料科学与工程学院', orgType: '高校院系', contact: '李教授', contactRole: '课题组组长', type: 'joint_research', tags: ['纳米材料', '航空航天'], budget: '100-200万', budgetNote: '', deadline: '2025-12-31', status: 'negotiating', intro: '联合开展纳米涂层材料在航空航天领域的应用研究，需企业方提供中试场地。', publishTime: '2025-07-08', 对接企业数: 2, 我方已洽谈: true, matched: true, views: 32, unread: true },
  { id: 103, title: '金融科技人才培养计划', org: '经济管理学院', orgType: '高校院系', contact: '张主任', contactRole: '系主任', type: 'talent', tags: ['金融科技', '人才培养'], budget: '30-50万', budgetNote: '', deadline: '2025-08-15', status: 'recruiting', intro: '面向校友金融科技企业定向培养复合型人才，企业提供实训基地和导师资源。', publishTime: '2025-06-20', 对接企业数: 5, 我方已洽谈: false, matched: false, views: 67, unread: false },
  { id: 104, title: '物联网传感器技术采购', org: '电子信息学院', orgType: '高校院系', contact: '赵教授', contactRole: '课题组组长', type: 'equipment', tags: ['物联网', '传感器'], budget: '20-30万', budgetNote: '', deadline: '2025-08-30', status: 'reviewing', intro: '采购一批高精度工业级传感器用于实验室建设，要求支持LoRaWAN协议。', publishTime: '2025-07-12', 对接企业数: 0, 我方已洽谈: false, matched: false, views: 18, unread: false },
];

const mySupplies: Demand[] = [
  { id: 301, title: '计算机视觉算法技术授权', org: '计算机学院AI实验室', orgType: '高校院系', contact: '王教授', contactRole: '实验室负责人', type: 'tech_rnd', tags: ['计算机视觉', '算法授权'], budget: '面议', budgetNote: '', deadline: '长期有效', status: 'recruiting', intro: '本实验室具备成熟的工业视觉检测算法，可对外提供技术授权、定制开发、联合攻关等合作方式。', publishTime: '2025-07-01', 对接企业数: 4, 我方已洽谈: false, isSupply: true, matched: false, views: 89, unread: false },
  { id: 302, title: 'GPU算力共享服务', org: '计算机学院AI实验室', orgType: '高校院系', contact: '王教授', contactRole: '实验室负责人', type: 'data_sharing', tags: ['GPU算力', '云计算'], budget: '面议', budgetNote: '校友企业享8折优惠', deadline: '长期有效', status: 'negotiating', intro: '提供GPU算力租赁、模型训练环境、大数据处理平台等基础设施服务。', publishTime: '2025-06-28', 对接企业数: 6, 我方已洽谈: true, isSupply: true, matched: true, views: 42, unread: true },
  { id: 303, title: '金融科技人才联合培养', org: '经济管理学院', orgType: '高校院系', contact: '张主任', contactRole: '系主任', type: 'talent', tags: ['金融科技', '人才培养'], budget: '30-50万', budgetNote: '', deadline: '2025-12-31', status: 'recruiting', intro: '面向校友金融科技企业定向培养复合型人才，提供完整的实训体系。', publishTime: '2025-07-09', 对接企业数: 3, 我方已洽谈: false, isSupply: true, matched: false, views: 56, unread: false },
];

const mockEnterpriseDemands: Demand[] = [
  { id: 501, title: '智能风控系统技术攻关', org: '校友金融科技公司', orgType: '校友企业', contact: '陈总', contactRole: 'CTO', type: 'tech_rnd', tags: ['FinTech', '风控'], budget: '80-120万', budgetNote: '可分阶段付款', deadline: '2025-10-30', status: 'recruiting', intro: '寻求高校科研团队合作开发基于图神经网络的智能风控引擎。', publishTime: '2025-07-10', 对接企业数: 2, 我方已洽谈: false, matched: false, views: 28, unread: true },
  { id: 502, title: 'AI算法工程师招聘', org: '智云科技有限公司', orgType: '校友企业', contact: '张明', contactRole: '创始人', type: 'talent', tags: ['AI', '算法'], budget: '面议', budgetNote: '年薪30-60万', deadline: '2025-08-20', status: 'negotiating', intro: '招聘3-5名AI算法工程师，负责计算机视觉和自然语言处理项目。', publishTime: '2025-07-09', 对接企业数: 8, 我方已洽谈: true, matched: true, views: 56, unread: false },
  { id: 503, title: '边缘计算平台开发外包', org: '智联物联科技有限公司', orgType: '校友企业', contact: '刘总', contactRole: '技术VP', type: 'joint_research', tags: ['边缘计算', 'IoT'], budget: '60-100万', budgetNote: '按里程碑付款', deadline: '2025-11-30', status: 'recruiting', intro: '外包开发一套边缘计算管理平台，支持设备接入、数据预处理、远程运维。', publishTime: '2025-07-12', 对接企业数: 1, 我方已洽谈: false, matched: false, views: 15, unread: true },
];

const mockSupplyList: Demand[] = [
  { id: 201, title: '工业视觉检测算法技术授权', org: '智云科技有限公司', orgType: '校友企业', contact: '张明', contactRole: '创始人', type: 'tech_rnd', tags: ['计算机视觉', '算法授权'], budget: '面议', budgetNote: '', deadline: '长期有效', status: 'recruiting', intro: '本公司具备成熟的工业视觉检测算法，可对外提供技术授权、定制开发、联合攻关等合作方式。', publishTime: '2025-07-01', 对接企业数: 4, 我方已洽谈: false, isSupply: true, matched: false, views: 89, unread: false },
  { id: 202, title: 'GPU算力租赁与大数据平台', org: '蓝海数据服务有限公司', orgType: '校友企业', contact: '李总', contactRole: 'CEO', type: 'data_sharing', tags: ['云计算', 'GPU算力'], budget: '面议', budgetNote: '校友企业享受8折优惠', deadline: '长期有效', status: 'recruiting', intro: '提供GPU算力租赁、云存储、大数据处理平台等基础设施服务。', publishTime: '2025-06-28', 对接企业数: 6, 我方已洽谈: false, isSupply: true, matched: false, views: 42, unread: false },
  { id: 203, title: 'AI算法工程师招聘服务', org: '智联物联科技有限公司', orgType: '校友企业', contact: '王经理', contactRole: '技术总监', type: 'talent', tags: ['AI人才', '招聘服务'], budget: '面议', budgetNote: '', deadline: '2025-08-20', status: 'recruiting', intro: '提供AI算法工程师推荐服务，已积累500+高质量候选人库。', publishTime: '2025-07-09', 对接企业数: 8, 我方已洽谈: false, isSupply: true, matched: false, views: 56, unread: true },
];

interface Project {
  id: number;
  title: string;
  partner: string;
  type: string;
  status: '洽谈中' | '签约中' | '已落地';
  startDate: string;
  progress: number;
}

const mockCooperationProjects: Project[] = [
  { id: 1, title: 'AI工业质检联合实验室', partner: '计算机学院AI实验室', type: '联合研发', status: '签约中', startDate: '2025-07-10', progress: 60 },
  { id: 2, title: '金融科技人才培养', partner: '经济管理学院', type: '人才招聘', status: '已落地', startDate: '2025-07-08', progress: 100 },
  { id: 3, title: '边缘计算平台开发', partner: '智联物联科技', type: '项目外包', status: '已落地', startDate: '2025-06-20', progress: 100 },
];

const negotiationMockData: NegotiationItem[] = [
  {
    id: 1001, title: 'AI视觉算法研发合作', targetOrg: '智云科技有限公司', targetContact: '张明', targetRole: '创始人',
    type: '技术攻关', direction: 'incoming', intentStatus: 'pending',
    message: '张明对贵实验室发布的「计算机视觉算法研发合作」需求非常感兴趣，希望能安排技术对接会议。',
    time: '2025-07-18 09:30', unread: true, isSupply: false, budget: '50-80万', sessionId: 1,
  },
  {
    id: 1002, title: 'GPU算力共享服务', targetOrg: '蓝海数据服务有限公司', targetContact: '李总', targetRole: 'CEO',
    type: '数据共享', direction: 'incoming', intentStatus: 'pending',
    message: '李总看到贵实验室的GPU算力共享供给，希望租赁算力用于大数据分析项目。',
    time: '2025-07-17 16:20', unread: true, isSupply: true, budget: '面议', sessionId: 2,
  },
  {
    id: 1003, title: '金融科技人才培养', targetOrg: '校友金融科技公司', targetContact: '陈总', targetRole: 'CEO',
    type: '人才招聘', direction: 'incoming', intentStatus: 'pending',
    message: '陈总希望与贵学院合作开展金融科技人才定向培养计划，愿意提供实训基地。',
    time: '2025-07-16 11:00', unread: false, isSupply: false, budget: '30-50万', sessionId: 3,
  },
  {
    id: 2001, title: '工业视觉检测算法技术授权', targetOrg: '智云科技有限公司', targetContact: '张明', targetRole: '创始人',
    type: '技术攻关', direction: 'outgoing', intentStatus: 'accepted',
    message: '我方对贵司的工业视觉检测算法技术授权供给感兴趣，希望能进一步了解合作模式。',
    time: '2025-07-15 14:30', unread: false, isSupply: true, budget: '面议', sessionId: 4,
  },
  {
    id: 2002, title: 'AI算法工程师招聘服务', targetOrg: '智联物联科技有限公司', targetContact: '王经理', targetRole: '技术总监',
    type: '人才招聘', direction: 'outgoing', intentStatus: 'pending',
    message: '我方正在招聘AI算法工程师，对贵司的招聘服务感兴趣，希望能了解候选人质量和收费标准。',
    time: '2025-07-14 10:00', unread: false, isSupply: true, budget: '面议', sessionId: 5,
  },
  {
    id: 2003, title: '边缘计算平台开发外包', targetOrg: '智联物联科技有限公司', targetContact: '刘总', targetRole: '技术VP',
    type: '项目外包', direction: 'outgoing', intentStatus: 'rejected',
    message: '我方具备边缘计算平台开发能力，希望承接该外包项目。',
    time: '2025-07-10 09:15', unread: false, isSupply: false, budget: '60-100万', sessionId: 6,
  },
  {
    id: 3001, title: 'AI工业质检联合实验室', targetOrg: '智云科技有限公司', targetContact: '张明', targetRole: '创始人',
    type: '联合研发', direction: 'incoming', intentStatus: 'chatting',
    message: '双方已确认合作意向，正在讨论技术方案和知识产权分配。最新回复：方案A可行，建议下周会面。',
    time: '2025-07-18 08:45', unread: true, isSupply: false, budget: '100-200万', sessionId: 7,
  },
  {
    id: 3002, title: '金融科技人才联合培养', targetOrg: '经济管理学院', targetContact: '张主任', targetRole: '系主任',
    type: '人才招聘', direction: 'incoming', intentStatus: 'chatting',
    message: '已确认培养方案，正在讨论实训周期和考核标准。最新回复：同意贵司提出的3个月实训计划。',
    time: '2025-07-17 15:20', unread: false, isSupply: false, budget: '30-50万', sessionId: 8,
  },
];

// ═══════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════

function StatusBadge({ status }: { status: DemandStatus | string }) {
  const meta = getDemandStatusMeta(status);
  return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border" style={{ color: meta.color, backgroundColor: meta.bg, borderColor: meta.bg }}>{meta.label}</span>;
}

function isExpired(deadline: string) {
  if (deadline === '长期有效') return false;
  return new Date(deadline) < new Date('2025-07-18');
}

function isExpiringSoon(deadline: string, days: number) {
  if (deadline === '长期有效') return false;
  const d = new Date(deadline);
  const now = new Date('2025-07-18');
  const diff = (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return diff >= 0 && diff <= days;
}

// ── Talk Modal ──
function TalkModal({ demand, onClose, onSubmit }: { demand: Demand | null; onClose: () => void; onSubmit?: () => void }) {
  if (!demand) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[520px] max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h3 className="text-base font-semibold text-[#1a365d]">发起合作洽谈</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="p-3 bg-blue-50 rounded-xl"><p className="text-xs text-[#1a365d] font-medium">{demand.title}</p><p className="text-xs text-gray-400 mt-1">{demand.org}</p></div>
          <div><label className="block text-xs text-gray-500 mb-1.5">合作意向说明 <span className="text-red-500">*</span></label><textarea rows={4} placeholder="请简要说明您的合作意向、可提供的技术/资源、预期合作模式..." className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 resize-none" /></div>
          <div><label className="block text-xs text-gray-500 mb-1.5">联系人</label><input placeholder="联系人姓名" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-gray-500 mb-1.5">联系电话</label><input placeholder="手机号" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
            <div><label className="block text-xs text-gray-500 mb-1.5">联系邮箱</label><input placeholder="邮箱地址" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50">取消</button>
          <button onClick={onSubmit || onClose} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]"><Send className="w-4 h-4 inline mr-1" />提交洽谈意向</button>
        </div>
      </div>
    </div>
  );
}

// ── Publish Modal ──
function PublishModal({ isOpen, onClose, mode, onSubmit }: {
  isOpen: boolean; onClose: () => void; mode: 'demand' | 'supply';
  onSubmit: (form: { title: string; type: string; budget: string; intro: string; tags: string[]; deadline: string }, submit: boolean) => void;
}) {
  const [title, setTitle] = useState('');
  const [coopType, setCoopType] = useState<string>(COOPERATION_TYPES[0].value);
  const [budgetRange, setBudgetRange] = useState('negotiable');
  const [deadline, setDeadline] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [intro, setIntro] = useState('');
  if (!isOpen) return null;
  const isDemand = mode === 'demand';

  const buildForm = () => ({
    title: title.trim(),
    type: getCoopTypeLabel(coopType),
    budget: getBudgetLabel(budgetRange),
    intro: intro.trim(),
    tags: tagsText.split(/[,，]/).map(t => t.trim()).filter(Boolean),
    deadline,
  });

  const handle = (submit: boolean) => {
    if (!title.trim()) { showToast(`请填写${isDemand ? '需求' : '供给'}标题`, 'error'); return; }
    onSubmit(buildForm(), submit);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[560px] max-h-[85vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h3 className="text-base font-semibold text-[#1a365d]">{isDemand ? '发布科研需求' : '发布供给'}</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div><label className="block text-xs text-gray-500 mb-1.5">{isDemand ? '需求标题' : '供给标题'} <span className="text-red-500">*</span></label><input value={title} onChange={e => setTitle(e.target.value)} placeholder={isDemand ? '如：计算机视觉算法研发合作' : '如：工业视觉检测算法技术授权'} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-gray-500 mb-1.5">合作类型</label>
              <select value={coopType} onChange={e => setCoopType(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">{COOPERATION_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}</select>
            </div>
            <div><label className="block text-xs text-gray-500 mb-1.5">预算区间</label>
              <select value={budgetRange} onChange={e => setBudgetRange(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">{BUDGET_RANGES.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}</select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-gray-500 mb-1.5">{isDemand ? '截止时间' : '有效期至'}</label><input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
            <div><label className="block text-xs text-gray-500 mb-1.5">{isDemand ? '需求标签' : '供给标签'}</label><input value={tagsText} onChange={e => setTagsText(e.target.value)} placeholder={isDemand ? '如：计算机视觉, 工业质检' : '如：算法授权, GPU算力'} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
          </div>
          <div><label className="block text-xs text-gray-500 mb-1.5">{isDemand ? '需求描述' : '供给描述'}</label><textarea rows={4} value={intro} onChange={e => setIntro(e.target.value)} placeholder={isDemand ? '详细描述您的科研需求...' : '详细描述您可提供的技术、资源或服务...'} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none" /></div>
        </div>
        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50">取消</button>
          <button onClick={() => handle(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">保存草稿</button>
          <button onClick={() => handle(true)} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#16a34a] hover:bg-[#15803d]">提交审核</button>
        </div>
      </div>
    </div>
  );
}

// ── Renew Modal ──
function RenewModal({ demand, onClose, onRenew }: { demand: Demand | null; onClose: () => void; onRenew: (date: string) => void }) {
  const [date, setDate] = useState('');
  if (!demand) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[440px]" onClick={e => e.stopPropagation()}>
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#1a365d]">续期设置</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-400">续期对象</p>
            <p className="text-sm font-medium text-gray-700 mt-0.5">{demand.title}</p>
            <p className="text-xs text-gray-500">当前截止: {demand.deadline}</p>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">新截止时间 <span className="text-red-500">*</span></label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
          <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg">
            <Info className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-700">续期后需求将恢复为「招募中」状态，已收到的洽谈意向不受影响。</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50">取消</button>
          <button onClick={() => date && onRenew(date)} disabled={!date} className={`px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] ${!date ? 'opacity-50 cursor-not-allowed' : ''}`}>确认续期</button>
        </div>
      </div>
    </div>
  );
}

// ── Edit Modal（草稿/已驳回：编辑后重新提交）──
function EditPublishModal({ demand, onClose, onSave }: {
  demand: Demand | null;
  onClose: () => void;
  onSave: (form: { title: string; type: string; budget: string; intro: string; tags: string[]; deadline: string }) => void;
}) {
  const [title, setTitle] = useState(demand?.title ?? '');
  const [coopType, setCoopType] = useState<string>(
    COOPERATION_TYPES.find(t => t.value === demand?.type || t.label === demand?.type)?.value ?? COOPERATION_TYPES[0].value,
  );
  const [budget, setBudget] = useState(demand?.budget ?? '');
  const [deadline, setDeadline] = useState(demand && /^\d{4}-\d{2}-\d{2}$/.test(demand.deadline) ? demand.deadline : '');
  const [tagsText, setTagsText] = useState(demand?.tags.join(', ') ?? '');
  const [intro, setIntro] = useState(demand?.intro ?? '');
  if (!demand) return null;
  const isDemand = !demand.isSupply;

  const handle = () => {
    if (!title.trim()) { showToast('请填写标题', 'error'); return; }
    onSave({
      title: title.trim(), type: getCoopTypeLabel(coopType), budget: budget.trim() || '面议',
      intro: intro.trim(), tags: tagsText.split(/[,，]/).map(t => t.trim()).filter(Boolean), deadline,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[560px] max-h-[85vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h3 className="text-base font-semibold text-[#1a365d]">{isDemand ? '编辑需求' : '编辑供给'}</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        <div className="p-5 space-y-4">
          {demand.status === 'rejected' && demand.rejectReason && (
            <div className="flex items-start gap-2 p-3 bg-red-50 rounded-lg">
              <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <p className="text-xs text-red-700">驳回原因：{demand.rejectReason}。修改保存后请点击「重新提交」。</p>
            </div>
          )}
          <div><label className="block text-xs text-gray-500 mb-1.5">{isDemand ? '需求标题' : '供给标题'} <span className="text-red-500">*</span></label><input value={title} onChange={e => setTitle(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-gray-500 mb-1.5">合作类型</label>
              <select value={coopType} onChange={e => setCoopType(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">{COOPERATION_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}</select>
            </div>
            <div><label className="block text-xs text-gray-500 mb-1.5">预算</label>
              <input value={budget} onChange={e => setBudget(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-gray-500 mb-1.5">{isDemand ? '截止时间' : '有效期至'}</label><input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
            <div><label className="block text-xs text-gray-500 mb-1.5">标签</label><input value={tagsText} onChange={e => setTagsText(e.target.value)} placeholder="用逗号分隔" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
          </div>
          <div><label className="block text-xs text-gray-500 mb-1.5">{isDemand ? '需求描述' : '供给描述'}</label><textarea rows={4} value={intro} onChange={e => setIntro(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none" /></div>
        </div>
        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50">取消</button>
          <button onClick={handle} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]">保存修改</button>
        </div>
      </div>
    </div>
  );
}

// ── Empty State ──
function EmptyState({ title, desc, icon: Icon, action }: { title: string; desc: string; icon: typeof Search; action?: React.ReactNode }) {
  return (
    <div className="card-base text-center py-12">
      <Icon className="w-12 h-12 text-gray-200 mx-auto" />
      <p className="text-gray-400 text-sm mt-3">{title}</p>
      <p className="text-gray-400 text-xs mt-1">{desc}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Demand Card (with unread dot, favorite, management actions)
// ═══════════════════════════════════════════════════════════

function DemandCard({
  demand, onDetail, onTalk, onMatch, onToggleFav, isFav, isOwn,
  onViewIntents, onRenew, onDelist, onEdit, onSubmitReview, onDelete, onWithdrawReview,
}: {
  demand: Demand; onDetail: (d: Demand) => void; onTalk: (d: Demand) => void; onMatch: (d: Demand) => void;
  onToggleFav: (id: number) => void; isFav: boolean; isOwn?: boolean;
  onViewIntents?: (d: Demand) => void; onRenew?: (d: Demand) => void; onDelist?: (d: Demand) => void;
  onEdit?: (d: Demand) => void; onSubmitReview?: (d: Demand) => void; onDelete?: (d: Demand) => void;
  onWithdrawReview?: (d: Demand) => void;
}) {
  const expired = isExpired(demand.deadline);
  const canMatch = canAiMatch(demand.status);
  const canTalk = canStartNegotiation(demand.status) && demand.isSupply;

  return (
    <div className={`card-base p-0 overflow-hidden relative transition-all ${expired ? 'opacity-60' : 'hover:shadow-md'}`}>
      {expired && <div className="absolute top-0 right-0 bg-gray-400 text-white text-[10px] px-2 py-0.5 rounded-bl-lg z-10">已过期</div>}
      {demand.unread && !expired && <span className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-white z-10" />}

      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-[#1a365d]/10 flex items-center justify-center"><Building2 className="w-5 h-5 text-[#1a365d]" /></div>
            <div>
              <h4 className="font-semibold text-gray-800 text-sm">{demand.title}</h4>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-gray-500">{demand.org}</span>
                <span className="badge badge-default text-[10px]">{getCoopTypeLabel(demand.type)}</span>
                <StatusBadge status={demand.status} />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => onToggleFav(demand.id)} className={`p-1.5 rounded-lg transition-colors ${isFav ? 'text-amber-500 bg-amber-50' : 'text-gray-300 hover:text-amber-400 hover:bg-gray-50'}`}>
              <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
            </button>
            <button onClick={() => onDetail(demand)} className="p-1.5 rounded-lg hover:bg-gray-100"><Eye className="w-4 h-4 text-gray-400" /></button>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-3 flex-wrap">{demand.tags.map(t => <span key={t} className="badge badge-default text-xs"><Tag className="w-3 h-3 inline mr-0.5" />{t}</span>)}</div>

        <div className="grid grid-cols-3 gap-3 text-xs text-gray-400 mb-3">
          <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />{demand.budget}</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{demand.deadline}</span>
          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{demand.对接企业数} 家对接</span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {canTalk && (
            <button onClick={() => onTalk(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]"><MessageSquare className="w-3.5 h-3.5" />发起洽谈</button>
          )}
          {demand.isSupply && canMatch && (
            <button onClick={() => onMatch(demand)} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium ${demand.matched ? 'bg-green-50 text-green-600' : 'bg-[#c9a84c]/10 text-[#c9a84c] hover:bg-[#c9a84c]/20'}`}>{demand.matched ? <CheckCircle className="w-3.5 h-3.5" /> : <Zap className="w-3.5 h-3.5" />}{demand.matched ? '已AI匹配' : 'AI匹配'}</button>
          )}

          {/* Own resource management actions */}
          {isOwn && (
            <>
              {demand.status === 'rejected' && demand.rejectReason && (
                <span className="w-full text-xs text-red-500 flex items-center gap-1"><XCircle className="w-3.5 h-3.5 shrink-0" />驳回原因：{demand.rejectReason}</span>
              )}
              {(demand.status === 'draft' || demand.status === 'rejected') && onEdit && (
                <button onClick={() => onEdit(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10">
                  <FileText className="w-3.5 h-3.5" />编辑
                </button>
              )}
              {(demand.status === 'draft' || demand.status === 'rejected') && onSubmitReview && (
                <button onClick={() => onSubmitReview(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-green-600 hover:bg-green-700">
                  <Send className="w-3.5 h-3.5" />{demand.status === 'rejected' ? '重新提交' : '提交审核'}
                </button>
              )}
              {(demand.status === 'draft' || demand.status === 'rejected') && onDelete && (
                <button onClick={() => onDelete(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100">
                  <XCircle className="w-3.5 h-3.5" />删除
                </button>
              )}
              {demand.status === 'reviewing' && onWithdrawReview && (
                <button onClick={() => onWithdrawReview(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-orange-600 bg-orange-50 hover:bg-orange-100">
                  <RotateCcw className="w-3.5 h-3.5" />撤回审核
                </button>
              )}
              {onViewIntents && demand.对接企业数 > 0 && (
                <button onClick={() => onViewIntents(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100">
                  <Users className="w-3.5 h-3.5" />洽谈({demand.对接企业数})
                </button>
              )}
              {(expired || demand.status === 'closed') && onRenew && (
                <button onClick={() => onRenew(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-600 bg-amber-50 hover:bg-amber-100">
                  <RotateCcw className="w-3.5 h-3.5" />续期
                </button>
              )}
              {(demand.status === 'recruiting' || demand.status === 'negotiating') && !expired && onDelist && (
                <button onClick={() => onDelist(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100">
                  <Ban className="w-3.5 h-3.5" />下架
                </button>
              )}
            </>
          )}

          {!isOwn && !demand.isSupply && <span className="text-xs text-gray-400">已发布 · {demand.publishTime}</span>}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Main SchoolMatch
// ═══════════════════════════════════════════════════════════

export default function SchoolMatch() {
  const [activeTab, setActiveTab] = useState<TabKey>('my_demands');
  const [sceneTab, setSceneTab] = useState<'match' | 'talent' | 'research' | 'patent' | 'professor'>('match');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('全部');
  const [budgetFilter, setBudgetFilter] = useState('全部');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [validityFilter, setValidityFilter] = useState<ValidityFilter>('全部');
  const [talkCountFilter, setTalkCountFilter] = useState<TalkCountFilter>('全部');
  const [sortField, setSortField] = useState<SortField>('default');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [detailDemand, setDetailDemand] = useState<Demand | null>(null);
  const [talkDemand, setTalkDemand] = useState<Demand | null>(null);
  const [matchDemand, setMatchDemand] = useState<Demand | null>(null);
  const [showPublish, setShowPublish] = useState(false);
  const [publishMode, setPublishMode] = useState<'demand' | 'supply'>('demand');
  const [showTalkSuccess, setShowTalkSuccess] = useState(false);
  const [chatSessionId, setChatSessionId] = useState<number | null>(null);
  const [favorites, setFavorites] = useState<Set<number>>(new Set([201]));
  const [renewDemand, setRenewDemand] = useState<Demand | null>(null);
  const [editDemand, setEditDemand] = useState<Demand | null>(null);

  // Data states (for mutations)
  const [myDemandsState, setMyDemandsState] = useState<Demand[]>(myDemands);
  const [mySuppliesState, setMySuppliesState] = useState<Demand[]>(mySupplies);

  // Negotiation states
  const [negoSubTab, setNegoSubTab] = useState<NegoSubTab>('pending_me');
  const [negoData, setNegoData] = useState<NegotiationItem[]>(negotiationMockData);
  const [enterpriseDemandsState, setEnterpriseDemandsState] = useState<Demand[]>(mockEnterpriseDemands);
  const [supplyListState, setSupplyListState] = useState<Demand[]>(mockSupplyList);
  const [projectsState, setProjectsState] = useState<Project[]>(mockCooperationProjects);
  const [apiMode, setApiMode] = useState(false);

  const loadAll = async () => {
    try {
      const [ent, sup, mine, incoming, outgoing, projects] = await Promise.all([
        matchService.listDemands('enterprise'),
        matchService.listDemands('supply'),
        matchService.listMine(),
        matchService.listIntents('incoming'),
        matchService.listIntents('outgoing'),
        matchService.listProjects(),
      ]);
      const toView = (d: typeof ent[number]): Demand => ({ ...d, isSupply: d.isSupply ?? undefined, status: d.status as DemandStatus });
      setEnterpriseDemandsState(ent.map(toView));
      setSupplyListState(sup.map(toView));
      setMyDemandsState(mine.filter(d => !d.isSupply).map(toView));
      setMySuppliesState(mine.filter(d => d.isSupply).map(toView));
      setNegoData([...incoming, ...outgoing].map(i => ({ ...i, intentStatus: i.intentStatus as NegotiationItem['intentStatus'] })));
      setProjectsState(projects.map(pr => ({
        id: pr.id, title: pr.title, partner: pr.partner, type: pr.type,
        status: pr.status as Project['status'], startDate: pr.startDate, progress: pr.progress,
      })));
      setApiMode(true);
    } catch {
      // 后端未启动：保持内置演示数据
    }
  };

  useEffect(() => { loadAll(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  // 发布需求/供给：校方发布进入平台审核（提交审核）或保存草稿
  const handlePublish = async (
    form: { title: string; type: string; budget: string; intro: string; tags: string[]; deadline: string },
    submit: boolean,
  ) => {
    const isSupply = publishMode === 'supply';
    if (apiMode) {
      try {
        await matchService.createDemand({
          title: form.title, source: 'school', is_supply: isSupply,
          type: form.type, tags: form.tags, budget: form.budget,
          deadline: form.deadline, intro: form.intro, submit,
        });
        showToast(submit ? '已提交审核，审核通过后将公开展示' : '草稿已保存', 'success');
        setShowPublish(false);
        await loadAll();
        setActiveTab(isSupply ? 'my_supplies' : 'my_demands');
      } catch (e) {
        showToast(e instanceof Error ? e.message : '发布失败', 'error');
      }
      return;
    }
    const local: Demand = {
      id: Date.now(), title: form.title, org: '本院系', orgType: '高校院系',
      contact: '我', contactRole: '负责人', type: form.type, tags: form.tags,
      budget: form.budget, budgetNote: '', deadline: form.deadline || '长期有效',
      status: (submit ? 'reviewing' : 'draft') as DemandStatus, intro: form.intro,
      publishTime: new Date().toISOString().slice(0, 10), 对接企业数: 0, 我方已洽谈: false,
      isSupply, matched: false, views: 0, unread: false,
    };
    if (isSupply) setMySuppliesState(prev => [local, ...prev]);
    else setMyDemandsState(prev => [local, ...prev]);
    showToast(submit ? '已提交审核（演示数据）' : '草稿已保存（演示数据）', 'success');
    setShowPublish(false);
    setActiveTab(isSupply ? 'my_supplies' : 'my_demands');
  };

  // 本地同步更新我的发布（离线模式用）
  const patchMyLocal = (id: number, p: Partial<Demand>) => {
    setMyDemandsState(prev => prev.map(x => x.id === id ? { ...x, ...p } : x));
    setMySuppliesState(prev => prev.map(x => x.id === id ? { ...x, ...p } : x));
  };

  // 编辑保存（草稿/已驳回）
  const handleEditSave = async (form: { title: string; type: string; budget: string; intro: string; tags: string[]; deadline: string }) => {
    const target = editDemand;
    if (!target) return;
    if (apiMode) {
      try {
        await matchService.updateDemand(target.id, {
          title: form.title, type: form.type, tags: form.tags,
          budget: form.budget, deadline: form.deadline || target.deadline, intro: form.intro,
        });
        await loadAll();
        showToast('修改已保存', 'success');
      } catch (e) {
        showToast(e instanceof Error ? e.message : '保存失败', 'error');
        return;
      }
    } else {
      patchMyLocal(target.id, { ...form, deadline: form.deadline || target.deadline });
      showToast('修改已保存（演示数据）', 'success');
    }
    setEditDemand(null);
  };

  // 提交审核 / 重新提交（草稿、已驳回 → reviewing）
  const handleSubmitReview = async (d: Demand) => {
    if (apiMode) {
      try {
        await matchService.submitDemand(d.id);
        await loadAll();
        showToast('已提交审核，审核通过后将公开展示', 'success');
      } catch (e) {
        showToast(e instanceof Error ? e.message : '提交失败', 'error');
      }
      return;
    }
    patchMyLocal(d.id, { status: 'reviewing' as DemandStatus });
    showToast('已提交审核（演示数据）', 'success');
  };

  // 撤回审核（审核中 → 草稿）
  const handleWithdrawReview = async (d: Demand) => {
    if (apiMode) {
      try {
        await matchService.withdrawDemand(d.id);
        await loadAll();
        showToast('已撤回为草稿，可编辑后重新提交', 'success');
      } catch (e) {
        showToast(e instanceof Error ? e.message : '撤回失败', 'error');
      }
      return;
    }
    patchMyLocal(d.id, { status: 'draft' as DemandStatus });
    showToast('已撤回为草稿（演示数据）', 'success');
  };

  // 删除（草稿/已驳回）
  const handleDeleteDemand = async (d: Demand) => {
    if (apiMode) {
      try {
        await matchService.deleteDemand(d.id);
        await loadAll();
        showToast('已删除', 'success');
      } catch (e) {
        showToast(e instanceof Error ? e.message : '删除失败', 'error');
      }
      return;
    }
    setMyDemandsState(prev => prev.filter(x => x.id !== d.id));
    setMySuppliesState(prev => prev.filter(x => x.id !== d.id));
    showToast('已删除（演示数据）', 'success');
  };

  // 下架（招募中 → 关闭）
  const handleCloseDemand = async (d: Demand) => {
    if (apiMode) {
      try {
        await matchService.closeDemand(d.id);
        await loadAll();
        showToast('已下架', 'success');
      } catch (e) {
        showToast(e instanceof Error ? e.message : '操作失败', 'error');
      }
      return;
    }
    patchMyLocal(d.id, { status: 'closed' as DemandStatus });
  };

  // 提交洽谈意向
  const handleTalkSubmit = async () => {
    const target = talkDemand;
    setTalkDemand(null);
    setShowTalkSuccess(true);
    setTimeout(() => setShowTalkSuccess(false), 4000);
    if (!apiMode || !target) return;
    try {
      const created = await matchService.createIntent(target.id, '希望与您进一步洽谈合作事宜。');
      setNegoData(prev => [{ ...created, intentStatus: created.intentStatus as NegotiationItem['intentStatus'] }, ...prev]);
    } catch (e) {
      showToast(e instanceof Error ? e.message : '提交失败', 'error');
    }
  };

  const tabs = [
    { key: 'my_demands' as TabKey, label: '我的需求', count: myDemandsState.length },
    { key: 'my_supplies' as TabKey, label: '我的供给', count: mySuppliesState.length },
    { key: 'enterprise_demands' as TabKey, label: '企业需求', count: enterpriseDemandsState.length, unread: enterpriseDemandsState.filter(d => d.unread).length },
    { key: 'enterprise_supply' as TabKey, label: '企业供给', count: supplyListState.length, unread: supplyListState.filter(d => d.unread).length },
    { key: 'negotiations' as TabKey, label: '洽谈管理', count: negoData.length, unread: negoData.filter(n => n.unread).length },
    { key: 'projects' as TabKey, label: '合作项目', count: 3 },
  ];

  // Current data source
  const currentList = useMemo(() => {
    switch (activeTab) {
      case 'my_demands': return myDemandsState;
      case 'my_supplies': return mySuppliesState;
      case 'enterprise_demands': return enterpriseDemandsState;
      case 'enterprise_supply': return supplyListState;
      default: return [];
    }
  }, [activeTab, myDemandsState, mySuppliesState]);

  const isOwnTab = activeTab === 'my_demands' || activeTab === 'my_supplies';

  // Filter logic
  const filtered = useMemo(() => {
    if (activeTab === 'projects' || activeTab === 'negotiations') return [];
    let result = [...currentList];
    if (typeFilter !== '全部') result = result.filter(d => d.type === typeFilter);
    if (budgetFilter !== '全部') result = result.filter(d => d.budget === getBudgetLabel(budgetFilter) || d.budget.includes(getBudgetLabel(budgetFilter)));
    if (statusFilter !== '全部') result = result.filter(d => d.status === statusFilter);

    // Validity filter
    if (validityFilter !== '全部') {
      result = result.filter(d => {
        if (validityFilter === '已过期') return isExpired(d.deadline);
        if (validityFilter === '7天内') return isExpiringSoon(d.deadline, 7);
        if (validityFilter === '30天内') return isExpiringSoon(d.deadline, 30);
        return true;
      });
    }

    // Talk count filter
    if (talkCountFilter !== '全部') {
      result = result.filter(d => {
        if (talkCountFilter === '0条') return d.对接企业数 === 0;
        if (talkCountFilter === '1-5条') return d.对接企业数 >= 1 && d.对接企业数 <= 5;
        if (talkCountFilter === '5条以上') return d.对接企业数 > 5;
        return true;
      });
    }

    if (searchQuery.trim()) result = result.filter(d => d.title.includes(searchQuery) || d.tags.some(t => t.includes(searchQuery)));

    const sortMap: Record<SortField, (a: Demand, b: Demand) => number> = {
      default: () => 0,
      deadline: (a, b) => (a.deadline === '长期有效' ? 1 : b.deadline === '长期有效' ? -1 : new Date(a.deadline).getTime() - new Date(b.deadline).getTime()),
      budget: () => 0,
      time: (a, b) => new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime(),
      matches: (a, b) => b.对接企业数 - a.对接企业数,
    };
    result.sort(sortMap[sortField]);
    return result;
  }, [currentList, typeFilter, budgetFilter, statusFilter, validityFilter, talkCountFilter, searchQuery, sortField, activeTab]);

  const sortOptions = [
    { value: 'default' as SortField, label: '默认排序' },
    { value: 'deadline' as SortField, label: '截止时间' },
    { value: 'time' as SortField, label: '发布时间' },
    { value: 'matches' as SortField, label: '对接企业数' },
  ];

  const toggleFav = (id: number) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  if (chatSessionId) {
    return <ChatSession sessionId={chatSessionId} onBack={() => setChatSessionId(null)} />;
  }

  return (
    <div className="space-y-4">
      {/* 场景切换 */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5 w-fit">
        {[
          { key: 'match' as const, label: '撮合大厅' },
          { key: 'talent' as const, label: '人才招聘' },
          { key: 'research' as const, label: '科研合作' },
          { key: 'patent' as const, label: '专利成果' },
          { key: 'professor' as const, label: '产业教授' },
        ].map(t => (
          <button key={t.key} onClick={() => setSceneTab(t.key)} className={`px-4 py-2 rounded-md text-xs font-medium transition-all ${sceneTab === t.key ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {sceneTab === 'match' && (
      <>
      <div>
        <h1 className="text-2xl font-bold text-[#1a365d]">供需撮合</h1>
        <p className="text-sm text-gray-500 mt-1">管理您的科研需求、浏览企业供给、跟踪合作洽谈进展</p>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)} className={`relative px-4 py-2 rounded-md text-xs font-medium transition-all ${activeTab === t.key ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}>
              {t.label} <span className="ml-1 text-gray-400">{t.count}</span>
              {(t.unread ?? 0) > 0 && activeTab !== t.key && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500" />
              )}
            </button>
          ))}
        </div>
        {(activeTab === 'my_demands' || activeTab === 'my_supplies') && (
          <div className="flex items-center gap-2">
            <button onClick={() => { setPublishMode('demand'); setShowPublish(true); }} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]"><Plus className="w-3.5 h-3.5" />发布需求</button>
            <button onClick={() => { setPublishMode('supply'); setShowPublish(true); }} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#16a34a] bg-green-50 hover:bg-green-100 border border-green-200"><Plus className="w-3.5 h-3.5" />发布供给</button>
          </div>
        )}
      </div>

      {/* Filters */}
      {activeTab !== 'projects' && activeTab !== 'negotiations' && (
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="搜索关键词..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
          </div>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
            <option value="全部">全部类型</option>{COOPERATION_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <select value={budgetFilter} onChange={e => setBudgetFilter(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
            <option value="全部">全部预算</option>{BUDGET_RANGES.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
            <option value="全部">全部状态</option>{DEMAND_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <select value={validityFilter} onChange={e => setValidityFilter(e.target.value as ValidityFilter)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
            <option value="全部">全部有效期</option>
            <option value="7天内">7天内到期</option>
            <option value="30天内">30天内到期</option>
            <option value="已过期">已过期</option>
          </select>
          <select value={talkCountFilter} onChange={e => setTalkCountFilter(e.target.value as TalkCountFilter)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
            <option value="全部">全部洽谈数</option>
            <option value="0条">0条洽谈</option>
            <option value="1-5条">1-5条洽谈</option>
            <option value="5条以上">5条以上</option>
          </select>
          <div className="relative">
            <button onClick={() => setShowSortMenu(!showSortMenu)} className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
              <ArrowRight className="w-4 h-4" />{sortOptions.find(s => s.value === sortField)?.label}
            </button>
            {showSortMenu && (
              <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-20">
                {sortOptions.map(o => (
                  <button key={o.value} onClick={() => { setSortField(o.value); setShowSortMenu(false); }} className={`w-full text-left px-4 py-2 text-sm ${sortField === o.value ? 'text-[#1a365d] bg-[#1a365d]/5 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>{o.label}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Content: Demand Lists ── */}
      {activeTab !== 'projects' && activeTab !== 'negotiations' && (
        <>
          <div className="grid grid-cols-2 gap-4">
            {filtered.map(d => (
              <DemandCard
                key={d.id}
                demand={d}
                onDetail={setDetailDemand}
                onTalk={setTalkDemand}
                onMatch={setMatchDemand}
                onToggleFav={toggleFav}
                isFav={favorites.has(d.id)}
                isOwn={isOwnTab}
                onViewIntents={isOwnTab ? setDetailDemand : undefined}
                onRenew={isOwnTab ? setRenewDemand : undefined}
                onDelist={isOwnTab ? handleCloseDemand : undefined}
                onEdit={isOwnTab ? setEditDemand : undefined}
                onSubmitReview={isOwnTab ? handleSubmitReview : undefined}
                onDelete={isOwnTab ? handleDeleteDemand : undefined}
                onWithdrawReview={isOwnTab ? handleWithdrawReview : undefined}
              />
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="card-base text-center py-12"><Handshake className="w-12 h-12 text-gray-200 mx-auto" /><p className="text-gray-400 text-sm mt-3">暂无数据</p></div>
          )}
        </>
      )}

      {/* ── Content: Projects Tab (completed collaborations) ── */}
      {activeTab === 'projects' && (
        <div className="space-y-3">
          {projectsState.length === 0 ? (
            <EmptyState title="暂无合作项目" desc="洽谈达成合作意向后，项目将归档于此" icon={Handshake} />
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {projectsState.map(p => (
                <div key={p.id} className="card-base p-0 overflow-hidden hover:shadow-md transition-all">
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-800 text-sm">{p.title}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-500">{p.partner}</span>
                            <span className="badge badge-default text-[10px]">{p.type}</span>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border ${
                              p.status === '已落地' ? 'text-green-600 bg-green-50 border-green-100' :
                              p.status === '签约中' ? 'text-blue-600 bg-blue-50 border-blue-100' :
                              'text-amber-600 bg-amber-50 border-amber-100'
                            }`}>{p.status}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-gray-500">项目进度</span>
                        <span className="text-[#1a365d] font-medium">{p.progress}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#1a365d] rounded-full transition-all" style={{ width: `${p.progress}%` }} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />启动: {p.startDate}</span>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setChatSessionId(p.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10">
                          <MessageSquare className="w-3.5 h-3.5" />洽谈记录
                        </button>
                        <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100">
                          <FileText className="w-3.5 h-3.5" />导出档案
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════
          Negotiation Management Tab
      ═══════════════════════════════════════════ */}
      {activeTab === 'negotiations' && (
        <div className="space-y-4">
          {/* Sub-tabs */}
          <div className="flex items-center gap-1 bg-white rounded-lg p-1 border border-gray-200 w-fit">
            <button onClick={() => setNegoSubTab('pending_me')} className={`relative flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${negoSubTab === 'pending_me' ? 'bg-[#1a365d] text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
              <Bell className="w-4 h-4" /> 待我处理意向
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${negoSubTab === 'pending_me' ? 'bg-white/20 text-white' : 'bg-red-100 text-red-600'}`}>{negoData.filter(n => n.direction === 'incoming' && n.intentStatus === 'pending').length}</span>
              {negoData.some(n => n.direction === 'incoming' && n.intentStatus === 'pending' && n.unread) && negoSubTab !== 'pending_me' && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500" />}
            </button>
            <button onClick={() => setNegoSubTab('my_sent')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${negoSubTab === 'my_sent' ? 'bg-[#1a365d] text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
              <Send className="w-4 h-4" /> 我发起的洽谈
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${negoSubTab === 'my_sent' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>{negoData.filter(n => n.direction === 'outgoing').length}</span>
            </button>
            <button onClick={() => setNegoSubTab('chatting')} className={`relative flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${negoSubTab === 'chatting' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
              <MessageSquare className="w-4 h-4" /> 洽谈会话
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${negoSubTab === 'chatting' ? 'bg-white/20 text-white' : 'bg-green-100 text-green-600'}`}>{negoData.filter(n => n.intentStatus === 'chatting').length}</span>
              {negoData.some(n => n.intentStatus === 'chatting' && n.unread) && negoSubTab !== 'chatting' && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500" />}
            </button>
          </div>

          {/* Sub-tab 1: 待我处理 */}
          {negoSubTab === 'pending_me' && (
            <div className="space-y-3">
              {negoData.filter(n => n.direction === 'incoming' && n.intentStatus === 'pending').length === 0 ? (
                <EmptyState title="暂无待处理意向" desc="当企业向您发起洽谈时，将显示在这里" icon={CheckCircle} />
              ) : (
                negoData.filter(n => n.direction === 'incoming' && n.intentStatus === 'pending').map(item => (
                  <div key={item.id} className={`rounded-xl border p-4 transition-all bg-white ${item.unread ? 'border-blue-200 shadow-sm' : 'border-gray-100'}`}>
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center shrink-0"><Handshake className="w-6 h-6 text-amber-600" /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{item.title}</h3>
                              {item.unread && <span className="badge badge-danger text-[10px]">新意向</span>}
                              <span className="badge badge-warning text-[10px]">待处理</span>
                            </div>
                            <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                              <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{item.targetOrg}</span>
                              <span className="flex items-center gap-1"><User className="w-3 h-3" />{item.targetContact} · {item.targetRole}</span>
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{item.time}</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-2 p-2.5 bg-gray-50 rounded-lg leading-relaxed">{item.message}</p>
                          </div>
                          <div className="flex flex-col gap-2 shrink-0">
                            <button onClick={() => setNegoData(prev => prev.map(n => n.id === item.id ? { ...n, intentStatus: 'chatting', unread: false } : n))} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-green-600 hover:bg-green-700"><CheckCircle className="w-3.5 h-3.5" />同意</button>
                            <button onClick={() => setNegoData(prev => prev.map(n => n.id === item.id ? { ...n, intentStatus: 'rejected', unread: false } : n))} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100"><XCircle className="w-3.5 h-3.5" />拒绝</button>
                            <button onClick={() => { setNegoData(prev => prev.map(n => n.id === item.id ? { ...n, unread: false } : n)); setChatSessionId(item.sessionId); }} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10"><MessageSquare className="w-3.5 h-3.5" />查看</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Sub-tab 2: 我发起的 */}
          {negoSubTab === 'my_sent' && (
            <div className="space-y-3">
              {negoData.filter(n => n.direction === 'outgoing').length === 0 ? (
                <EmptyState title="您尚未发起洽谈" desc="浏览企业供给或需求后，点击「发起洽谈」即可" icon={Send} action={<button onClick={() => setActiveTab('enterprise_supply')} className="text-sm text-[#1a365d] hover:underline">去浏览</button>} />
              ) : (
                negoData.filter(n => n.direction === 'outgoing').map(item => (
                  <div key={item.id} className="rounded-xl border border-gray-100 p-4 transition-all bg-white">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0"><Send className="w-6 h-6 text-blue-600" /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{item.title}</h3>
                              <span className={`badge text-[10px] ${item.intentStatus === 'pending' ? 'badge-warning' : item.intentStatus === 'accepted' ? 'badge-success' : item.intentStatus === 'chatting' ? 'badge-info' : 'badge-danger'}`}>
                                {item.intentStatus === 'pending' ? '等待回复' : item.intentStatus === 'accepted' ? '对方已同意' : item.intentStatus === 'chatting' ? '洽谈中' : '已拒绝'}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                              <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{item.targetOrg}</span>
                              <span className="flex items-center gap-1"><User className="w-3 h-3" />{item.targetContact}</span>
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{item.time}</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-2 p-2.5 bg-gray-50 rounded-lg leading-relaxed">{item.message}</p>
                          </div>
                          <div className="flex flex-col gap-2 shrink-0">
                            {item.intentStatus === 'chatting' && (
                              <button onClick={() => setChatSessionId(item.sessionId)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282]"><MessageSquare className="w-3.5 h-3.5" />会话</button>
                            )}
                            {item.intentStatus === 'accepted' && (
                              <button onClick={() => setNegoData(prev => prev.map(n => n.id === item.id ? { ...n, intentStatus: 'chatting' } : n))} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-green-600 hover:bg-green-700"><CheckCircle className="w-3.5 h-3.5" />开始洽谈</button>
                            )}
                            {item.intentStatus === 'pending' && <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-600 bg-amber-50"><Clock className="w-3.5 h-3.5" />等待中</span>}
                            {item.intentStatus === 'rejected' && <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 bg-red-50"><XCircle className="w-3.5 h-3.5" />已拒绝</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Sub-tab 3: 洽谈会话 */}
          {negoSubTab === 'chatting' && (
            <div className="space-y-3">
              {negoData.filter(n => n.intentStatus === 'chatting').length === 0 ? (
                <EmptyState title="暂无洽谈中会话" desc="同意洽谈意向后，会话将出现在这里" icon={MessageSquare} action={<button onClick={() => setNegoSubTab('pending_me')} className="text-sm text-[#1a365d] hover:underline">查看待处理</button>} />
              ) : (
                negoData.filter(n => n.intentStatus === 'chatting').map(item => (
                  <div key={item.id} className={`rounded-xl border p-4 transition-all bg-white ${item.unread ? 'border-green-200 shadow-sm' : 'border-gray-100'}`}>
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center shrink-0 relative">
                        <MessageSquare className="w-6 h-6 text-green-600" />
                        {item.unread && <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 border-2 border-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{item.title}</h3>
                              <span className="badge badge-success text-[10px] flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500" />洽谈中</span>
                            </div>
                            <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                              <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{item.targetOrg}</span>
                              <span className="flex items-center gap-1"><User className="w-3 h-3" />{item.targetContact}</span>
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{item.time}</span>
                            </div>
                            <p className="text-xs text-gray-600 mt-2 p-2.5 bg-green-50/50 rounded-lg leading-relaxed border border-green-100">{item.message}</p>
                          </div>
                          <div className="flex flex-col gap-2 shrink-0">
                            <button onClick={() => { setNegoData(prev => prev.map(n => n.id === item.id ? { ...n, unread: false } : n)); setChatSessionId(item.sessionId); }} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-green-600 hover:bg-green-700"><MessageSquare className="w-3.5 h-3.5" />进入会话</button>
                            <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10"><FileText className="w-3.5 h-3.5" />上传方案</button>
                            <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-purple-600 bg-purple-50 hover:bg-purple-100"><CheckCircle className="w-3.5 h-3.5" />标记合作</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Bottom Compliance ── */}
      <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg border border-gray-100">
        <Info className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
        <p className="text-xs text-gray-400">校企对接联系方式仅用于平台内沟通。禁止私下泄露商业信息，所有洽谈操作将留痕记录。</p>
      </div>

      {/* ═══════════════════════════════════════════
          Global Modals
      ═══════════════════════════════════════════ */}

      <TalkModal demand={talkDemand} onClose={() => setTalkDemand(null)} onSubmit={handleTalkSubmit} />
      <PublishModal isOpen={showPublish} onClose={() => setShowPublish(false)} mode={publishMode} onSubmit={handlePublish} />
      <EditPublishModal demand={editDemand} onClose={() => setEditDemand(null)} onSave={handleEditSave} />
      <RenewModal demand={renewDemand} onClose={() => setRenewDemand(null)} onRenew={(date) => {
        if (renewDemand) {
          if (activeTab === 'my_demands') {
            setMyDemandsState(prev => prev.map(x => x.id === renewDemand.id ? { ...x, deadline: date, status: 'recruiting' as DemandStatus } : x));
          } else {
            setMySuppliesState(prev => prev.map(x => x.id === renewDemand.id ? { ...x, deadline: date, status: 'recruiting' as DemandStatus } : x));
          }
        }
        setRenewDemand(null);
      }} />

      {showTalkSuccess && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[70] bg-green-50 border border-green-200 text-green-700 px-5 py-3 rounded-xl shadow-lg flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
          <div><p className="text-sm font-medium">洽谈意向提交成功</p><p className="text-xs text-green-600">请等待对方响应，进度可在「洽谈管理」中查看</p></div>
          <button onClick={() => setShowTalkSuccess(false)} className="ml-3 p-1 rounded hover:bg-green-100"><X className="w-4 h-4 text-green-400" /></button>
        </div>
      )}
      </>)}

      {sceneTab === 'talent' && <SchoolTalent />}
      {sceneTab === 'research' && <SchoolResearch />}
      {sceneTab === 'patent' && <SchoolPatent />}
      {sceneTab === 'professor' && <SchoolProfessor />}
    </div>
  );
}
