"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { PwaStatus } from "@/components/wedding/pwa-status";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <PwaStatus />
      {children}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#FFFFFF",
            color: "#2A2729",
            border: "1px solid #EADFE2",
            borderRadius: "1rem",
          },
        }}
      />
    </SessionProvider>
  );
}
