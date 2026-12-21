import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="ftr mono">
      <span>数据来自 GitHub API · 每日 00:00 自动同步 · 所有数字均为实测值</span>
      <span className="ftr-links">
        <a href={`${site.repo}#readme`} target="_blank" rel="noreferrer">
          README ↗
        </a>
        <a href={`${site.github}?tab=repositories`} target="_blank" rel="noreferrer">
          全部仓库 ↗
        </a>
      </span>
    </footer>
  );
}