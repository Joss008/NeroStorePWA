"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchOrders, formatOrderDate, statusLabels, statusColors, type Order } from "@/lib/orders";
import { products as staticProducts, ALL_CURRENCIES } from "@/lib/products";
import { useMergedProducts } from "@/lib/useProducts";
import { formatCurrency } from "@/lib/format";
import type { Currency } from "@/lib/products";

interface DashboardStats {
  totalOrders: number;
  pending: number;
  confirmed: number;
  delivered: number;
  cancelled: number;
  totalRevenue: Record<Currency, number>;
  productCount: number;
  uniqueCustomers: number;
  topProducts: { name: string; count: number; revenue: number; currency: Currency }[];
  recentOrders: Order[];
}

export default function DashboardPage() {
  const { products } = useMergedProducts(staticProducts);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      const orders = await fetchOrders();

      const productSales = new Map<string, { count: number; revenue: Record<Currency, number> }>();
      const addSale = (key: string, currency: Currency, qty: number, revenue: number) => {
        const prev = productSales.get(key) || { count: 0, revenue: { PEN: 0, MXN: 0, COP: 0 } };
        prev.count += qty;
        prev.revenue[currency] = (prev.revenue[currency] || 0) + revenue;
        productSales.set(key, prev);
      };

      orders.forEach((o) => {
        o.items.forEach((item) => {
          addSale(item.productName, item.currency, item.quantity, item.subtotal);
        });
      });

      const topProducts = Array.from(productSales.entries())
        .map(([name, v]) => {
          const primaryCurrency = (Object.entries(v.revenue).sort((a, b) => b[1] - a[1])[0]?.[0] || "PEN") as Currency;
          return { name, count: v.count, revenue: v.revenue[primaryCurrency] || 0, currency: primaryCurrency };
        })
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      const uniqueCustomers = new Set(orders.map((o) => o.user.phone)).size;

      const totalRevenue: Record<Currency, number> = { PEN: 0, MXN: 0, COP: 0 };
      orders
        .filter((o) => o.status !== "cancelled")
        .forEach((o) => {
          o.items.forEach((item) => {
            totalRevenue[item.currency] = (totalRevenue[item.currency] || 0) + item.subtotal;
          });
        });

      if (!alive) return;
      setStats({
        totalOrders: orders.length,
        pending: orders.filter((o) => o.status === "pending").length,
        confirmed: orders.filter((o) => o.status === "confirmed").length,
        delivered: orders.filter((o) => o.status === "delivered").length,
        cancelled: orders.filter((o) => o.status === "cancelled").length,
        totalRevenue,
        productCount: products.length,
        uniqueCustomers,
        topProducts,
        recentOrders: [...orders]
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5),
      });
    })();

    return () => {
      alive = false;
    };
  }, [products]);

  if (!stats) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl liquid-glass shimmer-bg" />
          <div className="space-y-2">
            <div className="h-6 w-40 rounded-lg liquid-glass shimmer-bg" />
            <div className="h-3.5 w-56 rounded-lg liquid-glass shimmer-bg" />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="liquid-glass rounded-2xl h-24 shimmer-bg" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="liquid-glass-ruby rounded-2xl h-44 shimmer-bg" />
          <div className="liquid-glass rounded-2xl h-44 lg:col-span-2 shimmer-bg" />
        </div>
      </div>
    );
  }

  const cards = [
    {
      label: "Total Pedidos",
      value: stats.totalOrders,
      tint: "bg-accent/15 text-accent-light border-accent/30",
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
          <rect x="9" y="3" width="6" height="4" rx="1" />
        </svg>
      ),
    },
    {
      label: "Pendientes",
      value: stats.pending,
      tint: "bg-amber-400/15 text-amber-300 border-amber-400/30",
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15 15" />
        </svg>
      ),
    },
    {
      label: "Confirmados",
      value: stats.confirmed,
      tint: "bg-sky-400/15 text-sky-300 border-sky-400/30",
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ),
    },
    {
      label: "Entregados",
      value: stats.delivered,
      tint: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="M3.3 7 12 12l8.7-5M12 22V12" />
        </svg>
      ),
    },
    {
      label: "Cancelados",
      value: stats.cancelled,
      tint: "bg-rose-500/15 text-rose-300 border-rose-400/30",
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      ),
    },
    {
      label: "Clientes",
      value: stats.uniqueCustomers,
      tint: "bg-violet-400/15 text-violet-300 border-violet-400/30",
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
  ];

  const statusData = [
    { label: "Pendientes", count: stats.pending, bar: "bg-amber-400", dot: "bg-amber-400" },
    { label: "Confirmados", count: stats.confirmed, bar: "bg-sky-400", dot: "bg-sky-400" },
    { label: "Entregados", count: stats.delivered, bar: "bg-emerald-400", dot: "bg-emerald-400" },
    { label: "Cancelados", count: stats.cancelled, bar: "bg-rose-500", dot: "bg-rose-400" },
  ];
  const statusTotal = Math.max(1, stats.pending + stats.confirmed + stats.delivered + stats.cancelled);

  const revenueEntries = (Object.entries(stats.totalRevenue) as [Currency, number][])
    .filter(([, total]) => total > 0)
    .sort((a, b) => ALL_CURRENCIES.indexOf(a[0]) - ALL_CURRENCIES.indexOf(b[0]));

  const topMax = stats.topProducts[0]?.count || 1;

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in-up">
      {/* HEADER CON ACCESOS RÁPIDOS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 liquid-glass-ruby rounded-2xl flex items-center justify-center flex-shrink-0 text-accent-light">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-bold text-white font-heading">Dashboard</h1>
            <p className="hidden sm:block text-xs sm:text-sm text-white/55">Resumen de la actividad reciente</p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0 w-full sm:w-auto">
          <Link
            href="/pedidos"
            className="flex-1 sm:flex-none text-center liquid-pill px-4 py-2 rounded-full text-xs font-semibold text-white/85 hover:text-white"
          >
            Ver pedidos
          </Link>
          <Link
            href="/productos"
            className="flex-1 sm:flex-none text-center btn-liquid-primary px-4 py-2 text-xs"
          >
            + Nuevo producto
          </Link>
        </div>
      </div>

      {/* FILA DE KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="liquid-glass liquid-glass-interactive rounded-2xl p-3 sm:p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-[10px] sm:text-[11px] text-white/55 uppercase tracking-wider font-medium leading-tight">
                {c.label}
              </p>
              <span
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl border backdrop-blur-md flex items-center justify-center flex-shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] ${c.tint}`}
              >
                {c.icon}
              </span>
            </div>
            <p className="text-xl sm:text-3xl font-bold text-white mt-2 sm:mt-2.5 tabular-nums font-heading">
              {c.value}
            </p>
          </div>
        ))}
      </div>

      {/* INGRESOS + DISTRIBUCIÓN DE ESTADOS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="liquid-glass-ruby rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs text-white/65 uppercase tracking-wider font-medium">
              Ingresos Totales
            </p>
            <span className="w-8 h-8 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-accent-light">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </span>
          </div>
          <div className="space-y-2.5 flex-1">
            {revenueEntries.length === 0 ? (
              <p className="text-2xl font-bold text-white/90 tabular-nums font-heading">S/ 0</p>
            ) : (
              revenueEntries.map(([c, total]) => (
                <div key={c} className="flex items-baseline justify-between gap-3">
                  <span className="text-[11px] text-white/55 uppercase tracking-wider font-medium">
                    {c}
                  </span>
                  <span
                    className={`text-xl font-bold tabular-nums font-heading ${
                      c === "PEN" ? "text-accent-light glow-text" : "text-white/90"
                    }`}
                  >
                    {formatCurrency(total, c)}
                  </span>
                </div>
              ))
            )}
          </div>
          <p className="text-[11px] text-white/45 mt-4 pt-3 border-t border-white/10">
            Excluye pedidos cancelados
          </p>
        </div>

        <div className="liquid-glass rounded-2xl p-5 lg:col-span-2">
          <p className="text-xs text-white/60 uppercase tracking-wider font-medium mb-4">
            Distribución de Estados
          </p>
          <div className="h-3 rounded-full liquid-glass-well overflow-hidden flex mb-4 p-0.5 gap-0.5">
            {statusData
              .filter((s) => s.count > 0)
              .map((s) => (
                <div
                  key={s.label}
                  className={`${s.bar} h-full first:rounded-l-full last:rounded-r-full transition-all duration-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]`}
                  style={{ width: `${(s.count / statusTotal) * 100}%` }}
                />
              ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {statusData.map((s) => (
              <div key={s.label} className="liquid-glass-well rounded-xl p-3">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className={`w-2 h-2 rounded-full ${s.dot} shadow-[0_0_8px_currentColor]`} />
                  <span className="text-[10px] text-white/55 uppercase tracking-wider truncate font-medium">
                    {s.label}
                  </span>
                </div>
                <p className="text-xl font-bold text-white tabular-nums font-heading">{s.count}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MÁS VENDIDOS + PEDIDOS RECIENTES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="liquid-glass rounded-2xl p-5">
          <p className="text-xs text-white/60 uppercase tracking-wider font-medium mb-4">
            Más Vendidos
          </p>
          {stats.topProducts.length === 0 ? (
            <p className="text-white/45 text-sm">Sin ventas aún</p>
          ) : (
            <div className="space-y-4">
              {stats.topProducts.map((p, i) => (
                <div key={p.name} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-accent/15 border border-accent/30 text-accent-light text-[11px] font-bold flex items-center justify-center flex-shrink-0 tabular-nums">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm text-white font-medium truncate">{p.name}</span>
                      <span className="text-xs text-white/50 flex-shrink-0 tabular-nums">
                        {p.count} ventas
                      </span>
                    </div>
                    <div className="h-1.5 liquid-glass-well rounded-full overflow-hidden mt-1.5">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.max(4, (p.count / topMax) * 100)}%`,
                          background: "linear-gradient(90deg, #fb7185 0%, #ef4444 100%)",
                          boxShadow: "0 0 10px rgba(239, 68, 68, 0.55)",
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-accent-light flex-shrink-0 text-right tabular-nums">
                    {formatCurrency(p.revenue, p.currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="liquid-glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4 gap-2">
            <p className="text-xs text-white/60 uppercase tracking-wider font-medium">
              Pedidos Recientes
            </p>
            <Link
              href="/pedidos"
              className="text-accent-light text-xs font-medium hover:text-white transition-colors whitespace-nowrap"
            >
              Ver todos →
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="text-white/45 text-sm">No hay pedidos aún</p>
          ) : (
            <div className="space-y-2.5">
              {stats.recentOrders.map((o) => {
                const primaryCurrency = (Object.entries(o.totalsByCurrency || {}).sort(
                  (a, b) => b[1] - a[1]
                )[0]?.[0] || "PEN") as Currency;
                const total = (o.totalsByCurrency || {})[primaryCurrency] || 0;
                return (
                  <div
                    key={o.code}
                    className="flex items-center gap-3 liquid-glass-well rounded-xl px-3.5 py-2.5 hover:border-white/20 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs text-accent-light font-semibold">
                          {o.code}
                        </span>
                        <span
                          className={`text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border backdrop-blur-md ${statusColors[o.status]}`}
                        >
                          {statusLabels[o.status]}
                        </span>
                      </div>
                      <p className="text-xs text-white/55 truncate mt-1">
                        {o.user.name} · {formatOrderDate(o.createdAt)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-white flex-shrink-0 tabular-nums">
                      {formatCurrency(total, primaryCurrency)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
