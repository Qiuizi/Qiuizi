import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  CATEGORY_LABEL,
  TIER_LABEL,
  findRepo,
  fmtDate,
  fmtDateTime,
  fmtSize,
  langColor,
  registry,
  repoHref,
} from "@/lib/registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return registry.repos.map((r) => ({ name: r.name }));
}

type Props = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  const repo = findRepo(name);
  if (!repo) return {};
  return {
    title: repo.displayName,
    description: repo.description,
    alternates: { canonical: repoHref(repo) },
    openGraph: {
      title: `${repo.displayName} — Qiuizi Registry`,
      description: repo.description,
      url: repoHref(repo),
    },
  };
}

export default async function RepoPage({ params }: Props) {
  const { name } = await params;
  const r = findRepo(name);
  if (!r) notFound();

  const releases = r.releases ?? [];
  const latest = r.latestRelease;

  return (
    <>
      <SiteHeader synced={registry.generatedAt} />
      <main className="wrap detail">
        <nav className="crumb mono" aria-label="面包屑">
          <Link href="/#repos">← registry</Link>
          <span>/</span>
          <span>qiuizi</span>
          <span>/</span>
          <span className="cur">{r.name}</span>
        </nav>

        <section className="dhead">
          <div className="dtitle">
            <h1>{r.displayName}</h1>
            <div className="dtags">
              {r.tier === "flagship" && <span className="tg tg-f">FLAGSHIP</span>}
              {r.isNew && <span className="tg tg-n">NEW</span>}
              {r.archived && <span className="tg tg-a">ARCHIVED</span>}
              {r.fork && <span className="tg tg-a">FORK</span>}
              <span className="tg tg-plain">{TIER_LABEL[r.tier]}</span>
              <span className="tg tg-plain">{CATEGORY_LABEL[r.category] ?? r.category}</span>
            </div>
          </div>
          <p className="ddesc">{r.description}</p>
          <div className="dmeta mono">
            <span>★ {r.stars} stars</span>
            <span>forks {r.forks}</span>
            {r.language && (
              <span>
                <i className="ldot" style={{ background: langColor(r.language) }} />
                {r.language}
              </span>
            )}
            {r.license && <span>{r.license}</span>}
            {r.platform && <span>{r.platform}</span>}
            <span>更新 {fmtDate(r.pushedAt)}</span>
          </div>
        </section>

        <div className="dgrid">
          <div className="dmain">
            {r.shots.length > 0 && (
              <section className="card shots" aria-label="界面截图">
                {r.shots.map((s, i) => (
                  <figure key={s.src} className={`shot${s.portrait ? " portrait" : ""}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.src} alt={s.alt ?? `${r.displayName} 截图`} loading={i === 0 ? "eager" : "lazy"} />
                    {s.caption && <figcaption>{s.caption}</figcaption>}
                  </figure>
                ))}
              </section>
            )}

            {(r.problem || r.approach) && (
              <section className="card pair">
                {r.problem && (
                  <div>
                    <h3>问题</h3>
                    <p>{r.problem}</p>
                  </div>
                )}
                {r.approach && (
                  <div>
                    <h3>做法</h3>
                    <p>{r.approach}</p>
                  </div>
                )}
              </section>
            )}

            {releases.length > 0 && (
              <section className="card rel" id="releases">
                <h3>RELEASES</h3>
                <ol>
                  {releases.map((rel, i) => (
                    <li key={`${rel.tag ?? "release"}-${i}`}>
                      <div className="relmain">
                        <span className="reltag mono">{rel.tag ?? "—"}</span>
                        {i === 0 && <span className="tg tg-f">LATEST</span>}
                        <span className="reldate mono">{fmtDate(rel.publishedAt)}</span>
                      </div>
                      {rel.name && rel.name !== rel.tag && <p className="relname">{rel.name}</p>}
                      <div className="rellinks mono">
                        {rel.url && (
                          <a href={rel.url} target="_blank" rel="noreferrer">
                            Release notes ↗
                          </a>
                        )}
                        {rel.downloadUrl && (
                          <a href={rel.downloadUrl} target="_blank" rel="noreferrer">
                            ↓ {rel.downloadName}
                            {rel.downloadSize ? ` (${fmtSize(rel.downloadSize)})` : ""}
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {r.shots.length === 0 && !r.problem && !r.approach && releases.length === 0 && (
              <section className="card termcard">
                <div className="tbody mono">
                  <div className="tl">
                    <span className="p">$</span> <span className="w">gh repo view</span> Qiuizi/{r.name}
                  </div>
                  <div className="tl gap">{r.description}</div>
                  <div className="tl gap">
                    <span className="c"># 这个仓库还没有整理截图与发布说明，源码在 GitHub 上。</span>
                  </div>
                </div>
              </section>
            )}
          </div>

          <aside className="dside">
            <section className="card side">
              <h3>LINKS</h3>
              <a className="btn primary" href={r.url} target="_blank" rel="noreferrer">
                GitHub 源码 ↗
              </a>
              {r.homepage && (
                <a className="btn" href={r.homepage} target="_blank" rel="noreferrer">
                  {r.fork ? "相关链接 ↗" : "官网 / 在线试玩 ↗"}
                </a>
              )}
              {latest?.downloadUrl && (
                <a className="btn" href={latest.downloadUrl} target="_blank" rel="noreferrer">
                  下载 {latest.tag ?? "最新版"}
                  {latest.downloadSize ? ` · ${fmtSize(latest.downloadSize)}` : ""}
                </a>
              )}
              {latest?.url && (
                <a className="btn ghost" href={latest.url} target="_blank" rel="noreferrer">
                  Release 说明 ↗
                </a>
              )}
            </section>

            <section className="card side">
              <h3>DETAILS</h3>
              <dl>
                <div>
                  <dt>层级</dt>
                  <dd>{TIER_LABEL[r.tier]}</dd>
                </div>
                <div>
                  <dt>分类</dt>
                  <dd>{CATEGORY_LABEL[r.category] ?? r.category}</dd>
                </div>
                {r.platform && (
                  <div>
                    <dt>平台</dt>
                    <dd>{r.platform}</dd>
                  </div>
                )}
                {r.language && (
                  <div>
                    <dt>语言</dt>
                    <dd>{r.language}</dd>
                  </div>
                )}
                <div>
                  <dt>License</dt>
                  <dd>{r.license ?? "未声明"}</dd>
                </div>
                <div>
                  <dt>创建</dt>
                  <dd className="mono">{fmtDate(r.createdAt)}</dd>
                </div>
                <div>
                  <dt>最近推送</dt>
                  <dd className="mono">{fmtDate(r.pushedAt)}</dd>
                </div>
              </dl>
              {r.topics.length > 0 && (
                <div className="topics">
                  {r.topics.map((t) => (
                    <span key={t}>#{t}</span>
                  ))}
                </div>
              )}
            </section>

            <p className="dnote mono">数据来自 GitHub API · 同步于 {fmtDateTime(registry.generatedAt)}</p>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}