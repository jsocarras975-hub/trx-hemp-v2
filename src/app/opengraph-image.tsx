import { ImageResponse } from "next/og";

export const alt = "TRX Hemp Co. — San Antonio hemp counter on Walzem Road";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "#f6f3ee",
          color: "#101d30",
          borderTop: "10px solid #101d30",
          borderBottom: "6px solid #a67c37",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 22,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#a67c37",
            fontFamily: "sans-serif",
          }}
        >
          <span>TRX Hemp Co.</span>
          <span>San Antonio · Adults 21+</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 78,
              lineHeight: 1.04,
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: "#101d30",
            }}
          >
            <span>The Counter on</span>
            <span>Walzem Road.</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 28,
              color: "#3f4b5c",
              fontFamily: "sans-serif",
              maxWidth: 820,
              lineHeight: 1.4,
            }}
          >
            Lab-tested hemp edibles, sparkling drinks, botanical hemp, and curated accessories for in-store pickup.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(16,29,48,0.16)",
            paddingTop: 24,
            fontSize: 22,
            color: "#3f4b5c",
            fontFamily: "sans-serif",
          }}
        >
          <span>4518 Walzem Rd, San Antonio, TX 78218</span>
          <span>4.9 Stars on Google · Pay in store</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
