/**
 * Types, labels and small helpers shared by server and client components.
 * Kept free of the JSON import so the client bundle does not pull the registry twice.
 */

export type RepoRelease = {
  tag: string | null;
  name: string | null;
  publishedAt: string | null;
  url: string | null;
  downloadUrl: string | null;
  downloadName: string | null;
  downloadSize: number | null;
};

export type RepoShot = {
  src: string;
  alt?: string;
  caption?: string;
  portrait?: boolean;
};

export type RepoTier = "flagship" | "active" | "lab" | "archive";

export type RepoEntry = {
  name: string;
  displayName: string;
  url: string;
  description: string;
  descriptionOriginal: string | null;
  language: string | null;
  stars: number;
  forks: number;
  license: string | null;
  homepage: string | null;
  topics: string[];
  createdAt: string;
  pushedAt: string;
  archived: boolean;
  fork: boolean;
  category: string;
  tier: RepoTier;
  order: number | null;
  platform: string | null;
  shots: RepoShot[];
  problem: string | null;
  approach: string | null;
  latestRelease: RepoRelease | null;
  releases: RepoRelease[];
  isNew: boolean;
};

export type Registry = {
  generatedAt: string;
  user: { login: string; name: string; bio: string; followers: number; createdAt: string };
  totals: { repos: number; stars: number; followers: number; flagship: number; skills: number; shipping: number };
  topRepo: { name: string; stars: number };
  repos: RepoEntry[];
};

export type CategoryKey = "all" | "desktop" | "android" | "web" | "skills" | "lab";

export const CATEGORIES: { key: CategoryKey; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "desktop", label: "桌面应用" },
  { key: "android", label: "Android" },
  { key: "web", label: "Web" },
  { key: "skills", label: "Skills" },
  { key: "lab", label: "实验" },
];

export const TIER_LABEL: Record<RepoTier, string> = {
  flagship: "旗舰",
  active: "在研",
  lab: "实验",
  archive: "归档",
};

export const CATEGORY_LABEL: Record<string, string> = {
  desktop: "桌面应用",
  android: "Android",
  web: "Web",
  skills: "Skills",
  lab: "实验",
};

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178C6",
  JavaScript: "#E3C43A",
  "C#": "#178600",
  Java: "#B07219",
  Python: "#3572A5",
  Rust: "#CE6E3C",
  "C++": "#F34B7D",
  C: "#8C8C8C",
  Go: "#00ADD8",
  Vue: "#41B883",
  HTML: "#E34C26",
  CSS: "#563D7C",
  Markdown: "#6B7F99",
};

export function langColor(lang: string | null): string {
  return (lang && LANGUAGE_COLORS[lang]) || "#94A3B8";
}

export function repoHref(repo: Pick<RepoEntry, "name">): string {
  return `/r/${encodeURIComponent(repo.name)}`;
}

/** Format an ISO timestamp in Asia/Shanghai, independent of the runtime timezone. */
function shanghai(iso: string | null | undefined): string {
  if (!iso) return "";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "";
  return new Date(t + 8 * 3600 * 1000).toISOString();
}

/** 2026-12-16 */
export function fmtDate(iso: string | null | undefined): string {
  return shanghai(iso).slice(0, 10);
}

/** 12-16 */
export function fmtShort(iso: string | null | undefined): string {
  return shanghai(iso).slice(5, 10);
}

/** 2026-12-21 23:53 */
export function fmtDateTime(iso: string | null | undefined): string {
  const s = shanghai(iso);
  if (!s) return "";
  return `${s.slice(0, 10)} ${s.slice(11, 16)}`;
}

export function fmtSize(bytes: number | null | undefined): string {
  if (!bytes) return "";
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

/** Latest release per repo, newest first. */
export function latestReleases(data: Registry, limit = 3): RepoEntry[] {
  return data.repos
    .filter((r) => r.latestRelease?.publishedAt)
    .sort(
      (a, b) =>
        new Date(b.latestRelease!.publishedAt!).getTime() - new Date(a.latestRelease!.publishedAt!).getTime(),
    )
    .slice(0, limit);
}