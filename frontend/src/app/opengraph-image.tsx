import { ImageResponse } from "next/og";

export const alt = "UI Studio — turn a clear brief into a structured design";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#09090B",
          color: "#FFFFFF",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
          padding: "64px 72px",
          position: "relative",
          width: "100%",
        }}
      >
        <div style={{ alignItems: "center", display: "flex", gap: 14 }}>
          <div
            style={{
              alignItems: "center",
              border: "1px solid #52525B",
              borderRadius: 12,
              display: "flex",
              fontSize: 24,
              fontWeight: 700,
              height: 48,
              justifyContent: "center",
              width: 48,
            }}
          >
            U
          </div>
          <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: 1 }}>
            UI STUDIO
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <span
            style={{
              color: "#A1A1AA",
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            AI-assisted website design
          </span>
          <h1
            style={{
              fontSize: 68,
              fontWeight: 600,
              letterSpacing: -3,
              lineHeight: 1.08,
              margin: 0,
              maxWidth: 850,
            }}
          >
            Turn a clear brief into a structured design.
          </h1>
          <p
            style={{
              color: "#A1A1AA",
              fontSize: 22,
              lineHeight: 1.4,
              margin: 0,
            }}
          >
            A focused workspace for AI-generated design data.
          </p>
        </div>

        <div
          style={{
            border: "1px solid #27272A",
            borderRadius: 999,
            bottom: -180,
            height: 520,
            position: "absolute",
            right: -120,
            width: 520,
          }}
        />
      </div>
    ),
    size,
  );
}
