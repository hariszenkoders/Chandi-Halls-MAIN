"use client";

import { useEffect, useRef, useState } from "react";

/* Draw with a mouse, finger or pen. Keyboard users sign by typing their name instead. */
export function SignaturePad({ onChange }: { onChange: (hasInk: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasInk, setHasInk] = useState(false);

  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1B1B1F";
  }, []);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <canvas
        ref={ref}
        width={560}
        height={160}
        aria-label="Signature drawing area"
        role="img"
        onPointerDown={(e) => {
          const ctx = ref.current?.getContext("2d");
          if (!ctx) return;
          drawing.current = true;
          const p = pos(e);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const ctx = ref.current?.getContext("2d");
          if (!ctx) return;
          const p = pos(e);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          if (!hasInk) {
            setHasInk(true);
            onChange(true);
          }
        }}
        onPointerUp={() => {
          drawing.current = false;
        }}
        onPointerLeave={() => {
          drawing.current = false;
        }}
        style={{ width: "100%", maxWidth: 560, height: 160, border: "1px dashed var(--muted)", borderRadius: "var(--radius-input)", background: "var(--surface)", touchAction: "none", cursor: "crosshair" }}
      />
      <div>
        <button
          type="button"
          onClick={() => {
            const c = ref.current;
            c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
            setHasInk(false);
            onChange(false);
          }}
          style={{ minHeight: 44, padding: "0 14px", borderRadius: 10, border: "1px solid var(--line)", background: "var(--surface)", fontSize: 16, cursor: "pointer" }}
        >
          Clear drawing
        </button>
      </div>
    </div>
  );
}
