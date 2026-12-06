"use client";

import { useEffect, useState } from "react";
import { WifiOff, Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * Registers the PWA service worker, surfaces a clear offline indicator banner,
 * and offers a lightweight install prompt when supported by the browser.
 */
export function PwaStatus() {
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== "undefined" ? !navigator.onLine : false
  );
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissedInstall, setDismissedInstall] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // Registration errors are non-fatal in unsupported/private contexts
        });
    }

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const result = await installEvent.userChoice;
    if (result.outcome === "accepted") {
      setInstallEvent(null);
    }
  };

  return (
    <>
      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="bg-[#2A2729] text-white px-4 py-2 text-xs flex items-center justify-center gap-2 z-50"
        >
          <WifiOff className="w-3.5 h-3.5 text-[#F3D58D] shrink-0" />
          <span>
            Mode Offline — menampilkan data tersimpan. Perubahan baru membutuhkan
            koneksi internet.
          </span>
        </div>
      )}

      {installEvent && !dismissedInstall && (
        <div className="fixed bottom-20 md:bottom-5 right-4 z-40 flex items-center gap-2 rounded-2xl bg-card border border-border px-3.5 py-2.5 tactile-card text-xs">
          <button
            type="button"
            onClick={handleInstall}
            className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Install App
          </button>
          <button
            type="button"
            onClick={() => setDismissedInstall(true)}
            aria-label="Tutup banner install"
            className="text-muted-foreground hover:text-foreground cursor-pointer p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );
}
