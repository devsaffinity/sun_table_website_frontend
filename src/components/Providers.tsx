"use client";

import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { useApp } from "@/lib/store";
import { Toaster } from "./ui/Toast";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    useApp.persist.rehydrate();
  }, []);

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 380, damping: 32 }}>
      {children}
      <Toaster />
    </MotionConfig>
  );
}
