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
  /** 时间码 出点 */
  outPoint: string;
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
    role: { zh: '剪辑 / 声音设计', en: 'Edit / Sound' },
    tags: ['短片', '剧情'],
    footage: '约 4 小时素材 → 7 分 24 秒',
    method: { zh: '双线交叉剪辑，声音先于画面建立悬念', en: 'Parallel cutting, sound-led tension' },
    summary: {
      zh: '两个时间线在同一个空间里交错，观众先听见冲突，再看见冲突。',
      en: 'Two timelines cross in one room — you hear the conflict before you see it.',
    },
    body: {
      zh: [
        '这个项目最初的素材是散的：四条独立拍摄的支线，彼此没有明确的先后关系。剪之前我先把所有素材按「情绪强度」而不是「时间顺序」重新过了一遍，用一张手写卡片排出情绪曲线。',
        '关键决定是让声音提前进入。画面还在交代环境的时候，下一场的对白已经以低音量的方式渗进来，观众会先感到不安，再理解不安的来源。这个手法在第二幕重复了三次，每次提前的量递增。',
        '最难的部分是第三幕的交叉剪辑：两条线在同一空间相遇，但必须让观众分不清哪条是「现在」。我用了匹配剪辑（match cut）把两个不同时间的门把手接在一起，中间只隔了 4 帧黑场。',
      ],
      en: [
        'The footage started scattered — four independently shot storylines with no clear chronology. Before cutting, I re-sorted everything by emotional intensity rather than time, and mapped the curve on index cards.',
        'The key decision was letting sound arrive first. While the image is still establishing, the next scene\'s dialogue bleeds in at low volume — you feel unease before you understand it. I repeated this three times in act two, increasing the lead each time.',
        'The hardest part was the act-three cross-cut: two lines meeting in one space, while keeping the audience unsure which is "now". I joined two door handles from different times with a match cut, separated by only four frames of black.',
      ],
    },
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
    role: { zh: '导演 / 剪辑', en: 'Director / Edit' },
    tags: ['一镜到底', '实拍'],
    footage: '连续 8 分钟长镜头 → 60 秒',
    method: { zh: '单镜头内部节奏控制，靠走位与呼吸感切换重心', en: 'In-shot pacing, weight shifts via blocking' },
    summary: {
      zh: '一个镜头，一次呼吸。没有剪切点，所有节奏都在镜头内部完成。',
      en: 'One shot, one breath. No cuts — all pacing happens inside the frame.',
    },
    body: {
      zh: [
        '一镜到底的诱惑是炫技，陷阱也是炫技。我给自己定的规则是：镜头运动必须由画面里的事件驱动，而不是由「我想让它动」驱动。',
        '60 秒里只有三次明显的运镜动机：一次是人物转身，一次是一扇门被推开，一次是光线变化。其余时间镜头几乎是静止的，只做极缓慢的推近，让观众忘记摄影机的存在。',
        '后期上这个项目几乎没有「剪」的动作，但有大量的节奏微调：我逐帧检查了三次呼吸的起伏，把其中两处提前了 3 到 5 帧，让情绪的落点和音乐的换气口对齐。',
      ],
      en: [
        'The temptation of a one-take is showing off; so is the trap. My rule: camera movement must be driven by an event in the frame, not by my wanting it to move.',
        'In sixty seconds there are only three clear motivations for movement: a turn, a door opening, a shift in light. The rest of the time the camera is nearly still, pushing in almost imperceptibly until you forget it is there.',
        'In post there was almost no cutting, but a lot of rhythmic tuning: I checked three breath cycles frame by frame and pulled two of them forward by three to five frames to land on the music\'s inhale.',
      ],
    },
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
    role: { zh: '剪辑 / AI 生成素材整合', en: 'Edit / AI Asset Integration' },
    tags: ['宣传片', '实拍 + AI'],
    footage: '实拍 90 分钟 + AI 生成 200 条 → 3 分 05 秒',
    method: { zh: '实拍与 AI 素材的色调缝合，转场做「时间溶解」', en: 'Grading seam between live and AI, dissolve transitions' },
    summary: {
      zh: '实拍与 AI 生成的边界被刻意模糊——观众分不清哪里是四百年前，哪里是现在。',
      en: 'The seam between live action and AI is deliberately blurred — you cannot tell which century you are in.',
    },
    body: {
      zh: [
        '这是实拍与 AI 生成素材的混合项目。难点不在生成，而在「缝合」：AI 素材的质感、颗粒、镜头运动逻辑都和实拍不同，直接切会立刻出戏。',
        '我的做法是先给实拍素材做一次统一的降饱和和颗粒叠加，再给 AI 素材反向补偿——加轻微的运动模糊和手持抖动。两边都往中间靠，接点就消失了。',
        '转场上我用了「时间溶解」：不是两个画面叠化，而是让前一个画面的运动方向延续到后一个画面里，观众感知到的是时间的连续，而不是镜头的切换。',
      ],
      en: [
        'A hybrid of live action and AI-generated footage. The difficulty was not generation but stitching: AI material has different grain, texture and camera logic, so a hard cut immediately breaks the illusion.',
        'My approach was to desaturate and grain the live footage toward the middle, then compensate the AI footage in reverse — adding slight motion blur and handheld drift. Both sides move toward each other and the seam disappears.',
        'For transitions I used a "time dissolve": rather than cross-fading two images, the motion direction of the outgoing shot continues into the incoming one. You perceive continuity of time, not a cut.',
      ],
    },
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
    role: { zh: '航拍 / 剪辑 / 调色', en: 'Aerial / Edit / Grade' },
    tags: ['航拍', '城市'],
    footage: '4K 60fps 航拍素材 45 分钟 → 1 分 31 秒',
    method: { zh: '以光的变化为轴，晨昏两段对称结构', en: 'Light as axis, symmetric dawn-dusk structure' },
    summary: {
      zh: '从日出到日落，同一座城被光重新讲了两遍。',
      en: 'Sunrise to sunset — the same city told twice by light.',
    },
    body: {
      zh: [
        '航拍素材最大的问题是「每一帧都好看」，于是剪辑就失去了取舍的依据。我先按太阳高度角把所有素材分成六段，再用「对称」做结构：晨与昏、升与降、远与近。',
        '全片没有一次硬切，所有镜头之间都是缓慢的叠化或同方向运动接。这是刻意的——航拍的力量在于「连续地看」，硬切会打断那种俯瞰的沉浸。',
        '调色上压了高光的暖，抬了暗部的青，让晨昏两段在色温上形成呼应而不是重复。',
      ],
      en: [
        'The problem with aerial footage is that every frame looks good, which removes the basis for selection. I sorted all footage into six bands by solar elevation, then structured by symmetry: dawn and dusk, rise and fall, far and near.',
        'There is not a single hard cut — every join is a slow dissolve or a continuous movement in the same direction. That is deliberate: the power of aerial work is continuous looking, and a cut breaks the immersion.',
        'In the grade I pulled warmth out of the highlights and lifted cyan in the shadows, so the dawn and dusk halves echo rather than repeat each other.',
      ],
    },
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
    role: { zh: '剪辑 / 叙事结构', en: 'Edit / Structure' },
    tags: ['剧情', '作业'],
    footage: '约 3 小时素材 → 7 分 16 秒',
    method: { zh: '非线性叙事，靠重复镜头的微小差异制造怀疑', en: 'Non-linear, doubt built through micro-variation' },
    summary: {
      zh: '同一个场景出现三次，每次只差一个细节。观众会开始怀疑自己的记忆。',
      en: 'The same scene, three times, each differing by one detail — you start doubting your own memory.',
    },
    body: {
      zh: [
        '这是一个关于「记忆不可靠」的故事，结构上必须让观众和主角一样困惑，但又不能真的看不懂。我用了「重复—微差」的手法：同一个场景拍三次，每次只改一个道具的位置或一句台词。',
        '剪辑上的关键是把三次重复放在不同的叙事位置：第一次当作正常场景，第二次当作闪回，第三次当作真相。观众在第三次才意识到前两次的差异。',
        '这个项目让我学到的最重要一件事是：观众的耐心是有限的，非线性的代价必须用情绪回报来偿还。所以每次结构跳跃之后，我都给了一个明确的情绪落点。',
      ],
      en: [
        'A story about unreliable memory. Structurally the audience has to be as confused as the protagonist without ever being lost. I used repetition with micro-variation: the same scene shot three times, changing one prop position or one line each time.',
        'The editing key was placing the three repetitions at different narrative positions: the first as a normal scene, the second as a flashback, the third as the truth. Only on the third does the audience notice the earlier differences.',
        'The most important lesson: audience patience is finite, and non-linearity must be repaid with emotional payoff. After every structural jump I placed a clear emotional landing.',
      ],
    },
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
    role: { zh: '剪辑 / AI 广告', en: 'Edit / AI Commercial' },
    tags: ['广告', 'AI'],
    footage: 'AI 生成 120 条 → 41 秒',
    method: { zh: 'AI 素材的情绪排序，靠节奏而非连贯性成立', en: 'Emotional sequencing over continuity' },
    summary: {
      zh: '41 秒，没有一句台词，全靠画面节奏说清一个产品承诺。',
      en: 'Forty-one seconds, no dialogue — the promise is carried entirely by rhythm.',
    },
    body: {
      zh: [
        'AI 广告的天然缺陷是「镜头之间不连续」：每一段都是独立生成的，人物、光线、场景都可能对不上。硬要讲连贯的故事会失败。',
        '我的解法是放弃连贯性，改用「情绪递进」：把 120 条生成素材按情绪强度排序，从「疏离」到「靠近」到「相守」，用统一的色调和一致的节奏把它们串起来。观众感受到的是情绪曲线，而不是逻辑链条。',
        '声音上用了极简的钢琴单音，每个音符落在一次画面切换上，让 41 秒有明确的呼吸。',
      ],
      en: [
        'The natural weakness of AI advertising is discontinuity: each shot is generated independently, so characters, light and setting may not match. Forcing a coherent story will fail.',
        'My solution was to abandon continuity for emotional progression: sort the 120 generated clips by emotional intensity, from distance to approach to staying, and thread them with a unified grade and a consistent rhythm. The audience feels a curve, not a logic chain.',
        'The sound is a single-note piano, each note landing on a cut, giving the forty-one seconds a clear breath.',
      ],
    },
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
    role: { zh: '剪辑 / 声音设计 / 毕设', en: 'Edit / Sound / Thesis' },
    tags: ['毕设', '纪录片', '声音'],
    footage: '4K 素材 + 音频工程 → 2 分 00 秒',
    method: { zh: '以声音为叙事主线，画面服从听觉节奏', en: 'Sound-led narrative, image follows the ear' },
    summary: {
      zh: '一件文物的重量，不在它有多重，而在它发出的声音有多长。',
      en: 'The weight of an artifact is not its mass, but how long its sound lasts.',
    },
    body: {
      zh: [
        '这是我的毕业设计。选题最初是「编钟为什么不是吊在木头上的」，但剪的过程中我发现，真正打动人的不是答案，而是声音本身。',
        '所以我推翻了自己最初的线性结构，改成以「声音的衰减」为轴：从敲击的瞬间开始，跟着余音的长度走，画面在余音里慢慢展开。观众听到的是时间，看到的是器物。',
        '声音设计上做了三层：原始的敲击声、放大的低频共鸣、以及一层几乎听不见的环境底噪。三层叠在一起，让两分钟有「空间感」而不只是「声音大」。',
      ],
      en: [
        'This is my graduation project. The topic started as "why are the bells not hung on wood", but while cutting I realised the answer was not what moved people — the sound was.',
        'So I overturned my original linear structure and rebuilt it around decay: starting at the moment of the strike, following the length of the resonance, letting the image unfold inside the tail. You hear time and see the object.',
        'The sound design has three layers: the original strike, an amplified low-frequency body, and an almost inaudible room tone. Together they give two minutes a sense of space rather than just volume.',
      ],
    },
    media: 'bianzhong',
    sprite: true,
  },
];

export const aeWorks = [
  { slug: 'ae-liuxing', title: '流星雨', titleEn: 'METEOR', duration: 30.0, desc: { zh: '粒子系统 + 光晕合成', en: 'Particle system + glow comp' } },
  { slug: 'ae-genzong', title: '跟踪', titleEn: 'TRACK', duration: 10.9, desc: { zh: '3D 摄像机反求 + 平面跟踪', en: '3D camera solve + planar track' } },
  { slug: 'ae-wenzi', title: '文字消散', titleEn: 'DISSOLVE', duration: 30.0, desc: { zh: '文字破碎与粒子消散', en: 'Type fracture and particle decay' } },
  { slug: 'ae-hecheng', title: '合成练习', titleEn: 'COMP', duration: 30.0, desc: { zh: '多图层合成与光效', en: 'Multi-layer comp and light fx' } },
];


export const totalWorks = works.length;
