"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminLogout } from "@/lib/admin";
import { catalogProductsUrl } from "@/lib/catalog";
import BrandLogo from "@/components/BrandLogo";

const navItems = [
  { path: "/dashboard", label: "Dashboard" },
  { path: "/pedidos", label: "Pedidos" },
  { path: "/productos", label: "Productos" },
  { path: "/medios-pago", label: "Medios de pago" },
];

interface Props {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export default function AdminSidebar({ mobileOpen = false, onClose }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (mobileOpen && onClose) {
      onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  function handleLogout() {
    adminLogout();
    setConfirmLogout(false);
    router.push("/login");
    router.refresh();
  }

  const content = (
    <>
      <Link
        href="/dashboard"
        aria-label="NeroStore Admin"
        className="mb-6 sm:mb-8 flex items-center gap-2 group"
        onClick={onClose}
      >
        <BrandLogo className="h-12 w-36" />
      </Link>

      <nav className="space-y-1.5 flex-1">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              onClick={onClose}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all ${
                isActive
                  ? "liquid-glass-ruby text-white font-semibold"
                  : "text-white/60 hover:bg-white/[0.07] hover:text-white border border-transparent"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-white/10 space-y-2">
        <a
          href={catalogProductsUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-white/65 hover:bg-white/[0.07] hover:text-white transition-all"
        >
          <span>Ver Catálogo Público</span>
          <span>↗</span>
        </a>

        {confirmLogout ? (
          <div className="liquid-glass-well rounded-xl p-3 space-y-2">
            <p className="text-xs text-white/75">¿Cerrar sesión?</p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmLogout(false)}
                className="flex-1 liquid-pill text-white/75 py-1.5 rounded-lg text-xs"
              >
                Cancelar
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 btn-liquid-primary py-1.5 rounded-lg text-xs"
              >
                Salir
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setConfirmLogout(true)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-white/60 hover:bg-red-500/10 hover:text-red-300 transition-all"
          >
            Cerrar Sesión
          </button>
        )}
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden md:flex w-64 liquid-glass border-r border-white/15 p-4 flex-col min-h-screen sticky top-0 self-start">
        {content}
      </aside>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 modal-overlay"
            onClick={onClose}
          />
          <aside className="relative w-72 max-w-[85vw] liquid-glass-elevated border-r border-white/20 p-4 flex flex-col h-full overflow-y-auto">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 liquid-pill w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white"
              aria-label="Cerrar menú"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
