"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { themes, defaultThemeSlug } from "@/astryx-themes";
import { Toaster } from "@/components/toaster";
import { DemoToolbar } from "@/components/demo-toolbar";

/* Waits for the browser so the persisted demo state never mismatches the server render. */
function Ready({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
  }, []);
  if (!ready) {
    return (
      <div aria-busy="true" aria-label="Loading demo" style={{ padding: 32 }}>
        <div style={{ height: 24, width: 240, borderRadius: 8, background: "#EDE9E1" }} />
        <div style={{ height: 160, marginTop: 24, borderRadius: 16, background: "#F4F1EA" }} />
      </div>
    );
  }
  return <>{children}</>;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Theme theme={themes[defaultThemeSlug]}>
      <Ready>
        <DemoToolbar />
        {children}
        <footer className="no-print" style={{ padding: "24px 16px 110px", textAlign: "center", color: "var(--muted)", fontSize: 14 }}>
          Prototype with sample data. Prepared by Zenkoders.
        </footer>
      </Ready>
      <Toaster />
    </Theme>
  );
}
