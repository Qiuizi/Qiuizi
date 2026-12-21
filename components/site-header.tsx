import Link from "next/link";
import { fmtShort } from "@/lib/registry-shared";

type Props = {
  synced: string;
  active?: "overview" | "repos" | "releases" | "skills";
};

export function SiteHeader({ synced, active }: Props) {
  const cls = (key: Props["active"]) => (active === key ? "on" : undefined);
  return (
    <header className="hdr">
      <div className="hdr-in">
        <Link href="/" className="hdr-brand" aria-label="Qiuizi Registry 首页">
          <span className="hdr-logo" aria-hidden="true">
            Q
          </span>
          <span className="hdr-name">QIUZI · REGISTRY</span>
        </Link>
        <nav className="hdr-nav" aria-label="主导航">
          <Link href="/" className={cls("overview")}>
            概览
          </Link>
          <Link href="/#repos" className={cls("repos")}>
            仓库
          </Link>
          <Link href="/#releases" className={cls("releases")}>
            发布
          </Link>
          <Link href="/#skills" className={cls("skills")}>
            Skills
          </Link>
        </nav>
        <div className="hdr-right">
          <span className="sync" title="registry.json 由 sync-registry 从 GitHub API 生成">
            <i aria-hidden="true" />
            synced {fmtShort(synced)}
          </span>
          <a className="ghbtn" href="https://github.com/Qiuizi" target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        </div>
      </div>
    </header>
  );
}