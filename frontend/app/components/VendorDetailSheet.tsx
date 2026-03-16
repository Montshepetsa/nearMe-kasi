"use client";

import { useState } from "react";
import { VendorIcon } from "./VendorIcon";
import type { Vendor, VendorStatus, MenuItem, OrderItem } from "@/app/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

type Props = {
  vendor: Vendor;
  userCoords: { lat: number; lng: number } | null;
  onClose: () => void;
};

function getDirectionsUrl(vendor: Vendor, userCoords: Props["userCoords"]) {
  const dest = `${vendor.location.lat},${vendor.location.lng}`;
  const origin = userCoords ? `&origin=${userCoords.lat},${userCoords.lng}` : "";
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}${origin}`;
}

function whatsappUrl(vendor: Vendor, order?: { customer_name: string; items: OrderItem[] }) {
  const num = (vendor.whatsapp_number || "").replace(/\D/g, "");
  const text = order
    ? encodeURIComponent(
        `Hi, I reserved on NearMe Kasi – ${order.customer_name}. ${order.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}`,
      )
    : encodeURIComponent(`Hi, I saw you on NearMe Kasi.`);
  return `https://wa.me/${num}?text=${text}`;
}

function statusLabel(s: VendorStatus) {
  switch (s) {
    case "open": return "Open";
    case "busy": return "Busy";
    case "closingSoon": return "Closing soon";
    case "soldOut": return "Sold out";
    case "closed": return "Closed";
    default: return s;
  }
}

function statusClass(s: VendorStatus) {
  return `status-pill status-${s}`;
}

export function VendorDetailSheet({ vendor, userCoords, onClose }: Props) {
  const [step, setStep] = useState<"view" | "reserve" | "success">("view");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [orderResult, setOrderResult] = useState<{ customer_name: string; items: OrderItem[] } | null>(null);

  const menu = vendor.menu?.filter((m) => m.available !== false) ?? [];

  function addQuantity(menuId: string) {
    setQuantities((p) => ({ ...p, [menuId]: (p[menuId] || 0) + 1 }));
  }

  function subtractQuantity(menuId: string) {
    setQuantities((p) => {
      const n = (p[menuId] || 0) - 1;
      if (n <= 0) {
        const next = { ...p };
        delete next[menuId];
        return next;
      }
      return { ...p, [menuId]: n };
    });
  }

  async function submitReservation() {
    if (!customerName.trim()) return;
    const items: OrderItem[] = [];
    for (const [menuId, qty] of Object.entries(quantities)) {
      if (qty <= 0) continue;
      const item = menu.find((m) => m.id === menuId);
      if (item) {
        items.push({
          menu_id: item.id,
          name: item.name,
          price: item.price,
          quantity: qty,
        });
      }
    }
    if (items.length === 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendor_id: vendor.id,
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim() || undefined,
          items,
          notes: notes.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to send reservation");
      }
      setOrderResult({ customer_name: customerName.trim(), items });
      setStep("success");
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Something went wrong. Try again or contact via WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  const totalItems = Object.values(quantities).reduce((a, b) => a + b, 0);

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-white/92 backdrop-blur-sm">
      <div className="flex shrink-0 items-center justify-between border-b border-border p-3">
        <h2 className="text-lg font-semibold text-text">Vendor</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-2 text-text-muted hover:bg-white-smoke/65 hover:text-text"
          aria-label="Close"
        >
          <span className="text-xl leading-none">×</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pb-8">
        {step === "view" && (
          <>
            <div className="border-b border-border p-4">
              <div className="flex gap-3">
                <VendorIcon vendor={vendor} size="lg" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-text">{vendor.name}</h3>
                  <p className="text-[11px] uppercase text-text-muted">
                    {vendor.category === "food_stall" ? "Food stall" : vendor.category}
                  </p>
                  <span className={`mt-1 inline-block ${statusClass(vendor.status)}`}>
                    {statusLabel(vendor.status)}
                  </span>
                  {typeof vendor.distanceKm === "number" && (
                    <p className="mt-1 text-[11px] text-text-muted">
                      {vendor.distanceKm.toFixed(1)} km away
                    </p>
                  )}
                </div>
              </div>
              <p className="mt-2 text-xs text-text-muted">{vendor.status_message}</p>
              <div className="mt-3 flex gap-2">
                <a
                  href={getDirectionsUrl(vendor, userCoords)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-accent/20 px-4 py-2 text-xs font-medium text-accent ring-1 ring-accent/40"
                >
                  Get directions
                </a>
                <a
                  href={whatsappUrl(vendor)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-white-smoke px-4 py-2 text-xs font-medium text-text"
                >
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="p-4">
              <h4 className="mb-2 text-sm font-semibold text-text">Menu / Price list</h4>
              {menu.length === 0 ? (
                <p className="text-xs text-text-muted">No menu yet. Ask on WhatsApp.</p>
              ) : (
                <ul className="space-y-2">
                  {menu.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-border bg-white-smoke/60 px-3 py-2"
                    >
                      <span className="text-sm text-text">{item.name}</span>
                      <span className="text-sm font-medium text-accent">
                        {item.price}
                        {item.unit ? ` / ${item.unit}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {menu.length > 0 && (
                <button
                  type="button"
                  onClick={() => setStep("reserve")}
                  className="mt-4 w-full rounded-full bg-accent py-3 text-sm font-semibold text-white"
                >
                  Reserve / Order ahead
                </button>
              )}
            </div>
          </>
        )}

        {step === "reserve" && (
          <div className="p-4">
            <button
              type="button"
              onClick={() => setStep("view")}
              className="mb-3 text-xs text-text-muted hover:text-text"
            >
              ← Back to menu
            </button>
            <h4 className="mb-3 text-sm font-semibold text-text">Your details</h4>
            <input
              type="text"
              placeholder="Your name *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mb-2 h-10 w-full rounded-xl border border-border bg-white-smoke/65 px-3 text-sm text-text"
            />
            <input
              type="tel"
              placeholder="Phone (optional)"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="mb-4 h-10 w-full rounded-xl border border-border bg-white-smoke/65 px-3 text-sm text-text"
            />
            <h4 className="mb-2 text-sm font-semibold text-text">Items</h4>
            <ul className="mb-4 space-y-2">
              {menu.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-white-smoke/60 px-3 py-2"
                >
                  <div>
                    <span className="text-sm text-text">{item.name}</span>
                    <span className="ml-2 text-xs text-text-muted">{item.price}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => subtractQuantity(item.id)}
                      className="h-8 w-8 rounded-full border border-border text-text-muted hover:bg-white-smoke"
                    >
                      −
                    </button>
                    <span className="min-w-6 text-center text-sm font-medium text-text">
                      {quantities[item.id] ?? 0}
                    </span>
                    <button
                      type="button"
                      onClick={() => addQuantity(item.id)}
                      className="h-8 w-8 rounded-full border border-border text-text-muted hover:bg-white-smoke"
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <input
              type="text"
              placeholder="Notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mb-4 h-9 w-full rounded-lg border border-border bg-white-smoke/65 px-3 text-xs text-text"
            />
            {submitError && (
              <p className="mb-3 rounded-lg border border-accent/50 bg-white-smoke/60 px-3 py-2 text-xs text-accent">
                {submitError}
              </p>
            )}
            <button
              type="button"
              disabled={submitting || !customerName.trim() || totalItems === 0}
              onClick={submitReservation}
              className="w-full rounded-full bg-accent py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {submitting ? "Sending…" : "Send reservation"}
            </button>
          </div>
        )}

        {step === "success" && orderResult && (
          <div className="p-4 text-center">
            <p className="mb-2 text-lg font-semibold text-accent">
              Reservation sent
            </p>
            <p className="mb-4 text-xs text-text-muted">
              Vendor will confirm. You can also message them on WhatsApp.
            </p>
            <a
              href={whatsappUrl(vendor, orderResult)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-full bg-accent/20 px-6 py-3 text-sm font-medium text-accent ring-1 ring-accent/40"
            >
              Open WhatsApp
            </a>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 block w-full rounded-full border border-border py-2 text-sm text-text-muted"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
