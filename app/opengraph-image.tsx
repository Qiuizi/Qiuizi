import { ImageResponse } from "next/og";
import { registry } from "@/lib/registry";

export const alt = "Qiuizi Registry — Building practical desktop & Android tools";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const t = registry.totals;
  const flagship = registry.repos.filter((r) => r.tier === "flagship").map((r) => r.displayName);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#EDF0F3",
          color: "#0F1720",
          padding: "54px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 13,
              backgroundColor: "#0F1720",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            Q
          </div>
          <div style={{ marginLeft: 18, fontSize: 26, fontWeight: 700, letterSpacing: 3 }}>QIUZI · REGISTRY</div>
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              fontSize: 19,
              color: "#0B7A55",
              backgroundColor: "#E3F5EE",
              border: "1px solid #BFE6D7",
              borderRadius: 999,
              padding: "8px 18px",
            }}
          >
            <div
              style={{
                width: 11,
                height: 11,
                borderRadius: 999,
                backgroundColor: "#12A06E",
                marginRight: 9,
              }}
            />
            synced from GitHub API
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#0D1117",
            border: "1px solid #1D2735",
            borderRadius: 22,
            padding: "32px 38px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", fontSize: 25, marginBottom: 14 }}>
            <span style={{ color: "#3FB950", marginRight: 12 }}>$</span>
            <span style={{ color: "#F0F6FC", fontWeight: 700 }}>whoami</span>
          </div>
          <div style={{ display: "flex", fontSize: 25, color: "#D6E1EE", marginBottom: 24 }}>
            <span style={{ color: "#D2A8FF" }}>Qiuizi</span>
            <span style={{ color: "#8796A8", marginLeft: 10, marginRight: 10 }}>—</span>
            <span>indie developer building local-first desktop &amp; Android tools.</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 25, marginBottom: 14 }}>
            <span style={{ color: "#3FB950", marginRight: 12 }}>$</span>
            <span style={{ color: "#F0F6FC", fontWeight: 700 }}>qiuizi --stats</span>
          </div>
          <div style={{ display: "flex", fontSize: 27, fontWeight: 700, color: "#3FB950" }}>
            {`repos ${t.repos}   ·   stars ${t.stars}   ·   followers ${t.followers}   ·   flagship ${t.flagship}   ·   skills ${t.skills}`}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 24, color: "#3A4759" }}>{flagship.join(" · ")}</div>
          <div style={{ display: "flex", fontSize: 22, color: "#55637A" }}>qiuizi.vercel.app</div>
        </div>
      </div>
    ),
    size,
  );
}