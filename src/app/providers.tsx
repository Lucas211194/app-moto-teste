"use client";

import { MotionConfig } from "motion/react";
import { ToastProvider } from "@/components/ui";

/** Provedores globais do lado do cliente. "user" respeita o "reduzir movimento" do sistema. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>{children}</ToastProvider>
    </MotionConfig>
  );
}
