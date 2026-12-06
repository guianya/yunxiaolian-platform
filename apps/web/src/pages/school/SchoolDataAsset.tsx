import { useState, useMemo } from 'react';
import {
  Database, Shield, TrendingUp, BarChart3, FileText, CheckCircle, XCircle, Clock, Eye,
  Download, Lock, Unlock, Star, Layers, Award, AlertTriangle, Search, Plus, Filter,
  ChevronDown, ArrowUpDown, Bookmark, Share2, PieChart, Activity, Calendar, Users,
  Server, HardDrive, Globe, Cpu, ArrowRight, MoreHorizontal, Trash2, Edit3, RefreshCw,
  Package, Zap, FileCheck, CircleDollarSign, Hash, Gauge, LineChart, X, ShieldCheck,
  ShieldAlert, ShieldX, FileSearch, Fingerprint, Hourglass, Ban, ShoppingCart, Store,
  Handshake, ClipboardList, CreditCard, ShieldOff, Gavel, Settings, Brain, AreaChart,
  History, Bell, Truck, Banknote, Wallet, Receipt, Percent, TrendingDown, AlertOctagon,
  Monitor, SearchCheck, Briefcase, Scale, ChevronRight, UploadCloud, Tag, BookOpen,
  TrendingUpDown, Sparkles, BarChart4, FolderKanban, ArrowUpRight, Archive
} from 'lucide-react';
import { showToast } from '@/components/ModalUtils';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RePieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart as ReLineChart, Line, Legend, AreaChart as ReAreaChart, Area
} from 'recharts';

// ═══════════════════════════════════════════════════════════════════
//  Types (校方端视角)
// ═══════════════════════════════════════════════════════════════════

interface MyDataAsset {
  id: number;
  name: string;
  category: string;
  description: string;
  size: string;
  format: string;
  records: number;
  quanQuanStatus: 'pending' | 'reviewing' | 'approved' | 'rejected';
  listingStatus: 'draft' | 'submitted' | 'listed' | 'delisted';
  accessMode: 'free' | 'authorized' | 'paid';
  price: string;
  valuation: string;
  securityLevel: 'public' | 'internal' | 'restricted';
  desensitizeStatus: 'pending' | 'done' | 'none';
  createdAt: string;
  submitListingTime?: string;
  listingTime?: string;
  downloads: number;
  views: number;
  tags: string[];
}

interface ListedAsset {
  id: number;
  name: string;
  category: string;
  owner: string;
  ownerOrg: string;
  description: string;
  size: string;
  format: string;
  accessMode: 'free' | 'authorized' | 'paid';
  price: string;
  valuation: string;
  downloads: number;
  views: number;
  tags: string[];
  isMyAsset: boolean;
}

interface MyMatch {
  id: number;
  type: 'supply' | 'demand';
  title: string;
  description: string;
  matchScore: number;
  matchedParty: string;
  matchedOrg: string;
  matchedItem: string;
  status: 'pending' | 'matched' | 'ordered' | 'completed';
  createTime: string;
  price?: string;
}

interface MyOrder {
  id: string;
  type: 'sell' | 'buy';
  assetName: string;
  counterparty: string;
  counterpartyOrg: string;
  price: string;
  status: 'pending_payment' | 'paid' | 'delivered' | 'completed' | 'cancelled' | 'refunded';
  createTime: string;
  amount: number;
}

interface MySettlement {
  id: string;
  orderId: string;
  assetName: string;
  buyerOrg: string;
  amount: number;
  platformFee: number;
  myIncome: number;
  status: 'pending' | 'settled';
  settleTime?: string;
  createTime: string;
}

interface MyRisk {
  id: string;
  type: 'price_abnormal' | 'access_violation' | 'data_leak' | 'fraud';
  level: 'high' | 'medium' | 'low';
  assetName: string;
  description: string;
  status: 'unhandled' | 'handling' | 'resolved';
  createTime: string;
}

interface MyValuationObj {
  id: number;
  assetId: number;
  assetName: string;
  category: string;
  status: 'registered' | 'valuating' | 'completed' | 'failed';
  registerTime: string;
  lastValuationTime?: string;
  currentValue: string;
  historyValues: { date: string; value: number }[];
}

interface ValuationModel {
  id: number;
  name: string;
  description: string;
  factors: { name: string; weight: number; score: number; enabled: boolean }[];
  status: 'active' | 'inactive';
}

interface ValuationReport {
  id: number;
  objectId: number;
  assetName: string;
  modelName: string;
  totalScore: number;
  estimatedValue: string;
  generateTime: string;
  factors: { name: string; score: number; weight: number }[];
  status: 'draft' | 'published' | 'archived';
}

interface DataSource {
  id: number;
  name: string;
  type: 'enterprise' | 'government' | 'industry' | 'internal';
  status: 'connected' | 'pending' | 'error';
  dataCount: number;
  lastSync: string;
}

interface GovernanceTask {
  id: number;
  name: string;
  type: 'clean' | 'classify' | 'dedup' | 'standardize';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  sourceCount: number;
  targetCount: number;
  createTime: string;
}

interface CirculationRecord {
  id: number;
  name: string;
  type: 'transfer' | 'license' | 'api';
  status: 'active' | 'expired' | 'pending';
  price: string;
  buyer: string;
  buyerOrg: string;
  startTime: string;
  endTime?: string;
  accessCount: number;
}

interface TraceRecord {
  id: number;
  assetName: string;
  action: 'access' | 'download' | 'transfer' | 'authorize';
  actor: string;
  actorOrg: string;
  time: string;
  detail: string;
}

interface OwnershipRecord {
  id: number;
  assetName: string;
  status: 'pending' | 'registered' | 'certified';
  registerTime: string;
  certTime?: string;
  certNo?: string;
  owner: string;
  org: string;
}

interface EmpowermentRecord {
  id: number;
  name: string;
  type: 'algorithm' | 'industry' | 'sample';
  status: 'active' | 'completed' | 'pending';
  aiModel: string;
  usageCount: number;
  createTime: string;
}

// ═══════════════════════════════════════════════════════════════════
//  Mock Data (校方端: 王教授, 计算机学院AI实验室)
// ═══════════════════════════════════════════════════════════════════

const myAssets: MyDataAsset[] = [
  {
    id: 3, name: 'AI训练用工业质检图像数据集', category: '科研数据',
    description: '由华为技术有限公司与计算机学院联合标注的工业质检图像数据集，包含缺陷样本10万+...',
    size: '45GB', format: 'PNG/JSON', records: 120000,
    quanQuanStatus: 'approved', listingStatus: 'listed', accessMode: 'paid', price: '¥120,000/年',
    valuation: '¥120,000/年', securityLevel: 'internal', desensitizeStatus: 'done',
    createdAt: '2025-06-01', submitListingTime: '2025-07-15', listingTime: '2025-07-16',
    downloads: 67, views: 523, tags: ['AI', '计算机视觉', '工业质检', '图像识别'],
  },
  {
    id: 101, name: '计算机视觉实验室-行人重识别数据集', category: '科研数据',
    description: '跨摄像头行人追踪数据集，含15万+标注图像，适用于智能安防场景...',
    size: '28GB', format: 'JPEG/JSON', records: 150000,
    quanQuanStatus: 'approved', listingStatus: 'draft', accessMode: 'authorized', price: '¥80,000/年',
    valuation: '¥80,000/年', securityLevel: 'internal', desensitizeStatus: 'done',
    createdAt: '2025-07-10', downloads: 0, views: 0, tags: ['计算机视觉', '行人重识别', '智能安防'],
  },
  {
    id: 102, name: '开源-代码漏洞检测数据集', category: '教学资源',
    description: '基于开源项目构建的代码漏洞样本数据集，可用于教学和安全研究...',
    size: '3.2GB', format: 'TXT/JSON', records: 560000,
    quanQuanStatus: 'approved', listingStatus: 'delisted', accessMode: 'free', price: '免费',
    valuation: '免费', securityLevel: 'public', desensitizeStatus: 'none',
    createdAt: '2025-05-20', submitListingTime: '2025-06-01', listingTime: '2025-06-05',
    downloads: 312, views: 2100, tags: ['代码安全', '漏洞检测', '开源', '教学'],
  },
  {
    id: 103, name: 'AI合成-工业场景3D渲染数据', category: '科研数据',
    description: '基于AI生成的工业场景3D合成数据，用于训练机器人视觉模型...',
    size: '120GB', format: 'OBJ/PNG/JSON', records: 890000,
    quanQuanStatus: 'pending', listingStatus: 'draft', accessMode: 'paid', price: '¥200,000/年',
    valuation: '待定', securityLevel: 'restricted', desensitizeStatus: 'pending',
    createdAt: '2025-07-18', downloads: 0, views: 0, tags: ['AI合成', '3D渲染', '机器人视觉', '工业场景'],
  },
];

const listedAssets: ListedAsset[] = [
  { id: 1, name: '新能源汽车动力电池测试数据集', category: '科研数据', owner: '李教授', ownerOrg: '化工学院新能源实验室', description: '包含500+组动力电池充放电循环测试数据...', size: '2.3GB', format: 'CSV/JSON', accessMode: 'paid', price: '¥80,000/年', valuation: '¥80,000/年', downloads: 45, views: 312, tags: ['新能源', '电池', '测试数据'], isMyAsset: false },
  { id: 2, name: '浙江省智能制造产业分析报告', category: '产业研究', owner: '王教授', ownerOrg: '经济管理学院', description: '覆盖浙江省3000+家智能制造企业...', size: '850MB', format: 'PDF/Excel', accessMode: 'authorized', price: '¥35,000/年', valuation: '¥35,000/年', downloads: 28, views: 189, tags: ['智能制造', '产业分析', '区域经济'], isMyAsset: false },
  { id: 3, name: 'AI训练用工业质检图像数据集', category: '科研数据', owner: '陈研究员', ownerOrg: '计算机学院AI实验室', description: '由华为技术有限公司与计算机学院联合标注...', size: '45GB', format: 'PNG/JSON', accessMode: 'paid', price: '¥120,000/年', valuation: '¥120,000/年', downloads: 67, views: 523, tags: ['AI', '计算机视觉', '工业质检'], isMyAsset: true },
  { id: 4, name: '开源公开数据集-高校专利文本库', category: '教学资源', owner: '赵研究员', ownerOrg: '知识产权研究中心', description: '基于公开专利数据构建的文本分析数据集...', size: '1.1GB', format: 'TXT/JSON', accessMode: 'free', price: '免费', valuation: '免费', downloads: 234, views: 1567, tags: ['专利', 'NLP', '开源', '文本分析'], isMyAsset: false },
  { id: 5, name: 'AI合成-材料基因组预测数据', category: '科研数据', owner: '刘教授', ownerOrg: '材料科学与工程学院', description: '基于AI大模型预测的材料晶体结构...', size: '5.6GB', format: 'CSV/HDF5', accessMode: 'authorized', price: '¥60,000/年', valuation: '¥60,000/年', downloads: 12, views: 89, tags: ['AI合成', '材料基因', '预测数据'], isMyAsset: false },
  { id: 6, name: '半导体设备运行状态监测数据', category: '设备数据', owner: '张教授', ownerOrg: '电子信息学院', description: '半导体实验室设备运行状态的实时监测数据...', size: '12GB', format: 'JSON/Parquet', accessMode: 'paid', price: '¥150,000/年', valuation: '¥150,000/年', downloads: 8, views: 45, tags: ['半导体', 'IoT', '传感器', '实时数据'], isMyAsset: false },
  { id: 7, name: '校友企业经营绩效数据库', category: '行业分析', owner: '赵主任', ownerOrg: '校友联络办公室', description: '汇总500+家校友企业的年度经营数据...', size: '3.2GB', format: 'Excel/CSV', accessMode: 'authorized', price: '¥25,000/年', valuation: '¥25,000/年', downloads: 5, views: 34, tags: ['校友企业', '经营数据', '财务指标'], isMyAsset: false },
  { id: 101, name: '计算机视觉实验室-行人重识别数据集', category: '科研数据', owner: '王教授', ownerOrg: '计算机学院AI实验室', description: '跨摄像头行人追踪数据集，含15万+标注图像...', size: '28GB', format: 'JPEG/JSON', accessMode: 'authorized', price: '¥80,000/年', valuation: '¥80,000/年', downloads: 0, views: 0, tags: ['计算机视觉', '行人重识别', '智能安防'], isMyAsset: true },
];

const myMatches: MyMatch[] = [
  { id: 1, type: 'supply', title: '提供工业质检图像数据集', description: '我有工业质检图像数据集，寻找有需求的企业合作', matchScore: 95, matchedParty: '精工制造集团', matchedOrg: '精工制造集团', matchedItem: '工业质检图像数据需求', status: 'ordered', createTime: '2025-07-15', price: '¥120,000/年' },
  { id: 2, type: 'demand', title: '求购新能源汽车电池测试数据', description: '需要电池充放电循环测试数据用于模型验证', matchScore: 88, matchedParty: '李教授', matchedOrg: '化工学院新能源实验室', matchedItem: '新能源汽车动力电池测试数据集', status: 'matched', createTime: '2025-07-16', price: '¥80,000/年' },
  { id: 3, type: 'supply', title: '提供行人重识别数据集', description: '提供跨摄像头行人追踪数据，适用于安防场景', matchScore: 72, matchedParty: '智安科技有限公司', matchedOrg: '智安科技有限公司', matchedItem: '行人重识别数据需求', status: 'pending', createTime: '2025-07-18' },
  { id: 4, type: 'demand', title: '求购区域经济分析数据', description: '需要智能制造产业区域分布数据', matchScore: 85, matchedParty: '王教授', matchedOrg: '经济管理学院', matchedItem: '浙江省智能制造产业分析报告', status: 'completed', createTime: '2025-07-10', price: '¥35,000/年' },
];

const myOrders: MyOrder[] = [
  { id: 'ORD-20250716-001', type: 'sell', assetName: 'AI训练用工业质检图像数据集', counterparty: '张明', counterpartyOrg: '精工制造集团', price: '¥120,000/年', status: 'completed', createTime: '2025-07-16', amount: 120000 },
  { id: 'ORD-20250715-002', type: 'sell', assetName: 'AI训练用工业质检图像数据集', counterparty: '李工', counterpartyOrg: '智联物联科技有限公司', price: '¥120,000/年', status: 'paid', createTime: '2025-07-15', amount: 120000 },
  { id: 'ORD-20250714-003', type: 'buy', assetName: '浙江省智能制造产业分析报告', counterparty: '王教授', counterpartyOrg: '经济管理学院', price: '¥35,000/年', status: 'completed', createTime: '2025-07-14', amount: 35000 },
  { id: 'ORD-20250713-004', type: 'sell', assetName: '开源-代码漏洞检测数据集', counterparty: '赵强', counterpartyOrg: '未来安全研究院', price: '免费', status: 'completed', createTime: '2025-07-13', amount: 0 },
  { id: 'ORD-20250712-005', type: 'buy', assetName: '新能源汽车动力电池测试数据集', counterparty: '李教授', counterpartyOrg: '化工学院新能源实验室', price: '¥80,000/年', status: 'pending_payment', createTime: '2025-07-12', amount: 80000 },
];

const mySettlements: MySettlement[] = [
  { id: 'SET-20250716-001', orderId: 'ORD-20250716-001', assetName: 'AI训练用工业质检图像数据集', buyerOrg: '精工制造集团', amount: 120000, platformFee: 12000, myIncome: 108000, status: 'settled', settleTime: '2025-07-16 18:00', createTime: '2025-07-16' },
  { id: 'SET-20250715-002', orderId: 'ORD-20250715-002', assetName: 'AI训练用工业质检图像数据集', buyerOrg: '智联物联科技有限公司', amount: 120000, platformFee: 12000, myIncome: 108000, status: 'pending', createTime: '2025-07-15' },
  { id: 'SET-20250714-003', orderId: 'ORD-20250714-003', assetName: '开源-代码漏洞检测数据集', buyerOrg: '未来安全研究院', amount: 0, platformFee: 0, myIncome: 0, status: 'settled', settleTime: '2025-07-14 12:00', createTime: '2025-07-14' },
];

const myRisks: MyRisk[] = [
  { id: 'RISK-001', type: 'price_abnormal', level: 'medium', assetName: 'AI训练用工业质检图像数据集', description: '您的资产定价高于市场同类均值15%，建议关注竞争动态', status: 'unhandled', createTime: '2025-07-16' },
  { id: 'RISK-002', type: 'access_violation', level: 'high', assetName: 'AI训练用工业质检图像数据集', description: '检测到未授权IP频繁尝试下载您的数据，已自动拦截', status: 'handling', createTime: '2025-07-15' },
  { id: 'RISK-003', type: 'data_leak', level: 'medium', assetName: '开源-代码漏洞检测数据集', description: '开源数据被第三方平台未经授权转载，建议确认开源协议', status: 'resolved', createTime: '2025-07-10' },
];

const myValuationObjs: MyValuationObj[] = [
  { id: 1, assetId: 3, assetName: 'AI训练用工业质检图像数据集', category: '科研数据', status: 'completed', registerTime: '2025-07-05', lastValuationTime: '2025-07-16', currentValue: '¥120,000/年', historyValues: [{ date: '2025-07-05', value: 100000 }, { date: '2025-07-10', value: 110000 }, { date: '2025-07-16', value: 120000 }] },
  { id: 2, assetId: 101, assetName: '计算机视觉实验室-行人重识别数据集', category: '科研数据', status: 'registered', registerTime: '2025-07-18', currentValue: '待估值', historyValues: [] },
  { id: 3, assetId: 103, assetName: 'AI合成-工业场景3D渲染数据', category: '科研数据', status: 'valuating', registerTime: '2025-07-18', lastValuationTime: '2025-07-18', currentValue: '估值中...', historyValues: [{ date: '2025-07-18', value: 180000 }] },
];

const valuationModels: ValuationModel[] = [
  { id: 1, name: '科研数据四因子模型', description: '针对科研数据资产，基于稀缺性、更新频率、应用价值和行业适配度进行评估', status: 'active', factors: [{ name: '数据稀缺性', weight: 0.30, score: 8, enabled: true }, { name: '更新频率', weight: 0.20, score: 9, enabled: true }, { name: '应用价值', weight: 0.25, score: 9, enabled: true }, { name: '行业适配度', weight: 0.25, score: 8, enabled: true }] },
  { id: 2, name: '开源数据两因子模型', description: '针对开源数据资产，基于活跃度和引用度进行评估', status: 'active', factors: [{ name: '社区活跃度', weight: 0.50, score: 6, enabled: true }, { name: '引用度', weight: 0.50, score: 5, enabled: true }] },
  { id: 3, name: 'AI合成数据三因子模型', description: '针对AI合成数据，基于生成质量、验证准确度和应用场景进行评估', status: 'active', factors: [{ name: '生成质量', weight: 0.35, score: 8, enabled: true }, { name: '验证准确度', weight: 0.35, score: 7, enabled: true }, { name: '应用场景', weight: 0.30, score: 9, enabled: true }] },
];

const valuationReports: ValuationReport[] = [
  { id: 1, objectId: 1, assetName: 'AI训练用工业质检图像数据集', modelName: '科研数据四因子模型', totalScore: 8.5, estimatedValue: '¥120,000/年', generateTime: '2025-07-16 09:00', factors: [{ name: '数据稀缺性', score: 8, weight: 0.30 }, { name: '更新频率', score: 9, weight: 0.20 }, { name: '应用价值', score: 9, weight: 0.25 }, { name: '行业适配度', score: 8, weight: 0.25 }], status: 'published' as const },
  { id: 2, objectId: 1, assetName: 'AI训练用工业质检图像数据集', modelName: '科研数据四因子模型', totalScore: 8.25, estimatedValue: '¥110,000/年', generateTime: '2025-07-10 14:00', factors: [{ name: '数据稀缺性', score: 7, weight: 0.30 }, { name: '更新频率', score: 9, weight: 0.20 }, { name: '应用价值', score: 9, weight: 0.25 }, { name: '行业适配度', score: 8, weight: 0.25 }], status: 'archived' as const },
  { id: 3, objectId: 1, assetName: 'AI训练用工业质检图像数据集', modelName: '科研数据四因子模型', totalScore: 8.0, estimatedValue: '¥100,000/年', generateTime: '2025-07-05 10:00', factors: [{ name: '数据稀缺性', score: 7, weight: 0.30 }, { name: '更新频率', score: 8, weight: 0.20 }, { name: '应用价值', score: 9, weight: 0.25 }, { name: '行业适配度', score: 8, weight: 0.25 }], status: 'archived' as const },
];

const valuationTracks = [
  { id: 1, objectId: 1, assetName: 'AI训练用工业质检图像数据集', date: '2025-07-05', value: 100000, changePercent: 0, reason: '首次注册估值' },
  { id: 2, objectId: 1, assetName: 'AI训练用工业质检图像数据集', date: '2025-07-10', value: 110000, changePercent: 10.0, reason: '新增5万条标注数据，应用价值提升' },
  { id: 3, objectId: 1, assetName: 'AI训练用工业质检图像数据集', date: '2025-07-16', value: 120000, changePercent: 9.09, reason: '华为确认续约企业贡献，稀缺性提升' },
];

const dataSources: DataSource[] = [
  { id: 1, name: '华为技术有限公司产业数据', type: 'enterprise', status: 'connected', dataCount: 120000, lastSync: '2025-07-18 08:00' },
  { id: 2, name: '浙江省经信厅公共数据', type: 'government', status: 'connected', dataCount: 56000, lastSync: '2025-07-18 07:30' },
  { id: 3, name: '产业链上下游企业数据', type: 'industry', status: 'pending', dataCount: 0, lastSync: '—' },
  { id: 4, name: '本校实验室设备数据', type: 'internal', status: 'connected', dataCount: 8900, lastSync: '2025-07-18 06:00' },
];

const governanceTasks: GovernanceTask[] = [
  { id: 1, name: '工业质检数据清洗与去重', type: 'clean', status: 'completed', progress: 100, sourceCount: 125000, targetCount: 120000, createTime: '2025-07-10' },
  { id: 2, name: '科研数据标准化转换', type: 'standardize', status: 'processing', progress: 78, sourceCount: 45000, targetCount: 0, createTime: '2025-07-15' },
  { id: 3, name: '产业数据分类归档', type: 'classify', status: 'pending', progress: 0, sourceCount: 56000, targetCount: 0, createTime: '2025-07-18' },
];

const circulationRecords: CirculationRecord[] = [
  { id: 1, name: 'AI训练用工业质检图像数据集', type: 'transfer', status: 'active', price: '¥120,000', buyer: '张明', buyerOrg: '精工制造集团', startTime: '2025-07-16', accessCount: 67 },
  { id: 2, name: '行人重识别数据集', type: 'license', status: 'active', price: '¥80,000/年', buyer: '李工', buyerOrg: '智安科技有限公司', startTime: '2025-07-01', endTime: '2026-07-01', accessCount: 23 },
  { id: 3, name: '工业场景3D渲染数据API', type: 'api', status: 'active', price: '¥0.1/次', buyer: '多租户', buyerOrg: '平台公开', startTime: '2025-06-01', accessCount: 3456 },
];

const traceRecords: TraceRecord[] = [
  { id: 1, assetName: 'AI训练用工业质检图像数据集', action: 'transfer', actor: '张明', actorOrg: '精工制造集团', time: '2025-07-16 10:00', detail: '资产全权转让，交易金额¥120,000' },
  { id: 2, assetName: '行人重识别数据集', action: 'authorize', actor: '李工', actorOrg: '智安科技有限公司', time: '2025-07-01 09:00', detail: '定向授权许可，有效期至2026-07-01' },
  { id: 3, assetName: '工业场景3D渲染数据API', action: 'access', actor: 'API用户', actorOrg: '多租户', time: '2025-07-18 08:30', detail: 'API接口调用，本月累计3456次' },
  { id: 4, assetName: 'AI训练用工业质检图像数据集', action: 'download', actor: '未授权用户', actorOrg: '未知', time: '2025-07-15 14:30', detail: '未授权下载尝试，已被系统拦截' },
];

const ownershipRecords: OwnershipRecord[] = [
  { id: 1, assetName: 'AI训练用工业质检图像数据集', status: 'certified', registerTime: '2025-06-01', certTime: '2025-06-05', certNo: 'CERT-2025-001', owner: '王教授', org: '计算机学院AI实验室' },
  { id: 2, assetName: '计算机视觉实验室-行人重识别数据集', status: 'registered', registerTime: '2025-07-10', owner: '王教授', org: '计算机学院AI实验室' },
  { id: 3, assetName: 'AI合成-工业场景3D渲染数据', status: 'pending', registerTime: '2025-07-18', owner: '王教授', org: '计算机学院AI实验室' },
];

const empowermentRecords: EmpowermentRecord[] = [
  { id: 1, name: '工业质检模型训练数据支撑', type: 'algorithm', status: 'active', aiModel: 'YOLO-v8工业缺陷检测', usageCount: 1200, createTime: '2025-07-01' },
  { id: 2, name: '智能制造行业智能赋能', type: 'industry', status: 'active', aiModel: '产业知识图谱构建', usageCount: 560, createTime: '2025-07-05' },
  { id: 3, name: '行人重识别样本优化', type: 'sample', status: 'completed', aiModel: 'ReID特征提取网络', usageCount: 890, createTime: '2025-06-15' },
];

// ═══════════════════════════════════════════════════════════════════
//  Constants & Maps
// ═══════════════════════════════════════════════════════════════════

const quanQuanStatusMap: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: '待确权', color: 'text-gray-600', bg: 'bg-gray-100' },
  reviewing: { label: '审核中', color: 'text-amber-700', bg: 'bg-amber-50' },
  approved: { label: '已确权', color: 'text-green-700', bg: 'bg-green-50' },
  rejected: { label: '确权驳回', color: 'text-red-700', bg: 'bg-red-50' },
};

const listingStatusMap: Record<string, { label: string; color: string; bg: string; actionText: string }> = {
  draft: { label: '草稿', color: 'text-gray-600', bg: 'bg-gray-100', actionText: '提交上架' },
  submitted: { label: '上架审核中', color: 'text-amber-700', bg: 'bg-amber-50', actionText: '审核中' },
  listed: { label: '已上架', color: 'text-green-700', bg: 'bg-green-50', actionText: '下架' },
  delisted: { label: '已下架', color: 'text-red-700', bg: 'bg-red-50', actionText: '重新上架' },
};

const accessModeMap: Record<string, { label: string; color: string; badge: string }> = {
  free: { label: '免费共享', color: 'text-green-600', badge: 'bg-green-50 text-green-700' },
  authorized: { label: '授权使用', color: 'text-blue-600', badge: 'bg-blue-50 text-blue-700' },
  paid: { label: '付费服务', color: 'text-amber-600', badge: 'bg-amber-50 text-amber-700' },
};

const securityLevelMap: Record<string, { label: string; color: string; bg: string }> = {
  public: { label: '公开', color: 'text-green-700', bg: 'bg-green-50' },
  internal: { label: '内部使用', color: 'text-blue-700', bg: 'bg-blue-50' },
  restricted: { label: '受限授权', color: 'text-red-700', bg: 'bg-red-50' },
};

const desensitizeMap: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: '待脱敏', color: 'text-amber-700', bg: 'bg-amber-50' },
  done: { label: '已脱敏', color: 'text-green-700', bg: 'bg-green-50' },
  none: { label: '无需脱敏', color: 'text-gray-500', bg: 'bg-gray-100' },
};

const orderStatusMap: Record<string, { label: string; color: string }> = {
  pending_payment: { label: '待支付', color: 'bg-amber-50 text-amber-700' },
  paid: { label: '已支付', color: 'bg-blue-50 text-blue-700' },
  delivered: { label: '已交付', color: 'bg-purple-50 text-purple-700' },
  completed: { label: '已完成', color: 'bg-green-50 text-green-700' },
  cancelled: { label: '已取消', color: 'bg-gray-100 text-gray-500' },
  refunded: { label: '已退款', color: 'bg-red-50 text-red-700' },
};

const riskLevelMap: Record<string, { label: string; color: string; border: string }> = {
  high: { label: '高风险', color: 'bg-red-50 text-red-700', border: 'border-red-300' },
  medium: { label: '中风险', color: 'bg-amber-50 text-amber-700', border: 'border-amber-300' },
  low: { label: '低风险', color: 'bg-blue-50 text-blue-700', border: 'border-blue-300' },
};

const riskTypeMap: Record<string, string> = {
  price_abnormal: '价格异常', access_violation: '访问违规', data_leak: '数据泄露', fraud: '欺诈行为',
};

const riskStatusMap: Record<string, { label: string; color: string }> = {
  unhandled: { label: '未处理', color: 'bg-red-50 text-red-700' },
  handling: { label: '处理中', color: 'bg-amber-50 text-amber-700' },
  resolved: { label: '已解决', color: 'bg-green-50 text-green-700' },
};

const valObjStatusMap: Record<string, { label: string; color: string }> = {
  registered: { label: '已注册', color: 'bg-gray-100 text-gray-600' },
  valuating: { label: '估值中', color: 'bg-blue-50 text-blue-700' },
  completed: { label: '已完成', color: 'bg-green-50 text-green-700' },
  failed: { label: '失败', color: 'bg-red-50 text-red-700' },
};

const reportStatusMap: Record<string, { label: string; color: string }> = {
  draft: { label: '草稿', color: 'bg-gray-100 text-gray-500' },
  published: { label: '已发布', color: 'bg-green-50 text-green-700' },
  archived: { label: '已归档', color: 'bg-blue-50 text-blue-700' },
};

// ── New Module Maps ──
const dataSourceTypeMap: Record<string, { label: string; color: string; bg: string }> = {
  enterprise: { label: '企业数据', color: 'text-blue-700', bg: 'bg-blue-50' },
  government: { label: '政府数据', color: 'text-green-700', bg: 'bg-green-50' },
  industry: { label: '行业数据', color: 'text-purple-700', bg: 'bg-purple-50' },
  internal: { label: '内部数据', color: 'text-gray-700', bg: 'bg-gray-100' },
};

const govTaskStatusMap: Record<string, { label: string; color: string }> = {
  pending: { label: '待处理', color: 'bg-gray-100 text-gray-500' },
  processing: { label: '处理中', color: 'bg-blue-50 text-blue-700' },
  completed: { label: '已完成', color: 'bg-green-50 text-green-700' },
  failed: { label: '失败', color: 'bg-red-50 text-red-700' },
};

const circTypeMap: Record<string, { label: string; badge: string }> = {
  transfer: { label: '全权转让', badge: 'bg-purple-50 text-purple-700' },
  license: { label: '定向授权', badge: 'bg-blue-50 text-blue-700' },
  api: { label: 'API调用', badge: 'bg-amber-50 text-amber-700' },
};

const circStatusMap: Record<string, { label: string; color: string }> = {
  active: { label: '生效中', color: 'bg-green-50 text-green-700' },
  expired: { label: '已过期', color: 'bg-gray-100 text-gray-500' },
  pending: { label: '待生效', color: 'bg-amber-50 text-amber-700' },
};

const ownershipStatusMap: Record<string, { label: string; color: string }> = {
  pending: { label: '确权中', color: 'bg-amber-50 text-amber-700' },
  registered: { label: '已登记', color: 'bg-blue-50 text-blue-700' },
  certified: { label: '已确权', color: 'bg-green-50 text-green-700' },
};

const empowermentTypeMap: Record<string, { label: string; badge: string }> = {
  algorithm: { label: '算法支撑', badge: 'bg-blue-50 text-blue-700' },
  industry: { label: '行业赋能', badge: 'bg-purple-50 text-purple-700' },
  sample: { label: '样本优化', badge: 'bg-green-50 text-green-700' },
};

const PIE_COLORS = ['#1a365d', '#16a34a', '#c9a84c', '#dc2626', '#8b5cf6', '#06b6d4'];

// ═══════════════════════════════════════════════════════════════════
//  Main Component
// ═══════════════════════════════════════════════════════════════════

type TopTab = 'trade' | 'valuation' | 'gathering' | 'circulation' | 'mining' | 'empowerment';
type TradeSubTab = 'listing' | 'hall' | 'match' | 'orders' | 'settlement' | 'risk' | 'monitor';
type ValuationSubTab = 'objects' | 'models' | 'engine' | 'reports' | 'tracking';
type GatheringSubTab = 'multiSource' | 'governance' | 'resourceMgmt';
type CirculationSubTab = 'transfer' | 'license' | 'api' | 'trace';
type MiningSubTab = 'discovery' | 'ownership' | 'archive';
type EmpowermentSubTab = 'algorithm' | 'industry' | 'sample';

export default function SchoolDataAsset() {
  const [topTab, setTopTab] = useState<TopTab>('trade');
  const [tradeTab, setTradeTab] = useState<TradeSubTab>('listing');
  const [valuationTab, setValuationTab] = useState<ValuationSubTab>('objects');
  const [gatheringTab, setGatheringTab] = useState<GatheringSubTab>('multiSource');
  const [circulationTab, setCirculationTab] = useState<CirculationSubTab>('transfer');
  const [miningTab, setMiningTab] = useState<MiningSubTab>('discovery');
  const [empowermentTab, setEmpowermentTab] = useState<EmpowermentSubTab>('algorithm');
  const [assets, setAssets] = useState<MyDataAsset[]>(myAssets);

  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState<string | null>(null);
  const [modalData, setModalData] = useState<any>(null);

  // Filters
  const [listingFilter, setListingFilter] = useState('全部');
  const [hallFilter, setHallFilter] = useState('全部');
  const [orderFilter, setOrderFilter] = useState('全部');
  const [riskFilter, setRiskFilter] = useState('全部');
  const [objFilter, setObjFilter] = useState('全部');
  const [reportFilter, setReportFilter] = useState('全部');
  const [gatheringFilter, setGatheringFilter] = useState('全部');
  const [circulationFilter, setCirculationFilter] = useState('全部');
  const [miningFilter, setMiningFilter] = useState('全部');
  const [empowermentFilter, setEmpowermentFilter] = useState('全部');

  // ── Derived data ──
  const filteredMyAssets = useMemo(() => {
    let res = [...assets];
    if (listingFilter !== '全部') res = res.filter(a => a.listingStatus === listingFilter);
    if (searchQuery.trim()) res = res.filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()) || a.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
    return res;
  }, [assets, listingFilter, searchQuery]);

  const filteredListedAssets = useMemo(() => {
    let res = [...listedAssets];
    if (hallFilter !== '全部') res = res.filter(a => a.category === hallFilter);
    if (searchQuery.trim()) res = res.filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()) || a.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
    return res;
  }, [hallFilter, searchQuery]);

  const filteredOrders = useMemo(() => {
    let res = [...myOrders];
    if (orderFilter !== '全部') res = res.filter(o => o.status === orderFilter);
    return res;
  }, [orderFilter]);

  const filteredRisks = useMemo(() => {
    let res = [...myRisks];
    if (riskFilter !== '全部') res = res.filter(r => r.status === riskFilter);
    return res;
  }, [riskFilter]);

  const filteredValObjs = useMemo(() => {
    let res = [...myValuationObjs];
    if (objFilter !== '全部') res = res.filter(o => o.status === objFilter);
    return res;
  }, [objFilter]);

  const filteredReports = useMemo(() => {
    let res = [...valuationReports];
    if (reportFilter !== '全部') res = res.filter(r => r.status === reportFilter);
    return res;
  }, [reportFilter]);

  const filteredCirculations = useMemo(() => {
    let res = [...circulationRecords];
    if (circulationFilter !== '全部') res = res.filter(c => c.type === circulationFilter);
    return res;
  }, [circulationFilter]);

  const filteredEmpowerments = useMemo(() => {
    let res = [...empowermentRecords];
    if (empowermentFilter !== '全部') res = res.filter(e => e.type === empowermentFilter);
    return res;
  }, [empowermentFilter]);

  // ── Actions ──
  const handleSubmitListing = (asset: MyDataAsset) => {
    if (asset.quanQuanStatus !== 'approved') { showToast('该资产尚未完成确权，无法上架'); return; }
    if (asset.desensitizeStatus === 'pending') { showToast('该资产未完成脱敏，无法上架'); return; }
    setAssets(prev => prev.map(a => a.id === asset.id ? { ...a, listingStatus: 'submitted' as const, submitListingTime: new Date().toISOString().slice(0, 10) } : a));
    showToast('上架申请已提交，等待平台审核');
  };

  const handleDelist = (asset: MyDataAsset) => {
    setAssets(prev => prev.map(a => a.id === asset.id ? { ...a, listingStatus: 'delisted' as const } : a));
    showToast('资产已下架');
  };

  const handleRelist = (asset: MyDataAsset) => {
    setAssets(prev => prev.map(a => a.id === asset.id ? { ...a, listingStatus: 'submitted' as const } : a));
    showToast('重新上架申请已提交');
  };

  const handleApplyAccess = (asset: ListedAsset) => {
    if (asset.isMyAsset) { showToast('这是您的资产，无需申请'); return; }
    showToast(`已提交「${asset.name}」的授权申请`);
  };

  const handleMatchConfirm = (match: MyMatch) => {
    showToast('撮合意向已确认，订单已生成');
  };

  const handleStartValuation = (obj: MyValuationObj) => {
    showToast(`已启动「${obj.assetName}」的估值计算`);
  };

  const handleExportReport = (report: ValuationReport) => {
    showToast(`「${report.assetName}」估值报告已导出`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1a365d]">数据资产确权与估值系统</h1>
          <p className="text-sm text-gray-500 mt-1">我的数据资产、交易、估值与收益管理</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">当前身份：王教授 · 计算机学院AI实验室</span>
        </div>
      </div>

      {/* Top-level Tabs */}
      <div className="flex items-center gap-1 bg-gray-100/70 p-1 rounded-xl w-fit flex-wrap">
        <button onClick={() => setTopTab('trade')} className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${topTab === 'trade' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Store className="w-4 h-4" /> 数据资产交易
        </button>
        <button onClick={() => setTopTab('valuation')} className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${topTab === 'valuation' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Brain className="w-4 h-4" /> 数据资产智能估值
        </button>
        <button onClick={() => setTopTab('gathering')} className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${topTab === 'gathering' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Database className="w-4 h-4" /> 全域数据汇聚与治理
        </button>
        <button onClick={() => setTopTab('circulation')} className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${topTab === 'circulation' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <ArrowUpRight className="w-4 h-4" /> 多形态流通与应用
        </button>
        <button onClick={() => setTopTab('mining')} className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${topTab === 'mining' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Search className="w-4 h-4" /> 资产挖掘与确权
        </button>
        <button onClick={() => setTopTab('empowerment')} className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${topTab === 'empowerment' ? 'bg-white text-[#1a365d] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Sparkles className="w-4 h-4" /> 数据智能化赋能
        </button>
      </div>

      {/* ═══════════════════════ 数据资产交易 ═══════════════════════ */}
      {topTab === 'trade' && (
        <div className="space-y-4">
          {/* Secondary Nav */}
          <div className="flex items-center gap-1 border-b border-gray-200 pb-1 flex-wrap">
            {[
              { key: 'listing' as TradeSubTab, label: '交易所上架', icon: UploadCloud },
              { key: 'hall' as TradeSubTab, label: '交易大厅', icon: Store },
              { key: 'match' as TradeSubTab, label: '交易撮合', icon: Handshake },
              { key: 'orders' as TradeSubTab, label: '订单管理', icon: ClipboardList },
              { key: 'settlement' as TradeSubTab, label: '结算清分', icon: CreditCard },
              { key: 'risk' as TradeSubTab, label: '交易风控', icon: ShieldAlert },
              { key: 'monitor' as TradeSubTab, label: '交易监管', icon: Monitor },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button key={tab.key} onClick={() => setTradeTab(tab.key)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${tradeTab === tab.key ? 'bg-[#1a365d]/10 text-[#1a365d]' : 'text-gray-500 hover:bg-gray-50'}`}>
                  <Icon className="w-4 h-4" /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* ── 交易所上架（我的资产上架管理） ── */}
          {tradeTab === 'listing' && (
            <div className="space-y-4">
              <div className="grid grid-cols-5 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><FolderKanban className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">我的资产总数</p><p className="text-lg font-bold text-gray-800">{assets.length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">已上架</p><p className="text-lg font-bold text-green-700">{assets.filter(a=>a.listingStatus==='listed').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Clock className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">上架审核中</p><p className="text-lg font-bold text-amber-700">{assets.filter(a=>a.listingStatus==='submitted').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center"><FileText className="w-5 h-5 text-gray-600" /></div><div><p className="text-[11px] text-gray-400">草稿</p><p className="text-lg font-bold text-gray-600">{assets.filter(a=>a.listingStatus==='draft').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center"><XCircle className="w-5 h-5 text-red-600" /></div><div><p className="text-[11px] text-gray-400">已下架</p><p className="text-lg font-bold text-red-700">{assets.filter(a=>a.listingStatus==='delisted').length}</p></div></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="text" placeholder="搜索我的资产名称或标签..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]" /></div>
                <select value={listingFilter} onChange={e=>setListingFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]">
                  <option value="全部">全部状态</option><option value="draft">草稿</option><option value="submitted">上架审核中</option><option value="listed">已上架</option><option value="delisted">已下架</option>
                </select>
                <button onClick={()=>showToast('新增资产功能：请前往数据资产概览提交确权')} className="btn-primary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" /> 新增资产</button>
              </div>
              <div className="space-y-3">
                {filteredMyAssets.map(asset => {
                  const lsm = listingStatusMap[asset.listingStatus];
                  const qsm = quanQuanStatusMap[asset.quanQuanStatus];
                  const asm = accessModeMap[asset.accessMode];
                  const slm = securityLevelMap[asset.securityLevel];
                  const dsm = desensitizeMap[asset.desensitizeStatus];
                  return (
                    <div key={asset.id} className="card-base hover:shadow-md transition-shadow">
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${lsm.bg}`}>
                          <UploadCloud className={`w-6 h-6 ${lsm.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-gray-800">{asset.name}</h3>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${lsm.bg} ${lsm.color}`}>{lsm.label}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${qsm.bg} ${qsm.color}`}>{qsm.label}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${slm.bg} ${slm.color}`}>{slm.label}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${dsm.bg} ${dsm.color}`}>{dsm.label}</span>
                              </div>
                              <p className="text-xs text-gray-400 mt-1.5 line-clamp-2">{asset.description}</p>
                              <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-400">
                                <span><HardDrive className="w-3 h-3 inline mr-0.5" />{asset.size} · {asset.format}</span>
                                <span><Calendar className="w-3 h-3 inline mr-0.5" />创建：{asset.createdAt}</span>
                                {asset.submitListingTime && <span><Clock className="w-3 h-3 inline mr-0.5" />提交：{asset.submitListingTime}</span>}
                                {asset.listingTime && <span><CheckCircle className="w-3 h-3 inline mr-0.5 text-green-500" />上架：{asset.listingTime}</span>}
                              </div>
                              <div className="flex items-center gap-2 mt-2 flex-wrap">
                                {asset.tags.map(t => <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">{t}</span>)}
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${asm.badge}`}>{asm.label}</span>
                                <span className="text-xs font-medium text-[#1a365d]">估值：{asset.valuation}</span>
                                <span className="text-xs text-gray-400 flex items-center gap-1"><Eye className="w-3 h-3" />{asset.views}</span>
                                <span className="text-xs text-gray-400 flex items-center gap-1"><Download className="w-3 h-3" />{asset.downloads}</span>
                              </div>
                            </div>
                            <div className="shrink-0 flex flex-col gap-1.5">
                              {asset.listingStatus === 'draft' && (
                                <button onClick={()=>handleSubmitListing(asset)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-blue-600 hover:bg-blue-700"><UploadCloud className="w-3.5 h-3.5" /> 提交上架</button>
                              )}
                              {asset.listingStatus === 'submitted' && (
                                <span className="text-xs text-gray-400 flex items-center gap-1 px-2"><Clock className="w-3.5 h-3.5" /> 等待平台审核</span>
                              )}
                              {asset.listingStatus === 'listed' && (
                                <button onClick={()=>handleDelist(asset)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100"><XCircle className="w-3.5 h-3.5" /> 下架</button>
                              )}
                              {asset.listingStatus === 'delisted' && (
                                <button onClick={()=>handleRelist(asset)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100"><RefreshCw className="w-3.5 h-3.5" /> 重新上架</button>
                              )}
                              <button onClick={()=>{setModalData(asset);setShowModal('myAssetDetail');}} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100"><Eye className="w-3.5 h-3.5" /> 详情</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── 交易大厅（全校数据资产浏览） ── */}
          {tradeTab === 'hall' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Store className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">已上架资产</p><p className="text-lg font-bold text-gray-800">{listedAssets.filter(a=>!a.isMyAsset).length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><ShoppingCart className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">我购买的</p><p className="text-lg font-bold text-green-700">2</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><Handshake className="w-5 h-5 text-purple-600" /></div><div><p className="text-[11px] text-gray-400">我的授权</p><p className="text-lg font-bold text-purple-700">3</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Star className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">收藏</p><p className="text-lg font-bold text-amber-700">5</p></div></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="text" placeholder="搜索全校数据资产名称或标签..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]" /></div>
                <select value={hallFilter} onChange={e=>setHallFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]">
                  <option value="全部">全部类别</option><option value="科研数据">科研数据</option><option value="产业研究">产业研究</option><option value="教学资源">教学资源</option><option value="行业分析">行业分析</option><option value="设备数据">设备数据</option>
                </select>
                <select className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]"><option>全部模式</option><option>免费共享</option><option>授权使用</option><option>付费服务</option></select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {filteredListedAssets.map(asset => {
                  const asm = accessModeMap[asset.accessMode];
                  return (
                    <div key={asset.id} className={`card-base hover:shadow-md transition-shadow ${asset.isMyAsset ? 'border-l-4 border-blue-300' : ''}`}>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0"><Database className="w-5 h-5 text-blue-600" /></div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-sm text-gray-800">{asset.name}</h3>
                            {asset.isMyAsset && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">我的资产</span>}
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${asm.badge}`}>{asm.label}</span>
                          </div>
                          <p className="text-xs text-gray-400 mt-1 line-clamp-2">{asset.description}</p>
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">{asset.category}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">{asset.ownerOrg}</span>
                            <span className="text-xs text-gray-400 flex items-center gap-1"><HardDrive className="w-3 h-3" />{asset.size}</span>
                            <span className="text-xs text-gray-400 flex items-center gap-1"><Eye className="w-3 h-3" />{asset.views}</span>
                            <span className="text-xs text-gray-400 flex items-center gap-1"><Download className="w-3 h-3" />{asset.downloads}</span>
                            <span className="text-xs font-medium text-[#1a365d]">{asset.valuation}</span>
                          </div>
                        </div>
                        <div className="shrink-0 flex flex-col gap-1.5">
                          <button onClick={()=>{setModalData(asset);setShowModal('listedAssetDetail');}} className="text-[10px] px-2 py-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200 flex items-center gap-1"><Eye className="w-3 h-3" />详情</button>
                          {!asset.isMyAsset && (
                            <button onClick={()=>handleApplyAccess(asset)} className="text-[10px] px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 flex items-center gap-1"><Handshake className="w-3 h-3" />{asset.accessMode==='free'?'获取':'申请授权'}</button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── 交易撮合（我的供需匹配） ── */}
          {tradeTab === 'match' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Handshake className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">我的撮合</p><p className="text-lg font-bold text-gray-800">{myMatches.length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">已成交</p><p className="text-lg font-bold text-green-700">{myMatches.filter(m=>m.status==='ordered'||m.status==='completed').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Clock className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">待撮合</p><p className="text-lg font-bold text-amber-700">{myMatches.filter(m=>m.status==='pending'||m.status==='matched').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-purple-600" /></div><div><p className="text-[11px] text-gray-400">平均匹配度</p><p className="text-lg font-bold text-purple-700">85%</p></div></div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={()=>showToast('发布供需意向功能开发中')} className="btn-primary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" /> 发布供需意向</button>
              </div>
              <div className="space-y-3">
                {myMatches.map(m => (
                  <div key={m.id} className="card-base hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${m.type==='supply'?'bg-green-50':'bg-blue-50'}`}>
                        {m.type==='supply' ? <UploadCloud className="w-6 h-6 text-green-600" /> : <Download className="w-6 h-6 text-blue-600" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{m.title}</h3>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${m.type==='supply'?'bg-green-50 text-green-700':'bg-blue-50 text-blue-700'}`}>{m.type==='supply'?'我的供给':'我的需求'}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${m.status==='completed'?'bg-green-50 text-green-700':m.status==='ordered'?'bg-purple-50 text-purple-700':m.status==='matched'?'bg-blue-50 text-blue-700':'bg-amber-50 text-amber-700'}`}>
                                {m.status==='pending'?'待撮合':m.status==='matched'?'已匹配':m.status==='ordered'?'已下单':'已完成'}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">{m.description}</p>
                            <div className="mt-2">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs text-gray-400">匹配对象：</span>
                                <span className="text-xs font-medium text-gray-700">{m.matchedParty}</span>
                                <span className="text-xs text-gray-400">({m.matchedOrg})</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-400">匹配项：</span>
                                <span className="text-xs font-medium text-[#1a365d]">{m.matchedItem}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                              <div className="flex items-center gap-2 flex-1">
                                <span className="text-xs text-gray-400">匹配度</span>
                                <div className="h-1.5 flex-1 bg-gray-200 rounded-full max-w-[200px]"><div className="h-full bg-blue-500 rounded-full" style={{width:`${m.matchScore}%`}} /></div>
                                <span className="text-xs font-bold text-blue-600">{m.matchScore}%</span>
                              </div>
                              {m.price && <span className="text-xs font-medium text-[#1a365d]">{m.price}</span>}
                              <span className="text-xs text-gray-400">{m.createTime}</span>
                            </div>
                          </div>
                          <div className="shrink-0 flex flex-col gap-1.5">
                            {m.status==='pending' && (
                              <button onClick={()=>handleMatchConfirm(m)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-blue-600 hover:bg-blue-700"><Handshake className="w-3.5 h-3.5" /> 确认撮合</button>
                            )}
                            {m.status==='matched' && (
                              <button onClick={()=>showToast('已生成交易订单')} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-green-600 hover:bg-green-700"><ShoppingCart className="w-3.5 h-3.5" /> 生成订单</button>
                            )}
                            <button onClick={()=>{setModalData(m);setShowModal('matchDetail');}} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100"><Eye className="w-3.5 h-3.5" /> 详情</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 订单管理（我的交易订单） ── */}
          {tradeTab === 'orders' && (
            <div className="space-y-4">
              <div className="grid grid-cols-5 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><ClipboardList className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">总订单</p><p className="text-lg font-bold text-gray-800">{myOrders.length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">卖出订单</p><p className="text-lg font-bold text-green-700">{myOrders.filter(o=>o.type==='sell').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><ShoppingCart className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">买入订单</p><p className="text-lg font-bold text-blue-700">{myOrders.filter(o=>o.type==='buy').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Clock className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">待处理</p><p className="text-lg font-bold text-amber-700">{myOrders.filter(o=>o.status==='pending_payment'||o.status==='paid').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><CircleDollarSign className="w-5 h-5 text-purple-600" /></div><div><p className="text-[11px] text-gray-400">订单总额</p><p className="text-lg font-bold text-purple-700">¥{(myOrders.reduce((s,o)=>s+o.amount,0)/10000).toFixed(1)}万</p></div></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="text" placeholder="搜索订单或资产..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]" /></div>
                <select value={orderFilter} onChange={e=>setOrderFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]">
                  <option value="全部">全部状态</option><option value="pending_payment">待支付</option><option value="paid">已支付</option><option value="delivered">已交付</option><option value="completed">已完成</option><option value="cancelled">已取消</option><option value="refunded">已退款</option>
                </select>
              </div>
              <div className="card-base overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-gray-200 text-xs text-gray-400">
                    <th className="text-left py-3 px-3 font-medium">订单编号</th>
                    <th className="text-left py-3 px-3 font-medium">类型</th>
                    <th className="text-left py-3 px-3 font-medium">数据资产</th>
                    <th className="text-left py-3 px-3 font-medium">交易方</th>
                    <th className="text-left py-3 px-3 font-medium">金额</th>
                    <th className="text-left py-3 px-3 font-medium">状态</th>
                    <th className="text-left py-3 px-3 font-medium">创建时间</th>
                    <th className="text-left py-3 px-3 font-medium">操作</th>
                  </tr></thead>
                  <tbody>
                    {filteredOrders.map(o => (
                      <tr key={o.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="py-3 px-3 text-xs font-mono text-gray-500">{o.id}</td>
                        <td className="py-3 px-3"><span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${o.type==='sell'?'bg-green-50 text-green-700':'bg-blue-50 text-blue-700'}`}>{o.type==='sell'?'卖出':'买入'}</span></td>
                        <td className="py-3 px-3 text-xs font-medium text-gray-700">{o.assetName}</td>
                        <td className="py-3 px-3 text-xs text-gray-600"><p>{o.counterparty}</p><p className="text-[10px] text-gray-400">{o.counterpartyOrg}</p></td>
                        <td className="py-3 px-3 text-xs font-medium text-[#1a365d]">{o.price}</td>
                        <td className="py-3 px-3"><span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${orderStatusMap[o.status].color}`}>{orderStatusMap[o.status].label}</span></td>
                        <td className="py-3 px-3 text-xs text-gray-400">{o.createTime}</td>
                        <td className="py-3 px-3">
                          <button onClick={()=>{setModalData(o);setShowModal('orderDetail');}} className="text-[10px] px-2 py-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200">详情</button>
                          {o.type==='sell' && o.status==='paid' && <button onClick={()=>showToast('已确认交付')} className="text-[10px] px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 ml-1">确认交付</button>}
                          {o.type==='buy' && o.status==='pending_payment' && <button onClick={()=>showToast('支付页面跳转中')} className="text-[10px] px-2 py-1 rounded bg-amber-50 text-amber-700 hover:bg-amber-100 ml-1">去支付</button>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── 结算清分（我的收益结算） ── */}
          {tradeTab === 'settlement' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><CreditCard className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">累计收入</p><p className="text-lg font-bold text-gray-800">¥{(mySettlements.filter(s=>s.status==='settled').reduce((s,a)=>s+a.myIncome,0)/10000).toFixed(1)}万</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Wallet className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">待结算</p><p className="text-lg font-bold text-amber-700">¥{mySettlements.filter(s=>s.status==='pending').reduce((s,a)=>s+a.myIncome,0).toLocaleString()}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><Percent className="w-5 h-5 text-purple-600" /></div><div><p className="text-[11px] text-gray-400">平台手续费</p><p className="text-lg font-bold text-purple-700">10%</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><Banknote className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">实际到账率</p><p className="text-lg font-bold text-green-700">90%</p></div></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="card-base">
                  <h3 className="text-sm font-semibold text-gray-800 mb-3">收入概览</h3>
                  <div className="space-y-3">
                    <div className="p-3 bg-green-50 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-600" /><span className="text-xs text-green-700">已结算收入</span></div>
                      <span className="text-sm font-bold text-green-700">¥{mySettlements.filter(s=>s.status==='settled').reduce((s,a)=>s+a.myIncome,0).toLocaleString()}</span>
                    </div>
                    <div className="p-3 bg-amber-50 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-amber-600" /><span className="text-xs text-amber-700">待结算收入</span></div>
                      <span className="text-sm font-bold text-amber-700">¥{mySettlements.filter(s=>s.status==='pending').reduce((s,a)=>s+a.myIncome,0).toLocaleString()}</span>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-2"><TrendingUp className="w-4 h-4 text-blue-600" /><span className="text-xs text-blue-700">累计交易金额</span></div>
                      <span className="text-sm font-bold text-blue-700">¥{mySettlements.reduce((s,a)=>s+a.amount,0).toLocaleString()}</span>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-2"><Percent className="w-4 h-4 text-purple-600" /><span className="text-xs text-purple-700">累计手续费</span></div>
                      <span className="text-sm font-bold text-purple-700">¥{mySettlements.reduce((s,a)=>s+a.platformFee,0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <div className="card-base">
                  <h3 className="text-sm font-semibold text-gray-800 mb-3">结算明细</h3>
                  <div className="space-y-3 max-h-[320px] overflow-y-auto">
                    {mySettlements.map(s => (
                      <div key={s.id} className="p-3 bg-gray-50 rounded-lg flex items-center justify-between">
                        <div>
                          <p className="text-xs font-medium text-gray-700">{s.assetName}</p>
                          <p className="text-[10px] text-gray-400">{s.buyerOrg} · {s.createTime}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-[#1a365d]">+¥{s.myIncome.toLocaleString()}</p>
                          <p className="text-[10px] text-gray-400">手续费 ¥{s.platformFee.toLocaleString()}</p>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${s.status==='settled'?'bg-green-50 text-green-700':'bg-amber-50 text-amber-700'}`}>{s.status==='settled'?'已结算':'待结算'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── 交易风控（我的资产风险） ── */}
          {tradeTab === 'risk' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center"><AlertOctagon className="w-5 h-5 text-red-600" /></div><div><p className="text-[11px] text-gray-400">未处理风险</p><p className="text-lg font-bold text-red-700">{myRisks.filter(r=>r.status==='unhandled').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">处理中</p><p className="text-lg font-bold text-amber-700">{myRisks.filter(r=>r.status==='handling').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">已解决</p><p className="text-lg font-bold text-green-700">{myRisks.filter(r=>r.status==='resolved').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Shield className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">风险总数</p><p className="text-lg font-bold text-gray-800">{myRisks.length}</p></div></div>
              </div>
              <div className="flex items-center gap-3">
                <select value={riskFilter} onChange={e=>setRiskFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]">
                  <option value="全部">全部状态</option><option value="unhandled">未处理</option><option value="handling">处理中</option><option value="resolved">已解决</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {filteredRisks.map(r => (
                  <div key={r.id} className={`card-base hover:shadow-md transition-shadow border-l-4 ${riskLevelMap[r.level].border}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${riskLevelMap[r.level].color}`}>{riskLevelMap[r.level].label}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{riskTypeMap[r.type]}</span>
                      </div>
                      <span className="text-[10px] text-gray-400">{r.createTime}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-gray-800 mt-2">{r.assetName}</h4>
                    <p className="text-xs text-gray-500 mt-1">{r.description}</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${riskStatusMap[r.status].color}`}>{riskStatusMap[r.status].label}</span>
                      <div className="flex gap-1">
                        {r.status==='unhandled' && <button onClick={()=>showToast('已标记为处理中，平台风控团队介入')} className="text-[10px] px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100">处理</button>}
                        {r.status==='handling' && <button onClick={()=>showToast('已标记为已解决')} className="text-[10px] px-2 py-1 rounded bg-green-50 text-green-700 hover:bg-green-100">解决</button>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 交易监管（我的交易监控） ── */}
          {tradeTab === 'monitor' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Activity className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">我的交易动态</p><p className="text-lg font-bold text-gray-800">12</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">正常交易</p><p className="text-lg font-bold text-green-700">9</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">待关注</p><p className="text-lg font-bold text-amber-700">2</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center"><XCircle className="w-5 h-5 text-red-600" /></div><div><p className="text-[11px] text-gray-400">异常</p><p className="text-lg font-bold text-red-700">1</p></div></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="card-base">
                  <h3 className="text-sm font-semibold text-gray-800 mb-3">我的交易动态</h3>
                  <div className="space-y-3">
                    {[
                      { time: '2025-07-18 09:30', content: '精工制造集团购买「AI训练用工业质检图像数据集」，订单¥120,000', status: 'normal' },
                      { time: '2025-07-17 15:00', content: '智联物联科技有限公司支付订单¥120,000，待确认交付', status: 'warning' },
                      { time: '2025-07-16 11:00', content: '您购买「浙江省智能制造产业分析报告」订单已完成', status: 'normal' },
                      { time: '2025-07-15 14:30', content: '未授权IP尝试访问您的「AI训练用工业质检图像数据集」，已拦截', status: 'danger' },
                      { time: '2025-07-14 10:00', content: '未来安全研究院下载您的「开源-代码漏洞检测数据集」', status: 'normal' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${item.status==='normal'?'bg-green-500':item.status==='warning'?'bg-amber-500':'bg-red-500'}`} />
                        <div className="flex-1">
                          <p className="text-xs text-gray-700">{item.content}</p>
                          <p className="text-[10px] text-gray-400 mt-1">{item.time}</p>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${item.status==='normal'?'bg-green-50 text-green-700':item.status==='warning'?'bg-amber-50 text-amber-700':'bg-red-50 text-red-700'}`}>{item.status==='normal'?'正常':item.status==='warning'?'待关注':'异常'}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card-base">
                  <h3 className="text-sm font-semibold text-gray-800 mb-3">我的交易统计</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1"><span className="text-gray-500">我的交易成功率</span><span className="font-medium text-gray-700">92%</span></div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-green-500 rounded-full" style={{width:'92%'}} /></div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1"><span className="text-gray-500">平均成交周期</span><span className="font-medium text-gray-700">2.3天</span></div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{width:'65%'}} /></div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1"><span className="text-gray-500">我的纠纷率</span><span className="font-medium text-gray-700">0%</span></div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-green-500 rounded-full" style={{width:'0%'}} /></div>
                    </div>
                    <div className="pt-3 border-t border-gray-100">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-2 bg-gray-50 rounded-lg text-center"><p className="text-lg font-bold text-[#1a365d]">3</p><p className="text-[10px] text-gray-400">合作交易机构</p></div>
                        <div className="p-2 bg-gray-50 rounded-lg text-center"><p className="text-lg font-bold text-[#1a365d]">¥21.6万</p><p className="text-[10px] text-gray-400">本月交易收入</p></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════ 数据资产智能估值 ═══════════════════════ */}
      {topTab === 'valuation' && (
        <div className="space-y-4">
          {/* Secondary Nav */}
          <div className="flex items-center gap-1 border-b border-gray-200 pb-1 flex-wrap">
            {[
              { key: 'objects' as ValuationSubTab, label: '估值对象管理', icon: Briefcase },
              { key: 'models' as ValuationSubTab, label: '估值模型配置', icon: Settings },
              { key: 'engine' as ValuationSubTab, label: 'AI估值引擎', icon: Brain },
              { key: 'reports' as ValuationSubTab, label: '估值报告', icon: FileText },
              { key: 'tracking' as ValuationSubTab, label: '估值追踪', icon: AreaChart },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button key={tab.key} onClick={() => setValuationTab(tab.key)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${valuationTab === tab.key ? 'bg-[#1a365d]/10 text-[#1a365d]' : 'text-gray-500 hover:bg-gray-50'}`}>
                  <Icon className="w-4 h-4" /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* ── 估值对象管理（我的资产估值） ── */}
          {valuationTab === 'objects' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Briefcase className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">我的估值对象</p><p className="text-lg font-bold text-gray-800">{myValuationObjs.length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">已完成估值</p><p className="text-lg font-bold text-green-700">{myValuationObjs.filter(o=>o.status==='completed').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Brain className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">估值中</p><p className="text-lg font-bold text-blue-700">{myValuationObjs.filter(o=>o.status==='valuating').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center"><Clock className="w-5 h-5 text-gray-600" /></div><div><p className="text-[11px] text-gray-400">待估值</p><p className="text-lg font-bold text-gray-600">{myValuationObjs.filter(o=>o.status==='registered').length}</p></div></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="text" placeholder="搜索我的资产..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]" /></div>
                <select value={objFilter} onChange={e=>setObjFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]">
                  <option value="全部">全部状态</option><option value="registered">已注册</option><option value="valuating">估值中</option><option value="completed">已完成</option><option value="failed">失败</option>
                </select>
                <button onClick={()=>showToast('注册新估值对象：选择已确权资产')} className="btn-primary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" /> 注册新对象</button>
              </div>
              <div className="card-base overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-gray-200 text-xs text-gray-400">
                    <th className="text-left py-3 px-3 font-medium">资产名称</th>
                    <th className="text-left py-3 px-3 font-medium">类别</th>
                    <th className="text-left py-3 px-3 font-medium">注册时间</th>
                    <th className="text-left py-3 px-3 font-medium">最近估值</th>
                    <th className="text-left py-3 px-3 font-medium">当前估值</th>
                    <th className="text-left py-3 px-3 font-medium">状态</th>
                    <th className="text-left py-3 px-3 font-medium">操作</th>
                  </tr></thead>
                  <tbody>
                    {filteredValObjs.map(o => (
                      <tr key={o.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="py-3 px-3 text-xs font-medium text-gray-700">{o.assetName}</td>
                        <td className="py-3 px-3 text-xs text-gray-500">{o.category}</td>
                        <td className="py-3 px-3 text-xs text-gray-400">{o.registerTime}</td>
                        <td className="py-3 px-3 text-xs text-gray-400">{o.lastValuationTime || '—'}</td>
                        <td className="py-3 px-3 text-xs font-medium text-[#1a365d]">{o.currentValue}</td>
                        <td className="py-3 px-3"><span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${valObjStatusMap[o.status].color}`}>{valObjStatusMap[o.status].label}</span></td>
                        <td className="py-3 px-3">
                          <div className="flex gap-1">
                            <button onClick={()=>{setModalData(o);setShowModal('valObjDetail');}} className="text-[10px] px-2 py-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200">详情</button>
                            {o.status==='registered' && <button onClick={()=>handleStartValuation(o)} className="text-[10px] px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100">启动估值</button>}
                            {o.status==='completed' && <button onClick={()=>showToast('已重新启动估值')} className="text-[10px] px-2 py-1 rounded bg-green-50 text-green-700 hover:bg-green-100">重新估值</button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── 估值模型配置 ── */}
          {valuationTab === 'models' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="grid grid-cols-3 gap-3 flex-1">
                  <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Settings className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">可用模型</p><p className="text-lg font-bold text-gray-800">{valuationModels.length}</p></div></div>
                  <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">已启用</p><p className="text-lg font-bold text-green-700">{valuationModels.filter(m=>m.status==='active').length}</p></div></div>
                  <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center"><XCircle className="w-5 h-5 text-gray-600" /></div><div><p className="text-[11px] text-gray-400">已停用</p><p className="text-lg font-bold text-gray-600">{valuationModels.filter(m=>m.status==='inactive').length}</p></div></div>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {valuationModels.map(m => (
                  <div key={m.id} className="card-base">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-gray-800">{m.name}</h3>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${m.status==='active'?'bg-green-50 text-green-700':'bg-gray-100 text-gray-500'}`}>{m.status==='active'?'已启用':'已停用'}</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">{m.description}</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={()=>showToast(`模型已${m.status==='active'?'停用':'启用'}`)} className="text-[10px] px-2 py-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200">{m.status==='active'?'停用':'启用'}</button>
                        <button onClick={()=>{setModalData(m);setShowModal('modelDetail');}} className="text-[10px] px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100">配置</button>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {m.factors.map((f, i) => (
                        <div key={i} className="p-2 bg-gray-50 rounded-lg">
                          <div className="flex items-center justify-between text-xs mb-1"><span className="text-gray-500">{f.name}</span><span className="font-medium text-gray-700">{f.score}/10</span></div>
                          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{width:`${f.score*10}%`}} /></div>
                          <p className="text-[10px] text-gray-400 mt-1">权重 {(f.weight*100).toFixed(0)}%</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── AI估值引擎 ── */}
          {valuationTab === 'engine' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Brain className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">我的估值次数</p><p className="text-lg font-bold text-gray-800">3</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">估值成功率</p><p className="text-lg font-bold text-green-700">100%</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Clock className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">平均耗时</p><p className="text-lg font-bold text-amber-700">1.2s</p></div></div>
              </div>
              <div className="card-base">
                <h3 className="text-sm font-semibold text-gray-800 mb-4">AI 估值引擎控制台</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-medium text-gray-700 block mb-1">选择我的估值对象</label>
                      <select className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]">
                        <option>AI合成-工业场景3D渲染数据（待估值）</option>
                        <option>计算机视觉实验室-行人重识别数据集（已注册）</option>
                        <option>AI训练用工业质检图像数据集（已完成）</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-700 block mb-1">选择估值模型</label>
                      <select className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]">
                        <option>科研数据四因子模型</option>
                        <option>AI合成数据三因子模型</option>
                        <option>开源数据两因子模型</option>
                      </select>
                    </div>
                    <button onClick={()=>showToast('AI估值引擎已启动，预计1秒后完成')} className="btn-primary w-full flex items-center justify-center gap-2"><Brain className="w-4 h-4" /> 启动 AI 估值</button>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl space-y-3">
                    <h4 className="text-xs font-semibold text-gray-700">引擎状态</h4>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-xs text-green-600 font-medium">引擎运行中</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs"><span className="text-gray-500">模型加载</span><span className="text-green-600">✓ 完成</span></div>
                      <div className="flex items-center justify-between text-xs"><span className="text-gray-500">数据预处理</span><span className="text-green-600">✓ 完成</span></div>
                      <div className="flex items-center justify-between text-xs"><span className="text-gray-500">特征提取</span><span className="text-green-600">✓ 完成</span></div>
                      <div className="flex items-center justify-between text-xs"><span className="text-gray-500">多因子计算</span><span className="text-amber-600">⏳ 就绪</span></div>
                      <div className="flex items-center justify-between text-xs"><span className="text-gray-500">结果输出</span><span className="text-gray-400">— 等待启动</span></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="card-base">
                  <h4 className="text-xs font-semibold text-gray-700 mb-2">我的估值记录</h4>
                  <div className="space-y-2">
                    {valuationReports.slice().reverse().map(r => (
                      <div key={r.id} className="flex items-center justify-between text-xs p-2 bg-gray-50 rounded">
                        <span className="text-gray-600 truncate max-w-[140px]">{r.assetName}</span>
                        <span className="font-medium text-[#1a365d]">{r.estimatedValue}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card-base col-span-2">
                  <h4 className="text-xs font-semibold text-gray-700 mb-2">估值因子权重分布</h4>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={valuationModels[0].factors.map(f=>({name:f.name,weight:f.weight*100}))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" /><XAxis dataKey="name" tick={{fontSize:11}} /><YAxis tick={{fontSize:11}} /><Tooltip />
                      <Bar dataKey="weight" fill="#1a365d" radius={[4,4,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* ── 估值报告（我的报告） ── */}
          {valuationTab === 'reports' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><FileText className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">我的报告</p><p className="text-lg font-bold text-gray-800">{valuationReports.length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">已发布</p><p className="text-lg font-bold text-green-700">{valuationReports.filter(r=>r.status==='published').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center"><FileText className="w-5 h-5 text-gray-600" /></div><div><p className="text-[11px] text-gray-400">草稿</p><p className="text-lg font-bold text-gray-600">0</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Archive className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">已归档</p><p className="text-lg font-bold text-blue-700">0</p></div></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="text" placeholder="搜索我的资产名称..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]" /></div>
                <select value={reportFilter} onChange={e=>setReportFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#1a365d]">
                  <option value="全部">全部状态</option><option value="draft">草稿</option><option value="published">已发布</option><option value="archived">已归档</option>
                </select>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {filteredReports.map(r => (
                  <div key={r.id} className="card-base hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#1a365d]/5 flex items-center justify-center shrink-0"><FileText className="w-6 h-6 text-[#1a365d]" /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-gray-800">{r.assetName}</h3>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${reportStatusMap[r.status].color}`}>{reportStatusMap[r.status].label}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">{r.modelName}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-2 mt-3">
                          {r.factors.map((f, i) => (
                            <div key={i} className="p-2 bg-gray-50 rounded-lg">
                              <div className="flex items-center justify-between text-[10px] mb-1"><span className="text-gray-500">{f.name}</span><span className="font-medium text-gray-700">{f.score}/10</span></div>
                              <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{width:`${f.score*10}%`}} /></div>
                              <p className="text-[9px] text-gray-400 mt-0.5">权重 {(f.weight*100).toFixed(0)}%</p>
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-3 text-[10px] text-gray-400">
                            <span>综合评分：<span className="font-bold text-[#1a365d]">{r.totalScore}</span></span>
                            <span>建议估值：<span className="font-bold text-[#1a365d]">{r.estimatedValue}</span></span>
                            <span>生成时间：{r.generateTime}</span>
                          </div>
                          <div className="flex gap-1">
                            <button onClick={()=>handleExportReport(r)} className="text-[10px] px-2 py-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200 flex items-center gap-1"><Download className="w-3 h-3" />导出</button>
                            <button onClick={()=>{setModalData(r);setShowModal('reportDetail');}} className="text-[10px] px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100">详情</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 估值追踪（我的资产估值变动） ── */}
          {valuationTab === 'tracking' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><AreaChart className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">追踪对象</p><p className="text-lg font-bold text-gray-800">1</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">累计涨幅</p><p className="text-lg font-bold text-green-700">+20%</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Calendar className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">追踪记录</p><p className="text-lg font-bold text-amber-700">{valuationTracks.length}</p></div></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="card-base">
                  <h3 className="text-sm font-semibold text-gray-800 mb-3">我的资产估值趋势</h3>
                  <ResponsiveContainer width="100%" height={260}>
                    <ReLineChart data={valuationTracks.map(t=>({date:t.date,value:t.value/10000}))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" /><XAxis dataKey="date" tick={{fontSize:11}} /><YAxis tick={{fontSize:11}} unit="万" /><Tooltip /><Legend />
                      <Line type="monotone" dataKey="value" stroke="#1a365d" strokeWidth={2} name="估值（万元）" dot={{r:4}} />
                    </ReLineChart>
                  </ResponsiveContainer>
                </div>
                <div className="card-base">
                  <h3 className="text-sm font-semibold text-gray-800 mb-3">估值变动记录</h3>
                  <div className="space-y-3 max-h-[260px] overflow-y-auto">
                    {valuationTracks.sort((a,b)=>b.id-a.id).map(t => (
                      <div key={t.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${t.changePercent>0?'bg-green-500':t.changePercent<0?'bg-red-500':'bg-gray-400'}`} />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-medium text-gray-700">{t.assetName}</p>
                            <span className={`text-xs font-bold ${t.changePercent>0?'text-green-600':t.changePercent<0?'text-red-600':'text-gray-500'}`}>{t.changePercent>0?'+':''}{t.changePercent}%</span>
                          </div>
                          <p className="text-[10px] text-gray-400 mt-0.5">{t.date} · ¥{t.value.toLocaleString()}</p>
                          <p className="text-[10px] text-gray-500 mt-1">{t.reason}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════ Modals ═══════════════════════ */}

      {/* My Asset Detail Modal */}
      {showModal === 'myAssetDetail' && modalData && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={()=>{setShowModal(null);setModalData(null);}}>
          <div className="bg-white rounded-2xl shadow-xl w-[560px] max-h-[80vh] overflow-y-auto p-6" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-gray-800">{modalData.name}</h3><button onClick={()=>{setShowModal(null);setModalData(null);}}><X className="w-5 h-5 text-gray-400" /></button></div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${listingStatusMap[modalData.listingStatus].bg} ${listingStatusMap[modalData.listingStatus].color}`}>{listingStatusMap[modalData.listingStatus].label}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${quanQuanStatusMap[modalData.quanQuanStatus].bg} ${quanQuanStatusMap[modalData.quanQuanStatus].color}`}>{quanQuanStatusMap[modalData.quanQuanStatus].label}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${securityLevelMap[modalData.securityLevel].bg} ${securityLevelMap[modalData.securityLevel].color}`}>{securityLevelMap[modalData.securityLevel].label}</span>
              </div>
              <p className="text-sm text-gray-500">{modalData.description}</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">数据规模</p><p className="text-xs font-medium text-gray-700">{modalData.size} · {modalData.format}</p></div>
                <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">记录数</p><p className="text-xs font-medium text-gray-700">{modalData.records.toLocaleString()}</p></div>
                <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">创建时间</p><p className="text-xs text-gray-700">{modalData.createdAt}</p></div>
                <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">估值</p><p className="text-xs font-medium text-[#1a365d]">{modalData.valuation}</p></div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100"><button onClick={()=>{setShowModal(null);setModalData(null);}} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">关闭</button></div>
          </div>
        </div>
      )}

      {/* Listed Asset Detail Modal (交易大厅) */}
      {showModal === 'listedAssetDetail' && modalData && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={()=>{setShowModal(null);setModalData(null);}}>
          <div className="bg-white rounded-2xl shadow-xl w-[560px] max-h-[80vh] overflow-y-auto p-6" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-gray-800">{modalData.name}</h3><button onClick={()=>{setShowModal(null);setModalData(null);}}><X className="w-5 h-5 text-gray-400" /></button></div>
            <div className="space-y-3 text-sm">
              <p className="text-sm text-gray-500">{modalData.description}</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">所属机构</p><p className="text-xs font-medium text-gray-700">{modalData.ownerOrg}</p></div>
                <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">数据规模</p><p className="text-xs font-medium text-gray-700">{modalData.size}</p></div>
                <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">格式</p><p className="text-xs font-medium text-gray-700">{modalData.format}</p></div>
                <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">估值</p><p className="text-xs font-medium text-[#1a365d]">{modalData.valuation}</p></div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {modalData.tags.map((t:string) => <span key={t} className="text-[10px] px-2 py-0.5 rounded bg-gray-100 text-gray-600">{t}</span>)}
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
              <button onClick={()=>{setShowModal(null);setModalData(null);}} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">关闭</button>
              {!modalData.isMyAsset && <button onClick={()=>{handleApplyAccess(modalData); setShowModal(null);}} className="btn-primary text-sm">申请授权</button>}
            </div>
          </div>
        </div>
      )}

      {/* Match Detail Modal */}
      {showModal === 'matchDetail' && modalData && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={()=>{setShowModal(null);setModalData(null);}}>
          <div className="bg-white rounded-2xl shadow-xl w-[480px] max-h-[80vh] overflow-y-auto p-6" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-gray-800">撮合详情</h3><button onClick={()=>{setShowModal(null);setModalData(null);}}><X className="w-5 h-5 text-gray-400" /></button></div>
            <div className="space-y-3 text-sm">
              <div className="p-3 bg-blue-50 rounded-lg"><p className="text-xs font-medium text-blue-700">{modalData.title}</p><p className="text-[10px] text-blue-500 mt-1">{modalData.type==='supply'?'我的供给':'我的需求'}</p></div>
              <p className="text-xs text-gray-500">{modalData.description}</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">匹配对象</p><p className="text-xs font-medium text-gray-700">{modalData.matchedParty}</p></div>
                <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">匹配项</p><p className="text-xs font-medium text-gray-700">{modalData.matchedItem}</p></div>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <p className="text-[10px] text-gray-400 mb-1">匹配度</p>
                <div className="flex items-center gap-2"><div className="h-2 flex-1 bg-gray-200 rounded-full"><div className="h-full bg-blue-500 rounded-full" style={{width:`${modalData.matchScore}%`}} /></div><span className="text-xs font-bold text-blue-600">{modalData.matchScore}%</span></div>
              </div>
              {modalData.price && <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">价格</p><p className="text-xs font-medium text-[#1a365d]">{modalData.price}</p></div>}
            </div>
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100"><button onClick={()=>{setShowModal(null);setModalData(null);}} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">关闭</button></div>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {showModal === 'orderDetail' && modalData && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={()=>{setShowModal(null);setModalData(null);}}>
          <div className="bg-white rounded-2xl shadow-xl w-[520px] max-h-[80vh] overflow-y-auto p-6" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-gray-800">订单详情</h3><button onClick={()=>{setShowModal(null);setModalData(null);}}><X className="w-5 h-5 text-gray-400" /></button></div>
            <div className="space-y-3 text-sm">
              <div className="p-3 bg-blue-50 rounded-lg"><p className="text-xs font-medium text-blue-700">订单编号：{modalData.id}</p><p className="text-[10px] text-blue-500 mt-1">数据资产：{modalData.assetName}</p></div>
              <div className="grid grid-cols-2 gap-3"><div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">类型</p><p className="text-xs font-medium text-gray-700">{modalData.type==='sell'?'卖出（我的资产）':'买入（对方资产）'}</p></div><div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">金额</p><p className="text-xs font-medium text-[#1a365d]">{modalData.price}</p></div></div>
              <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">交易方</p><p className="text-xs font-medium text-gray-700">{modalData.counterparty} · {modalData.counterpartyOrg}</p></div>
              <div className="grid grid-cols-2 gap-3"><div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">创建时间</p><p className="text-xs text-gray-700">{modalData.createTime}</p></div><div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">状态</p><p className="text-xs font-medium text-gray-700">{orderStatusMap[modalData.status].label}</p></div></div>
            </div>
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100"><button onClick={()=>{setShowModal(null);setModalData(null);}} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">关闭</button></div>
          </div>
        </div>
      )}

      {/* Valuation Object Detail Modal */}
      {showModal === 'valObjDetail' && modalData && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={()=>{setShowModal(null);setModalData(null);}}>
          <div className="bg-white rounded-2xl shadow-xl w-[520px] max-h-[80vh] overflow-y-auto p-6" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-gray-800">估值对象详情</h3><button onClick={()=>{setShowModal(null);setModalData(null);}}><X className="w-5 h-5 text-gray-400" /></button></div>
            <div className="space-y-3 text-sm">
              <div className="p-3 bg-blue-50 rounded-lg"><p className="text-xs font-medium text-blue-700">{modalData.assetName}</p><p className="text-[10px] text-blue-500 mt-1">{modalData.category}</p></div>
              <div className="grid grid-cols-2 gap-3"><div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">注册时间</p><p className="text-xs text-gray-700">{modalData.registerTime}</p></div><div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">当前状态</p><p className="text-xs font-medium text-gray-700">{valObjStatusMap[modalData.status].label}</p></div></div>
              <div className="grid grid-cols-2 gap-3"><div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">最近估值</p><p className="text-xs text-gray-700">{modalData.lastValuationTime || '—'}</p></div><div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">当前估值</p><p className="text-xs font-medium text-[#1a365d]">{modalData.currentValue}</p></div></div>
              {modalData.historyValues.length > 0 && (
                <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400 mb-2">历史估值</p>
                  <div className="space-y-1">
                    {modalData.historyValues.map((h:any, i:number) => (
                      <div key={i} className="flex items-center justify-between text-xs"><span className="text-gray-500">{h.date}</span><span className="font-medium text-gray-700">¥{h.value.toLocaleString()}</span></div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100"><button onClick={()=>{setShowModal(null);setModalData(null);}} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">关闭</button></div>
          </div>
        </div>
      )}

      {/* Model Config Modal */}
      {showModal === 'modelDetail' && modalData && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={()=>{setShowModal(null);setModalData(null);}}>
          <div className="bg-white rounded-2xl shadow-xl w-[560px] max-h-[80vh] overflow-y-auto p-6" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-gray-800">模型配置 — {modalData.name}</h3><button onClick={()=>{setShowModal(null);setModalData(null);}}><X className="w-5 h-5 text-gray-400" /></button></div>
            <p className="text-sm text-gray-500 mb-4">{modalData.description}</p>
            <div className="space-y-3">
              {modalData.factors.map((f:any, i:number) => (
                <div key={i} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2"><span className="text-sm font-medium text-gray-700">{f.name}</span><span className="text-xs text-gray-500">权重 {(f.weight*100).toFixed(0)}%</span></div>
                  <div className="flex items-center gap-3"><span className="text-xs text-gray-400">评分</span><input type="range" min="0" max="10" step="0.5" defaultValue={f.score} className="flex-1" /><span className="text-xs font-medium text-gray-700 w-6">{f.score}</span></div>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
              <button onClick={()=>{setShowModal(null);setModalData(null);}} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">取消</button>
              <button onClick={()=>{showToast('模型配置已保存'); setShowModal(null);setModalData(null);}} className="btn-primary text-sm">保存配置</button>
            </div>
          </div>
        </div>
      )}

      {/* Report Detail Modal */}
      {showModal === 'reportDetail' && modalData && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={()=>{setShowModal(null);setModalData(null);}}>
          <div className="bg-white rounded-2xl shadow-xl w-[600px] max-h-[80vh] overflow-y-auto p-6" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-gray-800">估值报告详情</h3><button onClick={()=>{setShowModal(null);setModalData(null);}}><X className="w-5 h-5 text-gray-400" /></button></div>
            <div className="p-3 bg-blue-50 rounded-lg mb-4"><p className="text-xs font-medium text-blue-700">{modalData.assetName}</p><p className="text-[10px] text-blue-500 mt-1">{modalData.modelName} · 生成时间：{modalData.generateTime}</p></div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 bg-gray-50 rounded-lg text-center"><p className="text-2xl font-bold text-[#1a365d]">{modalData.totalScore}</p><p className="text-[10px] text-gray-400 mt-1">综合评分</p></div>
              <div className="p-3 bg-gray-50 rounded-lg text-center"><p className="text-2xl font-bold text-[#1a365d]">{modalData.estimatedValue}</p><p className="text-[10px] text-gray-400 mt-1">建议估值</p></div>
            </div>
            <h4 className="text-sm font-semibold text-gray-800 mb-2">因子评分详情</h4>
            <div className="space-y-2">
              {modalData.factors.map((f:any, i:number) => (
                <div key={i} className="p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between text-xs mb-1"><span className="text-gray-500">{f.name}</span><span className="font-medium text-gray-700">{f.score}/10</span></div>
                  <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{width:`${f.score*10}%`}} /></div>
                  <p className="text-[9px] text-gray-400 mt-0.5">权重 {(f.weight*100).toFixed(0)}%</p>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
              <button onClick={()=>{showToast('报告已导出');}} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 flex items-center gap-1"><Download className="w-4 h-4" />导出</button>
              <button onClick={()=>{setShowModal(null);setModalData(null);}} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">关闭</button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════ 全域数据汇聚与治理 ═══════════════════════ */}
      {topTab === 'gathering' && (
        <div className="space-y-4">
          {/* Secondary Nav */}
          <div className="flex items-center gap-1 border-b border-gray-200 pb-1 flex-wrap">
            {[
              { key: 'multiSource' as GatheringSubTab, label: '多源数据汇聚', icon: Server },
              { key: 'governance' as GatheringSubTab, label: '数据治理加工', icon: Filter },
              { key: 'resourceMgmt' as GatheringSubTab, label: '统一资源管理', icon: Layers },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button key={tab.key} onClick={() => setGatheringTab(tab.key)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${gatheringTab === tab.key ? 'bg-[#1a365d]/10 text-[#1a365d]' : 'text-gray-500 hover:bg-gray-50'}`}>
                  <Icon className="w-4 h-4" /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* ── 多源数据汇聚 ── */}
          {gatheringTab === 'multiSource' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Server className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">数据源总数</p><p className="text-lg font-bold text-gray-800">{dataSources.length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">已接入</p><p className="text-lg font-bold text-green-700">{dataSources.filter(s=>s.status==='connected').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Clock className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">待接入</p><p className="text-lg font-bold text-amber-700">{dataSources.filter(s=>s.status==='pending').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><Database className="w-5 h-5 text-purple-600" /></div><div><p className="text-[11px] text-gray-400">累计数据量</p><p className="text-lg font-bold text-purple-700">{(dataSources.reduce((s,a)=>s+a.dataCount,0)/10000).toFixed(1)}万条</p></div></div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={()=>showToast('数据源接入向导启动中')} className="btn-primary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" /> 新增数据源</button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {dataSources.map(s => (
                  <div key={s.id} className="card-base hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${dataSourceTypeMap[s.type].bg}`}><Server className={`w-5 h-5 ${dataSourceTypeMap[s.type].color}`} /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-sm text-gray-800">{s.name}</h3>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${dataSourceTypeMap[s.type].bg} ${dataSourceTypeMap[s.type].color}`}>{dataSourceTypeMap[s.type].label}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${s.status==='connected'?'bg-green-50 text-green-700':s.status==='error'?'bg-red-50 text-red-700':'bg-amber-50 text-amber-700'}`}>{s.status==='connected'?'已接入':s.status==='error'?'异常':'待接入'}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                          <span><Database className="w-3 h-3 inline mr-0.5" />{s.dataCount.toLocaleString()} 条记录</span>
                          <span><Clock className="w-3 h-3 inline mr-0.5" />同步：{s.lastSync}</span>
                        </div>
                        <div className="flex gap-1 mt-2">
                          {s.status==='pending' && <button onClick={()=>showToast('正在接入数据源...')} className="text-[10px] px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100">立即接入</button>}
                          <button onClick={()=>showToast('同步配置')} className="text-[10px] px-2 py-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200">配置</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 数据治理加工 ── */}
          {gatheringTab === 'governance' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Filter className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">治理任务</p><p className="text-lg font-bold text-gray-800">{governanceTasks.length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">已完成</p><p className="text-lg font-bold text-green-700">{governanceTasks.filter(t=>t.status==='completed').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><RefreshCw className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">处理中</p><p className="text-lg font-bold text-blue-700">{governanceTasks.filter(t=>t.status==='processing').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Clock className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">待处理</p><p className="text-lg font-bold text-amber-700">{governanceTasks.filter(t=>t.status==='pending').length}</p></div></div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={()=>showToast('新建治理任务')} className="btn-primary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" /> 新建治理任务</button>
              </div>
              <div className="space-y-3">
                {governanceTasks.map(t => (
                  <div key={t.id} className="card-base hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0"><Filter className="w-6 h-6 text-blue-600" /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{t.name}</h3>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${govTaskStatusMap[t.status].color}`}>{govTaskStatusMap[t.status].label}</span>
                            </div>
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                              <span>源数据：{t.sourceCount.toLocaleString()} 条</span>
                              {t.targetCount > 0 && <span>→ 目标：{t.targetCount.toLocaleString()} 条</span>}
                              <span>创建：{t.createTime}</span>
                            </div>
                            {t.status === 'processing' && (
                              <div className="mt-2"><div className="flex items-center justify-between text-xs mb-1"><span className="text-gray-400">处理进度</span><span className="text-blue-600 font-medium">{t.progress}%</span></div><div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{width:`${t.progress}%`}} /></div></div>
                            )}
                          </div>
                          <div className="shrink-0 flex flex-col gap-1.5">
                            {t.status==='pending' && <button onClick={()=>showToast('任务已启动')} className="text-[10px] px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100">启动</button>}
                            <button onClick={()=>{setModalData(t);setShowModal('govTaskDetail');}} className="text-[10px] px-2 py-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200">详情</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 统一资源管理 ── */}
          {gatheringTab === 'resourceMgmt' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Database className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">资源库总量</p><p className="text-lg font-bold text-gray-800">{(dataSources.reduce((s,a)=>s+a.dataCount,0)/10000).toFixed(1)}万条</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">已归档资源</p><p className="text-lg font-bold text-green-700">4</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><Shield className="w-5 h-5 text-purple-600" /></div><div><p className="text-[11px] text-gray-400">权限管控数</p><p className="text-lg font-bold text-purple-700">8</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Activity className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">今日调用</p><p className="text-lg font-bold text-amber-700">1,234</p></div></div>
              </div>
              <div className="card-base">
                <h3 className="text-sm font-semibold text-gray-800 mb-3">资源库分类</h3>
                <div className="space-y-3">
                  {[
                    { name: '工业质检数据', count: 120000, size: '45GB', source: '华为技术+本校' },
                    { name: '科研实验数据', count: 8900, size: '12GB', source: '本校实验室' },
                    { name: '政府公共数据', count: 56000, size: '8.5GB', source: '浙江省经信厅' },
                    { name: '产业分析数据', count: 2300, size: '2.1GB', source: '产业链企业' },
                  ].map((r, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center"><Database className="w-4 h-4 text-blue-600" /></div>
                        <div>
                          <p className="text-xs font-medium text-gray-700">{r.name}</p>
                          <p className="text-[10px] text-gray-400">来源：{r.source}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>{r.count.toLocaleString()} 条</span>
                        <span>{r.size}</span>
                        <button onClick={()=>showToast('资源详情')} className="text-[10px] px-2 py-1 rounded bg-gray-200 text-gray-600 hover:bg-gray-300">详情</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════ 多形态流通与应用 ═══════════════════════ */}
      {topTab === 'circulation' && (
        <div className="space-y-4">
          {/* Secondary Nav */}
          <div className="flex items-center gap-1 border-b border-gray-200 pb-1 flex-wrap">
            {[
              { key: 'transfer' as CirculationSubTab, label: '全权转让', icon: ArrowUpRight },
              { key: 'license' as CirculationSubTab, label: '定向授权', icon: Lock },
              { key: 'api' as CirculationSubTab, label: 'API调用', icon: Globe },
              { key: 'trace' as CirculationSubTab, label: '流通溯源', icon: Share2 },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button key={tab.key} onClick={() => setCirculationTab(tab.key)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${circulationTab === tab.key ? 'bg-[#1a365d]/10 text-[#1a365d]' : 'text-gray-500 hover:bg-gray-50'}`}>
                  <Icon className="w-4 h-4" /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* ── 全权转让 ── */}
          {circulationTab === 'transfer' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><ArrowUpRight className="w-5 h-5 text-purple-600" /></div><div><p className="text-[11px] text-gray-400">转让资产</p><p className="text-lg font-bold text-gray-800">{circulationRecords.filter(c=>c.type==='transfer').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CircleDollarSign className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">转让收入</p><p className="text-lg font-bold text-green-700">¥120,000</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Handshake className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">买方机构</p><p className="text-lg font-bold text-blue-700">1</p></div></div>
              </div>
              <div className="space-y-3">
                {circulationRecords.filter(c=>c.type==='transfer').map(c => (
                  <div key={c.id} className="card-base hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center shrink-0"><ArrowUpRight className="w-6 h-6 text-purple-600" /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{c.name}</h3>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${circTypeMap[c.type].badge}`}>{circTypeMap[c.type].label}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${circStatusMap[c.status].color}`}>{circStatusMap[c.status].label}</span>
                            </div>
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                              <span>买方：{c.buyer} · {c.buyerOrg}</span>
                              <span>转让时间：{c.startTime}</span>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-sm font-bold text-[#1a365d]">{c.price}</p>
                            <button onClick={()=>{setModalData(c);setShowModal('circDetail');}} className="text-[10px] px-2 py-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200 mt-1">详情</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 定向授权 ── */}
          {circulationTab === 'license' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Lock className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">授权资产</p><p className="text-lg font-bold text-gray-800">{circulationRecords.filter(c=>c.type==='license').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CircleDollarSign className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">授权收入</p><p className="text-lg font-bold text-green-700">¥80,000/年</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Clock className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">有效授权</p><p className="text-lg font-bold text-amber-700">1</p></div></div>
              </div>
              <div className="space-y-3">
                {circulationRecords.filter(c=>c.type==='license').map(c => (
                  <div key={c.id} className="card-base hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0"><Lock className="w-6 h-6 text-blue-600" /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{c.name}</h3>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${circTypeMap[c.type].badge}`}>{circTypeMap[c.type].label}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${circStatusMap[c.status].color}`}>{circStatusMap[c.status].label}</span>
                            </div>
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                              <span>被授权方：{c.buyer} · {c.buyerOrg}</span>
                              <span>有效期：{c.startTime} 至 {c.endTime}</span>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-sm font-bold text-[#1a365d]">{c.price}</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">访问 {c.accessCount} 次</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── API调用 ── */}
          {circulationTab === 'api' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Globe className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">API资产</p><p className="text-lg font-bold text-gray-800">{circulationRecords.filter(c=>c.type==='api').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Activity className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">本月调用</p><p className="text-lg font-bold text-blue-700">3,456</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CircleDollarSign className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">API收入</p><p className="text-lg font-bold text-green-700">¥345.6</p></div></div>
              </div>
              <div className="space-y-3">
                {circulationRecords.filter(c=>c.type==='api').map(c => (
                  <div key={c.id} className="card-base hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center shrink-0"><Globe className="w-6 h-6 text-amber-600" /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{c.name}</h3>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${circTypeMap[c.type].badge}`}>{circTypeMap[c.type].label}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${circStatusMap[c.status].color}`}>{circStatusMap[c.status].label}</span>
                            </div>
                            <div className="mt-2 p-2 bg-gray-50 rounded text-[10px] font-mono text-gray-500">GET /api/v1/assets/{c.id}/query?token=***</div>
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                              <span>定价：{c.price}</span>
                              <span>上线：{c.startTime}</span>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-sm font-bold text-[#1a365d]">{c.accessCount.toLocaleString()} 次</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">累计调用</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 流通溯源 ── */}
          {circulationTab === 'trace' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Share2 className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">流通记录</p><p className="text-lg font-bold text-gray-800">{traceRecords.length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">正常流通</p><p className="text-lg font-bold text-green-700">3</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-red-600" /></div><div><p className="text-[11px] text-gray-400">异常拦截</p><p className="text-lg font-bold text-red-700">1</p></div></div>
              </div>
              <div className="card-base">
                <h3 className="text-sm font-semibold text-gray-800 mb-3">流通全链路记录</h3>
                <div className="space-y-3">
                  {traceRecords.map(t => (
                    <div key={t.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${t.action==='download'?'bg-red-500':t.action==='transfer'?'bg-purple-500':t.action==='authorize'?'bg-blue-500':'bg-amber-500'}`} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-medium text-gray-700">{t.assetName}</p>
                          <span className="text-[10px] text-gray-400">{t.time}</span>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-0.5">{t.actor} · {t.actorOrg}</p>
                        <p className="text-[10px] text-gray-600 mt-1">{t.detail}</p>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${t.action==='download'?'bg-red-50 text-red-700':'bg-green-50 text-green-700'}`}>{t.action==='download'?'异常':'正常'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════ 资产挖掘与确权 ═══════════════════════ */}
      {topTab === 'mining' && (
        <div className="space-y-4">
          {/* Secondary Nav */}
          <div className="flex items-center gap-1 border-b border-gray-200 pb-1 flex-wrap">
            {[
              { key: 'discovery' as MiningSubTab, label: '数据资产挖掘', icon: Search },
              { key: 'ownership' as MiningSubTab, label: '权属管理服务', icon: ShieldCheck },
              { key: 'archive' as MiningSubTab, label: '资产档案管理', icon: Archive },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button key={tab.key} onClick={() => setMiningTab(tab.key)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${miningTab === tab.key ? 'bg-[#1a365d]/10 text-[#1a365d]' : 'text-gray-500 hover:bg-gray-50'}`}>
                  <Icon className="w-4 h-4" /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* ── 数据资产挖掘 ── */}
          {miningTab === 'discovery' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Search className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">挖掘任务</p><p className="text-lg font-bold text-gray-800">3</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">已标定资产</p><p className="text-lg font-bold text-green-700">4</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><Database className="w-5 h-5 text-purple-600" /></div><div><p className="text-[11px] text-gray-400">数据资源</p><p className="text-lg font-bold text-purple-700">18.4万条</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Star className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">可变现资产</p><p className="text-lg font-bold text-amber-700">3</p></div></div>
              </div>
              <div className="card-base">
                <h3 className="text-sm font-semibold text-gray-800 mb-3">智能资产挖掘结果</h3>
                <div className="space-y-3">
                  {[
                    { name: 'AI训练用工业质检图像数据集', source: '华为合作项目', value: '¥120,000/年', status: '已标定', score: 95 },
                    { name: '行人重识别数据集', source: '科研实验积累', value: '¥80,000/年', status: '已标定', score: 88 },
                    { name: '开源-代码漏洞检测数据集', source: '教学项目沉淀', value: '免费', status: '已标定', score: 72 },
                    { name: 'AI合成-工业场景3D渲染数据', source: 'AI生成实验', value: '待定', status: '评估中', score: 85 },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center"><Search className="w-4 h-4 text-blue-600" /></div>
                        <div>
                          <p className="text-xs font-medium text-gray-700">{item.name}</p>
                          <p className="text-[10px] text-gray-400">来源：{item.source}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-xs font-medium text-[#1a365d]">{item.value}</p>
                          <p className="text-[10px] text-gray-400">价值评分 {item.score}</p>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${item.status==='已标定'?'bg-green-50 text-green-700':'bg-amber-50 text-amber-700'}`}>{item.status}</span>
                        <button onClick={()=>showToast('启动确权流程')} className="text-[10px] px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100">确权</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── 权属管理服务 ── */}
          {miningTab === 'ownership' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><ShieldCheck className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">确权记录</p><p className="text-lg font-bold text-gray-800">{ownershipRecords.length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">已确权</p><p className="text-lg font-bold text-green-700">{ownershipRecords.filter(o=>o.status==='certified').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><FileCheck className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">已登记</p><p className="text-lg font-bold text-blue-700">{ownershipRecords.filter(o=>o.status==='registered').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Clock className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">确权中</p><p className="text-lg font-bold text-amber-700">{ownershipRecords.filter(o=>o.status==='pending').length}</p></div></div>
              </div>
              <div className="space-y-3">
                {ownershipRecords.map(o => (
                  <div key={o.id} className="card-base hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0"><ShieldCheck className="w-6 h-6 text-blue-600" /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{o.assetName}</h3>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${ownershipStatusMap[o.status].color}`}>{ownershipStatusMap[o.status].label}</span>
                            </div>
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                              <span>权属人：{o.owner}</span>
                              <span>机构：{o.org}</span>
                              <span>登记：{o.registerTime}</span>
                              {o.certTime && <span>确权：{o.certTime}</span>}
                            </div>
                            {o.certNo && <div className="mt-1 text-[10px] text-gray-400">证书编号：{o.certNo}</div>}
                          </div>
                          <div className="shrink-0 flex flex-col gap-1">
                            {o.status==='pending' && <button onClick={()=>showToast('确权申请已提交')} className="text-[10px] px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100">申请确权</button>}
                            {o.status==='certified' && <button onClick={()=>showToast('证书已下载')} className="text-[10px] px-2 py-1 rounded bg-green-50 text-green-700 hover:bg-green-100 flex items-center gap-1"><Download className="w-3 h-3" />证书</button>}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 资产档案管理 ── */}
          {miningTab === 'archive' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Archive className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">档案总数</p><p className="text-lg font-bold text-gray-800">4</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><FileCheck className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">完整档案</p><p className="text-lg font-bold text-green-700">3</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><FileText className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">待完善</p><p className="text-lg font-bold text-amber-700">1</p></div></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { name: 'AI训练用工业质检图像数据集', cert: 'CERT-2025-001', valuation: '¥120,000/年', trades: 3, status: '完整' },
                  { name: '行人重识别数据集', cert: '—', valuation: '¥80,000/年', trades: 0, status: '待完善' },
                  { name: '开源-代码漏洞检测数据集', cert: 'CERT-2025-002', valuation: '免费', trades: 1, status: '完整' },
                  { name: 'AI合成-工业场景3D渲染数据', cert: '—', valuation: '待定', trades: 0, status: '待完善' },
                ].map((a, i) => (
                  <div key={i} className="card-base hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <h3 className="text-sm font-semibold text-gray-800">{a.name}</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${a.status==='完整'?'bg-green-50 text-green-700':'bg-amber-50 text-amber-700'}`}>{a.status}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                      <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">确权证书</p><p className="font-medium text-gray-700">{a.cert}</p></div>
                      <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">估值</p><p className="font-medium text-[#1a365d]">{a.valuation}</p></div>
                      <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">交易记录</p><p className="font-medium text-gray-700">{a.trades} 笔</p></div>
                      <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">报告</p><button onClick={()=>showToast('查看档案')} className="text-blue-600 hover:underline">查看</button></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════ 数据智能化赋能 ═══════════════════════ */}
      {topTab === 'empowerment' && (
        <div className="space-y-4">
          {/* Secondary Nav */}
          <div className="flex items-center gap-1 border-b border-gray-200 pb-1 flex-wrap">
            {[
              { key: 'algorithm' as EmpowermentSubTab, label: '算法数据支撑', icon: Cpu },
              { key: 'industry' as EmpowermentSubTab, label: '行业智能赋能', icon: Zap },
              { key: 'sample' as EmpowermentSubTab, label: '数据样本优化', icon: Sparkles },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button key={tab.key} onClick={() => setEmpowermentTab(tab.key)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${empowermentTab === tab.key ? 'bg-[#1a365d]/10 text-[#1a365d]' : 'text-gray-500 hover:bg-gray-50'}`}>
                  <Icon className="w-4 h-4" /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* ── 算法数据支撑 ── */}
          {empowermentTab === 'algorithm' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Cpu className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">算法项目</p><p className="text-lg font-bold text-gray-800">{empowermentRecords.filter(e=>e.type==='algorithm').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">运行中</p><p className="text-lg font-bold text-green-700">{empowermentRecords.filter(e=>e.type==='algorithm'&&e.status==='active').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><Database className="w-5 h-5 text-purple-600" /></div><div><p className="text-[11px] text-gray-400">数据喂养量</p><p className="text-lg font-bold text-purple-700">{empowermentRecords.filter(e=>e.type==='algorithm').reduce((s,e)=>s+e.usageCount,0).toLocaleString()}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">模型准确率</p><p className="text-lg font-bold text-amber-700">94.2%</p></div></div>
              </div>
              <div className="space-y-3">
                {empowermentRecords.filter(e=>e.type==='algorithm').map(e => (
                  <div key={e.id} className="card-base hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0"><Cpu className="w-6 h-6 text-blue-600" /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{e.name}</h3>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${empowermentTypeMap[e.type].badge}`}>{empowermentTypeMap[e.type].label}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${e.status==='active'?'bg-green-50 text-green-700':'bg-gray-100 text-gray-500'}`}>{e.status==='active'?'运行中':'已完成'}</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">AI模型：{e.aiModel}</p>
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                              <span>数据喂养：{e.usageCount.toLocaleString()} 次</span>
                              <span>创建：{e.createTime}</span>
                            </div>
                          </div>
                          <div className="shrink-0 flex flex-col gap-1">
                            <button onClick={()=>showToast('查看训练详情')} className="text-[10px] px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100">训练详情</button>
                            <button onClick={()=>showToast('数据喂养日志')} className="text-[10px] px-2 py-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200">喂养日志</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 行业智能赋能 ── */}
          {empowermentTab === 'industry' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><Zap className="w-5 h-5 text-purple-600" /></div><div><p className="text-[11px] text-gray-400">赋能项目</p><p className="text-lg font-bold text-gray-800">{empowermentRecords.filter(e=>e.type==='industry').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">运行中</p><p className="text-lg font-bold text-green-700">{empowermentRecords.filter(e=>e.type==='industry'&&e.status==='active').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Users className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">服务企业</p><p className="text-lg font-bold text-blue-700">5</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">效率提升</p><p className="text-lg font-bold text-amber-700">+32%</p></div></div>
              </div>
              <div className="space-y-3">
                {empowermentRecords.filter(e=>e.type==='industry').map(e => (
                  <div key={e.id} className="card-base hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center shrink-0"><Zap className="w-6 h-6 text-purple-600" /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{e.name}</h3>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${empowermentTypeMap[e.type].badge}`}>{empowermentTypeMap[e.type].label}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${e.status==='active'?'bg-green-50 text-green-700':'bg-gray-100 text-gray-500'}`}>{e.status==='active'?'运行中':'已完成'}</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">AI模型：{e.aiModel}</p>
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                              <span>调用量：{e.usageCount.toLocaleString()} 次</span>
                              <span>创建：{e.createTime}</span>
                            </div>
                          </div>
                          <button onClick={()=>showToast('查看赋能详情')} className="text-[10px] px-2 py-1 rounded bg-purple-50 text-purple-700 hover:bg-purple-100">详情</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 数据样本优化 ── */}
          {empowermentTab === 'sample' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><Sparkles className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">样本优化任务</p><p className="text-lg font-bold text-gray-800">{empowermentRecords.filter(e=>e.type==='sample').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div><div><p className="text-[11px] text-gray-400">已完成</p><p className="text-lg font-bold text-green-700">{empowermentRecords.filter(e=>e.type==='sample'&&e.status==='completed').length}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Database className="w-5 h-5 text-blue-600" /></div><div><p className="text-[11px] text-gray-400">优化样本量</p><p className="text-lg font-bold text-blue-700">{empowermentRecords.filter(e=>e.type==='sample').reduce((s,e)=>s+e.usageCount,0).toLocaleString()}</p></div></div>
                <div className="card-base p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-amber-600" /></div><div><p className="text-[11px] text-gray-400">训练效率提升</p><p className="text-lg font-bold text-amber-700">+28%</p></div></div>
              </div>
              <div className="space-y-3">
                {empowermentRecords.filter(e=>e.type==='sample').map(e => (
                  <div key={e.id} className="card-base hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center shrink-0"><Sparkles className="w-6 h-6 text-green-600" /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-800">{e.name}</h3>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${empowermentTypeMap[e.type].badge}`}>{empowermentTypeMap[e.type].label}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${e.status==='completed'?'bg-green-50 text-green-700':'bg-blue-50 text-blue-700'}`}>{e.status==='completed'?'已完成':'运行中'}</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">AI模型：{e.aiModel}</p>
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                              <span>样本量：{e.usageCount.toLocaleString()} 条</span>
                              <span>完成：{e.createTime}</span>
                            </div>
                          </div>
                          <button onClick={()=>showToast('查看样本详情')} className="text-[10px] px-2 py-1 rounded bg-green-50 text-green-700 hover:bg-green-100">样本详情</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════ New Modals ═══════════════════════ */}
      {/* Gov Task Detail Modal */}
      {showModal === 'govTaskDetail' && modalData && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={()=>{setShowModal(null);setModalData(null);}}>
          <div className="bg-white rounded-2xl shadow-xl w-[480px] max-h-[80vh] overflow-y-auto p-6" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-gray-800">治理任务详情</h3><button onClick={()=>{setShowModal(null);setModalData(null);}}><X className="w-5 h-5 text-gray-400" /></button></div>
            <div className="p-3 bg-blue-50 rounded-lg mb-3"><p className="text-xs font-medium text-blue-700">{modalData.name}</p></div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">类型</p><p className="text-xs font-medium text-gray-700">{modalData.type==='clean'?'清洗':modalData.type==='classify'?'分类':modalData.type==='dedup'?'去重':'标准化'}</p></div>
              <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">状态</p><p className="text-xs font-medium text-gray-700">{govTaskStatusMap[modalData.status].label}</p></div>
              <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">源数据</p><p className="text-xs font-medium text-gray-700">{modalData.sourceCount.toLocaleString()} 条</p></div>
              {modalData.targetCount > 0 && <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">目标数据</p><p className="text-xs font-medium text-gray-700">{modalData.targetCount.toLocaleString()} 条</p></div>}
              <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">进度</p><p className="text-xs font-medium text-gray-700">{modalData.progress}%</p></div>
              <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">创建时间</p><p className="text-xs text-gray-700">{modalData.createTime}</p></div>
            </div>
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100"><button onClick={()=>{setShowModal(null);setModalData(null);}} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">关闭</button></div>
          </div>
        </div>
      )}

      {/* Circulation Detail Modal */}
      {showModal === 'circDetail' && modalData && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={()=>{setShowModal(null);setModalData(null);}}>
          <div className="bg-white rounded-2xl shadow-xl w-[480px] max-h-[80vh] overflow-y-auto p-6" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-gray-800">流通详情</h3><button onClick={()=>{setShowModal(null);setModalData(null);}}><X className="w-5 h-5 text-gray-400" /></button></div>
            <div className="p-3 bg-purple-50 rounded-lg mb-3"><p className="text-xs font-medium text-purple-700">{modalData.name}</p><p className="text-[10px] text-purple-500 mt-1">{circTypeMap[modalData.type].label}</p></div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">价格</p><p className="text-xs font-medium text-[#1a365d]">{modalData.price}</p></div>
              <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">状态</p><p className="text-xs font-medium text-gray-700">{circStatusMap[modalData.status].label}</p></div>
              <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">买方</p><p className="text-xs text-gray-700">{modalData.buyer}</p></div>
              <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">买方机构</p><p className="text-xs text-gray-700">{modalData.buyerOrg}</p></div>
              <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">开始时间</p><p className="text-xs text-gray-700">{modalData.startTime}</p></div>
              {modalData.endTime && <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">结束时间</p><p className="text-xs text-gray-700">{modalData.endTime}</p></div>}
              <div className="p-2 bg-gray-50 rounded"><p className="text-[10px] text-gray-400">访问次数</p><p className="text-xs font-medium text-gray-700">{modalData.accessCount.toLocaleString()}</p></div>
            </div>
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100"><button onClick={()=>{setShowModal(null);setModalData(null);}} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">关闭</button></div>
          </div>
        </div>
      )}

    </div>
  );
}
