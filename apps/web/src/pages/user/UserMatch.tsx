import { useState, useMemo, useEffect } from 'react';
import {
  Handshake, Plus, Zap, MessageSquare, Search, Filter, Building2, BookOpen,
  Star, Eye, X, Clock, Calendar, DollarSign, User, ChevronDown, ArrowUpDown,
  AlertTriangle, CheckCircle, XCircle, RotateCcw, Bookmark, Share2, Phone,
  Mail, Tag, TrendingUp, BarChart3, Users, FileText, Package, Layers,
  Send, Archive, Loader2, Info, Ban, AlertCircle, ExternalLink, Bell,
  GraduationCap, Briefcase, ArrowLeft, Lock, Sparkles,
  LayoutGrid, FlaskConical, UserCog
} from 'lucide-react';
import ProjectsTab from './match/ProjectsTab';
import ChatSession from './match/ChatSession';
import {
  COOPERATION_TYPES, BUDGET_RANGES, DEMAND_STATUS,
  getCoopTypeLabel, getBudgetLabel, getDemandStatusMeta,
  canStartNegotiation, canAiMatch,
} from './match/enums';
import { showToast } from '@/components/ModalUtils';
import { matchService } from '@/lib/match';
import type { DemandDTO, IntentDTO } from '@/lib/match';
import UserTalent from './UserTalent';
import UserResearch from './UserResearch';
import UserProfessor from './UserProfessor';
import UserPatent from './UserPatent';
import type { DemandStatus } from './match/enums';

// ═══════════════════════════════════════════════════════════════════
//  Types
// ═══════════════════════════════════════════════════════════════════

type SortField = 'default' | 'deadline' | 'budget' | 'time' | 'matches';
type TabKey = 'school' | 'school_supply' | 'enterprise' | 'supply' | 'my_publish' | 'negotiations' | 'projects';
type MyPublishSubTab = 'my_demands' | 'my_supplies';
type NegotiationSubTab = 'pending_me' | 'my_sent' | 'chatting';

interface Demand {
  id: number;
  title: string;
  org: string;
  orgType: string;
  contact: string;
  contactRole: string;
  type: string;
  tags: string[];
  budget: string;
  budgetNote: string;
  deadline: string;
  status: DemandStatus;
  intro: string;
  publishTime: string;
 对接企业数: number;
 我方已洽谈: boolean;
  isSupply?: boolean;
  matched?: boolean;
  views: number;
  rejectReason?: string;
}

interface Project {
  id: number;
  title: string;
  partner: string;
  type: string;
  status: '洽谈中' | '签约中' | '已落地';
  startDate: string;
  progress: number;
}

// ═══════════════════════════════════════════════════════════════════
//  Mock Data
// ═══════════════════════════════════════════════════════════════════

const tagDefinitions: Record<string, string> = {
  'AI': '人工智能技术相关', '视觉识别': '计算机视觉与图像识别', '新材料': '新型材料研发',
  '纳米': '纳米技术相关', '金融科技': '金融与科技融合', '人才': '人才培养与招聘',
  'IoT': '物联网技术', '传感器': '传感器研发与采购', 'FinTech': '金融科技',
  '风控': '风险控制技术', '算法': '算法研发', '边缘计算': '边缘计算技术',
  '区块链': '区块链技术应用', '大数据': '大数据分析', '云计算': '云服务技术',
};

// 校方需求 — 学校向企业提出的需求（人才招聘、产业教授聘任）
const mockSchoolDemands: Demand[] = [
  {
    id: 3, title: '金融科技人才培养计划', org: '经济管理学院', orgType: '高校院系',
    contact: '张主任', contactRole: '系主任', type: '人才招聘', tags: ['金融科技', '人才'],
    budget: '面议', budgetNote: '根据具体培养方案和人数协商',
    deadline: '2025-08-15', status: 'closed',
    intro: '面向校友金融科技企业定向培养复合型人才，企业提供实训基地...',
    publishTime: '2025-06-20', 对接企业数: 5, 我方已洽谈: false, matched: false, views: 67,
  },
  {
    id: 6, title: '新能源电池领域产业教授聘任', org: '化工学院', orgType: '高校院系',
    contact: '周院长', contactRole: '院长', type: '产业教授聘任', tags: ['产业教授', '新能源'],
    budget: '面议', budgetNote: '按年度聘任费+项目绩效',
    deadline: '2025-09-01', status: 'recruiting',
    intro: '面向新能源电池企业招聘产业教授，参与研究生培养、课程建设和科研项目指导...',
    publishTime: '2025-07-14', 对接企业数: 4, 我方已洽谈: false, matched: false, views: 52,
  },
  {
    id: 7, title: '人工智能算法工程师定向培养', org: '计算机学院', orgType: '高校院系',
    contact: '王教授', contactRole: '副院长', type: '人才招聘', tags: ['AI', '算法'],
    budget: '面议', budgetNote: '企业提供实训导师和项目案例',
    deadline: '2025-10-30', status: 'recruiting',
    intro: '面向头部科技企业定向培养AI算法人才，企业提供真实项目实训...',
    publishTime: '2025-07-18', 对接企业数: 2, 我方已洽谈: false, matched: false, views: 41,
  },
  {
    id: 8, title: '智能制造领域产业教授招聘', org: '机械工程学院', orgType: '高校院系',
    contact: '李院长', contactRole: '院长', type: '产业教授聘任', tags: ['产业教授', '智能制造'],
    budget: '面议', budgetNote: '年薪+项目绩效',
    deadline: '2025-09-15', status: 'recruiting',
    intro: '招聘智能制造领域企业专家担任产业教授，参与专业建设和研究生指导...',
    publishTime: '2025-07-16', 对接企业数: 3, 我方已洽谈: false, matched: false, views: 35,
  },
];

// 校方供给 — 学校向企业提供的资源/能力（科研合作、专利成果）
const mockSchoolSupplies: Demand[] = [
  {
    id: 1, title: '计算机视觉算法研发合作', org: '计算机学院AI实验室', orgType: '高校院系',
    contact: '王教授', contactRole: '实验室负责人', type: '技术攻关', tags: ['AI', '视觉识别'],
    budget: '50-80万', budgetNote: '分两期拨付，签约后付30%，验收后付70%',
    deadline: '2025-09-30', status: 'recruiting',
    intro: '寻求具有计算机视觉研发能力的企业合作，共同开发工业质检场景的视觉检测算法...',
    publishTime: '2025-07-11', 对接企业数: 3, 我方已洽谈: false, matched: false, views: 45,
  },
  {
    id: 2, title: '新型纳米材料联合研发', org: '材料科学与工程学院', orgType: '高校院系',
    contact: '李教授', contactRole: '副院长', type: '联合研发', tags: ['新材料', '纳米'],
    budget: '100-200万', budgetNote: '校企各出资50%，知识产权共享',
    deadline: '2025-12-31', status: 'negotiating',
    intro: '联合开展纳米涂层材料在航空航天领域的应用研究，需企业方提供中试场地...',
    publishTime: '2025-07-08', 对接企业数: 2, 我方已洽谈: true, matched: true, views: 32,
  },
  {
    id: 4, title: '物联网传感器技术采购', org: '电子信息学院', orgType: '高校院系',
    contact: '赵教授', contactRole: '课题组组长', type: '设备采购', tags: ['IoT', '传感器'],
    budget: '30-50万', budgetNote: '需包含3年质保和技术支持',
    deadline: '2025-08-30', status: 'recruiting',
    intro: '采购一批高精度工业级传感器用于实验室建设，要求支持LoRaWAN协议...',
    publishTime: '2025-07-12', 对接企业数: 1, 我方已洽谈: false, matched: false, views: 18,
  },
  {
    id: 5, title: '深度学习目标检测专利转让', org: '计算机学院', orgType: '高校院系',
    contact: '陈教授', contactRole: '专利负责人', type: '知识产权转让', tags: ['专利', '深度学习'],
    budget: '20-50万', budgetNote: '一次性转让或分期授权',
    deadline: '2025-10-15', status: 'recruiting',
    intro: '转让基于深度学习的目标检测发明专利（已授权），适用于工业质检、安防监控等场景...',
    publishTime: '2025-07-15', 对接企业数: 2, 我方已洽谈: false, matched: false, views: 38,
  },
  {
    id: 9, title: '固态电池核心技术专利授权', org: '化工学院新能源实验室', orgType: '高校院系',
    contact: '刘教授', contactRole: '实验室主任', type: '知识产权转让', tags: ['专利', '固态电池'],
    budget: '100-300万', budgetNote: '可独家或非独家授权',
    deadline: '2025-11-30', status: 'recruiting',
    intro: '授权固态电解质材料核心专利（已授权发明专利12项），适用于新能源汽车动力电池...',
    publishTime: '2025-07-17', 对接企业数: 1, 我方已洽谈: false, matched: false, views: 29,
  },
  {
    id: 10, title: '工业机器人智能控制联合研发', org: '自动化学院', orgType: '高校院系',
    contact: '孙教授', contactRole: '系主任', type: '联合研发', tags: ['工业机器人', '智能控制'],
    budget: '80-150万', budgetNote: '企业提供测试场地，知识产权共享',
    deadline: '2025-12-15', status: 'recruiting',
    intro: '寻求制造企业合作，联合研发工业机器人智能控制系统，已有前期技术积累...',
    publishTime: '2025-07-19', 对接企业数: 0, 我方已洽谈: false, matched: false, views: 22,
  },
];

const mockEnterpriseDemands: Demand[] = [
  {
    id: 101, title: '智能风控系统技术攻关', org: '校友金融科技公司', orgType: '校友企业',
    contact: '陈总', contactRole: 'CTO', type: '技术攻关', tags: ['FinTech', '风控'],
    budget: '80-120万', budgetNote: '可分阶段付款，优先选择有金融行业案例的团队',
    deadline: '2025-10-30', status: 'recruiting',
    intro: '寻求高校科研团队合作开发基于图神经网络的智能风控引擎...',
    publishTime: '2025-07-10', 对接企业数: 2, 我方已洽谈: false, matched: false, views: 28,
  },
  {
    id: 102, title: 'AI算法工程师招聘', org: '智云科技有限公司', orgType: '校友企业',
    contact: '张明', contactRole: '创始人', type: '人才招聘', tags: ['AI', '算法'],
    budget: '面议', budgetNote: '年薪30-60万，视经验和能力而定',
    deadline: '2025-08-20', status: 'negotiating',
    intro: '招聘3-5名AI算法工程师，负责计算机视觉和自然语言处理项目...',
    publishTime: '2025-07-09', 对接企业数: 8, 我方已洽谈: true, matched: true, views: 56,
  },
  {
    id: 103, title: '边缘计算平台开发外包', org: '智联物联科技有限公司', orgType: '校友企业',
    contact: '刘总', contactRole: '技术VP', type: '项目外包', tags: ['边缘计算', 'IoT'],
    budget: '60-100万', budgetNote: '按里程碑付款，共4个阶段',
    deadline: '2025-11-30', status: 'recruiting',
    intro: '外包开发一套边缘计算管理平台，支持设备接入、数据预处理、远程运维...',
    publishTime: '2025-07-12', 对接企业数: 1, 我方已洽谈: false, matched: false, views: 15,
  },
  {
    id: 104, title: '智能制造领域产业教授聘任', org: '精工制造集团', orgType: '校友企业',
    contact: '吴总', contactRole: '人力资源总监', type: '产业教授聘任', tags: ['产业教授', '智能制造'],
    budget: '面议', budgetNote: '年薪制，具体面议',
    deadline: '2025-08-30', status: 'recruiting',
    intro: '招聘智能制造领域专家担任产业教授，参与企业技术攻关和人才培养...',
    publishTime: '2025-07-13', 对接企业数: 3, 我方已洽谈: false, matched: false, views: 29,
  },
  {
    id: 105, title: '图像处理算法专利采购', org: '视觉科技有限公司', orgType: '校友企业',
    contact: '郑总', contactRole: 'CTO', type: '知识产权转让', tags: ['专利', '图像处理'],
    budget: '10-30万', budgetNote: '一次性采购',
    deadline: '2025-09-20', status: 'recruiting',
    intro: '寻求采购图像增强、目标识别相关专利，用于产品技术升级...',
    publishTime: '2025-07-14', 对接企业数: 2, 我方已洽谈: false, matched: false, views: 21,
  },
];

const mockSupplyList: Demand[] = [
  {
    id: 201, title: 'AI视觉算法能力对外输出', org: '智云科技有限公司', orgType: '校友企业',
    contact: '张明', contactRole: '创始人', type: '技术攻关', tags: ['AI', '视觉识别'],
    budget: '30-80万/项目', budgetNote: '根据项目复杂度和周期协商报价',
    deadline: '长期有效', status: 'recruiting',
    intro: '本公司具备成熟的工业视觉检测算法，可对外提供技术授权、定制开发、联合攻关等合作方式...',
    publishTime: '2025-07-01', 对接企业数: 4, 我方已洽谈: false, isSupply: true, views: 89,
  },
  {
    id: 202, title: '云计算资源与算力共享', org: '蓝海数据服务有限公司', orgType: '校友企业',
    contact: '李总', contactRole: 'CEO', type: '联合研发', tags: ['云计算', '大数据'],
    budget: '按使用量计费', budgetNote: '校友企业享受8折优惠',
    deadline: '长期有效', status: 'negotiating',
    intro: '提供GPU算力租赁、云存储、大数据处理平台等基础设施服务...',
    publishTime: '2025-06-28', 对接企业数: 6, 我方已洽谈: false, isSupply: true, views: 42,
  },
  {
    id: 203, title: '5G通信核心专利授权', org: '华讯通信技术有限公司', orgType: '校友企业',
    contact: '黄总', contactRole: '知识产权总监', type: '知识产权转让', tags: ['专利', '5G通信'],
    budget: '按授权范围计费', budgetNote: '可独家或非独家授权',
    deadline: '长期有效', status: 'recruiting',
    intro: '拥有5G通信领域核心专利池，可对外提供专利授权和技术转让服务...',
    publishTime: '2025-07-05', 对接企业数: 2, 我方已洽谈: false, isSupply: true, views: 35,
  },
  {
    id: 204, title: '新能源汽车电池专家授课', org: '绿能动力科技', orgType: '校友企业',
    contact: '林总', contactRole: '技术总监', type: '产业教授聘任', tags: ['产业教授', '新能源'],
    budget: '面议', budgetNote: '按课时或项目合作',
    deadline: '2025-12-31', status: 'recruiting',
    intro: '公司首席科学家可作为产业教授参与高校教学科研，提供电池技术前沿课程...',
    publishTime: '2025-07-10', 对接企业数: 1, 我方已洽谈: false, isSupply: true, views: 27,
  },
];

const myDemands: Demand[] = [
  {
    id: 301, title: 'AI视觉算法合作', org: '智云科技有限公司', orgType: '本校企业',
    contact: '张明', contactRole: '创始人', type: '技术攻关', tags: ['AI', '视觉识别'],
    budget: '50-80万', budgetNote: '', deadline: '2025-09-15', status: 'negotiating',
    intro: '寻求与计算机学院合作开发工业质检算法', publishTime: '2025-07-11',
    对接企业数: 3, 我方已洽谈: true, matched: true, views: 23,
  },
  {
    id: 302, title: '物联网平台开发', org: '智云科技有限公司', orgType: '本校企业',
    contact: '张明', contactRole: '创始人', type: '项目外包', tags: ['IoT', '边缘计算'],
    budget: '60-100万', budgetNote: '', deadline: '2025-11-30', status: 'negotiating',
    intro: '外包开发物联网管理平台', publishTime: '2025-07-10',
    对接企业数: 1, 我方已洽谈: true, matched: true, views: 15,
  },
  {
    id: 303, title: '金融科技人才培养', org: '智云科技有限公司', orgType: '本校企业',
    contact: '张明', contactRole: '创始人', type: '人才招聘', tags: ['金融科技', '人才'],
    budget: '面议', budgetNote: '', deadline: '2025-08-20', status: 'recruiting',
    intro: '定向培养金融科技复合型人才，提供实训基地', publishTime: '2025-07-14',
    对接企业数: 0, 我方已洽谈: false, matched: false, views: 8,
  },
];

const mySupplies: Demand[] = [
  {
    id: 401, title: 'AI视觉算法能力对外输出', org: '智云科技有限公司', orgType: '本校企业',
    contact: '张明', contactRole: '创始人', type: '技术攻关', tags: ['AI', '视觉识别'],
    budget: '30-80万/项目', budgetNote: '根据项目复杂度协商', deadline: '长期有效', status: 'recruiting',
    intro: '本公司具备成熟的工业视觉检测算法，可对外提供技术授权、定制开发等服务', publishTime: '2025-07-01',
    对接企业数: 4, 我方已洽谈: false, isSupply: true, matched: true, views: 56,
  },
  {
    id: 402, title: '云计算资源与算力共享', org: '智云科技有限公司', orgType: '本校企业',
    contact: '张明', contactRole: '创始人', type: '联合研发', tags: ['云计算', '大数据'],
    budget: '按使用量计费', budgetNote: '校友企业享8折优惠', deadline: '长期有效', status: 'negotiating',
    intro: '提供GPU算力租赁、云存储、大数据处理平台等基础设施服务', publishTime: '2025-06-28',
    对接企业数: 2, 我方已洽谈: false, isSupply: true, matched: false, views: 34,
  },
];

const mockCooperationProjects: Project[] = [
  { id: 1, title: 'AI工业质检联合实验室', partner: '计算机学院AI实验室', type: '联合研发', status: '洽谈中', startDate: '2025-07-10', progress: 30 },
  { id: 2, title: '金融科技人才培养', partner: '经济管理学院', type: '人才招聘', status: '签约中', startDate: '2025-07-08', progress: 60 },
  { id: 3, title: '边缘计算平台开发', partner: '智联物联科技', type: '项目外包', status: '已落地', startDate: '2025-06-20', progress: 100 },
];

// ── Negotiation Types & Mock Data ──

interface NegotiationItem {
  id: number;
  title: string;
  targetOrg: string;
  targetContact: string;
  targetRole: string;
  type: string;
  direction: 'incoming' | 'outgoing';   // incoming = 别人向我发起, outgoing = 我发起
  intentStatus: 'pending' | 'accepted' | 'rejected' | 'chatting';
  myResponse?: 'agree' | 'reject' | null;  // 待我处理时我方的响应
  message: string;
  time: string;
  unread: boolean;
  isSupply: boolean;
  budget: string;
  sessionId: number;
}

const negotiationMockData: NegotiationItem[] = [
  // ── 待我处理 (别人向我发起的) ──
  {
    id: 1001, title: 'AI视觉算法研发合作', targetOrg: '计算机学院AI实验室', targetContact: '王教授', targetRole: '实验室负责人',
    type: '技术攻关', direction: 'incoming', intentStatus: 'pending', myResponse: null,
    message: '王教授对贵司发布的「AI视觉算法能力对外输出」供给非常感兴趣，希望深入了解技术细节和合作模式。',
    time: '2025-07-18 09:30', unread: true, isSupply: true, budget: '50-80万', sessionId: 1,
  },
  {
    id: 1002, title: '云计算资源采购', targetOrg: '电子信息学院', targetContact: '赵教授', targetRole: '课题组组长',
    type: '设备采购', direction: 'incoming', intentStatus: 'pending', myResponse: null,
    message: '赵教授希望采购GPU算力用于深度学习实验，对贵司的算力共享方案感兴趣。',
    time: '2025-07-17 16:20', unread: true, isSupply: true, budget: '30-50万', sessionId: 2,
  },
  {
    id: 1003, title: '物联网平台开发', targetOrg: '智联物联科技有限公司', targetContact: '刘总', targetRole: '技术VP',
    type: '项目外包', direction: 'incoming', intentStatus: 'pending', myResponse: null,
    message: '刘总看到贵司的「物联网平台开发」需求，希望提交外包方案。',
    time: '2025-07-16 11:00', unread: false, isSupply: false, budget: '60-100万', sessionId: 3,
  },
  // ── 我发起的洽谈 ──
  {
    id: 2001, title: '计算机视觉算法研发合作', targetOrg: '计算机学院AI实验室', targetContact: '王教授', targetRole: '实验室负责人',
    type: '技术攻关', direction: 'outgoing', intentStatus: 'pending', myResponse: null,
    message: '我方对贵实验室的计算机视觉算法研发合作项目非常感兴趣，希望能安排技术对接。',
    time: '2025-07-15 14:30', unread: false, isSupply: false, budget: '50-80万', sessionId: 4,
  },
  {
    id: 2002, title: '金融科技人才培养计划', targetOrg: '经济管理学院', targetContact: '张主任', targetRole: '系主任',
    type: '人才招聘', direction: 'outgoing', intentStatus: 'accepted', myResponse: null,
    message: '我方愿意提供实训基地，定向培养金融科技复合型人才。',
    time: '2025-07-14 10:00', unread: false, isSupply: false, budget: '面议', sessionId: 5,
  },
  {
    id: 2003, title: '边缘计算平台开发外包', targetOrg: '智联物联科技有限公司', targetContact: '刘总', targetRole: '技术VP',
    type: '项目外包', direction: 'outgoing', intentStatus: 'rejected', myResponse: null,
    message: '我方具备边缘计算平台开发经验，希望承接该项目。',
    time: '2025-07-10 09:15', unread: false, isSupply: false, budget: '60-100万', sessionId: 6,
  },
  // ── 洽谈中会话 ──
  {
    id: 3001, title: 'AI工业质检联合实验室', targetOrg: '计算机学院AI实验室', targetContact: '王教授', targetRole: '实验室负责人',
    type: '联合研发', direction: 'outgoing', intentStatus: 'chatting', myResponse: null,
    message: '双方已确认合作意向，正在讨论技术方案和知识产权分配。最新回复：方案A可行，建议下周会面。',
    time: '2025-07-18 08:45', unread: true, isSupply: false, budget: '100-200万', sessionId: 7,
  },
  {
    id: 3002, title: '金融科技人才培养', targetOrg: '经济管理学院', targetContact: '张主任', targetRole: '系主任',
    type: '人才招聘', direction: 'outgoing', intentStatus: 'chatting', myResponse: null,
    message: '已确认培养方案，正在讨论实训周期和考核标准。最新回复：同意贵司提出的3个月实训计划。',
    time: '2025-07-17 15:20', unread: false, isSupply: false, budget: '面议', sessionId: 8,
  },
];

// ═══════════════════════════════════════════════════════════════════
//  Helpers
// ═══════════════════════════════════════════════════════════════════

function TooltipWrapper({ children, content, title }: { children: React.ReactNode; content: string; title?: string }) {
  return (
    <div className="tooltip-wrapper inline-flex">
      {children}
      <div className="tooltip-content">
        {title && <div className="font-semibold mb-0.5">{title}</div>}
        <div className="whitespace-pre-line">{content}</div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: DemandStatus | string }) {
  const meta = getDemandStatusMeta(status);
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border"
      style={{ color: meta.color, backgroundColor: meta.bg, borderColor: meta.bg }}
    >
      {meta.label}
    </span>
  );
}

function isExpired(deadline: string) {
  if (deadline === '长期有效') return false;
  return new Date(deadline) < new Date('2025-07-13');
}


// ═══════════════════════════════════════════════════════════════════
//  Demand Card Component
// ═══════════════════════════════════════════════════════════════════

function DemandCard({
  demand, onAIMatch, onViewDetail, onInitiateTalk, onToggleFav, isFav,
}: {
  demand: Demand;
  onAIMatch: (d: Demand) => void;
  onViewDetail: (d: Demand) => void;
  onInitiateTalk: (d: Demand) => void;
  onToggleFav: (id: number) => void;
  isFav: boolean;
}) {
  const expired = isExpired(demand.deadline);
  const isRecruiting = demand.status === 'recruiting';
  const canMatch = canAiMatch(demand.status);
  const canTalk = canStartNegotiation(demand.status);
  const matched = demand.matched;

  return (
    <div className={`rounded-xl border p-4 transition-all card-hover relative ${
      expired ? 'border-gray-100 bg-gray-50/50 opacity-60' :
      isRecruiting ? 'border-blue-100 bg-white' :
      'border-gray-100 bg-white'
    }`}>
      {/* Unread indicator */}
      {isRecruiting && <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-blue-500" />}

      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
          demand.isSupply ? 'bg-green-50' : 'bg-[#1a365d]/10'
        }`}>
          {demand.isSupply ? (
            <Package className="w-6 h-6 text-green-600" />
          ) : (
            <BookOpen className="w-6 h-6 text-[#1a365d]" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className={`font-semibold text-gray-800 ${expired ? 'line-through text-gray-400' : ''}`}>{demand.title}</h3>
                {demand.isSupply && <span className="badge badge-success text-[10px]">企业供给</span>}
                <StatusBadge status={demand.status} />
                {matched && <span className="badge badge-success text-[10px] flex items-center gap-1"><CheckCircle className="w-3 h-3" />已匹配</span>}
              </div>

              {/* Org + Contact */}
              <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3 h-3" />
                  {demand.org}
                </span>
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {demand.contact} · {demand.contactRole}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {demand.publishTime} 发布
                </span>
              </div>

              {/* Intro preview */}
              <p className="text-xs text-gray-400 mt-2 line-clamp-2">{demand.intro}</p>

              {/* Tags + Meta */}
              <div className="flex items-center gap-2 flex-wrap mt-2.5">
                <TooltipWrapper content={tagDefinitions[demand.type] || demand.type} title="合作类型">
                  <span className="badge badge-default text-[10px] cursor-help">{demand.type}</span>
                </TooltipWrapper>
                {demand.tags.map(t => (
                  <TooltipWrapper key={t} content={tagDefinitions[t] || t} title="技术标签">
                    <span className="badge badge-default text-[10px] cursor-help">{t}</span>
                  </TooltipWrapper>
                ))}
                <span className="text-xs text-gray-400 ml-2 flex items-center gap-1">
                  <DollarSign className="w-3 h-3" />{demand.budget}
                </span>
                <span className={`text-xs ml-2 flex items-center gap-1 ${expired ? 'text-red-400' : 'text-gray-400'}`}>
                  <Calendar className="w-3 h-3" />截止: {demand.deadline}
                  {expired && <span className="text-red-500 font-medium">(已过期)</span>}
                </span>
                <span className="text-xs text-gray-400 flex items-center gap-1 ml-2">
                  <Users className="w-3 h-3" />{demand.对接企业数}家企业对接中
                </span>
                {demand.我方已洽谈 && (
                  <span className="badge badge-info text-[10px] flex items-center gap-1">
                    <Send className="w-3 h-3" />已发起洽谈
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 shrink-0">
              {!expired && (
                <>
                  <button onClick={() => onViewDetail(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 transition-colors">
                    <Eye className="w-3.5 h-3.5" /> 查看详情
                  </button>
                  <button
                    onClick={() => canTalk && onInitiateTalk(demand)}
                    disabled={!canTalk}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      canTalk
                        ? 'text-white bg-[#1a365d] hover:bg-[#2c5282]'
                        : 'text-gray-400 bg-gray-100 cursor-not-allowed'
                    }`}
                    title={canTalk ? '' : '当前需求状态不可发起洽谈'}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {demand.status === 'negotiating' ? '洽谈中' : '发起洽谈'}
                  </button>
                  <TooltipWrapper content="AI智能匹配：系统将根据您的企业技术能力和资源，自动推荐最匹配的合作伙伴" title="匹配逻辑">
                    <button
                      onClick={() => canMatch && onAIMatch(demand)}
                      disabled={!canMatch}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        !canMatch
                          ? 'bg-gray-50 text-gray-400 cursor-not-allowed'
                          : matched
                          ? 'bg-green-50 text-green-600'
                          : 'bg-[#c9a84c]/10 text-[#c9a84c] hover:bg-[#c9a84c]/20'
                      }`}
                    >
                      {matched ? <CheckCircle className="w-3.5 h-3.5" /> : <Zap className="w-3.5 h-3.5" />}
                      {matched ? '已AI匹配' : 'AI匹配'}
                    </button>
                  </TooltipWrapper>
                </>
              )}
              {expired && (
                <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-400 bg-gray-100 cursor-not-allowed">
                  <Ban className="w-3.5 h-3.5" /> 已过期
                </button>
              )}
              <div className="flex items-center gap-1">
                <button onClick={() => onToggleFav(demand.id)} className={`p-1.5 rounded-lg transition-colors ${isFav ? 'text-amber-500 bg-amber-50' : 'text-gray-300 hover:text-amber-400 hover:bg-gray-50'}`}>
                  <Bookmark className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                </button>
                <button className="p-1.5 rounded-lg text-gray-300 hover:text-gray-500 hover:bg-gray-50 transition-colors" onClick={() => showToast('分享链接已复制', 'success')}>
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  My Publish Card Component (for my_publish tab with management actions)
// ═══════════════════════════════════════════════════════════════════

function MyPublishCard({
  demand, onEdit, onWithdraw, onDelist, onViewIntents, onViewStats, onRenew, onSubmitReview, onDelete, onWithdrawReview,
}: {
  demand: Demand;
  onEdit: (d: Demand) => void;
  onWithdraw: (d: Demand) => void;
  onDelist: (d: Demand) => void;
  onViewIntents: (d: Demand) => void;
  onViewStats: (d: Demand) => void;
  onRenew: (d: Demand) => void;
  onSubmitReview: (d: Demand) => void;
  onDelete: (d: Demand) => void;
  onWithdrawReview: (d: Demand) => void;
}) {
  const expired = isExpired(demand.deadline);
  const statusMeta = getDemandStatusMeta(demand.status);

  return (
    <div className={`rounded-xl border p-4 transition-all card-hover relative ${
      demand.status === 'closed' ? 'border-gray-100 bg-gray-50/50 opacity-60' :
      expired ? 'border-gray-100 bg-gray-50/50 opacity-60' :
      'border-blue-100 bg-white'
    }`}>
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
          demand.isSupply ? 'bg-green-50' : 'bg-[#1a365d]/10'
        }`}>
          {demand.isSupply ? (
            <Package className="w-6 h-6 text-green-600" />
          ) : (
            <BookOpen className="w-6 h-6 text-[#1a365d]" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className={`font-semibold text-gray-800 ${expired || demand.status === 'closed' ? 'line-through text-gray-400' : ''}`}>{demand.title}</h3>
                <span className={`badge text-[10px] ${demand.isSupply ? 'badge-success' : 'badge-info'}`}>
                  {demand.isSupply ? '供给' : '需求'}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border" style={{ color: statusMeta.color, backgroundColor: statusMeta.bg, borderColor: statusMeta.bg }}>
                  {statusMeta.label}
                </span>
              </div>

              <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{demand.org}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{demand.publishTime} 发布</span>
                <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{demand.views} 次浏览</span>
              </div>

              <p className="text-xs text-gray-400 mt-2 line-clamp-2">{demand.intro}</p>

              {demand.status === 'rejected' && demand.rejectReason && (
                <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                  <XCircle className="w-3 h-3 shrink-0" /> 驳回原因：{demand.rejectReason}
                </p>
              )}

              <div className="flex items-center gap-2 flex-wrap mt-2.5">
                <span className="badge badge-default text-[10px]">{demand.type}</span>
                {demand.tags.map(t => <span key={t} className="badge badge-default text-[10px]">{t}</span>)}
                <span className="text-xs text-gray-400 flex items-center gap-1"><DollarSign className="w-3 h-3" />{demand.budget}</span>
                <span className={`text-xs flex items-center gap-1 ${expired ? 'text-red-400' : 'text-gray-400'}`}>
                  <Calendar className="w-3 h-3" />{demand.isSupply ? '有效期: ' : '截止: '}{demand.deadline}
                  {expired && <span className="text-red-500 font-medium">(已过期)</span>}
                </span>
                <span className="text-xs text-blue-500 flex items-center gap-1 ml-1">
                  <Users className="w-3 h-3" />{demand.对接企业数} 条洽谈意向
                </span>
              </div>
            </div>

            {/* Management Actions */}
            <div className="flex flex-col gap-1.5 shrink-0">
              {/* Edit —— 仅草稿/已驳回可编辑（与后端一致） */}
              {(demand.status === 'draft' || demand.status === 'rejected') && (
                <button onClick={() => onEdit(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">
                  <FileText className="w-3.5 h-3.5" /> 编辑
                </button>
              )}

              {/* 提交发布 / 重新提交（草稿、已驳回） */}
              {(demand.status === 'draft' || demand.status === 'rejected') && (
                <button onClick={() => onSubmitReview(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-green-600 hover:bg-green-700 transition-colors">
                  <Send className="w-3.5 h-3.5" /> {demand.status === 'rejected' ? '重新提交' : '提交发布'}
                </button>
              )}

              {/* 删除（草稿、已驳回） */}
              {(demand.status === 'draft' || demand.status === 'rejected') && (
                <button onClick={() => onDelete(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors">
                  <XCircle className="w-3.5 h-3.5" /> 删除
                </button>
              )}

              {/* 撤回审核（审核中 → 草稿） */}
              {demand.status === 'reviewing' && (
                <button onClick={() => onWithdrawReview(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-orange-600 bg-orange-50 hover:bg-orange-100 transition-colors">
                  <RotateCcw className="w-3.5 h-3.5" /> 撤回审核
                </button>
              )}

              {/* View Intents */}
              <button onClick={() => onViewIntents(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors">
                <Users className="w-3.5 h-3.5" /> 洽谈意向{demand.对接企业数 > 0 ? `(${demand.对接企业数})` : ''}
              </button>

              {/* Stats */}
              <button onClick={() => onViewStats(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-purple-600 bg-purple-50 hover:bg-purple-100 transition-colors">
                <BarChart3 className="w-3.5 h-3.5" /> 数据统计
              </button>

              {/* Renew (expired or closed) */}
              {(expired || demand.status === 'closed') && (
                <button onClick={() => onRenew(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-600 bg-amber-50 hover:bg-amber-100 transition-colors">
                  <RotateCcw className="w-3.5 h-3.5" /> 续期
                </button>
              )}

              {/* Withdraw / Delist */}
              {demand.status === 'recruiting' && !expired && (
                <button onClick={() => onWithdraw(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-orange-600 bg-orange-50 hover:bg-orange-100 transition-colors">
                  <RotateCcw className="w-3.5 h-3.5" /> 撤回
                </button>
              )}
              {(demand.status === 'negotiating') && !expired && (
                <button onClick={() => onDelist(demand)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors">
                  <XCircle className="w-3.5 h-3.5" /> 下架
                </button>
              )}

              {/* Status badge for already closed */}
              {demand.status === 'closed' && (
                <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-400 bg-gray-100">
                  <XCircle className="w-3.5 h-3.5" /> 已关闭
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  Management Modals (Edit / Stats / Intents / Renew)
// ═══════════════════════════════════════════════════════════════════

function EditPublishModal({ demand, type, onClose, onSave }: {
  demand: Demand;
  type: 'demand' | 'supply';
  onClose: () => void;
  onSave: (form: { title: string; type: string; budget: string; intro: string; tags: string[]; deadline: string }) => void;
}) {
  const isSupply = type === 'supply';
  const [title, setTitle] = useState(demand.title);
  const [coopType, setCoopType] = useState(demand.type);
  const [budget, setBudget] = useState(demand.budget);
  const [intro, setIntro] = useState(demand.intro);
  const [tagsText, setTagsText] = useState(demand.tags.join(', '));
  const [deadline, setDeadline] = useState(/^\d{4}-\d{2}-\d{2}$/.test(demand.deadline) ? demand.deadline : '');

  const handleSave = () => {
    if (!title.trim()) { showToast('请填写标题', 'error'); return; }
    onSave({
      title: title.trim(), type: coopType, budget: budget.trim() || '面议',
      intro: intro.trim(), tags: tagsText.split(/[,，]/).map(t => t.trim()).filter(Boolean),
      deadline,
    });
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[520px] max-h-[85vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <h3 className="text-lg font-semibold text-[#1a365d]">{isSupply ? '编辑供给' : '编辑需求'}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{isSupply ? '供给标题' : '需求标题'} <span className="text-red-500">*</span></label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{isSupply ? '供给类型' : '需求类型'}</label>
              <select value={coopType} onChange={e => setCoopType(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                {['技术攻关', '联合研发', '人才招聘', '设备采购', '项目外包'].map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">预算范围</label>
              <input type="text" value={budget} onChange={e => setBudget(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{isSupply ? '能力/资源简介' : '需求描述'}</label>
            <textarea value={intro} onChange={e => setIntro(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 h-24 resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">关键词标签</label>
            <input type="text" value={tagsText} onChange={e => setTagsText(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" placeholder="用逗号分隔" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{isSupply ? '有效期' : '截止时间'}</label>
            <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
          </div>
          {demand.status === 'rejected' && (
            <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
              <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
              <p className="text-xs text-blue-700">保存后请点击卡片上的「重新提交」，将重新进入发布流程。</p>
            </div>
          )}
        </div>
        <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-end gap-3 z-10">
          <button onClick={onClose} className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
          <button onClick={handleSave} className="btn-primary text-sm">保存修改</button>
        </div>
      </div>
    </div>
  );
}

function StatsModal({ demand, onClose }: { demand: Demand; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[560px] max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <h3 className="text-lg font-semibold text-[#1a365d]">发布数据统计</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-6 space-y-5">
          {/* Summary cards */}
          <div className="grid grid-cols-4 gap-3">
            <div className="p-3 bg-blue-50 rounded-xl text-center">
              <p className="text-2xl font-bold text-[#1a365d]">{demand.views}</p>
              <p className="text-xs text-gray-500 mt-1">总浏览</p>
            </div>
            <div className="p-3 bg-green-50 rounded-xl text-center">
              <p className="text-2xl font-bold text-green-600">{demand.对接企业数}</p>
              <p className="text-xs text-gray-500 mt-1">洽谈意向</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-xl text-center">
              <p className="text-2xl font-bold text-purple-600">{Math.round(demand.views * 0.15)}</p>
              <p className="text-xs text-gray-500 mt-1">收藏数</p>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl text-center">
              <p className="text-2xl font-bold text-amber-600">{demand.matched ? '是' : '否'}</p>
              <p className="text-xs text-gray-500 mt-1">AI匹配</p>
            </div>
          </div>

          {/* Trend chart (simulated with bars) */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-[#1a365d]" /> 近7日浏览趋势</h4>
            <div className="flex items-end gap-2 h-32">
              {[12, 18, 15, 25, 32, 28, demand.views > 50 ? 40 : 20].map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-[#1a365d]/10 rounded-t-lg relative" style={{ height: `${(v / 40) * 100}%` }}>
                    <div className="absolute bottom-0 left-0 right-0 bg-[#1a365d]/20 rounded-t-lg transition-all" style={{ height: '100%' }} />
                  </div>
                  <span className="text-[10px] text-gray-400">{['一', '二', '三', '四', '五', '六', '日'][i]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Engagement detail */}
          <div className="p-4 bg-gray-50 rounded-xl">
            <h4 className="text-sm font-medium text-gray-700 mb-2">互动详情</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">发布时间</span><span className="text-gray-700">{demand.publishTime}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">{demand.isSupply ? '有效期至' : '截止時間'}</span><span className="text-gray-700">{demand.deadline}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">当前状态</span><span className="text-gray-700">{getDemandStatusMeta(demand.status).label}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">浏览转化率</span><span className="text-gray-700">{demand.views > 0 ? Math.round((demand.对接企业数 / demand.views) * 100) : 0}%</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface IntentItem {
  id: number;
  org: string;
  contact: string;
  status: string;
  time: string;
  message: string;
}

function IntentsModal({ demand, onClose, onChat }: { demand: Demand; onClose: () => void; onChat: (id: number) => void }) {
  const intents: IntentItem[] = demand.对接企业数 > 0 ? [
    { id: 1, org: '计算机学院AI实验室', contact: '王教授', status: 'pending', time: '2025-07-15 10:30', message: '我们对贵司的AI视觉算法非常感兴趣，希望能深入了解技术细节和合作模式。' },
    { id: 2, org: '蓝海数据服务有限公司', contact: '李总', status: 'responded', time: '2025-07-14 16:45', message: '我司有相关项目需求，希望能安排技术对接会议。' },
    ...(demand.对接企业数 > 2 ? [{ id: 3, org: '材料科学与工程学院', contact: '张教授', status: 'pending', time: '2025-07-13 09:20', message: '联合研发方向契合，期待进一步沟通。' }] : []),
  ] : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[560px] max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h3 className="text-lg font-semibold text-[#1a365d]">洽谈意向列表</h3>
            <p className="text-xs text-gray-400 mt-0.5">「{demand.title}」共收到 {demand.对接企业数} 条意向</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-6">
          {intents.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-200 mx-auto" />
              <p className="text-gray-500 mt-3 text-sm">暂无洽谈意向</p>
              <p className="text-gray-400 text-xs mt-1">当有企业或院系发起洽谈时，将显示在这里</p>
            </div>
          ) : (
            <div className="space-y-3">
              {intents.map(intent => (
                <div key={intent.id} className="p-4 border border-gray-100 rounded-xl hover:border-blue-200 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-[#1a365d]/10 flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-[#1a365d]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{intent.org}</p>
                        <p className="text-xs text-gray-400">{intent.contact} · {intent.time}</p>
                      </div>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      intent.status === 'responded' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'
                    }`}>
                      {intent.status === 'responded' ? '已回复' : '待处理'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-2 pl-10 line-clamp-2">{intent.message}</p>
                  <div className="pl-10 mt-2 flex items-center gap-2">
                    <button onClick={() => onChat(intent.id)} className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] transition-colors">
                      <MessageSquare className="w-3 h-3" /> 进入会话
                    </button>
                    <button className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 transition-colors">
                      <CheckCircle className="w-3 h-3" /> 接受意向
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RenewModal({ demand, onClose, onRenew }: { demand: Demand; onClose: () => void; onRenew: (newDeadline: string) => void }) {
  const [newDeadline, setNewDeadline] = useState('');
  const isSupply = demand.isSupply;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[440px]" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#1a365d]">续期设置</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-400">续期对象</p>
            <p className="text-sm font-medium text-gray-700 mt-0.5">{demand.title}</p>
            <p className="text-xs text-gray-500">当前{isSupply ? '有效期' : '截止时间'}: {demand.deadline}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">新{isSupply ? '有效期至' : '截止时间'} <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={newDeadline}
              onChange={e => setNewDeadline(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
            />
          </div>
          <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg">
            <Info className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-700">续期后，{isSupply ? '供给' : '需求'}将重新进入「{isSupply ? '招募中' : '招募中'}」状态，已收到的洽谈意向不受影响。</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 p-6 pt-0">
          <button onClick={onClose} className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
          <button
            onClick={() => newDeadline && onRenew(newDeadline)}
            disabled={!newDeadline}
            className={`btn-primary text-sm ${!newDeadline ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            确认续期
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  Empty State Component
// ═══════════════════════════════════════════════════════════════════

function EmptyState({ title, desc, icon: Icon, action }: { title: string; desc: string; icon: typeof Search; action?: React.ReactNode }) {
  return (
    <div className="card-base text-center py-16">
      <Icon className="w-16 h-16 text-gray-200 mx-auto" />
      <p className="text-gray-500 mt-4 font-medium">{title}</p>
      <p className="text-gray-400 text-sm mt-1">{desc}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  Detail Modal
// ═══════════════════════════════════════════════════════════════════

function DetailModal({ demand, onClose, onTalk }: { demand: Demand; onClose: () => void; onTalk: (d: Demand) => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[600px] max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <h3 className="text-lg font-semibold text-[#1a365d]">需求详情</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#1a365d]/10 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-[#1a365d]" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">{demand.title}</h4>
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge status={demand.status} />
                {demand.matched && <span className="badge badge-success text-[10px]">已AI匹配</span>}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-400">发布方</p>
              <p className="text-sm font-medium text-gray-700 mt-0.5">{demand.org}</p>
              <p className="text-xs text-gray-500">{demand.orgType}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-400">联系人</p>
              <p className="text-sm font-medium text-gray-700 mt-0.5">{demand.contact}</p>
              <p className="text-xs text-gray-500">{demand.contactRole}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-400">预算</p>
              <p className="text-sm font-medium text-gray-700 mt-0.5">{demand.budget}</p>
              <p className="text-xs text-gray-500">{demand.budgetNote}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-400">截止时间</p>
              <p className="text-sm font-medium text-gray-700 mt-0.5">{demand.deadline}</p>
              <p className="text-xs text-gray-500">发布时间: {demand.publishTime}</p>
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-1.5">需求简介</p>
            <p className="text-sm text-gray-700 leading-relaxed p-3 bg-gray-50 rounded-lg">{demand.intro}</p>
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-1.5">标签</p>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="badge badge-default text-xs">{demand.type}</span>
              {demand.tags.map(t => <span key={t} className="badge badge-default text-xs">{t}</span>)}
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-blue-800">{demand.对接企业数} 家企业正在对接</p>
                <p className="text-xs text-blue-600">{demand.我方已洽谈 ? '您已发起洽谈' : '您尚未发起洽谈'}</p>
              </div>
            </div>
            <span className="text-xs text-blue-400">浏览 {demand.views} 次</span>
          </div>
        </div>
        <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-end gap-3 z-10">
          <button onClick={onClose} className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">关闭</button>
          {!isExpired(demand.deadline) && (
            <button onClick={() => { onTalk(demand); onClose(); }} className="btn-primary text-sm flex items-center gap-1.5">
              <Send className="w-4 h-4" /> 发起洽谈
            </button>
          )}
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════════
//  AI Match Modal
// ═══════════════════════════════════════════════════════════════════

function AIMatchModal({ demand, onClose }: { demand: Demand; onClose: () => void }) {
  const [step, setStep] = useState<'loading' | 'result'>('loading');

  const [matchResults, setMatchResults] = useState([
    { name: '智云科技有限公司', match: 96, type: '校友企业', tags: ['AI', '视觉识别'], reason: '技术能力高度匹配' },
    { name: '计算机学院AI实验室', match: 88, type: '高校院系', tags: ['AI', '深度学习'], reason: '研究方向契合' },
    { name: '蓝海数据服务', match: 72, type: '校友企业', tags: ['大数据', '云计算'], reason: '基础设施支持' },
  ]);

  // 调用后端匹配引擎（规则引擎 v1）；离线时保留演示结果
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => { if (!cancelled) setStep('result'); }, 1500);
    matchService.aiMatch(demand.id).then(res => {
      if (cancelled || res.results.length === 0) return;
      setMatchResults(res.results.map(r => ({
        name: r.org || r.title,
        match: r.score,
        type: r.orgType || '',
        tags: r.tags,
        reason: r.reasons.join('；') || '综合匹配',
      })));
    }).catch(() => { /* 离线降级：保留演示数据 */ });
    return () => { cancelled = true; clearTimeout(timer); };
  }, [demand.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[520px]" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#1a365d]">AI 智能匹配结果</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-6">
          {step === 'loading' ? (
            <div className="text-center py-12">
              <Loader2 className="w-10 h-10 text-[#1a365d] animate-spin mx-auto" />
              <p className="text-sm text-gray-500 mt-4">AI正在分析需求特征，匹配最优合作伙伴...</p>
              <p className="text-xs text-gray-400 mt-1">匹配维度：技术能力、行业经验、合作历史、地理位置</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-gray-500 mb-4">
                已为「<span className="font-medium text-gray-700">{demand.title}</span>」找到 <span className="font-semibold text-[#1a365d]">{matchResults.length}</span> 个匹配对象：
              </p>
              {matchResults.map((r, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 rounded-lg bg-[#1a365d]/10 flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-[#1a365d]">{r.match}%</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-800">{r.name}</span>
                      <span className="badge badge-default text-[10px]">{r.type}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      {r.tags.map(t => <span key={t} className="text-[10px] text-gray-400 bg-white px-1.5 py-0.5 rounded">{t}</span>)}
                    </div>
                    <p className="text-xs text-[#1a365d] mt-1">{r.reason}</p>
                  </div>
                  <button className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] transition-colors shrink-0">
                    发起洽谈
                  </button>
                </div>
              ))}
              <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg">
                <Info className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-700">AI匹配基于企业公开资料分析，建议进一步沟通确认合作细节。匹配结果已保存，可在「合作项目」中查看。</p>
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center justify-end gap-3 p-6 pt-0">
          <button onClick={onClose} className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">{step === 'loading' ? '取消' : '关闭'}</button>
          {step === 'result' && (
            <button onClick={onClose} className="btn-primary text-sm">查看匹配详情</button>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  Talk Modal
// ═══════════════════════════════════════════════════════════════════

function TalkModal({ demand, onClose, onSubmit }: { demand: Demand; onClose: () => void; onSubmit?: (message: string) => void }) {
  const [message, setMessage] = useState('');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[480px]" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#1a365d]">发起合作洽谈</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-400">洽谈对象</p>
            <p className="text-sm font-medium text-gray-700 mt-0.5">{demand.org} · {demand.contact}</p>
            <p className="text-xs text-gray-500">{demand.title}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">合作意向说明 <span className="text-red-500">*</span></label>
            <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="简要说明您的合作意向、可提供的技术/资源、期望的合作方式..." rows={4} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">联系方式</label>
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" defaultValue="138****5678" className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
              </div>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" defaultValue="zhangming@zhiyun.com" className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">期望合作周期</label>
            <select className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
              <option>1-3个月</option>
              <option>3-6个月</option>
              <option>6-12个月</option>
              <option>1年以上</option>
            </select>
          </div>
          <label className="flex items-start gap-2">
            <input type="checkbox" className="w-4 h-4 accent-[#1a365d] mt-0.5" defaultChecked />
            <span className="text-xs text-gray-500">我已阅读并同意《校友企业平台供需对接规则》和《信息保密协议》</span>
          </label>
        </div>
        <div className="flex items-center justify-end gap-3 p-6 pt-0">
          <button onClick={onClose} className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
          <button onClick={() => (onSubmit ? onSubmit(message) : onClose())} className="btn-primary text-sm flex items-center gap-1.5">
            <Send className="w-4 h-4" /> 提交洽谈意向
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  Publish Modal (需求 + 供给)
// ═══════════════════════════════════════════════════════════════════

function PublishModal({ type, onClose, onSwitch, onSubmit }: {
  type: 'demand' | 'supply';
  onClose: () => void;
  onSwitch: () => void;
  onSubmit: (form: { title: string; type: string; budget: string; intro: string; tags: string[]; deadline: string }, submit: boolean) => void;
}) {
  const isSupply = type === 'supply';
  const [title, setTitle] = useState('');
  const [coopType, setCoopType] = useState('技术攻关');
  const [budget, setBudget] = useState('');
  const [intro, setIntro] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [deadline, setDeadline] = useState('');
  const [draftSaved, setDraftSaved] = useState(false);

  const buildForm = () => ({
    title: title.trim(),
    type: coopType,
    budget: budget.trim() || '面议',
    intro: intro.trim(),
    tags: tagsText.split(/[,，]/).map(t => t.trim()).filter(Boolean),
    deadline,
  });

  const handlePublish = () => {
    if (!title.trim()) { showToast(`请填写${isSupply ? '供给' : '需求'}标题`, 'error'); return; }
    onSubmit(buildForm(), true);
  };

  const handleDraft = () => {
    if (!title.trim()) { showToast('请填写标题后再保存草稿', 'error'); return; }
    setDraftSaved(true);
    onSubmit(buildForm(), false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[520px] max-h-[85vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <h3 className="text-lg font-semibold text-[#1a365d]">{isSupply ? '发布企业供给' : '发布合作需求'}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        {/* Switch tabs */}
        <div className="px-6 pt-4">
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
            <button onClick={onSwitch} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-sm font-medium transition-all ${!isSupply ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}>
              <BookOpen className="w-4 h-4" /> 发布需求
            </button>
            <button onClick={onSwitch} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-sm font-medium transition-all ${isSupply ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500'}`}>
              <Package className="w-4 h-4" /> 发布供给
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Notice */}
          <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-700">发布前请确认：仅限本校校友企业发布，需求审核1-2个工作日，发布内容需符合平台信息保密条款。</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{isSupply ? '供给标题' : '需求标题'} <span className="text-red-500">*</span></label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" placeholder={isSupply ? '如：AI视觉算法能力对外输出' : '如：计算机视觉算法研发合作'} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{isSupply ? '供给类型' : '需求类型'}</label>
              <select value={coopType} onChange={e => setCoopType(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20">
                {['技术攻关', '联合研发', '人才招聘', '设备采购', '项目外包'].map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">预算范围</label>
              <input type="text" value={budget} onChange={e => setBudget(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" placeholder="如: 50-80万 或 面议" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{isSupply ? '能力/资源简介' : '需求描述'}</label>
            <textarea value={intro} onChange={e => setIntro(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20 h-24 resize-none" placeholder={isSupply ? '详细描述您可提供的技术能力、设备资源、服务范围...' : '详细描述您的合作需求、预期目标、技术要求...'} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">关键词标签</label>
            <input type="text" value={tagsText} onChange={e => setTagsText(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" placeholder="用逗号分隔，如: AI, 视觉识别, 算法" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">截止时间</label>
            <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20" />
          </div>
        </div>
        <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <button onClick={handleDraft} className="text-sm text-[#1a365d] hover:underline flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4" /> {draftSaved ? '已保存草稿' : '保存草稿'}
          </button>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
            <button onClick={handlePublish} className="btn-primary text-sm">{isSupply ? '发布供给' : '发布需求'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}


// ── API DTO → 页面视图模型 ──
function toDemandView(d: DemandDTO): Demand {
  return { ...d, isSupply: d.isSupply ?? undefined, status: d.status as DemandStatus };
}

function toIntentView(i: IntentDTO): NegotiationItem {
  return { ...i, intentStatus: i.intentStatus as NegotiationItem['intentStatus'] };
}

// ═══════════════════════════════════════════════════════════════════
//  Main Component
// ═══════════════════════════════════════════════════════════════════

export default function UserMatch() {
  const [activeTab, setActiveTab] = useState<TabKey>('school');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'talent' | 'research' | 'patent' | 'professor'>('all');
  const [sortField, setSortField] = useState<SortField>('default');
  const [showFilter, setShowFilter] = useState(false);
  const [typeFilter, setTypeFilter] = useState('全部');
  const [budgetFilter, setBudgetFilter] = useState('全部');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [showPublish, setShowPublish] = useState(false);
  const [publishType, setPublishType] = useState<'demand' | 'supply'>('demand');
  const [detailDemand, setDetailDemand] = useState<Demand | null>(null);
  const [talkDemand, setTalkDemand] = useState<Demand | null>(null);
  const [matchDemand, setMatchDemand] = useState<Demand | null>(null);
  const [chatSessionId, setChatSessionId] = useState<number | null>(null);
  const [showTalkSuccess, setShowTalkSuccess] = useState(false);

  // my_publish sub-tab state
  const [myPublishSubTab, setMyPublishSubTab] = useState<MyPublishSubTab>('my_demands');

  // Management modal states
  const [editDemand, setEditDemand] = useState<Demand | null>(null);
  const [statsDemand, setStatsDemand] = useState<Demand | null>(null);
  const [intentsDemand, setIntentsDemand] = useState<Demand | null>(null);
  const [renewDemand, setRenewDemand] = useState<Demand | null>(null);
  const [myDemandsState, setMyDemandsState] = useState<Demand[]>(myDemands);
  const [mySuppliesState, setMySuppliesState] = useState<Demand[]>(mySupplies);

  // negotiation sub-tab state
  const [negoSubTab, setNegoSubTab] = useState<NegotiationSubTab>('pending_me');
  const [negoData, setNegoData] = useState<NegotiationItem[]>(negotiationMockData);

  // ── 后端 API 数据（后端不可达时保留内置演示数据）──
  const [apiMode, setApiMode] = useState(false);
  const [schoolDemands, setSchoolDemands] = useState<Demand[]>(mockSchoolDemands);
  const [schoolSupplies, setSchoolSupplies] = useState<Demand[]>(mockSchoolSupplies);
  const [enterpriseDemands, setEnterpriseDemands] = useState<Demand[]>(mockEnterpriseDemands);
  const [supplyList, setSupplyList] = useState<Demand[]>(mockSupplyList);
  const [projectsState, setProjectsState] = useState<Project[]>(mockCooperationProjects);

  const loadAll = async () => {
    try {
      const [sch, schSup, ent, sup, mine, incoming, outgoing, projects] = await Promise.all([
        matchService.listDemands('school'),
        matchService.listDemands('school_supply'),
        matchService.listDemands('enterprise'),
        matchService.listDemands('supply'),
        matchService.listMine(),
        matchService.listIntents('incoming'),
        matchService.listIntents('outgoing'),
        matchService.listProjects(),
      ]);
      setSchoolDemands(sch.map(toDemandView));
      setSchoolSupplies(schSup.map(toDemandView));
      setEnterpriseDemands(ent.map(toDemandView));
      setSupplyList(sup.map(toDemandView));
      setMyDemandsState(mine.filter(d => !d.isSupply).map(toDemandView));
      setMySuppliesState(mine.filter(d => d.isSupply).map(toDemandView));
      setNegoData([...incoming, ...outgoing].map(toIntentView));
      setProjectsState(projects.map(pr => ({
        id: pr.id, title: pr.title, partner: pr.partner, type: pr.type,
        status: pr.status as Project['status'], startDate: pr.startDate, progress: pr.progress,
      })));
      setApiMode(true);
    } catch {
      // 后端未启动：保持内置演示数据，页面行为与演示版一致
    }
  };

  useEffect(() => { loadAll(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  // 响应洽谈意向（同意/拒绝）—— 在线走 API，离线仅更新本地状态
  const respondIntent = async (item: NegotiationItem, accept: boolean) => {
    const applyLocal = (sessionId?: number) =>
      setNegoData(prev => prev.map(n => n.id === item.id
        ? { ...n, intentStatus: (accept ? 'chatting' : 'rejected') as NegotiationItem['intentStatus'], unread: false, ...(sessionId ? { sessionId } : {}) }
        : n));
    if (!apiMode) { applyLocal(); return; }
    try {
      const res = await matchService.respondIntent(item.id, accept);
      applyLocal(res.sessionId || undefined);
      if (accept) showToast('已同意洽谈，会话已建立', 'success');
    } catch (e) {
      showToast(e instanceof Error ? e.message : '操作失败', 'error');
    }
  };

  // 提交洽谈意向
  const handleTalkSubmit = async (message: string) => {
    const target = talkDemand;
    setTalkDemand(null);
    setShowTalkSuccess(true);
    setTimeout(() => setShowTalkSuccess(false), 4000);
    if (!apiMode || !target) return;
    try {
      const created = await matchService.createIntent(target.id, message);
      setNegoData(prev => [toIntentView(created), ...prev]);
    } catch (e) {
      showToast(e instanceof Error ? e.message : '提交失败', 'error');
    }
  };

  // 发布需求/供给 —— 在线走 API 并刷新列表，离线插入本地演示数据
  const handlePublish = async (
    form: { title: string; type: string; budget: string; intro: string; tags: string[]; deadline: string },
    submit: boolean,
  ) => {
    const isSupply = publishType === 'supply';
    if (apiMode) {
      try {
        await matchService.createDemand({
          title: form.title, source: 'enterprise', is_supply: isSupply,
          type: form.type, tags: form.tags, budget: form.budget,
          deadline: form.deadline, intro: form.intro, submit,
        });
        showToast(submit ? (isSupply ? '供给发布成功，已上线展示' : '需求发布成功，已上线展示') : '草稿已保存', 'success');
        setShowPublish(false);
        await loadAll();
        setActiveTab('my_publish');
        setMyPublishSubTab(isSupply ? 'my_supplies' : 'my_demands');
      } catch (e) {
        showToast(e instanceof Error ? e.message : '发布失败', 'error');
      }
      return;
    }
    const local: Demand = {
      id: Date.now(), title: form.title, org: '本企业', orgType: '校友企业',
      contact: '我', contactRole: '发布人', type: form.type, tags: form.tags,
      budget: form.budget, budgetNote: '', deadline: form.deadline || '长期有效',
      status: (submit ? 'recruiting' : 'draft') as DemandStatus, intro: form.intro,
      publishTime: new Date().toISOString().slice(0, 10), 对接企业数: 0, 我方已洽谈: false,
      isSupply, matched: false, views: 0,
    };
    if (isSupply) setMySuppliesState(prev => [local, ...prev]);
    else setMyDemandsState(prev => [local, ...prev]);
    showToast(submit ? '发布成功（演示数据）' : '草稿已保存（演示数据）', 'success');
    setShowPublish(false);
    setActiveTab('my_publish');
    setMyPublishSubTab(isSupply ? 'my_supplies' : 'my_demands');
  };

  // 本地同步更新我的发布（离线模式用）
  const patchMyLocal = (id: number, p: Partial<Demand>) => {
    setMyDemandsState(prev => prev.map(x => x.id === id ? { ...x, ...p } : x));
    setMySuppliesState(prev => prev.map(x => x.id === id ? { ...x, ...p } : x));
  };

  // 编辑保存（草稿/已驳回）—— PATCH /demands/{id}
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

  // 提交发布 / 重新提交（草稿、已驳回 → 企业直接上线）
  const handleSubmitReview = async (d: Demand) => {
    if (apiMode) {
      try {
        const res = await matchService.submitDemand(d.id);
        await loadAll();
        showToast(res.status === 'reviewing' ? '已提交审核，审核通过后将公开展示' : '已发布上线', 'success');
      } catch (e) {
        showToast(e instanceof Error ? e.message : '提交失败', 'error');
      }
      return;
    }
    patchMyLocal(d.id, { status: 'recruiting' as DemandStatus });
    showToast('已发布上线（演示数据）', 'success');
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

  // 撤回 / 下架（招募中 → 关闭）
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

  const tabs = [
    { key: 'school' as TabKey, label: '校方需求', count: schoolDemands.length, unread: schoolDemands.filter(d => d.status === 'recruiting').length },
    { key: 'school_supply' as TabKey, label: '校方供给', count: schoolSupplies.length, unread: schoolSupplies.filter(d => d.status === 'recruiting').length },
    { key: 'enterprise' as TabKey, label: '企业需求', count: enterpriseDemands.length, unread: enterpriseDemands.filter(d => d.status === 'recruiting').length },
    { key: 'supply' as TabKey, label: '企业供给', count: supplyList.length, unread: supplyList.filter(d => d.status === 'recruiting').length },
    { key: 'my_publish' as TabKey, label: '我的发布', count: myDemandsState.length + mySuppliesState.length, unread: 0 },
    { key: 'negotiations' as TabKey, label: '洽谈管理', count: negoData.length, unread: negoData.filter(n => n.unread).length },
    { key: 'projects' as TabKey, label: '合作项目', count: projectsState.length, unread: 0 },
  ];

  // Get current data source
  const currentData = useMemo(() => {
    switch (activeTab) {
      case 'school': return schoolDemands;
      case 'school_supply': return schoolSupplies;
      case 'enterprise': return enterpriseDemands;
      case 'supply': return supplyList;
      case 'my_publish':
        return myPublishSubTab === 'my_demands' ? myDemandsState : mySuppliesState;
      case 'projects': return [];
      default: return schoolDemands;
    }
  }, [activeTab, myPublishSubTab, myDemandsState, mySuppliesState]);

  // Category filter mapping
  const categoryTypeMap: Record<string, string[]> = {
    all: [],
    talent: ['人才招聘'],
    research: ['技术攻关', '联合研发'],
    patent: ['知识产权转让'],
    professor: ['产业教授聘任'],
  };

  // Filter + Sort logic
  const filteredData = useMemo(() => {
    if (activeTab === 'projects') return [];
    let result = [...currentData];

    // Category filter (secondary tabs)
    if (categoryFilter !== 'all') {
      const allowedTypes = categoryTypeMap[categoryFilter];
      result = result.filter(d => allowedTypes.includes(d.type));
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(d =>
        d.title.toLowerCase().includes(q) ||
        d.tags.some(t => t.toLowerCase().includes(q)) ||
        d.org.toLowerCase().includes(q)
      );
    }

    // Type filter
    if (typeFilter !== '全部') result = result.filter(d => d.type === typeFilter);

    // Budget filter
    if (budgetFilter !== '全部') {
      const budgetLabel = getBudgetLabel(budgetFilter);
      result = result.filter(d => d.budget === budgetLabel || d.budget.includes(budgetLabel));
    }

    // Status filter
    if (statusFilter !== '全部') result = result.filter(d => d.status === statusFilter);

    // Sort
    switch (sortField) {
      case 'deadline':
        result.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
        break;
      case 'time':
        result.sort((a, b) => new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime());
        break;
      case 'matches':
        result.sort((a, b) => b.对接企业数 - a.对接企业数);
        break;
    }

    return result;
  }, [currentData, searchQuery, typeFilter, budgetFilter, statusFilter, sortField, activeTab, categoryFilter]);

  const toggleFav = (id: number) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('全部');
    setBudgetFilter('全部');
    setStatusFilter('全部');
    setSortField('default');
    setCategoryFilter('all');
  };

  const handleOpenPublish = (type: 'demand' | 'supply') => {
    setPublishType(type);
    setShowPublish(true);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1a365d]">供需撮合</h1>
          <p className="text-sm text-gray-500 mt-1">发布需求与供给、浏览匹配、促进校企产学研合作</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => handleOpenPublish('demand')} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> 发布需求
          </button>
          <button onClick={() => handleOpenPublish('supply')} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-[#16a34a] bg-green-50 hover:bg-green-100 transition-colors border border-green-200">
            <Package className="w-4 h-4" /> 发布供给
          </button>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="flex items-center gap-1 bg-white rounded-xl p-1.5 border border-gray-200 shadow-sm w-fit">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key); setCategoryFilter('all'); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all relative ${
              activeTab === tab.key ? 'bg-[#1a365d] text-white' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            {tab.label}
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
              activeTab === tab.key ? 'bg-white/20 text-white' : tab.unread > 0 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'
            }`}>
              {tab.count}
            </span>
            {tab.unread > 0 && activeTab !== tab.key && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500" />
            )}
          </button>
        ))}
      </div>


      {/* Secondary Category Tabs — 按供需分类显示 */}
      {(activeTab === 'school' || activeTab === 'school_supply' || activeTab === 'enterprise' || activeTab === 'supply') && (
        <div className="flex items-center gap-2">
          {/* 校方需求：人才招聘 + 产业教授 */}
          {activeTab === 'school' && [
            { key: 'all' as const, label: '全部', icon: LayoutGrid },
            { key: 'talent' as const, label: '人才招聘', icon: Users },
            { key: 'professor' as const, label: '产业教授', icon: UserCog },
          ].map(cat => (
            <button
              key={cat.key}
              onClick={() => setCategoryFilter(cat.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                categoryFilter === cat.key
                  ? 'bg-[#1a365d] text-white border-[#1a365d]'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
              }`}
            >
              <cat.icon className="w-3.5 h-3.5" />
              {cat.label}
            </button>
          ))}
          {/* 校方供给：科研合作 + 专利成果 */}
          {activeTab === 'school_supply' && [
            { key: 'all' as const, label: '全部', icon: LayoutGrid },
            { key: 'research' as const, label: '科研合作', icon: FlaskConical },
            { key: 'patent' as const, label: '专利成果', icon: BookOpen },
          ].map(cat => (
            <button
              key={cat.key}
              onClick={() => setCategoryFilter(cat.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                categoryFilter === cat.key
                  ? 'bg-[#1a365d] text-white border-[#1a365d]'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
              }`}
            >
              <cat.icon className="w-3.5 h-3.5" />
              {cat.label}
            </button>
          ))}
          {/* 企业需求/企业供给：全部四种 */}
          {(activeTab === 'enterprise' || activeTab === 'supply') && [
            { key: 'all' as const, label: '全部', icon: LayoutGrid },
            { key: 'talent' as const, label: '人才招聘', icon: Users },
            { key: 'research' as const, label: '科研合作', icon: FlaskConical },
            { key: 'patent' as const, label: '专利成果', icon: BookOpen },
            { key: 'professor' as const, label: '产业教授', icon: UserCog },
          ].map(cat => (
            <button
              key={cat.key}
              onClick={() => setCategoryFilter(cat.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                categoryFilter === cat.key
                  ? 'bg-[#1a365d] text-white border-[#1a365d]'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
              }`}
            >
              <cat.icon className="w-3.5 h-3.5" />
              {cat.label}
            </button>
          ))}
        </div>
      )}

      {/* Search + Filter + Sort */}
      {activeTab !== 'projects' && activeTab !== 'negotiations' && (
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索标题、关键词、发布方..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
            />
          </div>
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
          >
            <option value="全部">全部类型</option>
            {COOPERATION_TYPES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <select
            value={budgetFilter}
            onChange={e => setBudgetFilter(e.target.value)}
            className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
          >
            <option value="全部">全部预算</option>
            {BUDGET_RANGES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
          >
            <option value="全部">全部状态</option>
            {DEMAND_STATUS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <select
            value={sortField}
            onChange={e => setSortField(e.target.value as SortField)}
            className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a365d]/20"
          >
            <option value="default">默认排序</option>
            <option value="deadline">按截止时间</option>
            <option value="time">按发布时间</option>
            <option value="matches">按对接热度</option>
          </select>
          {(typeFilter !== '全部' || budgetFilter !== '全部' || statusFilter !== '全部' || searchQuery) && (
            <button onClick={resetFilters} className="text-xs text-[#1a365d] hover:underline flex items-center gap-1">
              <RotateCcw className="w-3 h-3" /> 重置筛选
            </button>
          )}
        </div>
      )}

      {/* ── Demand Lists ── */}
      {activeTab === 'school' && (
        <div className="space-y-3">
          {filteredData.length === 0 ? (
            <EmptyState
              title="暂无校方需求"
              desc="当前筛选条件下无匹配需求，尝试调整筛选条件"
              icon={BookOpen}
              action={<button onClick={resetFilters} className="text-sm text-[#1a365d] hover:underline">重置筛选</button>}
            />
          ) : (
            filteredData.map(d => (
              <DemandCard
                key={d.id}
                demand={d}
                onAIMatch={setMatchDemand}
                onViewDetail={setDetailDemand}
                onInitiateTalk={setTalkDemand}
                onToggleFav={toggleFav}
                isFav={favorites.has(d.id)}
              />
            ))
          )}
        </div>
      )}

      {activeTab === 'school_supply' && (
        <div className="space-y-3">
          {filteredData.length === 0 ? (
            <EmptyState
              title="暂无校方供给"
              desc="当前筛选条件下无匹配供给，尝试调整筛选条件"
              icon={Package}
              action={<button onClick={resetFilters} className="text-sm text-[#1a365d] hover:underline">重置筛选</button>}
            />
          ) : (
            filteredData.map(d => (
              <DemandCard
                key={d.id}
                demand={d}
                onAIMatch={setMatchDemand}
                onViewDetail={setDetailDemand}
                onInitiateTalk={setTalkDemand}
                onToggleFav={toggleFav}
                isFav={favorites.has(d.id)}
              />
            ))
          )}
        </div>
      )}

      {activeTab === 'enterprise' && (
        <div className="space-y-3">
          {filteredData.length === 0 ? (
            <EmptyState title="暂无企业需求" desc="其他校友企业尚未发布需求" icon={Building2} />
          ) : (
            filteredData.map(d => (
              <DemandCard
                key={d.id}
                demand={d}
                onAIMatch={setMatchDemand}
                onViewDetail={setDetailDemand}
                onInitiateTalk={setTalkDemand}
                onToggleFav={toggleFav}
                isFav={favorites.has(d.id)}
              />
            ))
          )}
        </div>
      )}

      {activeTab === 'supply' && (
        <div className="space-y-3">
          {filteredData.length === 0 ? (
            <EmptyState title="暂无企业供给" desc="校友企业尚未发布供给信息" icon={Package} />
          ) : (
            filteredData.map(d => (
              <DemandCard
                key={d.id}
                demand={d}
                onAIMatch={setMatchDemand}
                onViewDetail={setDetailDemand}
                onInitiateTalk={setTalkDemand}
                onToggleFav={toggleFav}
                isFav={favorites.has(d.id)}
              />
            ))
          )}
        </div>
      )}

      {/* ── My Publish Tab (with sub-tabs) ── */}
      {activeTab === 'my_publish' && (
        <div className="space-y-4">
          {/* Sub-tabs */}
          <div className="flex items-center gap-1 bg-white rounded-lg p-1 border border-gray-200 w-fit">
            <button
              onClick={() => setMyPublishSubTab('my_demands')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                myPublishSubTab === 'my_demands' ? 'bg-[#1a365d] text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <BookOpen className="w-4 h-4" /> 我发布的需求
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                myPublishSubTab === 'my_demands' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
              }`}>{myDemandsState.length}</span>
            </button>
            <button
              onClick={() => setMyPublishSubTab('my_supplies')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                myPublishSubTab === 'my_supplies' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Package className="w-4 h-4" /> 我发布的供给
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                myPublishSubTab === 'my_supplies' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
              }`}>{mySuppliesState.length}</span>
            </button>
          </div>

          {/* Content */}
          {filteredData.length === 0 ? (
            <EmptyState
              title={myPublishSubTab === 'my_demands' ? '您尚未发布需求' : '您尚未发布供给'}
              desc="点击右上角「发布需求」或「发布供给」开始发布"
              icon={FileText}
              action={
                <div className="flex items-center gap-2 justify-center">
                  <button onClick={() => handleOpenPublish('demand')} className="btn-primary text-sm">发布需求</button>
                  <button onClick={() => handleOpenPublish('supply')} className="text-sm text-[#16a34a] bg-green-50 px-3 py-2 rounded-lg">发布供给</button>
                </div>
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredData.map(d => (
                <MyPublishCard
                  key={d.id}
                  demand={d}
                  onEdit={setEditDemand}
                  onWithdraw={handleCloseDemand}
                  onDelist={handleCloseDemand}
                  onViewIntents={setIntentsDemand}
                  onViewStats={setStatsDemand}
                  onRenew={setRenewDemand}
                  onSubmitReview={handleSubmitReview}
                  onDelete={handleDeleteDemand}
                  onWithdrawReview={handleWithdrawReview}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Projects Tab ── */}
      {activeTab === 'projects' && !chatSessionId && (
        <ProjectsTab onOpenChat={setChatSessionId} />
      )}

      {/* ── Chat Session ── */}
      {activeTab === 'projects' && chatSessionId && (
        <ChatSession sessionId={chatSessionId} onBack={() => setChatSessionId(null)} />
      )}

      {/* ═══════════════════════════════════════════
          Negotiation Management Tab (洽谈管理)
      ═══════════════════════════════════════════ */}
      {activeTab === 'negotiations' && (
        <div className="space-y-4">
          {/* Sub-tabs */}
          <div className="flex items-center gap-1 bg-white rounded-lg p-1 border border-gray-200 w-fit">
            <button
              onClick={() => setNegoSubTab('pending_me')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all relative ${
                negoSubTab === 'pending_me' ? 'bg-[#1a365d] text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Bell className="w-4 h-4" /> 待我处理
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                negoSubTab === 'pending_me' ? 'bg-white/20 text-white' : 'bg-red-100 text-red-600'
              }`}>
                {negoData.filter(n => n.direction === 'incoming' && n.intentStatus === 'pending').length}
              </span>
              {negoData.some(n => n.direction === 'incoming' && n.intentStatus === 'pending' && n.unread) && negoSubTab !== 'pending_me' && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500" />
              )}
            </button>
            <button
              onClick={() => setNegoSubTab('my_sent')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                negoSubTab === 'my_sent' ? 'bg-[#1a365d] text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Send className="w-4 h-4" /> 我发起的洽谈
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                negoSubTab === 'my_sent' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
              }`}>
                {negoData.filter(n => n.direction === 'outgoing').length}
              </span>
            </button>
            <button
              onClick={() => setNegoSubTab('chatting')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all relative ${
                negoSubTab === 'chatting' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <MessageSquare className="w-4 h-4" /> 洽谈中会话
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                negoSubTab === 'chatting' ? 'bg-white/20 text-white' : 'bg-green-100 text-green-600'
              }`}>
                {negoData.filter(n => n.intentStatus === 'chatting').length}
              </span>
              {negoData.some(n => n.intentStatus === 'chatting' && n.unread) && negoSubTab !== 'chatting' && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500" />
              )}
            </button>
          </div>

          {/* ── Sub-tab 1: 待我处理 ── */}
          {negoSubTab === 'pending_me' && (
            <div className="space-y-3">
              {negoData.filter(n => n.direction === 'incoming' && n.intentStatus === 'pending').length === 0 ? (
                <EmptyState
                  title="暂无待处理的洽谈"
                  desc="当别人向您发起的洽谈意向到达时，将显示在这里"
                  icon={CheckCircle}
                />
              ) : (
                negoData.filter(n => n.direction === 'incoming' && n.intentStatus === 'pending').map(item => (
                  <div key={item.id} className={`rounded-xl border p-4 transition-all card-hover bg-white ${item.unread ? 'border-blue-200 shadow-sm' : 'border-gray-100'}`}>
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                        <Handshake className="w-6 h-6 text-amber-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{item.title}</h3>
                              {item.unread && <span className="badge badge-danger text-[10px]">新意向</span>}
                              <span className="badge badge-warning text-[10px]">待处理</span>
                              {item.isSupply && <span className="badge badge-success text-[10px]">我的供给</span>}
                            </div>
                            <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                              <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{item.targetOrg}</span>
                              <span className="flex items-center gap-1"><User className="w-3 h-3" />{item.targetContact} · {item.targetRole}</span>
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{item.time}</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-2 p-2.5 bg-gray-50 rounded-lg leading-relaxed">{item.message}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <span className="badge badge-default text-[10px]">{item.type}</span>
                              <span className="text-xs text-gray-400 flex items-center gap-1"><DollarSign className="w-3 h-3" />{item.budget}</span>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 shrink-0">
                            <button
                              onClick={() => respondIntent(item, true)}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-green-600 hover:bg-green-700 transition-colors"
                            >
                              <CheckCircle className="w-3.5 h-3.5" /> 同意洽谈
                            </button>
                            <button
                              onClick={() => respondIntent(item, false)}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                            >
                              <XCircle className="w-3.5 h-3.5" /> 拒绝
                            </button>
                            <button
                              onClick={() => { setNegoData(prev => prev.map(n => n.id === item.id ? { ...n, unread: false } : n)); setChatSessionId(item.sessionId); }}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors"
                            >
                              <MessageSquare className="w-3.5 h-3.5" /> 查看详情
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ── Sub-tab 2: 我发起的洽谈 ── */}
          {negoSubTab === 'my_sent' && (
            <div className="space-y-3">
              {negoData.filter(n => n.direction === 'outgoing').length === 0 ? (
                <EmptyState
                  title="您尚未发起任何洽谈"
                  desc="浏览需求或供给后，点击「发起洽谈」即可向对方提交合作意向"
                  icon={Send}
                  action={<button onClick={() => setActiveTab('school')} className="text-sm text-[#1a365d] hover:underline">去浏览需求</button>}
                />
              ) : (
                negoData.filter(n => n.direction === 'outgoing').map(item => (
                  <div key={item.id} className="rounded-xl border border-gray-100 p-4 transition-all card-hover bg-white">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                        <Send className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{item.title}</h3>
                              <span className={`badge text-[10px] ${
                                item.intentStatus === 'pending' ? 'badge-warning' :
                                item.intentStatus === 'accepted' ? 'badge-success' :
                                item.intentStatus === 'chatting' ? 'badge-info' :
                                'badge-danger'
                              }`}>
                                {item.intentStatus === 'pending' ? '等待回复' :
                                 item.intentStatus === 'accepted' ? '对方已同意' :
                                 item.intentStatus === 'chatting' ? '洽谈中' : '已拒绝'}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                              <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{item.targetOrg}</span>
                              <span className="flex items-center gap-1"><User className="w-3 h-3" />{item.targetContact} · {item.targetRole}</span>
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{item.time}</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-2 p-2.5 bg-gray-50 rounded-lg leading-relaxed">{item.message}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <span className="badge badge-default text-[10px]">{item.type}</span>
                              <span className="text-xs text-gray-400 flex items-center gap-1"><DollarSign className="w-3 h-3" />{item.budget}</span>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 shrink-0">
                            {item.intentStatus === 'chatting' && (
                              <button onClick={() => setChatSessionId(item.sessionId)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#1a365d] hover:bg-[#2c5282] transition-colors">
                                <MessageSquare className="w-3.5 h-3.5" /> 进入会话
                              </button>
                            )}
                            {item.intentStatus === 'accepted' && (
                              <button onClick={() => setNegoData(prev => prev.map(n => n.id === item.id ? { ...n, intentStatus: 'chatting' as const } : n))} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-green-600 hover:bg-green-700 transition-colors">
                                <CheckCircle className="w-3.5 h-3.5" /> 开始洽谈
                              </button>
                            )}
                            {item.intentStatus === 'pending' && (
                              <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-600 bg-amber-50">
                                <Clock className="w-3.5 h-3.5" /> 等待中
                              </span>
                            )}
                            {item.intentStatus === 'rejected' && (
                              <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 bg-red-50">
                                <XCircle className="w-3.5 h-3.5" /> 已拒绝
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ── Sub-tab 3: 洽谈中会话 ── */}
          {negoSubTab === 'chatting' && (
            <div className="space-y-3">
              {negoData.filter(n => n.intentStatus === 'chatting').length === 0 ? (
                <EmptyState
                  title="暂无洽谈中会话"
                  desc="当您同意某个洽谈意向或对方同意您的意向后，会话将出现在这里"
                  icon={MessageSquare}
                  action={
                    <div className="flex items-center gap-2 justify-center">
                      <button onClick={() => setNegoSubTab('pending_me')} className="text-sm text-[#1a365d] hover:underline">查看待处理</button>
                      <span className="text-gray-300">|</span>
                      <button onClick={() => setNegoSubTab('my_sent')} className="text-sm text-[#1a365d] hover:underline">查看我发起的</button>
                    </div>
                  }
                />
              ) : (
                negoData.filter(n => n.intentStatus === 'chatting').map(item => (
                  <div key={item.id} className={`rounded-xl border p-4 transition-all card-hover bg-white ${item.unread ? 'border-green-200 shadow-sm' : 'border-gray-100'}`}>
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
                              <span className="badge badge-success text-[10px] flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500" /> 洽谈中
                              </span>
                            </div>
                            <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                              <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{item.targetOrg}</span>
                              <span className="flex items-center gap-1"><User className="w-3 h-3" />{item.targetContact} · {item.targetRole}</span>
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{item.time}</span>
                            </div>
                            <p className="text-xs text-gray-600 mt-2 p-2.5 bg-green-50/50 rounded-lg leading-relaxed border border-green-100">{item.message}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <span className="badge badge-default text-[10px]">{item.type}</span>
                              <span className="text-xs text-gray-400 flex items-center gap-1"><DollarSign className="w-3 h-3" />{item.budget}</span>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 shrink-0">
                            <button onClick={() => { setNegoData(prev => prev.map(n => n.id === item.id ? { ...n, unread: false } : n)); setChatSessionId(item.sessionId); }} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-green-600 hover:bg-green-700 transition-colors">
                              <MessageSquare className="w-3.5 h-3.5" /> 进入会话
                            </button>
                            <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1a365d] bg-[#1a365d]/5 hover:bg-[#1a365d]/10 transition-colors">
                              <FileText className="w-3.5 h-3.5" /> 上传方案
                            </button>
                            <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-purple-600 bg-purple-50 hover:bg-purple-100 transition-colors">
                              <CheckCircle className="w-3.5 h-3.5" /> 标记合作
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Inline Chat Session (when opened from negotiation tab) */}
          {chatSessionId && (
            <ChatSession sessionId={chatSessionId} onBack={() => setChatSessionId(null)} />
          )}
        </div>
      )}

      {/* ── Bottom Compliance ── */}
      <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg border border-gray-100">
        <Info className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
        <p className="text-xs text-gray-400">
          校企对接联系方式仅用于平台内沟通。禁止私下泄露商业信息，所有洽谈操作将留痕记录。
          AI匹配结果仅供参考，最终合作需双方确认。
        </p>
      </div>

      {/* ═══════════════════════════════════════════
          Global Modals
      ═══════════════════════════════════════════ */}

      {showPublish && (
        <PublishModal
          type={publishType}
          onClose={() => setShowPublish(false)}
          onSwitch={() => setPublishType(t => t === 'demand' ? 'supply' : 'demand')}
          onSubmit={handlePublish}
        />
      )}

      {detailDemand && (
        <DetailModal
          demand={detailDemand}
          onClose={() => setDetailDemand(null)}
          onTalk={setTalkDemand}
        />
      )}

      {talkDemand && (
        <TalkModal
          demand={talkDemand}
          onClose={() => setTalkDemand(null)}
          onSubmit={handleTalkSubmit}
        />
      )}

      {/* Talk Submit Success Toast */}
      {showTalkSuccess && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[70] bg-green-50 border border-green-200 text-green-700 px-5 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-fade-in">
          <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
          <div>
            <p className="text-sm font-medium">洽谈意向提交成功</p>
            <p className="text-xs text-green-600">请等待发布方响应，进度可在「合作项目」中查看</p>
          </div>
          <button onClick={() => setShowTalkSuccess(false)} className="ml-3 p-1 rounded hover:bg-green-100">
            <X className="w-4 h-4 text-green-400" />
          </button>
        </div>
      )}

      {matchDemand && (
        <AIMatchModal
          demand={matchDemand}
          onClose={() => setMatchDemand(null)}
        />
      )}

      {/* Management Modals */}
      {editDemand && (
        <EditPublishModal
          demand={editDemand}
          type={editDemand.isSupply ? 'supply' : 'demand'}
          onClose={() => setEditDemand(null)}
          onSave={handleEditSave}
        />
      )}

      {statsDemand && (
        <StatsModal
          demand={statsDemand}
          onClose={() => setStatsDemand(null)}
        />
      )}

      {intentsDemand && (
        <IntentsModal
          demand={intentsDemand}
          onClose={() => setIntentsDemand(null)}
          onChat={(id) => { setIntentsDemand(null); setActiveTab('projects'); setChatSessionId(id); }}
        />
      )}

      {renewDemand && (
        <RenewModal
          demand={renewDemand}
          onClose={() => setRenewDemand(null)}
          onRenew={(newDeadline) => {
            if (myPublishSubTab === 'my_demands') {
              setMyDemandsState(prev => prev.map(x => x.id === renewDemand.id ? { ...x, deadline: newDeadline, status: 'recruiting' as DemandStatus } : x));
            } else {
              setMySuppliesState(prev => prev.map(x => x.id === renewDemand.id ? { ...x, deadline: newDeadline, status: 'recruiting' as DemandStatus } : x));
            }
            setRenewDemand(null);
          }}
        />
      )}
    </div>
  );
}
