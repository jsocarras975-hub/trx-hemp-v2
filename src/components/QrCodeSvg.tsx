"use client";

import { useMemo } from "react";
import qrcode from "qrcode-generator";

export function QrCodeSvg({
  value,
  size = 160,
  label = "QR check-in code",
}: {
  value: string;
  size?: number;
  label?: string;
}) {
  const paths = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(value);
    qr.make();
    const count = qr.getModuleCount();
    const rects: Array<{ x: number; y: number }> = [];
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) rects.push({ x: c, y: r });
      }
    }
    return { count, rects };
  }, [value]);

  const cell = 1;
  const pad = 2;
  const vb = paths.count + pad * 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${vb} ${vb}`}
      role="img"
      aria-label={label}
      style={{
        background: "#ffffff",
        borderRadius: 12,
        border: "1px solid var(--border-subtle)",
        padding: 8,
      }}
    >
      <rect width={vb} height={vb} fill="#ffffff" />
      {paths.rects.map((pt, idx) => (
        <rect
          key={idx}
          x={pt.x + pad}
          y={pt.y + pad}
          width={cell}
          height={cell}
          fill="#101d30"
        />
      ))}
    </svg>
  );
}
