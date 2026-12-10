"use client";

import { MotionConfig } from "motion/react";
import { usePreferencias } from "@/lib/acessibilidade/use-preferencias";
import { ToastProvider } from "@/components/ui";

/** Provedores globais do lado do cliente. "user" respeita o "reduzir movimento" do sistema. */
export function Providers({ children }: { children: React.ReactNode }) {
  const { prefs } = usePreferencias();
  return (
    <MotionConfig reducedMotion={prefs.animacao === "reduzida" ? "always" : "user"}>
      <ToastProvider>{children}</ToastProvider>
    </MotionConfig>
  );
}
