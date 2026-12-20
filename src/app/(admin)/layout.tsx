"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import AdminDock from "@/components/Dock";
import MobileWheelNav from "@/components/MobileWheelNav";
import { isAdminAuthenticated } from "@/lib/admin";
import { catalogProductsUrl } from "@/lib/catalog";

export default function AdminGroupLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [auth, setAuth] = useState<boolean | null>(null);

  useEffect(() => {
    if (pathname === "/login") {
      setAuth(true);
      return;
    }
    const ok = isAdminAuthenticated();
    setAuth(ok);
    if (!ok) router.push("/login");
  }, [pathname, router]);

  if (pathname === "/login") {
    return <>{children}</>;
  }

  if (auth === null || auth === false) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="liquid-glass-elevated rounded-full px-6 py-3 flex items-center gap-3 animate-fade-in-up">
          <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
          <span className="text-white/75 text-sm font-medium">Verificando acceso...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 pt-2.5 sm:pt-3 px-3 sm:px-6 md:pl-24 pointer-events-none">
        <div className="pointer-events-auto liquid-glass-elevated rounded-full h-12 sm:h-14 px-3.5 sm:px-5 max-w-5xl mx-auto w-full flex items-center justify-between gap-3">
          <Link href="/dashboard" className="flex items-center gap-2 sm:gap-2.5 group">
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full btn-liquid-primary flex items-center justify-center text-white font-bold text-[11px] sm:text-xs tracking-tight shrink-0">
              BF
            </span>
            <span className="text-sm sm:text-base font-bold text-white font-heading tracking-tight">
              PWA Blox
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.07] border border-white/15 text-[10px] font-medium text-white/70">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Admin
            </span>
          </Link>

          <a
            href={catalogProductsUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-pill inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-white/80 hover:text-white text-[11px] sm:text-xs font-medium"
          >
            <span>Catálogo</span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 17L17 7" />
              <path d="M7 7h10v10" />
            </svg>
          </a>
        </div>
      </header>

      <main className="flex-1 p-3.5 sm:p-6 md:p-8 pt-4 sm:pt-6 pb-24 md:pb-10 md:pl-24 max-w-5xl mx-auto w-full">
        {children}
      </main>
      <AdminDock />
      <MobileWheelNav />
    </div>
  );
}
