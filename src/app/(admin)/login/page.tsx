"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { adminLogin, isAdminAuthenticated } from "@/lib/admin";
import BrandLogo from "@/components/BrandLogo";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAdminAuthenticated()) {
      router.push("/dashboard");
    }
  }, [router]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!password) {
      setError("Ingresa la contraseña");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      const result = adminLogin(password);
      if (result.ok) {
        router.push("/dashboard");
      } else {
        setError(result.error || "Error de autenticación");
        setSubmitting(false);
      }
    }, 400);
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full">
        <div className="flex justify-center mb-7">
          <Link href="/dashboard" aria-label="NeroStore Admin" className="inline-flex items-center gap-2 group">
            <BrandLogo className="h-14 w-40 sm:h-16 sm:w-44 drop-shadow-[0_10px_24px_rgba(239,68,68,0.28)] transition-transform duration-300 group-hover:scale-[1.03]" />
          </Link>
        </div>

        <div className="liquid-glass-elevated rounded-3xl p-7 sm:p-9 animate-fade-in-up">
          <div className="w-14 h-14 rounded-2xl liquid-glass-ruby flex items-center justify-center mx-auto mb-5 text-accent-light">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="11" width="18" height="11" rx="2.5" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-white text-center mb-1.5 font-heading">
            Acceso Administrativo
          </h1>
          <p className="text-white/55 text-xs sm:text-sm text-center mb-7">
            Ingresa la contraseña para continuar
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-password" className="label-base">
                Contraseña
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="••••••••"
                className="liquid-input"
                autoFocus
              />
              {error && (
                <p role="alert" className="text-red-300 text-xs mt-2 font-medium">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-liquid-primary py-3.5 text-sm mt-1"
            >
              {submitting ? "Verificando..." : "Ingresar"}
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-white/10">
            <p className="text-white/45 text-xs text-center leading-relaxed">
              Sesión expira en 8 horas. Por seguridad, no compartas la contraseña.
            </p>
          </div>
        </div>

        <p className="text-center mt-6 text-white/45 text-xs">
          Esta PWA alimenta el catálogo público en tiempo real.
        </p>
      </div>
    </div>
  );
}
