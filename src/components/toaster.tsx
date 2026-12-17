"use client";

import { create } from "zustand";
import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";

interface ToastState {
  message: string | null;
  show: (message: string) => void;
  clear: () => void;
}

export const useToast = create<ToastState>((set) => ({
  message: null,
  show: (message) => set({ message }),
  clear: () => set({ message: null }),
}));

/* Polite live region: confirmations are announced without stealing focus. */
export function Toaster() {
  const message = useToast((s) => s.message);
  const clear = useToast((s) => s.clear);
  useEffect(() => {
    if (!message) return;
    const t = window.setTimeout(clear, 3800);
    return () => window.clearTimeout(t);
  }, [message, clear]);
  return (
    <div aria-live="polite" role="status" style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 1000 }}>
      {message && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "var(--ink)",
            color: "#FFFFFF",
            padding: "14px 20px",
            borderRadius: 12,
            fontSize: 16,
            boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
            maxWidth: "90vw",
          }}
        >
          <CheckCircle2 size={20} aria-hidden="true" />
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}
