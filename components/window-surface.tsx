"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ExternalLink } from "@/components/external-link";
import { XiangqiBoard } from "@/components/xiangqi-board";
import {
  courseNotes,
  finderItems,
  flagshipOrder,
  islandText,
  projectById,
  type IslandMode,
  type Project,
  type ProjectShot,
  type WinId,
} from "@/data/os";
import type { ReleaseInfo, ReleaseMap } from "@/lib/releases";
import { site } from "@/lib/site";

export type PanelTab = "demo" | "dive";

export type DemoState = {
  island: IslandMode;
  onIsland: (mode: IslandMode) => void;
  note: 1 | 2 | 3;
  onNote: (note: 1 | 2 | 3) => void;
  unpacked: boolean;
  onUnpack: () => void;
};

type SurfaceProps = {
  id: WinId;
  releases: ReleaseMap;
  tab: PanelTab;
  onTab: (tab: PanelTab) => void;
  demo: DemoState;
  onCopyEmail: () => void;
  onOpen: (id: WinId, tab?: PanelTab) => void;
  onXiangqiInteract?: () => void;
  onPreviewShot?: (shot: ProjectShot) => void;
  showLinks?: boolean;
};

export function releaseHref(project: { github: string; repo: Project["repo"] }, release?: ReleaseInfo) {
  if (release?.downloadUrl) return release.downloadUrl;
  if (release?.url) return release.url;
  return project.repo ? `https://github.com/Qiuizi/${project.repo}/releases` : project.github;
}

export function releaseLabel(name: string, release?: ReleaseInfo) {
  if (release?.downloadUrl) return release.tag ? `下载 ${release.tag}` : `下载 ${name}`;
  return "GitHub Releases";
}

export function ProjectLinks({ project, release }: { project: Project; release?: ReleaseInfo }) {
  const href = releaseHref(project, release);
  const hasDownload = Boolean(project.repo);
  const isCel = project.id === "xiangqi";
  return (
    <div className="link-block">
      <div className="win-actions">
        {isCel && project.website ? (
          <ExternalLink className="w-link w-primary" href={`${project.website}play/`}>
            在线试玩 ↗
          </ExternalLink>
        ) : null}
        {hasDownload ? (
          <ExternalLink className={isCel ? "w-link w-ghost" : "w-link w-primary"} href={href}>
            {isCel && release?.tag === "v1.0.0" ? "Windows 旧版 v1.0.0" : releaseLabel(project.name, release)}
          </ExternalLink>
        ) : null}
        {project.website ? (
          <ExternalLink className={hasDownload ? "w-link w-ghost" : "w-link w-primary"} href={project.website}>
            访问官网 ↗
          </ExternalLink>
        ) : null}
        <ExternalLink className="w-link w-ghost" href={project.github}>
          GitHub 源码
        </ExternalLink>
      </div>
      {release?.downloadUrl && release.assetName ? <p className="asset-name">{release.assetName}</p> : null}
    </div>
  );
}

export function WindowSurface({
  id,
  releases,
  tab,
  onTab,
  demo,
  onCopyEmail,
  onOpen,
  onXiangqiInteract,
  onPreviewShot,
  showLinks = true,
}: SurfaceProps) {
  if (id === "welcome") {
    const featured = projectById.qisland;
    const release = releases.Qisland;
    const showcaseIds = [...flagshipOrder.filter((item) => item !== "qisland"), "xiangqi"] as const;
    return (
      <div className="welcome">
        <p className="welcome-kicker">Qiuizi</p>
        <h2 className="welcome-title">{site.positioning}</h2>
        <p className="welcome-copy">桌面与 Android 实用工具工作台。右侧已可直接体验代表作，或按 ⌘K / Ctrl+K 搜索演示与安装包。</p>
        <div className="welcome-feature">
          <span className="d-icon desk-mark" style={{ background: featured.gradient }} aria-hidden="true">
            {featured.mark}
          </span>
          <span className="welcome-feature-copy">
            <strong>Qisland</strong>
            <em>{release.tag ? `${release.tag} · ${featured.tagline}` : featured.tagline}</em>
          </span>
          <button type="button" className="w-link w-primary" onClick={() => onOpen("qisland", "demo")}>
            打开
          </button>
        </div>
        <div className="welcome-grid" aria-label="精选项目">
          {showcaseIds.map((itemId) => {
            const item = projectById[itemId];
            const itemRelease = item.repo ? releases[item.repo] : undefined;
            return (
              <button key={item.id} type="button" className="welcome-app" onClick={() => onOpen(item.id, "demo")}>
                <span className="d-icon welcome-mark" style={{ background: item.gradient }} aria-hidden="true">
                  {item.mark}
                </span>
                <span className="welcome-app-copy">
                  <strong>
                    {item.name}
                    {itemRelease?.tag ? <span className="welcome-ver">{itemRelease.tag}</span> : null}
                  </strong>
                  <em>{item.tagline}</em>
                </span>
              </button>
            );
          })}
        </div>
        <div className="welcome-foot">
          <div className="win-actions">
            <button type="button" className="w-link w-ghost" onClick={() => onOpen("about")}>
              关于 Qiuizi
            </button>
            <button type="button" className="w-link w-ghost" onClick={() => onOpen("finder")}>
              更多作品
            </button>
          </div>
          <div className="welcome-meta">
            <span>本地优先</span>
            <span>交互演示</span>
          </div>
        </div>
      </div>
    );
  }

  if (id === "about") {
    return (
      <div className="about">
        <p className="welcome-kicker">关于 Qiuizi</p>
        <h2 className="welcome-title">本地优先、不抢焦点、把复杂留给自己</h2>
        <p className="welcome-copy">
          做桌面与移动端工具时，优先选择原生性能、纯本地处理与低干扰交互——不弹多余窗口，也不索取无关权限。
        </p>
        <p className="welcome-copy">公开身份只用 Qiuizi，代表作源码与发行版都在 GitHub，欢迎体验或提 Issue。</p>
        <ul className="stack-row">
          {site.focus.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="win-actions">
          <ExternalLink className="w-link w-primary" href={site.github}>
            GitHub ↗
          </ExternalLink>
          <button type="button" className="w-link w-ghost" onClick={onCopyEmail}>
            复制邮箱
          </button>
        </div>
        <p className="email-line">{site.email}</p>
      </div>
    );
  }

  if (id === "finder") {
    return <FinderBody releases={releases} />;
  }

  const project = projectById[id];
  const release = project.repo ? releases[project.repo] : undefined;
  return (
    <div className="surface">
      <div className="seg" role="tablist" aria-label={`${project.name} 视图`}>
        <button type="button" role="tab" aria-selected={tab === "demo"} onClick={() => onTab("demo")}>
          交互演示
        </button>
        <button type="button" role="tab" aria-selected={tab === "dive"} onClick={() => onTab("dive")}>
          深潜
        </button>
      </div>
      {tab === "dive" ? (
        <div className="dive">
          <section>
            <h3>问题</h3>
            <p>{project.problem}</p>
          </section>
          <section>
            <h3>做法</h3>
            <p>{project.approach}</p>
          </section>
          <section>
            <h3>技术栈</h3>
            <ul className="stack-row">
              {project.stack.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          {project.shots.length > 0 ? (
            <section>
              <h3>界面实拍</h3>
              <div className={`shot-grid${project.shots.some((shot) => shot.portrait) ? " is-portrait" : ""}`}>
                {project.shots.map((shot) => (
                  <button
                    key={shot.src}
                    type="button"
                    className={`shot-card${shot.portrait ? " is-portrait" : ""}`}
                    onClick={() => onPreviewShot?.(shot)}
                    aria-label={`放大查看 ${shot.caption}`}
                  >
                    <span className="shot-frame">
                      <Image
                        src={shot.src}
                        width={shot.width}
                        height={shot.height}
                        alt={shot.alt}
                        loading="eager"
                        sizes="(max-width: 767px) 84vw, 320px"
                      />
                    </span>
                    <span className="shot-cap">{shot.caption}</span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}
          <h3 className="dive-label">交互演示</h3>
        </div>
      ) : (
        <p className="win-desc">{project.blurb}</p>
      )}
      <ProjectDemo id={id} demo={demo} releaseTag={releases.Qisland.tag} onXiangqiInteract={onXiangqiInteract} />
      {showLinks ? <ProjectLinks project={project} release={release} /> : null}
    </div>
  );
}

function ProjectDemo({
  id,
  demo,
  releaseTag,
  onXiangqiInteract,
}: {
  id: Project["id"];
  demo: DemoState;
  releaseTag: string | null;
  onXiangqiInteract?: () => void;
}) {
  if (id === "qisland") return <QislandBody mode={demo.island} onMode={demo.onIsland} tag={releaseTag} />;
  if (id === "course") return <CourseBody note={demo.note} onNote={demo.onNote} />;
  if (id === "deepunpack") return <UnpackBody unpacked={demo.unpacked} onToggle={demo.onUnpack} />;
  if (id === "lightskip") return <LightSkipBody />;
  return <XiangqiBoard onInteract={onXiangqiInteract} />;
}

function QislandBody({ mode, onMode, tag }: { mode: IslandMode; onMode: (mode: IslandMode) => void; tag: string | null }) {
  const view = islandText(mode, tag);
  const modes: { id: IslandMode; label: string }[] = [
    { id: "focus", label: "专注 25:00" },
    { id: "media", label: "媒体播放" },
    { id: "alert", label: "展开提醒" },
  ];
  return (
    <>
      <div className={`inline-island${mode === "alert" ? " expanded" : ""}`} aria-hidden="true">
        <span className="oi-dot" />
        <span className="oi-title">{view.title}</span>
        <span className="oi-val">{view.value}</span>
      </div>
      <div className="win-actions" role="radiogroup" aria-label="灵动岛形态">
        {modes.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={mode === item.id}
            className={`w-chip${mode === item.id ? " is-on" : ""}`}
            onClick={() => onMode(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </>
  );
}

function CourseBody({ note, onNote }: { note: 1 | 2 | 3; onNote: (note: 1 | 2 | 3) => void }) {
  const tabs = [
    { id: 1 as const, label: "本课要点" },
    { id: 2 as const, label: "关联前序" },
    { id: 3 as const, label: "随手问 AI" },
  ];
  return (
    <>
      <div className="win-actions" role="radiogroup" aria-label="笔记层级">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={note === item.id}
            className={`w-chip${note === item.id ? " is-on" : ""}`}
            onClick={() => onNote(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="code-box" aria-live="polite">
        {courseNotes[note]}
      </div>
    </>
  );
}

function UnpackBody({ unpacked, onToggle }: { unpacked: boolean; onToggle: () => void }) {
  return (
    <>
      <div className="code-box" aria-live="polite">
        {unpacked ? (
          <>
            <span className="code-ok">✓ 已递归拆解 3 层并展平目录</span>
            <br />
            spec.pdf · preview.png · data.csv（已清理垃圾）
          </>
        ) : (
          <>
            📦 delivery.zip → 📁 delivery/ → 📦 assets.rar → 📦 pack.7z
            <br />
            <span className="code-muted">含 __MACOSX / .DS_Store 垃圾文件</span>
          </>
        )}
      </div>
      <div className="win-actions">
        <button type="button" className={`w-chip${unpacked ? "" : " is-on"}`} onClick={onToggle}>
          {unpacked ? "复位压缩包" : "一键解到底"}
        </button>
      </div>
    </>
  );
}

function LightSkipBody() {
  const [phase, setPhase] = useState<"idle" | "splash" | "skipped">("idle");
  const [elapsed, setElapsed] = useState(0);
  const started = useRef(0);

  function trigger() {
    started.current = performance.now();
    setPhase("splash");
  }

  function skip() {
    setElapsed(Math.max(1, Math.round(performance.now() - started.current)));
    setPhase("skipped");
  }

  return (
    <>
      <div className="ls-badges" aria-label="LightSkip 特性">
        <span className="ls-pill">零联网</span>
        <span className="ls-pill">白名单</span>
        <span className="ls-pill">25 套规则</span>
      </div>
      <div className="ls-stage" aria-live="polite">
        {phase === "splash" ? (
          <div className="ls-panel">
            <span className="ls-kicker">开屏广告</span>
            <strong>全屏素材</strong>
            <button type="button" className="w-chip is-on" onClick={skip}>
              跳过
            </button>
          </div>
        ) : null}
        {phase === "skipped" ? (
          <div className="ls-panel">
            <span className="ls-kicker">已跳过</span>
            <strong className="ls-ms">{elapsed} ms</strong>
            <button type="button" className="w-chip" onClick={trigger}>
              再测一次
            </button>
          </div>
        ) : null}
        {phase === "idle" ? (
          <div className="ls-panel">
            <span className="ls-kicker">等待开屏</span>
            <button type="button" className="w-chip is-on" onClick={trigger}>
              触发开屏测试
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}

function FinderBody({ releases }: { releases: ReleaseMap }) {
  return (
    <div className="finder-list">
      {finderItems.map((item) => {
        const release = item.releaseRepo ? releases[item.releaseRepo] : undefined;
        if (release || item.liveUrl) {
          return (
            <div key={item.name} className="finder-item">
              <span className="finder-main">
                <span className="fi-name">{item.name}</span>
                <span className="fi-sub">{item.detail}</span>
              </span>
              <span className="finder-actions">
                {item.liveUrl ? (
                  <ExternalLink className="fi-go" href={item.liveUrl}>
                    {item.liveLabel ?? "体验 ↗"}
                  </ExternalLink>
                ) : null}
                {release ? (
                  <ExternalLink className="fi-go" href={release.downloadUrl ?? release.url}>
                    {release.tag ? `下载 ${release.tag}` : "Releases"}
                  </ExternalLink>
                ) : null}
                <ExternalLink className="fi-pill" href={item.href}>
                  {item.action}
                </ExternalLink>
              </span>
            </div>
          );
        }
        return (
          <ExternalLink key={item.name} className="finder-item" href={item.href}>
            <span className="finder-main">
              <span className="fi-name">{item.name}</span>
              <span className="fi-sub">{item.detail}</span>
            </span>
            <span className="fi-go">{item.action}</span>
          </ExternalLink>
        );
      })}
    </div>
  );
}
