"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { adminLogout } from "@/lib/admin";
import { catalogProductsUrl } from "@/lib/catalog";

interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: React.ReactNode;
}

const IconDashboard = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="9" rx="1.5" />
    <rect x="14" y="3" width="7" height="5" rx="1.5" />
    <rect x="14" y="12" width="7" height="9" rx="1.5" />
    <rect x="3" y="16" width="7" height="5" rx="1.5" />
  </svg>
);

const IconOrders = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
    <rect x="9" y="3" width="6" height="4" rx="1" />
    <path d="M9 12h6M9 16h4" />
  </svg>
);

const IconProducts = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="M3.3 7 12 12l8.7-5M12 22V12" />
  </svg>
);

const IconPayment = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
    <line x1="6" y1="15" x2="10" y2="15" />
  </svg>
);

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Inicio", path: "/dashboard", icon: <IconDashboard /> },
  { id: "pedidos", label: "Pedidos", path: "/pedidos", icon: <IconOrders /> },
  { id: "productos", label: "Productos", path: "/productos", icon: <IconProducts /> },
  { id: "pagos", label: "Pagos", path: "/medios-pago", icon: <IconPayment /> },
];

export default function MobileWheelNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setExpanded(false);
  }, [pathname]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded]);

  const activeItem = NAV_ITEMS.find((item) => pathname === item.path) || NAV_ITEMS[0];

  function handleLogout() {
    adminLogout();
    setExpanded(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="md:hidden">
      {/* Backdrop sutil para cerrar al tocar fuera */}
      <div
        aria-hidden="true"
        onClick={() => setExpanded(false)}
        className={`fixed inset-0 z-40 bg-black/45 backdrop-blur-sm transition-opacity duration-300 ${
          expanded ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Cápsula retráctil Liquid Glass centrada abajo */}
      <nav
        aria-label="Navegación móvil"
        className="fixed left-1/2 -translate-x-1/2 z-50 flex justify-center w-full px-3 pointer-events-none"
        style={{
          bottom: "max(1rem, env(safe-area-inset-bottom))",
        }}
      >
        <div
          className={`pointer-events-auto liquid-glass-elevated overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            expanded
              ? "w-full max-w-[380px] rounded-[26px] p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
              : "w-auto rounded-full p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.75)]"
          }`}
        >
          {!expanded ? (
            /* Estado contraído: pill compacto con la sección actual */
            <button
              type="button"
              onClick={() => setExpanded(true)}
              aria-expanded={false}
              aria-label="Expandir menú de navegación"
              className="flex items-center gap-2.5 pr-3 pl-1 py-0.5 rounded-full active:scale-95 transition-transform"
            >
              <span className="w-9 h-9 rounded-full btn-liquid-primary flex items-center justify-center text-white shrink-0">
                {activeItem.icon}
              </span>
              <span className="text-xs font-semibold text-white tracking-tight">
                {activeItem.label}
              </span>
              <span className="w-5 h-5 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white/75">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="18 15 12 9 6 15" />
                </svg>
              </span>
            </button>
          ) : (
            /* Estado expandido: barra de secciones + utilidades */
            <div className="space-y-2 animate-fade-in-up">
              <div className="grid grid-cols-4 gap-1.5">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = pathname === item.path;
                  return (
                    <Link
                      key={item.id}
                      href={item.path}
                      onClick={() => setExpanded(false)}
                      aria-current={isActive ? "page" : undefined}
                      style={{ animationDelay: `${idx * 30}ms` }}
                      className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-2xl text-[11px] font-semibold transition-all active:scale-95 ${
                        isActive
                          ? "btn-liquid-primary text-white"
                          : "text-white/75 hover:text-white hover:bg-white/[0.08]"
                      }`}
                    >
                      {item.icon}
                      <span className="truncate max-w-full">{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 px-1">
                <a
                  href={catalogProductsUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setExpanded(false)}
                  className="liquid-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium text-white/85 hover:text-white"
                >
                  <span>Catálogo</span>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 17L17 7" />
                    <path d="M7 7h10v10" />
                  </svg>
                </a>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-3 py-1.5 rounded-full text-[11px] font-medium text-rose-300 bg-rose-500/15 border border-rose-400/30 active:scale-95 transition-transform"
                  >
                    Salir
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    aria-label="Contraer menú"
                    className="w-8 h-8 rounded-full liquid-pill flex items-center justify-center text-white/80 hover:text-white active:scale-90 transition-transform"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}
