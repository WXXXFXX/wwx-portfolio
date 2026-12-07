/**
 * 作品数据 —— 唯一数据源
 * 中文为主，英文只做技术皮肤（元数据、章节号、软件名）
 */

export interface Work {
  slug: string;
  /** 中文标题 */
  title: string;
  /** 英文代号 / 副标题，装饰用，不重复语义 */
  titleEn: string;
  /** 序号，展示为 #01 */
  index: string;
  /** 画幅：landscape 16:9 / portrait 9:16 */
  ratio: 'landscape' | 'portrait';
  /** 成片时长（秒） */
  duration: number;
  /** 时间码 入点 */
  inPoint: string;
  /** 我的角色 */
  role: { zh: string; en: string };
  /** 类型标签 */
  tags: string[];
  /** 素材时长 -> 成片时长 */
  footage: string;
  /** 手法 */
  method: { zh: string; en: string };
  /** 一句话说明 */
  summary: { zh: string; en: string };
  /** 详情页长文 */
  body: { zh: string[]; en: string[] };
  /** 视频文件前缀（public/media/<slug>-1080.mp4） */
  media: string;
  /** 是否有 hover sprite */
  sprite: boolean;
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0');

export const tc = (seconds: number, fps = 25): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const f = Math.floor((seconds % 1) * fps);
  return `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
};

/**
 * 作品数据
 *
 * 写作原则（重要）：
 * 这里只写**能确认的事实** —— 时长、素材量、成片比例、用了什么软件。
 * 不写具体技法细节（"第几幕用了什么剪辑手法"），因为面试官会追问，
 * 而技法描述如果与实际不符，第二个问题就会露馅。
 *
 * body 留空是允许的 —— 空着比编造安全。等作者自己补。
 */
export const works: Work[] = [
  {
    slug: 'ka',
    title: '《咔》',
    titleEn: 'KA',
    index: '01',
    ratio: 'landscape',
    duration: 444.6,
    inPoint: '00:00:00:00',
    outPoint: '00:07:24:15',
    role: { zh: '剪辑', en: 'Edit' },
    tags: ['剧情短片'],
    footage: '成片 7 分 24 秒',
    method: { zh: '', en: '' },
    summary: {
      zh: '一部 7 分 24 秒的剧情短片。',
      en: 'A 7-minute narrative short.',
    },
    body: { zh: [], en: [] },
    media: 'ka',
    sprite: true,
  },
  {
    slug: 'yijing',
    title: '山不在高',
    titleEn: 'ONE TAKE',
    index: '02',
    ratio: 'landscape',
    duration: 60.3,
    inPoint: '00:00:00:00',
    outPoint: '00:01:00:07',
    role: { zh: '剪辑', en: 'Edit' },
    tags: ['一镜到底'],
    footage: '成片 60 秒',
    method: { zh: '', en: '' },
    summary: {
      zh: '一条 60 秒的一镜到底短片。',
      en: 'A 60-second single-take short.',
    },
    body: { zh: [], en: [] },
    media: 'yijing',
    sprite: true,
  },
  {
    slug: 'linchuan',
    title: '梦回临川 · 四百年的对望',
    titleEn: 'LINCHUAN',
    index: '03',
    ratio: 'landscape',
    duration: 185.0,
    inPoint: '00:00:00:00',
    outPoint: '00:03:05:00',
    role: { zh: '剪辑 / AI 素材整合', en: 'Edit / AI Assets' },
    tags: ['宣传片', '实拍 + AI'],
    footage: '成片 3 分 05 秒',
    method: { zh: '', en: '' },
    summary: {
      zh: '实拍与 AI 生成素材混合的宣传片。',
      en: 'A promo mixing live action and AI-generated footage.',
    },
    body: { zh: [], en: [] },
    media: 'linchuan',
    sprite: true,
  },
  {
    slug: 'fenghuang',
    title: '《凤凰朝暮瞰古城》',
    titleEn: 'PHOENIX',
    index: '04',
    ratio: 'landscape',
    duration: 91.7,
    inPoint: '00:00:00:00',
    outPoint: '00:01:31:17',
    role: { zh: '航拍 / 剪辑', en: 'Aerial / Edit' },
    tags: ['航拍', '城市'],
    footage: '4K 60fps 航拍素材，成片 1 分 31 秒',
    method: { zh: '', en: '' },
    summary: {
      zh: '4K 航拍素材剪成的城市短片。',
      en: 'A city film cut from 4K aerial footage.',
    },
    body: { zh: [], en: [] },
    media: 'fenghuang',
    sprite: true,
  },
  {
    slug: 'miju',
    title: '迷局之歧路亡羊',
    titleEn: 'LABYRINTH',
    index: '05',
    ratio: 'landscape',
    duration: 435.9,
    inPoint: '00:00:00:00',
    outPoint: '00:07:15:22',
    role: { zh: '剪辑', en: 'Edit' },
    tags: ['剧情'],
    footage: '成片 7 分 16 秒',
    method: { zh: '', en: '' },
    summary: {
      zh: '一部 7 分 16 秒的剧情短片。',
      en: 'A 7-minute narrative short.',
    },
    body: { zh: [], en: [] },
    media: 'miju',
    sprite: true,
  },
  {
    slug: 'chiwei',
    title: '因为持久，爱才持久',
    titleEn: 'CHIWEI',
    index: '06',
    ratio: 'landscape',
    duration: 41.6,
    inPoint: '00:00:00:00',
    outPoint: '00:00:41:18',
    role: { zh: '剪辑', en: 'Edit' },
    tags: ['广告', 'AI'],
    footage: '成片 41 秒',
    method: { zh: '', en: '' },
    summary: {
      zh: '一支 41 秒的 AI 广告片。',
      en: 'A 41-second AI commercial.',
    },
    body: { zh: [], en: [] },
    media: 'chiwei',
    sprite: true,
  },
  {
    slug: 'bianzhong',
    title: '曾侯乙编钟 · 不是吊在木头上的',
    titleEn: 'BIANZHONG',
    index: '07',
    ratio: 'landscape',
    duration: 120.0,
    inPoint: '00:00:00:00',
    outPoint: '00:02:00:00',
    role: { zh: '剪辑 / 声音设计', en: 'Edit / Sound' },
    tags: ['毕设', '纪录片'],
    footage: '成片 2 分钟',
    method: { zh: '', en: '' },
    summary: {
      zh: '毕业设计，一部 2 分钟的纪录片。',
      en: 'Graduation project — a 2-minute documentary.',
    },
    body: { zh: [], en: [] },
    media: 'bianzhong',
    sprite: true,
  },
];

export const aeWorks = [
  { slug: 'ae-liuxing', title: '流星雨', titleEn: 'METEOR', duration: 30.0, desc: { zh: '粒子与光效', en: 'Particles & glow' } },
  { slug: 'ae-genzong', title: '跟踪', titleEn: 'TRACK', duration: 10.9, desc: { zh: '摄像机跟踪', en: 'Camera tracking' } },
  { slug: 'ae-wenzi', title: '文字消散', titleEn: 'DISSOLVE', duration: 30.0, desc: { zh: '文字动画', en: 'Type animation' } },
  { slug: 'ae-hecheng', title: '合成练习', titleEn: 'COMP', duration: 30.0, desc: { zh: '多图层合成', en: 'Multi-layer comp' } },
];

export const totalWorks = works.length;
