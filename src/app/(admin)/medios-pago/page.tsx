"use client";

import { useEffect, useRef, useState } from "react";
import {
  type PaymentMethod,
  generatePaymentMethodId,
  readStoredPaymentMethods,
  writeStoredPaymentMethods,
  fetchRemotePaymentMethods,
  saveRemotePaymentMethods,
} from "@/lib/paymentMethods";

const MAX_IMAGE_BYTES = 1.5 * 1024 * 1024;

interface FormState {
  id: string | null;
  name: string;
  accountHolder: string;
  accountNumber: string;
  currency: string;
  imageData: string;
  enabled: boolean;
}

const emptyForm: FormState = {
  id: null,
  name: "",
  accountHolder: "",
  accountNumber: "",
  currency: "",
  imageData: "",
  enabled: true,
};

export default function MediosPagoPage() {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState<PaymentMethod | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;

    const cached = readStoredPaymentMethods();
    if (cached.length > 0) setMethods(cached);

    fetchRemotePaymentMethods().then(async (remote) => {
      if (cancelled) return;
      if (remote && remote.length > 0) {
        setMethods(remote);
        writeStoredPaymentMethods(remote);
      } else {
        const local = readStoredPaymentMethods();
        if (local.length > 0) {
          await saveRemotePaymentMethods(local);
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  async function persist(next: PaymentMethod[]): Promise<boolean> {
    setMethods(next);
    writeStoredPaymentMethods(next);
    const ok = await saveRemotePaymentMethods(next);
    if (!ok) {
      setError(
        "No se pudo guardar en el servidor. Se guardó localmente y se reintentará al recargar."
      );
    }
    return ok;
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("El archivo debe ser una imagen (PNG, JPG, etc).");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("La imagen es muy grande (máx. 1.5 MB). Comprime la imagen e inténtalo de nuevo.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === "string") {
        setForm((prev) => ({ ...prev, imageData: result }));
        setError("");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function openEdit(m: PaymentMethod) {
    setForm({
      id: m.id,
      name: m.name,
      accountHolder: m.accountHolder || "",
      accountNumber: m.accountNumber || "",
      currency: m.currency || "",
      imageData: m.imageData || "",
      enabled: m.enabled !== false,
    });
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("El nombre del medio de pago es obligatorio.");
      return;
    }
    setSaving(true);
    try {
      const entry: PaymentMethod = {
        id: form.id || generatePaymentMethodId(),
        name: form.name.trim(),
        accountHolder: form.accountHolder.trim() || undefined,
        accountNumber: form.accountNumber.trim() || undefined,
        currency: form.currency || undefined,
        imageData: form.imageData || undefined,
        enabled: form.enabled,
      };
      const next = form.id
        ? methods.map((m) => (m.id === form.id ? entry : m))
        : [...methods, entry];
      const ok = await persist(next);
      setForm(emptyForm);
      setShowForm(false);
      if (ok) setError("");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(m: PaymentMethod) {
    await persist(methods.map((x) => (x.id === m.id ? { ...x, enabled: x.enabled === false } : x)));
  }

  async function confirmDelete() {
    if (!toDelete) return;
    await persist(methods.filter((m) => m.id !== toDelete.id));
    setToDelete(null);
  }

  return (
    <div className="animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-7">
        <div className="flex items-center gap-3 sm:gap-4">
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
              <rect x="2" y="5" width="20" height="14" rx="2.5" />
              <line x1="2" y1="10" x2="22" y2="10" />
              <line x1="6" y1="15" x2="10" y2="15" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white font-heading">Medios de Pago</h1>
            <p className="hidden sm:block text-sm text-white/55">
              Configura los métodos que verán tus clientes al hacer el pedido
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setForm(emptyForm);
            setError("");
            setShowForm((v) => !v);
          }}
          className={
            showForm
              ? "liquid-pill text-white/85 hover:text-white px-4 sm:px-5 py-2.5 rounded-full font-semibold text-xs sm:text-sm w-full sm:w-auto"
              : "btn-liquid-primary px-4 sm:px-5 py-2.5 text-xs sm:text-sm w-full sm:w-auto"
          }
        >
          {showForm ? "Cerrar formulario" : "+ Agregar medio de pago"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="liquid-glass-elevated rounded-3xl p-5 sm:p-7 mb-6 space-y-4 animate-fade-in-up"
        >
          <h3 className="text-base font-semibold text-white font-heading">
            {form.id ? "Editar medio de pago" : "Nuevo medio de pago"}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-base">Nombre *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Ej: Yape, BCP Soles, OXXO..."
                className="liquid-input"
              />
            </div>
            <div>
              <label className="label-base">Moneda (opcional)</label>
              <select
                value={form.currency}
                onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
                className="liquid-input"
              >
                <option value="">Sin moneda</option>
                <option value="PEN">PEN (Perú)</option>
                <option value="MXN">MXN (México)</option>
                <option value="COP">COP (Colombia)</option>
              </select>
            </div>
            <div>
              <label className="label-base">Titular (opcional)</label>
              <input
                type="text"
                value={form.accountHolder}
                onChange={(e) => setForm((p) => ({ ...p, accountHolder: e.target.value }))}
                placeholder="Ej: Juan Pérez"
                className="liquid-input"
              />
            </div>
            <div>
              <label className="label-base">Número de cuenta / teléfono (opcional)</label>
              <input
                type="text"
                value={form.accountNumber}
                onChange={(e) => setForm((p) => ({ ...p, accountNumber: e.target.value }))}
                placeholder="Ej: 987 654 321 o 00-11-222-333"
                className="liquid-input font-mono"
              />
            </div>
          </div>

          <div>
            <label className="label-base">Imagen QR / logo (opcional, máx 1.5 MB)</label>
            <div className="flex items-center gap-4 flex-wrap">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="liquid-glass-well border-dashed !border-white/25 hover:!border-accent-light rounded-xl px-4 py-3 text-xs font-medium text-white/75 hover:text-white transition-colors inline-flex items-center gap-2"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <span>{form.imageData ? "Cambiar imagen" : "Subir imagen"}</span>
              </button>
              {form.imageData && (
                <div className="flex items-center gap-3">
                  <img
                    src={form.imageData}
                    alt="Vista previa"
                    className="w-16 h-16 rounded-xl object-contain bg-white p-1.5 border border-white/20 shadow-md"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, imageData: "" }))}
                    className="text-xs text-rose-300 hover:text-rose-200 hover:underline font-medium"
                  >
                    Quitar
                  </button>
                </div>
              )}
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer liquid-glass-well px-3.5 py-2.5 rounded-xl">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(e) => setForm((p) => ({ ...p, enabled: e.target.checked }))}
              className="w-4 h-4 rounded accent-accent"
            />
            <span className="text-sm text-white/80">Visible para los clientes</span>
          </label>

          {error && (
            <p className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/35 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="btn-liquid-primary px-6 py-2.5 text-sm"
            >
              {saving ? "Guardando..." : form.id ? "Guardar cambios" : "Agregar"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setForm(emptyForm);
                setError("");
              }}
              className="liquid-pill text-white/80 hover:text-white px-6 py-2.5 rounded-full font-semibold text-sm"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {methods.length === 0 ? (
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
              <rect x="2" y="5" width="20" height="14" rx="2.5" />
              <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
          </div>
          <p className="text-white/85 font-semibold mb-1.5 text-lg font-heading">
            No hay medios de pago configurados
          </p>
          <p className="text-white/50 text-sm">
            Agrega Yape, transferencias, QR u otros métodos para que tus clientes puedan pagar
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {methods.map((m) => (
            <div
              key={m.id}
              className={`liquid-glass liquid-glass-interactive rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 ${
                m.enabled === false ? "opacity-55" : ""
              }`}
            >
              <div className="flex items-center gap-4 min-w-0 flex-1">
                {m.imageData || m.imageUrl ? (
                  <img
                    src={m.imageData || m.imageUrl}
                    alt={m.name}
                    className="w-14 h-14 rounded-xl object-contain bg-white p-1.5 border border-white/20 flex-shrink-0 shadow-sm"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl liquid-glass-well flex items-center justify-center text-white/65 flex-shrink-0">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="2" y="5" width="20" height="14" rx="2.5" />
                      <line x1="2" y1="10" x2="22" y2="10" />
                    </svg>
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-white text-sm">{m.name}</p>
                    {m.currency && (
                      <span className="inline-block text-[10px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-white/[0.08] text-white/75 border border-white/15">
                        {m.currency}
                      </span>
                    )}
                    {m.enabled === false && (
                      <span className="inline-block text-[10px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-400/35">
                        Oculto
                      </span>
                    )}
                  </div>
                  {m.accountNumber && (
                    <p className="text-xs text-white/55 font-mono truncate mt-0.5">
                      {m.accountHolder ? `${m.accountHolder} · ` : ""}
                      {m.accountNumber}
                    </p>
                  )}
                  {!m.accountNumber && m.accountHolder && (
                    <p className="text-xs text-white/55 truncate mt-0.5">{m.accountHolder}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 flex-shrink-0 pt-2 sm:pt-0 border-t border-white/10 sm:border-t-0">
                <button
                  onClick={() => handleToggle(m)}
                  className="liquid-pill text-xs text-white/75 hover:text-white px-3.5 py-1.5 rounded-full font-medium"
                >
                  {m.enabled === false ? "Mostrar" : "Ocultar"}
                </button>
                <button
                  onClick={() => openEdit(m)}
                  className="liquid-pill text-xs text-accent-light hover:text-white px-3 py-1.5 rounded-full font-medium"
                >
                  Editar
                </button>
                <button
                  onClick={() => setToDelete(m)}
                  className="text-xs text-rose-300 hover:text-rose-200 hover:bg-rose-500/15 px-3 py-1.5 rounded-full transition-colors font-medium"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {toDelete && (
        <div className="fixed inset-0 z-50 modal-overlay flex items-center justify-center p-4 animate-fade-in-up">
          <div className="liquid-glass-elevated rounded-3xl p-6 sm:p-7 max-w-sm w-full animate-scale-in">
            <h3 className="text-lg font-bold text-white mb-2 font-heading">
              Eliminar medio de pago
            </h3>
            <p className="text-sm text-white/65 mb-6 leading-relaxed">
              ¿Deseas eliminar <span className="text-white font-semibold">&ldquo;{toDelete.name}&rdquo;</span>?
              Dejará de estar disponible en el checkout.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setToDelete(null)}
                className="liquid-pill text-white/80 hover:text-white px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDelete}
                className="btn-liquid-primary px-5 py-2.5 text-xs sm:text-sm"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
