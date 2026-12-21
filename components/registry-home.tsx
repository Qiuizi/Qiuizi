"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { CategoryKey, Registry, RepoEntry } from "@/lib/registry-shared";
import { CATEGORIES, fmtShort, langColor, latestReleases, repoHref } from "@/lib/registry-shared";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

type SortKey = "default" | "updated" | "stars" | "name";

const SORTERS: Record<SortKey, (a: RepoEntry, b: RepoEntry) => number> = {
  default: () => 0,
  updated: (a, b) => new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime(),
  stars: (a, b) => b.stars - a.stars || new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime(),
  name: (a, b) => a.displayName.localeCompare(b.displayName, "en", { sensitivity: "base" }),
};

export function RegistryHome({ data }: { data: Registry }) {
  const [category, setCategory] = useState<CategoryKey>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("default");

  const t = data.totals;
  const sinceYear = new Date(data.user.createdAt).getFullYear();
  const flagship = data.repos.filter((r) => r.tier === "flagship");
  const shippingNames = flagship.map((r) => r.displayName);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: data.repos.length };
    for (const r of data.repos) c[r.category] = (c[r.category] ?? 0) + 1;
    return c;
  }, [data.repos]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = data.repos.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (!q) return true;
      const hay = [
        r.displayName,
        r.name,
        r.description,
        r.platform ?? "",
        r.language ?? "",
        r.latestRelease?.tag ?? "",
        ...r.topics,
      ]
        .join(" ")
        .toLowerCase();
      return q.split(/\s+/).every((word) => hay.includes(word));
    });
    // Array.prototype.sort is stable, so "default" keeps the server-side tier order.
    return [...list].sort(SORTERS[sort]);
  }, [data.repos, category, query, sort]);

  const releases = useMemo(() => latestReleases(data, 3), [data]);
  const skills = useMemo(() => data.repos.filter((r) => r.category === "skills"), [data.repos]);
  const filtering = category !== "all" || query.trim() !== "";

  return (
    <>
      <SiteHeader synced={data.generatedAt} active={filtering ? "repos" : "overview"} />
      <main className="wrap">
        <section className="hero" aria-label="概览">
          <div className="term">
            <div className="tbar">
              <i />
              <i />
              <i />
              <span className="tt mono">zsh — qiuizi@registry</span>
            </div>
            <div className="tbody mono">
              <div className="tl">
                <span className="p">$</span> <span className="w">whoami</span>
              </div>
              <div className="tl">
                <span className="k">Qiuizi</span> <span className="c">—</span> indie developer building local-first
                desktop &amp; Android tools.
              </div>
              <div className="tl gap">
                <span className="p">$</span> <span className="w">qiuizi</span> --stats
              </div>
              <div className="tl">
                <span className="g">repos {t.repos}</span> <span className="c">·</span>{" "}
                <span className="g">stars {t.stars}</span> <span className="c">·</span>{" "}
                <span className="g">followers {t.followers}</span> <span className="c">·</span>{" "}
                <span className="g">flagship {t.flagship}</span> <span className="c">·</span>{" "}
                <span className="g">skills {t.skills}</span>
              </div>
              <div className="tl gap">
                <span className="p">$</span> <span className="w">ls</span> --shipping
              </div>
              <div className="tl">
                <a className="b" href="#repos">
                  {shippingNames.join("  ")}
                </a>
              </div>
            </div>
          </div>

          <div className="stats">
            <div className="stat">
              <div className="lb">PUBLIC REPOS</div>
              <div className="num">{t.repos}</div>
              <div className="sub">桌面 · Android · Web · Skills</div>
            </div>
            <div className="stat">
              <div className="lb">STARS</div>
              <div className="num">{t.stars}</div>
              <div className="sub">
                最高 {data.topRepo.name} ★ {data.topRepo.stars}
              </div>
            </div>
            <div className="stat">
              <div className="lb">FOLLOWERS</div>
              <div className="num">{t.followers}</div>
              <div className="sub">GitHub · {sinceYear} 至今</div>
            </div>
            <div className="stat">
              <div className="lb">FLAGSHIP</div>
              <div className="num">{t.flagship}</div>
              <div className="sub">均有 Release 与官网</div>
            </div>
          </div>
        </section>

        <div className="filters" role="search">
          <div className="chips" role="tablist" aria-label="按分类筛选">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                role="tab"
                aria-selected={category === c.key}
                className={`chip${category === c.key ? " on" : ""}`}
                onClick={() => setCategory(c.key)}
              >
                {c.label} <span className="n">{counts[c.key] ?? 0}</span>
              </button>
            ))}
          </div>
          <div className="tools">
            <label className="search">
              <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
                <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <line x1="10.4" y1="10.4" x2="14" y2="14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索仓库 / 描述…"
                aria-label="搜索仓库"
                spellCheck={false}
              />
            </label>
            <label className="sortwrap">
              <span className="sortlb">排序</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="排序方式">
                <option value="default">默认</option>
                <option value="updated">最近更新</option>
                <option value="stars">Star 最多</option>
                <option value="name">名称 A–Z</option>
              </select>
              <span className="caret" aria-hidden="true">
                ▾
              </span>
            </label>
          </div>
        </div>

        <section className="table" id="repos" aria-label="仓库列表">
          <div className="trow head" aria-hidden="true">
            <span>REPOSITORY</span>
            <span>DESCRIPTION</span>
            <span>LANGUAGE</span>
            <span>STARS</span>
            <span>LATEST</span>
            <span className="up">UPDATED</span>
          </div>
          {rows.map((r) => (
            <Link key={r.name} className="trow" href={repoHref(r)} aria-label={`${r.displayName} — ${r.description}`}>
              <span className="rn">
                {r.displayName}
                {r.tier === "flagship" && <span className="tg tg-f">FLAGSHIP</span>}
                {r.isNew && <span className="tg tg-n">NEW</span>}
                {r.archived && <span className="tg tg-a">ARCHIVED</span>}
                {r.fork && <span className="tg tg-a">FORK</span>}
              </span>
              <span className="ds">{r.description}</span>
              <span className="lang">
                {r.language ? (
                  <>
                    <i style={{ background: langColor(r.language) }} />
                    {r.language}
                  </>
                ) : (
                  <span className="na">—</span>
                )}
              </span>
              <span className="st">★ {r.stars}</span>
              <span className={`vr${r.latestRelease ? "" : " na"}`}>{r.latestRelease?.tag ?? "—"}</span>
              <span className="up">{fmtShort(r.pushedAt)}</span>
            </Link>
          ))}
          {rows.length === 0 && (
            <div className="empty">
              <p>没有匹配的仓库</p>
              <button
                type="button"
                className="chip"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
              >
                清空筛选
              </button>
            </div>
          )}
        </section>
        <p className="tnote mono">
          显示 {rows.length} / {data.repos.length} 个仓库 · 点击任意行查看截图、问题与 Release 详情
        </p>

        <section className="bottom" id="releases">
          <div className="pan">
            <h4>LATEST RELEASES</h4>
            {releases.map((r) => (
              <Link key={r.name} className="l" href={`${repoHref(r)}#releases`}>
                <b>{r.displayName}</b>
                <em>{r.latestRelease!.tag}</em>
                <time>{fmtShort(r.latestRelease!.publishedAt)}</time>
              </Link>
            ))}
          </div>
          <div className="pan" id="skills">
            <h4>SKILLS · OPEN SOURCE</h4>
            {skills.map((r) => (
              <div key={r.name} className="skill">
                <Link className="l" href={repoHref(r)}>
                  <b>{r.displayName}</b>
                  {r.latestRelease?.tag ? <em>{r.latestRelease.tag}</em> : r.license ? <em>{r.license}</em> : null}
                  <time>★ {r.stars}</time>
                </Link>
                <p>{r.description}</p>
              </div>
            ))}
          </div>
          <div className="pan">
            <h4>OPEN TO</h4>
            <p>
              Issues · PRs · 合作
              <br />
              <a href="mailto:quilian6609@gmail.com">quilian6609@gmail.com</a>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}