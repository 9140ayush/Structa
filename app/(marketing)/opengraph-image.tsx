import { ImageResponse } from "next/og";
import { STRUCTA_S_PATH_BOTTOM, STRUCTA_S_PATH_TOP } from "@/components/shared/StructaLogo";

export const alt = "Structa — Interactive 3D Codebase Architecture & Grounded AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Branded Open Graph image generated with next/og (Satori requires inline style objects;
 * documented exception to Rules.md §3 DOM styling rule).
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        background: "#0A0C10",
        color: "#EDEFF3",
        position: "relative",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
        }}
      >
        <div
          style={{
            width: "52px",
            height: "52px",
            borderRadius: "12px",
            background: "#12151B",
            border: "1px solid rgba(61,220,151,0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg viewBox="0 0 100 100" width="30" height="30" fill="#3DDC97">
            <path d={STRUCTA_S_PATH_TOP} />
            <path d={STRUCTA_S_PATH_BOTTOM} />
          </svg>
        </div>
        <span style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>Structa</span>
        <span
          style={{
            marginLeft: "12px",
            padding: "4px 12px",
            borderRadius: "9999px",
            background: "rgba(124,156,255,0.15)",
            border: "1px solid rgba(124,156,255,0.35)",
            color: "#7C9CFF",
            fontSize: "16px",
          }}
        >
          13 Intelligence Views
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "920px" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: "62px",
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
          }}
        >
          <span>See your codebase.</span>
          <span style={{ color: "#3DDC97" }}>Understand its architecture.</span>
        </div>
        <div style={{ display: "flex", fontSize: "26px", color: "#8B92A3", lineHeight: 1.4 }}>
          Turn any GitHub repository into a living 3D dependency map with grounded AI explanations
          and real file citations.
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid #242833",
          paddingTop: "24px",
          fontSize: "18px",
          color: "#8B92A3",
        }}
      >
        <span>3D Dependency Graph · Circular Loop Detection · Ask the Codebase</span>
        <span style={{ color: "#3DDC97" }}>structa-blush.vercel.app</span>
      </div>
    </div>,
    { ...size },
  );
}
