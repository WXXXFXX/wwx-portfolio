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
  /**
   * 成片真实帧率（ffprobe 实测值）。
   *
   * 为什么必须有这个字段：原来 tc() 写死 fps = 25，但本站 7 部片的实际帧率是
   * 59.94 / 60 / 30 三种（实测见各条目的 fps）。用 25fps 算出来的「帧号」
   * 是错的 —— 例如《咔》7 分 24 秒处真实帧号是 :37，页面却显示 :15。
   * 时间码的帧位在影视语境里是可被追问的技术细节，写错就是专业硬伤。
   */
  fps: number;
  /**
   * 成片分辨率标注（详情页「画幅」一行显示）。
   *
   * 原来详情页把这行写死成 "16:9 · 1920×1080"，7 部片共用同一串字符。
   * 但《山不在高》的实际文件是 1920×1078（像素比 259259:259200 ≈ 1.0002，
   * display_aspect_ratio 481:270 = 1.7815，不是 16:9）—— 标注和事实不符。
   * 该文件已重编码为 1920×1080 / SAR 1:1，但把这个值做成字段而不是写死，
   * 以后换片时标注会跟着数据走，不会再出现「页面说 1080、文件是 1078」。
   */
  resolution: string;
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

/**
 * 时间码格式化（HH:MM:SS:FF）。
 *
 * fps 必须由调用方传入真实帧率 —— 不要给默认值。原来这里默认 25，
 * 结果全站 7 部片（59.94/60/30fps）都被按 25fps 算帧号，帧位全错。
 * 去掉默认值后，漏传会直接编译报错，而不是静默算错。
 */
export const tc = (seconds: number, fps: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  // 用 round 而不是 floor：59.94fps 这类非整数帧率下，浮点误差会让
  // 本该是 :29 的帧被 floor 成 :28。
  const f = Math.min(Math.round((seconds % 1) * fps), Math.ceil(fps) - 1);
  return `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
};

/**
 * 人类可读时长（用于「作品卡 / AE 卡」这种只需要「多长」的场景）。
 *
 * 时间码是给剪辑台看的技术格式，访客看到 00:07:24:15 只会读成「7 分 24 秒」，
 * 后面的 :15 反而让人困惑「这是什么」。所以非技术场景一律用这个格式。
 */
export const humanDuration = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  if (m === 0) return `${s} 秒`;
  if (s === 0) return `${m} 分`;
  return `${m} 分 ${s} 秒`;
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
    duration: 444.610833,
    fps: 60000 / 1001,
    resolution: '16:9 · 1920×1080',
    inPoint: '00:00:00:00',
    outPoint: '00:07:24:37',
    role: { zh: '剪辑', en: 'Edit' },
    tags: ['剧情短片'],
    footage: '成片 7 分 25 秒',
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
    duration: 60.348,
    fps: 60,
    resolution: '16:9 · 1920×1080',
    inPoint: '00:00:00:00',
    outPoint: '00:01:00:21',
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
    duration: 185.016958,
    fps: 60,
    resolution: '16:9 · 1920×1080',
    inPoint: '00:00:00:00',
    outPoint: '00:03:05:01',
    role: { zh: '剪辑 / AI 素材整合', en: 'Edit / AI Assets' },
    tags: ['宣传片', '实拍 + AI'],
    footage: '成片 3 分 5 秒',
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
    duration: 91.672021,
    fps: 60,
    resolution: '16:9 · 1920×1080',
    inPoint: '00:00:00:00',
    outPoint: '00:01:31:40',
    role: { zh: '航拍 / 剪辑', en: 'Aerial / Edit' },
    tags: ['航拍', '城市'],
    footage: '4K 60fps 航拍素材，成片 1 分 32 秒',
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
    duration: 435.861771,
    fps: 30,
    resolution: '16:9 · 1920×1080',
    inPoint: '00:00:00:00',
    outPoint: '00:07:15:26',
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
    duration: 41.566708,
    fps: 30,
    resolution: '16:9 · 1920×1080',
    inPoint: '00:00:00:00',
    outPoint: '00:00:41:17',
    role: { zh: '剪辑', en: 'Edit' },
    tags: ['广告', 'AI'],
    footage: '成片 42 秒',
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
    duration: 120,
    fps: 30,
    resolution: '16:9 · 1920×1080',
    inPoint: '00:00:00:00',
    outPoint: '00:02:00:00',
    role: { zh: 'AI 视频生成 / 剪辑', en: 'AI Video / Edit' },
    tags: ['毕设', 'AI 生成'],
    footage: '2 分钟，代码生成',
    method: { zh: '用代码驱动 AI 生成画面，再剪辑成片', en: 'Code-driven AI generation, then edited' },
    summary: {
      zh: '毕业设计。用代码生成 AI 视频，剪成 2 分钟。',
      en: 'Graduation project — AI video generated by code, edited to 2 minutes.',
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