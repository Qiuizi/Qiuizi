import type { ReleaseRepo } from "@/lib/releases";

export type ProjectId = "qisland" | "course" | "deepunpack" | "lightskip" | "xiangqi";
export type WinId = "welcome" | "about" | "finder" | ProjectId;
export type IslandMode = "focus" | "media" | "alert";
export type Geom = { x: number; y: number; w: number; h: number };

export const windowOrder: WinId[] = ["qisland", "course", "deepunpack", "lightskip", "xiangqi", "finder", "about", "welcome"];

export const flagshipOrder: ProjectId[] = ["qisland", "course", "deepunpack", "lightskip"];

export const launcherOrder: Exclude<WinId, "welcome">[] = ["qisland", "course", "deepunpack", "lightskip", "xiangqi", "about", "finder"];

export const homeLayout: Record<WinId, Geom> = {
  welcome: { x: 44, y: 82, w: 564, h: 526 },
  qisland: { x: 632, y: 82, w: 580, h: 536 },
  course: { x: 140, y: 90, w: 584, h: 520 },
  deepunpack: { x: 248, y: 102, w: 584, h: 516 },
  lightskip: { x: 356, y: 86, w: 548, h: 548 },
  xiangqi: { x: 528, y: 76, w: 528, h: 644 },
  about: { x: 204, y: 112, w: 516, h: 468 },
  finder: { x: 312, y: 104, w: 536, h: 528 },
};

export function islandText(mode: IslandMode, tag: string | null) {
  if (mode === "media") return { title: "Qisland · 正在播放 Nocturne", value: "▶ 02:14" };
  if (mode === "alert") return { title: "Qisland 轻提醒 · 窗口可拖拽与缩放", value: "LIVE" };
  return { title: `${tag ? `Qisland ${tag}` : "Qisland"} · 专注计时`, value: "25:00" };
}

export const courseNotes = {
  1: "① 自动提取本讲核心定义、公式推导与易错点，告别机械抄写 PPT。",
  2: "② 自动标出与前序章节的概念关联，把零散单讲织成课程图谱。",
  3: "③ 基于本讲课件与录音上下文随时追问 AI，直接生成自测题。",
} as const;

export type ProjectShot = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  portrait?: boolean;
};

export type Project = {
  id: ProjectId;
  name: string;
  title: string;
  tagline: string;
  platform: string;
  badge: string;
  mark: string;
  gradient: string;
  shortcut?: string;
  repo: ReleaseRepo | null;
  github: string;
  website?: string;
  blurb: string;
  problem: string;
  approach: string;
  stack: string[];
  shots: ProjectShot[];
  demoHint: string;
  keywords: string;
};

export const projects: Project[] = [
  {
    id: "qisland",
    name: "Qisland",
    title: "Qisland — Windows 灵动岛",
    tagline: "Windows 顶部灵动岛",
    platform: "Windows",
    badge: "C# · WPF",
    mark: "Q",
    gradient: "linear-gradient(145deg,#0EA5E9,#2563EB)",
    shortcut: "1",
    repo: "Qisland",
    github: "https://github.com/Qiuizi/Qisland",
    website: "https://qiuizi.github.io/Qisland/",
    blurb: "把灵动岛带到 Windows 桌面顶部边缘：媒体播放、专注计时与轻提醒顺手停靠，不抢焦点、不弹窗。",
    problem: "媒体、专注计时和轻提醒在 Windows 上各自弹窗，容易把正在使用的窗口抢到后面。",
    approach: "在屏幕顶部放一颗不抢焦点的胶囊，把播放、计时、AI 审批和轻提醒收进同一处。下面的按钮会直接切换这颗胶囊的形态。",
    stack: ["C#", "WPF", ".NET 8"],
    shots: [
      {
        src: "/shots/qisland-lyrics.png",
        width: 1016,
        height: 614,
        alt: "Qisland 音乐卡片与逐字歌词界面",
        caption: "封面取色音乐卡片 · 逐字歌词",
      },
      {
        src: "/shots/qisland-codex.png",
        width: 1016,
        height: 734,
        alt: "Qisland Codex 审批与 AI 用量界面",
        caption: "AI 命令行审批 · 用量提醒",
      },
    ],
    demoHint: "切换专注、媒体与提醒",
    keywords: "qisland 灵动岛 专注 计时 媒体 windows",
  },
  {
    id: "course",
    name: "CourseDesk",
    title: "CourseDesk — 双平台课程工作台",
    tagline: "双平台课程台",
    platform: "Windows",
    badge: "TypeScript · Electron",
    mark: "C",
    gradient: "linear-gradient(145deg,#10B981,#047857)",
    shortcut: "2",
    repo: "CourseDesk",
    github: "https://github.com/Qiuizi/CourseDesk",
    website: "https://qiuizi.github.io/CourseDesk/",
    blurb: "本地优先的双平台课程工作台，统一查看在课、随堂题、签到与作业，支持普通 / 开发者双界面。",
    problem: "在课、随堂题、签到和作业分散在不同入口，课件与录音也不容易回到同一门课。",
    approach: "用本地优先的桌面工作台把这些入口收到一处，并保留普通 / 开发者双界面与接口变更检测。演示可以把一讲整理成要点、前序关联和追问。",
    stack: ["TypeScript", "Electron"],
    shots: [
      {
        src: "/shots/coursedesk-overview.jpg",
        width: 1500,
        height: 959,
        alt: "CourseDesk 普通模式今日总览界面",
        caption: "普通模式总览 · 课堂与任务一屏查看",
      },
    ],
    demoHint: "三层课程笔记",
    keywords: "coursedesk courseworkspace 课程 笔记 作业 签到",
  },
  {
    id: "deepunpack",
    name: "DeepUnpack",
    title: "DeepUnpack（解到底）",
    tagline: "递归拆包清垃圾",
    platform: "Windows",
    badge: "Tauri · Rust",
    mark: "D",
    gradient: "linear-gradient(145deg,#F59E0B,#D97706)",
    shortcut: "3",
    repo: "DeepUnpack",
    github: "https://github.com/Qiuizi/DeepUnpack",
    website: "https://deepunpack.vercel.app/",
    blurb: "多层嵌套与加密压缩包一键递归解压、自动展平目录，并做文件筛选预览与批量整理重命名。",
    problem: "压缩包里再套压缩包，再夹着 __MACOSX 和 .DS_Store，文件只能一层层手工拆开。",
    approach: "递归解压到底、自动识别伪装后缀并试探密码、展平目录清掉垃圾，再留下筛选预览和批量重命名。演示会把一套三层套娃拆开展平。",
    stack: ["Tauri", "Rust", "React"],
    shots: [
      {
        src: "/shots/deepunpack-hero.png",
        width: 2480,
        height: 1640,
        alt: "DeepUnpack 暗色队列与多层解压界面",
        caption: "拖入队列 · 嵌套压缩包逐层解到底",
      },
    ],
    demoHint: "一键解到底",
    keywords: "deepunpack 解到底 解压 压缩包 zip",
  },
  {
    id: "lightskip",
    name: "LightSkip",
    title: "轻跳 · LightSkip",
    tagline: "纯本地跳开屏",
    platform: "Android",
    badge: "Android · Java",
    mark: "L",
    gradient: "linear-gradient(145deg,#A78BFA,#6D28D9)",
    shortcut: "4",
    repo: "LightSkip",
    github: "https://github.com/Qiuizi/LightSkip",
    website: "https://qiuizi.github.io/LightSkip/",
    blurb: "无第三方依赖的轻量 Android 开屏广告自动跳过工具，日常跳开屏完全离线，默认白名单生效，内置 25 套规则。",
    problem: "开屏广告挡在应用前面，而不少跳过工具过度索取权限或自带第三方 SDK，让人不敢长期开启后台。",
    approach: "无障碍跳开屏完全离线判断，仅在检查更新或手动同步规则时联网；默认只在白名单里生效，并附上本地录制与国产 ROM 保活指引。",
    stack: ["Java", "Android SDK"],
    shots: [
      {
        src: "/shots/lightskip-home.png",
        width: 600,
        height: 1275,
        alt: "轻跳 LightSkip Android 首页状态与向导",
        caption: "首页总览 · 权限向导",
        portrait: true,
      },
      {
        src: "/shots/lightskip-scope.png",
        width: 600,
        height: 1275,
        alt: "轻跳 LightSkip 生效范围与白名单设置",
        caption: "默认白名单 · 25 套规则",
        portrait: true,
      },
    ],
    demoHint: "开屏跳过计时",
    keywords: "lightskip 轻跳 开屏 广告 android",
  },
  {
    id: "xiangqi",
    name: "CEL",
    title: "CEL · Chess Engine Lab",
    tagline: "四棋种对弈分析",
    platform: "Windows / Web",
    badge: "TypeScript · Tauri",
    mark: "象",
    gradient: "linear-gradient(145deg,#F43F5E,#BE123C)",
    repo: "CEL",
    github: "https://github.com/Qiuizi/CEL",
    website: "https://qiuizi.github.io/CEL/",
    blurb: "中国象棋、国际象棋、五子棋和围棋的对弈与分析工作台。这里是中国象棋演示，完整四棋种可在线试玩。",
    problem: "练习不同棋种时，不必在多个工具间切换。",
    approach: "网页提供内置对弈与分析，国际象棋支持 Stockfish。桌面端可分别接入 Pikafish、Stockfish、Rapfi 与 KataGo。",
    stack: ["Vue", "TypeScript", "Tauri", "Rust"],
    shots: [
      {
        src: "/shots/cel-studio.png",
        width: 1280,
        height: 860,
        alt: "CEL 桌面端中国象棋对弈与 Pikafish 局势分析界面",
        caption: "桌面工作台 · Pikafish 局势曲线与复盘",
      },
    ],
    demoHint: "可对弈棋盘",
    keywords: "cel chess engine lab xiangqistudio 中国象棋 国际象棋 五子棋 围棋 pikafish stockfish rapfi katago",
  },
];

export const projectById: Record<ProjectId, Project> = {
  qisland: projects[0],
  course: projects[1],
  deepunpack: projects[2],
  lightskip: projects[3],
  xiangqi: projects[4],
};

export function isProjectId(id: WinId): id is ProjectId {
  return id in projectById;
}

export const windowChrome: Record<WinId, { appName: string; title: string; badge: string }> = {
  welcome: { appName: "Qiuizi OS", title: "欢迎来到 Qiuizi OS", badge: "桌面" },
  about: { appName: "关于 Qiuizi", title: "关于 Qiuizi", badge: "Qiuizi" },
  finder: { appName: "Finder", title: "Finder — 更多作品", badge: "作品" },
  qisland: { appName: "Qisland", title: projectById.qisland.title, badge: projectById.qisland.badge },
  course: { appName: "CourseDesk", title: projectById.course.title, badge: projectById.course.badge },
  deepunpack: { appName: "DeepUnpack", title: projectById.deepunpack.title, badge: projectById.deepunpack.badge },
  lightskip: { appName: "LightSkip", title: projectById.lightskip.title, badge: projectById.lightskip.badge },
  xiangqi: { appName: "CEL", title: projectById.xiangqi.title, badge: projectById.xiangqi.badge },
};

export const iconStyle: Record<Exclude<WinId, "welcome">, { label: string; mark: string; gradient: string; shortcut?: string }> = {
  qisland: { label: "Qisland", mark: "Q", gradient: projectById.qisland.gradient, shortcut: "1" },
  course: { label: "CourseDesk", mark: "C", gradient: projectById.course.gradient, shortcut: "2" },
  deepunpack: { label: "DeepUnpack", mark: "D", gradient: projectById.deepunpack.gradient, shortcut: "3" },
  lightskip: { label: "LightSkip", mark: "L", gradient: projectById.lightskip.gradient, shortcut: "4" },
  xiangqi: { label: "CEL", mark: "象", gradient: projectById.xiangqi.gradient },
  about: { label: "关于", mark: "i", gradient: "linear-gradient(145deg,#94A3B8,#334155)" },
  finder: { label: "更多", mark: "+", gradient: "linear-gradient(145deg,#6366F1,#4338CA)" },
};

export const dockItems: Exclude<WinId, "welcome" | "about">[] = ["qisland", "course", "deepunpack", "lightskip", "xiangqi", "finder"];

export type FinderItem = {
  name: string;
  detail: string;
  href: string;
  action: string;
  liveUrl?: string;
  liveLabel?: string;
  releaseRepo?: ReleaseRepo;
  keywords: string;
};

export const finderItems: FinderItem[] = [
  {
    name: "info-station",
    detail: "本地优先的 Windows 桌面信息监控站",
    href: "https://github.com/Qiuizi/info-station",
    action: "源码 ↗",
    releaseRepo: "info-station",
    keywords: "info-station 信息 监控",
  },
  {
    name: "fate",
    detail: "传统命理文化排盘与辅助解读工具（Web + Electron）",
    href: "https://github.com/Qiuizi/fate",
    action: "源码 ↗",
    liveUrl: "https://qiuizi.github.io/fate/",
    liveLabel: "体验 ↗",
    keywords: "fate 排盘 八字 紫微",
  },
  {
    name: "ultimate-tic-tac-toe",
    detail: "九宫嵌套策略棋类——原生 JavaScript 终极井字棋",
    href: "https://github.com/Qiuizi/ultimate-tic-tac-toe",
    action: "源码 ↗",
    liveUrl: "https://qiuizi.github.io/ultimate-tic-tac-toe/",
    liveLabel: "试玩 ↗",
    keywords: "井字棋 tic-tac-toe",
  },
  {
    name: "CloudFitness",
    detail: "独立域名轻量健身记录与训练应用",
    href: "https://app.cloudfitness.top",
    action: "打开 ↗",
    keywords: "cloudfitness 健身",
  },
  {
    name: "tank-battle-tui",
    detail: "基于 C++17 / CMake / FTXUI 的终端坦克大战",
    href: "https://github.com/Qiuizi/tank-battle-tui",
    action: "源码 ↗",
    keywords: "tank battle tui c++ ftxui 终端 游戏",
  },
  {
    name: "GitHub @Qiuizi",
    detail: "全部开源仓库与发布包主页",
    href: "https://github.com/Qiuizi",
    action: "主页 ↗",
    keywords: "github qiuizi",
  },
];
