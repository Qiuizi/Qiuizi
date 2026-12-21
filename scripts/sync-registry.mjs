#!/usr/bin/env node
/**
 * Sync Qiuizi Registry.
 *
 * Pulls live GitHub data for every public repo, merges the editorial overlay
 * from data/curation.json, and writes:
 *   - data/registry.json   (consumed by the website)
 *   - assets/terminal.svg  (README banner, regenerated with live numbers)
 *   - README.md            (only the block between registry:start / registry:end)
 *
 * Usage:  node scripts/sync-registry.mjs
 * Token:  GITHUB_TOKEN (or GH_TOKEN). Without one it still works (60 req/h).
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const USER = "Qiuizi";
const API = "https://api.github.com";
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
const NEW_DAYS = 14;

const TIER_RANK = { flagship: 0, active: 1, lab: 2, archive: 3 };
const CATEGORIES = new Set(["desktop", "android", "web", "skills", "lab"]);

const fmtDate = (iso) => {
  if (!iso) return "";
  return new Date(new Date(iso).getTime() + 8 * 3600 * 1000).toISOString().slice(0, 10);
};

async function gh(url) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "Qiuizi-Registry-Sync",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${url}`);
  return res.json();
}

const SKIP_ASSET = /\.(sha256|sha512|blockmap|sig|yml|yaml|json|txt)$/i;
function assetRank(name) {
  const lower = name.toLowerCase();
  if (lower.endsWith(".exe") || lower.endsWith(".msi")) return 0;
  if (lower.endsWith(".apk")) return 1;
  if (lower.endsWith(".dmg") || lower.endsWith(".pkg")) return 2;
  if (lower.endsWith(".zip") || lower.endsWith(".7z")) return 3;
  if (lower.endsWith(".tgz") || lower.endsWith(".tar.gz")) return 4;
  if (lower.endsWith(".appimage") || lower.endsWith(".deb") || lower.endsWith(".rpm")) return 5;
  return 6;
}
function pickAsset(assets = []) {
  const usable = assets
    .filter((a) => a && a.name && a.browser_download_url && !SKIP_ASSET.test(a.name) && (a.size ?? 1) > 0)
    .sort((a, b) => assetRank(a.name) - assetRank(b.name) || (b.size ?? 0) - (a.size ?? 0));
  return usable[0] ?? null;
}

function mapRelease(r) {
  const asset = pickAsset(r.assets ?? []);
  return {
    tag: (r.tag_name || "").trim() || null,
    name: (r.name || "").trim() || null,
    publishedAt: r.published_at || r.created_at || null,
    url: r.html_url || null,
    downloadUrl: asset?.browser_download_url ?? null,
    downloadName: asset?.name ?? null,
    downloadSize: asset?.size ?? null,
  };
}

async function main() {
  const curation = JSON.parse(await readFile(path.join(ROOT, "data/curation.json"), "utf8"));
  const overlay = curation.repos ?? {};
  const releaseRepos = new Set(curation.releaseRepos ?? []);

  const [user, repos] = await Promise.all([
    gh(`${API}/users/${USER}`),
    gh(`${API}/users/${USER}/repos?per_page=100&sort=pushed`),
  ]);

  // Releases (only for curated shipping repos)
  const releaseEntries = await Promise.all(
    [...releaseRepos].map(async (name) => {
      try {
        const list = await gh(`${API}/repos/${USER}/${name}/releases?per_page=5`);
        const usable = (Array.isArray(list) ? list : []).filter((r) => !r.draft).map(mapRelease);
        return [name, usable];
      } catch (err) {
        console.warn(`! releases for ${name}: ${err.message}`);
        return [name, []];
      }
    }),
  );
  const releaseMap = new Map(releaseEntries);

  const now = Date.now();
  const items = repos
    .filter((r) => !r.name.startsWith("."))
    .map((r) => {
      const c = overlay[r.name] ?? {};
      const releases = releaseMap.get(r.name) ?? [];
      const latestRelease = releases[0] ?? null;
      const tier = c.tier ?? (r.fork || r.archived ? "archive" : "lab");
      const category = CATEGORIES.has(c.category) ? c.category : "lab";
      const isNew = r.created_at && now - new Date(r.created_at).getTime() < NEW_DAYS * 86400_000;
      return {
        name: r.name,
        displayName: c.displayName || r.name,
        url: r.html_url,
        description: c.zh || r.description || "暂无简介",
        descriptionOriginal: r.description || null,
        language: c.languageLabel || r.language || null,
        stars: r.stargazers_count ?? 0,
        forks: r.forks_count ?? 0,
        license: r.license?.spdx_id && r.license.spdx_id !== "NOASSERTION" ? r.license.spdx_id : null,
        homepage: c.site || r.homepage || null,
        topics: r.topics ?? [],
        createdAt: r.created_at,
        pushedAt: r.pushed_at,
        archived: Boolean(r.archived),
        fork: Boolean(r.fork),
        category,
        tier,
        order: typeof c.order === "number" ? c.order : null,
        platform: c.platform || null,
        shots: c.shots ?? [],
        problem: c.problem || null,
        approach: c.approach || null,
        latestRelease,
        releases,
        isNew: Boolean(isNew && tier !== "archive" && !c.hideNew),
      };
    });

  items.sort((a, b) => {
    const t = TIER_RANK[a.tier] - TIER_RANK[b.tier];
    if (t !== 0) return t;
    if (a.tier === "flagship") return (a.order ?? 99) - (b.order ?? 99);
    return new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime();
  });

  const stars = items.reduce((sum, r) => sum + r.stars, 0);
  const flagship = items.filter((r) => r.tier === "flagship");
  const skills = items.filter((r) => r.category === "skills");
  const active = items.filter((r) => r.tier === "active");
  const topRepo = [...items].sort((a, b) => b.stars - a.stars)[0] ?? { name: "", stars: 0 };

  const registry = {
    generatedAt: new Date().toISOString(),
    user: {
      login: user.login,
      name: user.name || user.login,
      bio: user.bio || "",
      followers: user.followers ?? 0,
      createdAt: user.created_at,
    },
    totals: {
      repos: items.length,
      stars,
      followers: user.followers ?? 0,
      flagship: flagship.length,
      skills: skills.length,
      shipping: items.filter((r) => r.latestRelease).length,
    },
    topRepo: { name: topRepo.displayName || topRepo.name, stars: topRepo.stars },
    repos: items,
  };

  await mkdir(path.join(ROOT, "assets"), { recursive: true });
  await writeFile(path.join(ROOT, "data/registry.json"), JSON.stringify(registry, null, 2) + "\n", "utf8");
  await writeFile(path.join(ROOT, "assets/terminal.svg"), buildTerminalSvg(registry), "utf8");
  await updateReadme(registry, flagship, skills, active);

  console.log(
    `synced ${items.length} repos · ${stars} stars · ${flagship.length} flagship · ${skills.length} skills (${registry.generatedAt})`,
  );
}

/* ------------------------------------------------------------------ */
/* README banner (SVG)                                                 */
/* ------------------------------------------------------------------ */

const MONO =
  "'Cascadia Mono','JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,'Microsoft YaHei','PingFang SC',monospace";

const PIXEL_GLYPHS = {
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  I: ["111", "010", "010", "010", "010", "010", "111"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
};

/** Terminal block logo drawn as rectangles, so it renders identically everywhere. */
function pixelLogo(x0, y0, cell) {
  const rects = [];
  let col = 0;
  for (const ch of "QIUZI") {
    const glyph = PIXEL_GLYPHS[ch];
    glyph.forEach((row, r) => {
      let c = 0;
      while (c < row.length) {
        if (row[c] === "1") {
          let end = c;
          while (end < row.length && row[end] === "1") end += 1;
          rects.push(
            `<rect x="${(x0 + (col + c) * cell).toFixed(1)}" y="${(y0 + r * cell).toFixed(1)}" width="${((end - c) * cell).toFixed(1)}" height="${cell}" />`,
          );
          c = end;
        } else {
          c += 1;
        }
      }
    });
    col += glyph[0].length + 1;
  }
  return `<g fill="#7DD3FC">${rects.join("")}</g>`;
}

function buildTerminalSvg(reg) {
  const esc = (s) =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const t = reg.totals;
  const synced = fmtDate(reg.generatedAt);

  const cmd = (y, text) =>
    `<text x="36" y="${y}" font-size="14"><tspan fill="#3FB950">$</tspan><tspan fill="#F0F6FC" font-weight="600"> ${esc(text)}</tspan></text>`;
  const out = (y, html) => `<text x="36" y="${y}" font-size="14" fill="#D6E1EE">${html}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 400" width="900" height="400" role="img" aria-label="Qiuizi — terminal">
  <defs>
    <clipPath id="frame"><rect width="900" height="400" rx="18"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="900" height="400" fill="#0D1117"/>
    <rect width="900" height="42" fill="#131A24"/>
    <line x1="0" y1="42" x2="900" y2="42" stroke="#1D2735" stroke-width="1.5"/>
    <circle cx="28" cy="21" r="6" fill="#ff5f57"/><circle cx="50" cy="21" r="6" fill="#febc2e"/><circle cx="72" cy="21" r="6" fill="#28c840"/>
    <text x="98" y="26" font-size="12" fill="#7D8B9C" font-family="${MONO}">qiuizi@github — zsh</text>
    <text x="882" y="26" text-anchor="end" font-size="11" fill="#5D6B7D" font-family="${MONO}">UTF-8 · 80×24</text>

    <ellipse cx="140" cy="98" rx="170" ry="52" fill="#38BDF8" opacity="0.07"/>
    ${pixelLogo(36, 64, 9)}

    <g font-family="${MONO}">
      <text x="36" y="158" font-size="13" fill="#8796A8"># ${synced} · synced from GitHub API</text>
      ${cmd(192, "whoami")}
      ${out(216, `<tspan fill="#D2A8FF">Qiuizi</tspan><tspan fill="#8796A8"> — </tspan>indie developer. 做本地优先的桌面与 Android 工具，也写给 AI Agent 用的工作流。`)}
      ${cmd(252, "cat focus.txt")}
      ${out(276, "desktop apps · android · ai agents · typescript / next.js · c# · rust · java · python")}
      ${cmd(312, "qiuizi --stats")}
      ${out(336, `<tspan fill="#3FB950" font-weight="600">repos ${t.repos}   stars ${t.stars}   followers ${t.followers}   flagship ${t.flagship}   skills ${t.skills}</tspan>`)}
      ${cmd(372, "open https://qiuizi.vercel.app")}
    </g>
  </g>
  <rect x="0.75" y="0.75" width="898.5" height="398.5" rx="17.25" fill="none" stroke="#1D2735" stroke-width="1.5"/>
</svg>
`;
}

/* ------------------------------------------------------------------ */
/* README generated block                                              */
/* ------------------------------------------------------------------ */

function badge(label, value, color) {
  const safe = (s) => encodeURIComponent(String(s)).replace(/-/g, "--").replace(/%20/g, "%20");
  // Markdown image syntax keeps the badges inline on one row (raw <img> tags get split into separate blocks by GitHub).
  return `![${label}](https://img.shields.io/badge/${safe(label)}-${safe(value)}-${color}?style=flat-square)`;
}

function updateReadme(reg, flagship, skills, active) {
  const t = reg.totals;
  const lines = [];
  lines.push("<!-- registry:start -->");
  lines.push(`<!-- synced: ${reg.generatedAt} -->`);
  lines.push("");
  lines.push(
    [
      badge("repos", t.repos, "2563eb"),
      badge("stars", t.stars, "16a34a"),
      badge("followers", t.followers, "0891b2"),
      badge("flagship", t.flagship, "ea580c"),
      badge("skills", t.skills, "7c3aed"),
    ].join(" "),
  );
  lines.push("");
  lines.push("### `$` ls --shipping");
  lines.push("");
  lines.push("| NAME | VERSION | PLATFORM | UPDATED | LINKS |");
  lines.push("| :--- | :--- | :--- | ---: | :--- |");
  for (const r of flagship) {
    const lr = r.latestRelease;
    const links = [];
    if (lr?.downloadUrl) links.push(`[下载](${lr.downloadUrl})`);
    if (r.homepage) links.push(`[官网](${r.homepage})`);
    links.push(`[源码](${r.url})`);
    lines.push(
      `| **[${r.displayName}](${r.url})** | ${lr?.tag ? `\`${lr.tag}\`` : "—"} | ${r.platform || "—"} | ${fmtDate(r.pushedAt)} | ${links.join(" · ")} |`,
    );
  }
  lines.push("");
  lines.push("### `$` ls skills/");
  lines.push("");
  for (const r of skills) {
    const ver = r.latestRelease?.tag ? ` · \`${r.latestRelease.tag}\`` : "";
    lines.push(`- **[${r.displayName}](${r.url})**${ver} · ★ ${r.stars} — ${r.description}`);
  }
  lines.push("");
  lines.push("### `$` also building");
  lines.push("");
  lines.push(active.filter((r) => r.category !== "skills").map((r) => `[${r.displayName}](${r.url})`).join(" · "));
  lines.push("");
  lines.push(
    `<sub>数据每天 00:00（UTC+8）由 GitHub API 自动同步 · 全部 ${t.repos} 个仓库见 [qiuizi.vercel.app](https://qiuizi.vercel.app)</sub>`,
  );
  lines.push("<!-- registry:end -->");
  const block = lines.join("\n");

  return (async () => {
    const readmePath = path.join(ROOT, "README.md");
    let readme;
    try {
      readme = await readFile(readmePath, "utf8");
    } catch {
      console.warn("! README.md not found, skip block update");
      return;
    }
    const re = /<!-- registry:start -->[\s\S]*?<!-- registry:end -->/;
    if (!re.test(readme)) {
      console.warn("! README.md has no registry block, skip block update");
      return;
    }
    const next = readme.replace(re, () => block);
    await writeFile(readmePath, next, "utf8");
  })();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});