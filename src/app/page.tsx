"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin";

export default function AdminIndex() {
  const router = useRouter();

  useEffect(() => {
    if (isAdminAuthenticated()) {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="liquid-glass-elevated rounded-full px-6 py-3 flex items-center gap-3 animate-fade-in-up">
        <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
        <span className="text-white/75 text-sm font-medium">Cargando panel...</span>
      </div>
    </div>
  );
}
