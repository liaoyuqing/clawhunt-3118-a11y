export type NavItem = { to: string; label: string };

export const navItems: NavItem[] = [
  { to: '/spaces', label: '空间' },
  { to: '/membership', label: '会员' },
  { to: '/events', label: '活动' },
  { to: '/resources', label: '资源' },
  { to: '/news', label: '动态' },
  { to: '/booking', label: '预约参观' },
  { to: '/apply', label: '入会申请' },
];

export type Venue = {
  slug: string;
  name: string;
  image: string;
  alt: string;
  summary: string;
  facts: string[];
};

export const venues: Venue[] = [
  {
    slug: 'cloud-hall',
    name: '云厅 · 多功能主厅',
    image: '/img/venue-hall.svg',
    alt: '云厅内景示意：挑高木质格栅、长条会议桌与整面落地窗',
    summary: '可切换为路演、圆桌与酒会三种布局，适合 60 人规模的产品发布与行业交流。',
    facts: ['面积 220 平方米', '容纳 60 人', '激光投影与线阵音响'],
  },
  {
    slug: 'pine-room',
    name: '松间 · 洽谈室',
    image: '/img/venue-room.svg',
    alt: '松间洽谈室示意：一张八人圆桌、绿色软包座椅与柔和壁灯',
    summary: '安静的中型洽谈空间，适合客户拜访、投资人与项目方面谈。',
    facts: ['面积 48 平方米', '容纳 8 人', '视频会议终端'],
  },
  {
    slug: 'island-stage',
    name: '屿台 · 路演厅',
    image: '/img/venue-stage.svg',
    alt: '屿台路演厅示意：阶梯坐席、舞台屏幕与暖色灯带',
    summary: '阶梯式坐席与双机位录播，适合项目路演、培训与闭门评审。',
    facts: ['面积 160 平方米', '容纳 80 人', '双机位录播'],
  },
  {
    slug: 'long-table',
    name: '长桌 · 共享办公区',
    image: '/img/venue-lounge.svg',
    alt: '长桌共享办公区示意：整排书桌、台灯与靠窗高脚座位',
    summary: '会员日常办公与临时工位，工作日上午安静办公，午后开放交流。',
    facts: ['开放工位 36 个', '独立电话间 4 间', '打印与储物柜'],
  },
];

export type Tier = {
  name: string;
  price: string;
  unit: string;
  featured?: boolean;
  description: string;
  benefits: string[];
};

export const tiers: Tier[] = [
  {
    name: '共享会员',
    price: '1,280',
    unit: '元 / 月',
    description: '适合 1 至 3 人的初创团队，先使用空间，再逐步接入资源。',
    benefits: ['每月 10 次开放工位', '每月 4 小时洽谈室', '公开活动优先报名', '会员名录展示'],
  },
  {
    name: '企业会员',
    price: '4,800',
    unit: '元 / 月',
    featured: true,
    description: '适合 5 至 20 人的成长型企业，固定工位与专属对接人。',
    benefits: ['固定工位 6 个', '每月 20 小时会议室', '专属会员顾问', '资源对接每季度 2 次', '活动联合主办资格'],
  },
  {
    name: '伙伴会员',
    price: '12,000',
    unit: '元 / 月',
    description: '适合需要产业协同与品牌曝光的机构，按年度签约。',
    benefits: ['独立办公套间', '全时段会议室额度', '年度联合活动 1 场', '产业报告定制', '优先承接商机流转'],
  },
];

export type SpaceEvent = {
  id: string;
  date: string;
  time: string;
  title: string;
  kind: string;
  summary: string;
};

export const events: SpaceEvent[] = [
  {
    id: 'evt-2027-01-09',
    date: '2027-01-09',
    time: '14:00 - 17:00',
    title: '年度产业对接日：智能制造专场',
    kind: '资源对接',
    summary: '12 家会员企业带着采购与协作需求到场，按行业分组进行 20 分钟轮转洽谈。',
  },
  {
    id: 'evt-2027-01-16',
    date: '2027-01-16',
    time: '09:30 - 12:00',
    title: '会员开放日：空间参观与入会答疑',
    kind: '空间开放',
    summary: '每月一次的开放参观，包含空间导览、会员权益说明与一对一问询。',
  },
  {
    id: 'evt-2027-01-23',
    date: '2027-01-23',
    time: '19:00 - 21:00',
    title: '创始人夜谈：从单点生意到平台协作',
    kind: '社群活动',
    summary: '三位会员创始人分享渠道共建的得失，限额 30 人，仅对会员开放。',
  },
  {
    id: 'evt-2027-02-06',
    date: '2027-02-06',
    time: '13:30 - 17:30',
    title: '政策申报工作坊：专精特新准备清单',
    kind: '能力工作坊',
    summary: '拆解申报材料与时间节点，现场提供一对一的材料自查表。',
  },
];

export type Resource = { title: string; summary: string; tag: string };

export const resources: Resource[] = [
  { title: '供应链协同', summary: '按行业维护的供应商名录与联合采购池，会员可提交需求由顾问撮合。', tag: '采购' },
  { title: '品牌与内容', summary: '共享摄影棚、直播间与内容共创小组，降低单家企业的品牌投入。', tag: '品牌' },
  { title: '政策与申报', summary: '整理国家与地方申报日历，提供材料模板与预审意见。', tag: '政策' },
  { title: '投融资对接', summary: '每季度一次闭门路演，对接产业基金与战略投资人。', tag: '资本' },
  { title: '人才与组织', summary: '联合招聘专场、薪酬调研报告与管理者读书会。', tag: '人才' },
  { title: '出海服务', summary: '合规咨询、海外展会组团与跨境物流服务商名录。', tag: '出海' },
];

export type NewsItem = { date: string; title: string; summary: string };

export const news: NewsItem[] = [
  {
    date: '2026-12-18',
    title: '空间完成无障碍通行改造，新增两处休息点',
    summary: '一层入口坡道加装扶手，电梯按钮增加盲文标识，二层增设安静休息区。',
  },
  {
    date: '2026-12-05',
    title: '第四季度会员大会召开，通过 2027 年活动计划',
    summary: '会议回顾了年度资源对接成果，并公布 2027 年 12 场主题活动的排期。',
  },
  {
    date: '2026-11-21',
    title: '会员企业联合展位亮相长三角产业博览会',
    summary: '6 家会员企业以联合展位参展，现场达成 23 组初步合作意向。',
  },
  {
    date: '2026-11-02',
    title: '空间开放时间调整：工作日延长至 21:00',
    summary: '根据会员问卷反馈，工作日晚间开放时间延长两小时，周末维持 10:00 至 18:00。',
  },
];

export type Faq = { question: string; answer: string };

export const faqs: Faq[] = [
  {
    question: '参观需要提前多久预约？',
    answer: '建议提前 1 至 3 个工作日预约。每个工作日的 10:00、14:00、16:00 各安排一场导览，每场约 40 分钟。',
  },
  {
    question: '入会申请多久有结果？',
    answer: '资料齐全的情况下，会员顾问会在 2 个工作日内联系确认，5 个工作日内给出审核结论。',
  },
  {
    question: '可以只租用会议室吗？',
    answer: '会议室优先向会员开放。非会员可按次使用，需至少提前 1 个工作日提交申请，由空间运营团队确认档期。',
  },
  {
    question: '会员费用包含哪些内容？',
    answer: '会员费用包含对应档位的工位或办公空间、会议室额度、活动参与资格与资源对接服务，不包含打印耗材与外部活动差旅。',
  },
  {
    question: '空间是否支持无障碍通行？',
    answer: '一层入口设有坡道与自动门，电梯可达全部楼层，二层设有无障碍卫生间。需要协助可在预约备注中说明，我们会安排同事在入口迎接。',
  },
  {
    question: '如何反馈网站或空间的无障碍问题？',
    answer: '可发送邮件至 hello@qingyu-space.example，或在工作时间致电空间前台。我们会在 2 个工作日内回复。',
  },
];

export const contactInfo = {
  address: '滨江市青屿路 18 号 青屿中心 1 层',
  phone: '400-000-0000',
  phoneHref: 'tel:+864000000000',
  email: 'hello@qingyu-space.example',
  hours: '周一至周五 09:00 - 21:00；周六 10:00 - 18:00',
};
