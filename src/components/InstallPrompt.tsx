"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const wasDismissed = sessionStorage.getItem("pwa-install-dismissed");
    if (wasDismissed) {
      setDismissed(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowPrompt(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  async function handleInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowPrompt(false);
    }
    setDeferredPrompt(null);
  }

  function handleDismiss() {
    setShowPrompt(false);
    setDismissed(true);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("pwa-install-dismissed", "1");
    }
  }

  if (!showPrompt || dismissed) return null;

  return (
    <div className="fixed bottom-24 left-3.5 right-3.5 sm:left-auto sm:right-6 sm:bottom-6 sm:w-84 z-40 animate-fade-in-up">
      <div className="liquid-glass-elevated rounded-3xl p-4 sm:p-5">
        <div className="flex items-start gap-3.5 mb-4">
          <div className="w-11 h-11 rounded-2xl liquid-glass-ruby flex items-center justify-center flex-shrink-0 text-accent-light">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="5" y="2" width="14" height="20" rx="3" />
              <line x1="12" y1="18" x2="12.01" y2="18" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-sm tracking-tight">Instala PWA Blox</p>
            <p className="text-white/60 text-xs mt-0.5 leading-relaxed">
              Acceso instantáneo desde tu pantalla de inicio
            </p>
          </div>
          <button
            onClick={handleDismiss}
            className="liquid-pill w-7 h-7 rounded-full flex items-center justify-center text-white/60 hover:text-white text-sm leading-none shrink-0"
            aria-label="Cerrar aviso de instalación"
          >
            ×
          </button>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={handleDismiss}
            className="flex-1 liquid-pill text-white/75 hover:text-white py-2.5 rounded-full text-xs font-medium"
          >
            Ahora no
          </button>
          <button
            onClick={handleInstall}
            className="flex-1 btn-liquid-primary py-2.5 rounded-full text-xs"
          >
            Instalar App
          </button>
        </div>
      </div>
    </div>
  );
}
