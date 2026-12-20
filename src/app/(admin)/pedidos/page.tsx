"use client";

import { useEffect, useState } from "react";
import {
  fetchOrders,
  updateOrderStatus,
  formatOrderDate,
  statusLabels,
  statusColors,
  type Order,
} from "@/lib/orders";
import { formatCurrency } from "@/lib/format";
import type { Currency } from "@/lib/products";

const STATUSES: Array<Order["status"] | "ALL"> = [
  "ALL",
  "pending",
  "confirmed",
  "delivered",
  "cancelled",
];

export default function PedidosPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<Order["status"] | "ALL">("ALL");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setLightbox(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  useEffect(() => {
    let cancelled = false;

    fetchOrders().then((remote) => {
      if (!cancelled) setOrders(remote);
    });

    const poll = setInterval(() => {
      fetchOrders().then((remote) => {
        if (!cancelled) setOrders(remote);
      });
    }, 20000);

    return () => {
      cancelled = true;
      clearInterval(poll);
    };
  }, []);

  async function refresh() {
    const remote = await fetchOrders();
    setOrders(remote);
  }

  async function handleStatusChange(code: string, newStatus: Order["status"]) {
    setOrders((prev) => prev.map((o) => (o.code === code ? { ...o, status: newStatus } : o)));
    await updateOrderStatus(code, newStatus);
    refresh();
  }

  const filtered = orders.filter((o) => {
    const matchStatus = filter === "ALL" || o.status === filter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      o.code.toLowerCase().includes(q) ||
      o.user.name.toLowerCase().includes(q) ||
      o.user.phone.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const filterCounts = {
    ALL: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    confirmed: orders.filter((o) => o.status === "confirmed").length,
    delivered: orders.filter((o) => o.status === "delivered").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length,
  };

  return (
    <div className="animate-fade-in-up">
      <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-7">
        <div className="w-10 h-10 sm:w-12 sm:h-12 liquid-glass-ruby rounded-2xl flex items-center justify-center text-accent-light shrink-0">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
            <rect x="9" y="3" width="6" height="4" rx="1" />
            <path d="M9 12h6M9 16h4" />
          </svg>
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-heading">Pedidos</h1>
          <p className="hidden sm:block text-sm text-white/55">Gestiona los pedidos de los clientes</p>
        </div>
      </div>

      <div className="liquid-glass rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3.5 mb-5 sm:mb-6">
        <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto scrollbar-hide gap-1.5 sm:gap-2 pb-0.5 sm:pb-0">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 transition-all ${
                filter === s
                  ? "btn-liquid-primary"
                  : "liquid-pill text-white/70 hover:text-white"
              }`}
            >
              {s === "ALL" ? "Todos" : statusLabels[s]} ({filterCounts[s]})
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código, nombre o teléfono..."
            className="liquid-input !rounded-full pl-9 pr-4 py-2 text-xs"
          />
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 modal-overlay flex items-center justify-center p-4 cursor-zoom-out animate-fade-in-up"
          onClick={() => setLightbox(null)}
        >
          <div
            className="liquid-glass-elevated p-2 rounded-2xl max-w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightbox}
              alt="Comprobante de pago"
              className="max-h-[82vh] max-w-full rounded-xl"
            />
          </div>
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full liquid-glass-elevated text-white/80 hover:text-white text-base flex items-center justify-center transition-colors"
            aria-label="Cerrar vista previa"
          >
            ✕
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-12 text-center">
          <div className="w-16 h-16 rounded-2xl liquid-glass-well flex items-center justify-center mx-auto mb-4 text-white/60">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
              <rect x="9" y="3" width="6" height="4" rx="1" />
            </svg>
          </div>
          <p className="text-white/85 font-semibold mb-1.5 text-lg font-heading">
            {orders.length === 0 ? "No hay pedidos aún" : "No hay pedidos con ese filtro"}
          </p>
          <p className="text-white/50 text-sm">
            Los pedidos aparecerán aquí cuando los clientes los envíen
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <OrderRow
              key={order.code}
              order={order}
              expanded={expanded === order.code}
              onToggle={() => setExpanded(expanded === order.code ? null : order.code)}
              onStatusChange={(status) => handleStatusChange(order.code, status)}
              onOpenReceipt={setLightbox}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface OrderRowProps {
  order: Order;
  expanded: boolean;
  onToggle: () => void;
  onStatusChange: (s: Order["status"]) => void;
  onOpenReceipt: (src: string) => void;
}

function OrderRow({ order, expanded, onToggle, onStatusChange, onOpenReceipt }: OrderRowProps) {
  const totals = order.totalsByCurrency || {};

  return (
    <div className="liquid-glass liquid-glass-interactive rounded-2xl overflow-hidden">
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 px-3.5 sm:px-5 py-3 sm:py-4 cursor-pointer hover:bg-white/[0.03] transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <span className="font-mono font-bold text-accent-light text-xs sm:text-sm whitespace-nowrap px-2 sm:px-2.5 py-1 rounded-lg bg-accent/10 border border-accent/25">
            {order.code}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-white text-sm truncate">{order.user.name}</p>
            <p className="text-[11px] sm:text-xs text-white/50 truncate tabular-nums">
              {order.user.countryFlag || ""} {order.user.countryCode || ""} {order.user.phone}
            </p>
          </div>
          <span className="sm:hidden text-white/45 text-xs shrink-0">{expanded ? "▲" : "▼"}</span>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3.5 flex-wrap pt-2 sm:pt-0 border-t border-white/10 sm:border-t-0">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-white/55 tabular-nums">{order.items.length} items</p>
            <p className="text-xs text-white/45">{formatOrderDate(order.createdAt)}</p>
          </div>
          <span
            className={`text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full border backdrop-blur-md ${statusColors[order.status]}`}
          >
            {statusLabels[order.status]}
          </span>
          <select
            value={order.status}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onStatusChange(e.target.value as Order["status"])}
            className="liquid-glass-well rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-accent-light transition-colors cursor-pointer"
          >
            <option value="pending">Pendiente</option>
            <option value="confirmed">Confirmado</option>
            <option value="delivered">Entregado</option>
            <option value="cancelled">Cancelado</option>
          </select>
          <span className="hidden sm:inline text-white/45 text-xs w-5 text-center">
            {expanded ? "▲" : "▼"}
          </span>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-white/10 px-4 sm:px-5 py-4 sm:py-5 space-y-4 sm:space-y-5 bg-black/20">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            <InfoBox label="Cliente" value={order.user.name} />
            <InfoBox
              label="Teléfono"
              value={`${order.user.countryFlag || ""} ${order.user.countryCode || ""} ${order.user.phone}`.trim()}
            />
            <InfoBox label="Items" value={`${order.items.length}`} />
            <div className="liquid-glass-well rounded-xl p-3">
              <p className="text-[10px] font-medium tracking-wider uppercase text-white/50 mb-1">
                Total
              </p>
              <div className="space-y-0.5 tabular-nums">
                {(Object.entries(totals) as [Currency, number][])
                  .filter(([, v]) => v > 0)
                  .map(([c, v]) => (
                    <p key={c} className="text-sm text-accent-light font-bold">
                      {formatCurrency(v, c)}
                    </p>
                  ))}
                {Object.values(totals).every((v) => !v) && (
                  <p className="text-sm text-accent-light font-bold">
                    {formatCurrency(order.total, order.currency as Currency)}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wider uppercase text-accent-light mb-3">
              Items del pedido
            </h4>
            <div className="space-y-2.5">
              {order.items.map((item, idx) => (
                <div key={idx} className="liquid-glass-well rounded-xl p-4">
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <div>
                      <p className="font-semibold text-white text-sm">{item.productName}</p>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <span className="inline-block text-[10px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-accent/15 text-accent-light border border-accent/30">
                          {item.category}
                        </span>
                        <span className="inline-block text-[10px] font-medium tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-white/[0.08] text-white/75 border border-white/15">
                          {item.currency}
                        </span>
                        {item.mode && (
                          <span
                            className={`inline-block text-[10px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full border ${
                              item.mode === "permanente"
                                ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                                : "bg-amber-500/15 text-amber-300 border-amber-400/30"
                            }`}
                          >
                            {item.mode === "permanente" ? "Permanente" : "Físico"}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right text-sm tabular-nums">
                      <p className="text-white/85">
                        {item.quantity}× {formatCurrency(item.price, item.currency)}
                      </p>
                      <p className="text-accent-light font-bold">
                        {formatCurrency(item.subtotal, item.currency)}
                      </p>
                    </div>
                  </div>
                  {item.notes && (
                    <p className="text-xs text-white/60 mt-2.5 pt-2 border-t border-white/10">
                      {item.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InfoBox
              label="Método de Pago"
              value={order.paymentMethod
                .replace(/-/g, " ")
                .replace(/\b\w/g, (c) => c.toUpperCase())}
            />
            <InfoBox label="Fecha" value={formatOrderDate(order.createdAt)} />
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wider uppercase text-accent-light mb-3">
              Comprobante de pago
            </h4>
            {order.receiptImageData ? (
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenReceipt(order.receiptImageData!)}
                  className="group relative w-20 h-20 rounded-xl overflow-hidden border border-white/20 hover:border-accent-light transition-all cursor-zoom-in flex-shrink-0 shadow-lg"
                  title="Click para ampliar"
                >
                  <img
                    src={order.receiptImageData}
                    alt="Comprobante de pago"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <span className="absolute inset-0 bg-black/0 group-hover:bg-black/45 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 text-white text-[11px] font-semibold">
                      Ampliar
                    </span>
                  </span>
                </button>
                <p className="text-xs text-white/55 leading-relaxed">
                  Imagen adjunta por el cliente.
                  <br />
                  Haz clic para ampliar y validar el pago.
                </p>
              </div>
            ) : (
              <p className="text-sm text-white/50 liquid-glass-well rounded-xl px-4 py-3">
                Sin comprobante adjunto
              </p>
            )}
          </div>

          {order.notes && (
            <div>
              <h4 className="text-xs font-semibold tracking-wider uppercase text-accent-light mb-2">
                Notas del pedido
              </h4>
              <p className="text-sm text-white/75 liquid-glass-well rounded-xl p-4">
                {order.notes}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function InfoBox({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="liquid-glass-well rounded-xl p-3">
      <p className="text-[10px] font-medium tracking-wider uppercase text-white/50 mb-1">
        {label}
      </p>
      <p className={`text-sm truncate ${accent ? "text-accent-light font-bold" : "text-white"}`}>
        {value}
      </p>
    </div>
  );
}
