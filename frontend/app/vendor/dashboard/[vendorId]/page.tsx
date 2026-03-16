"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { Vendor as VendorType, VendorStatus, MenuItem, Order } from "@/app/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

const statusOptions: { value: VendorStatus; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "busy", label: "Busy" },
  { value: "closingSoon", label: "Closing soon" },
  { value: "soldOut", label: "Sold out" },
  { value: "closed", label: "Closed" },
];

function statusClass(status: VendorStatus) {
  return `status-pill status-${status}`;
}

function orderStatusLabel(s: Order["status"]) {
  switch (s) {
    case "pending":
      return "Pending";
    case "confirmed":
      return "Confirmed";
    case "ready_for_pickup":
      return "Ready for pickup";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    default:
      return s;
  }
}

export default function VendorDashboardPage() {
  const params = useParams<{ vendorId: string }>();
  const vendorId = params.vendorId;

  const [vendor, setVendor] = useState<VendorType | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<VendorStatus>("open");
  const [statusMessage, setStatusMessage] = useState("");
  const [iconUrl, setIconUrl] = useState("");
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [menuEdit, setMenuEdit] = useState<{ name: string; price: string; unit: string } | null>(null);
  const [pickupTime, setPickupTime] = useState<Record<string, string>>({});

  useEffect(() => {
    async function fetchVendor() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE}/vendors/${vendorId}`);
        if (!res.ok) throw new Error("Unable to load vendor");
        const data: VendorType = await res.json();
        setVendor(data);
        setStatus(data.status);
        setStatusMessage(data.status_message);
        setIconUrl(data.icon_url || "");
        setMenu(data.menu || []);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong loading data.");
      } finally {
        setLoading(false);
      }
    }

    if (vendorId) void fetchVendor();
  }, [vendorId]);

  useEffect(() => {
    if (!vendorId) return;
    async function fetchOrders() {
      try {
        const res = await fetch(`${API_BASE}/orders?vendor_id=${vendorId}`);
        if (res.ok) {
          const data: Order[] = await res.json();
          setOrders(data);
        }
      } catch {
        // ignore
      }
    }
    fetchOrders();
    const id = setInterval(fetchOrders, 15000);
    return () => clearInterval(id);
  }, [vendorId]);

  async function updateStatus(nextStatus: VendorStatus) {
    if (!vendor) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/vendors/${vendor.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, status_message: statusMessage }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      const data: VendorType = await res.json();
      setVendor(data);
      setStatus(data.status);
      setStatusMessage(data.status_message);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update your status.");
    } finally {
      setSaving(false);
    }
  }

  async function saveMessage() {
    if (!vendor) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/vendors/${vendor.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, status_message: statusMessage }),
      });
      if (!res.ok) throw new Error("Failed to save");
      const data: VendorType = await res.json();
      setVendor(data);
      setStatus(data.status);
      setStatusMessage(data.status_message);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save your message.");
    } finally {
      setSaving(false);
    }
  }

  async function saveProfile(updates: { icon_url?: string; menu?: MenuItem[] }) {
    if (!vendor) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/vendors/${vendor.id}/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to save");
      const data: VendorType = await res.json();
      setVendor(data);
      if (updates.icon_url !== undefined) setIconUrl(data.icon_url || "");
      if (updates.menu !== undefined) setMenu(data.menu || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  function addMenuItem() {
    if (!menuEdit || !menuEdit.name.trim()) return;
    const newItem: MenuItem = {
      id: `mid_${Date.now()}`,
      name: menuEdit.name.trim(),
      price: menuEdit.price.trim() || "R0",
      unit: menuEdit.unit.trim() || undefined,
      available: true,
    };
    const next = [...menu, newItem];
    setMenu(next);
    setMenuEdit(null);
    void saveProfile({ menu: next });
  }

  function updateMenuItem(id: string, patch: Partial<MenuItem>) {
    const next = menu.map((m) => (m.id === id ? { ...m, ...patch } : m));
    setMenu(next);
    void saveProfile({ menu: next });
  }

  function removeMenuItem(id: string) {
    const next = menu.filter((m) => m.id !== id);
    setMenu(next);
    void saveProfile({ menu: next });
  }

  async function updateOrderStatus(orderId: string, status: Order["status"], pickup?: string) {
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, pickup_time: pickup ?? undefined }),
      });
      if (!res.ok) return;
      const updated: Order = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch {
      // ignore
    }
  }

  function whatsappCustomer(order: Order) {
    const num = (vendor?.whatsapp_number || "").replace(/\D/g, "");
    const text = encodeURIComponent(
      `Hi, your NearMe Kasi order (${order.customer_name}) is ${order.status === "ready_for_pickup" ? "ready for pickup" : "confirmed"}.${order.pickup_time ? ` Pickup: ${order.pickup_time}` : ""}`,
    );
    return `https://wa.me/${num}?text=${text}`;
  }

  return (
    <div className="flex min-h-screen flex-col py-4">
      <header className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Live status board</h1>
          <p className="text-xs text-text-muted">
            Manage your status, menu and reservations.
          </p>
        </div>
        <span className="rounded-full bg-white/75 px-3 py-1 text-[10px] font-medium uppercase tracking-wide text-text-muted">
          Vendor
        </span>
      </header>

      {loading && (
        <div className="rounded-2xl border border-border/80 bg-white/65 p-4 text-sm text-text-muted">
          Loading your shop…
        </div>
      )}

      {error && !loading && (
        <div className="rounded-2xl border border-accent/40 bg-white/60 p-4 text-sm text-accent">
          {error}
        </div>
      )}

      {!loading && vendor && (
        <>
          <section className="mb-4 rounded-2xl border border-border/80 bg-white/65 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold">{vendor.name}</h2>
                <p className="text-[11px] uppercase tracking-wide text-text-muted">
                  {vendor.category === "food_stall" ? "Food stall" : vendor.category}
                </p>
              </div>
              <span className={statusClass(status)}>{status}</span>
            </div>
            <p className="mb-1 text-xs text-text-muted">{vendor.description}</p>
            <p className="text-[11px] text-text-muted">Usual hours: {vendor.default_hours}</p>
          </section>

          {/* Business icon */}
          <section className="mb-4 rounded-2xl border border-border/80 bg-white/65 p-4">
            <h3 className="mb-2 text-xs font-semibold text-text">Business icon</h3>
            <div className="flex gap-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white/80">
                {iconUrl ? (
                  <img src={iconUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-lg font-bold text-text-muted">
                    {vendor.name[0]}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <input
                  type="url"
                  placeholder="Paste image URL"
                  value={iconUrl}
                  onChange={(e) => setIconUrl(e.target.value)}
                  className="mb-2 h-9 w-full rounded-lg border border-border/80 bg-white/75 px-3 text-xs text-text placeholder:text-text-muted"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveProfile({ icon_url: iconUrl })}
                  className="h-8 rounded-full bg-accent/30 px-3 text-xs font-semibold text-white"
                >
                  Save icon
                </button>
              </div>
            </div>
          </section>

          {/* Menu / price list */}
          <section className="mb-4 rounded-2xl border border-border/80 bg-white/65 p-4">
            <h3 className="mb-2 text-xs font-semibold text-text">Your menu (price list)</h3>
            <ul className="mb-3 space-y-2">
              {menu.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-white/60 px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-medium text-text">{item.name}</span>
                    <span className="ml-2 text-[11px] text-text-muted">
                      {item.price}
                      {item.unit ? ` / ${item.unit}` : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateMenuItem(item.id, { available: !item.available })
                      }
                      className="rounded px-2 py-0.5 text-[10px] font-medium text-text-muted hover:bg-white"
                    >
                      {item.available ? "Available" : "Sold out"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeMenuItem(item.id)}
                      className="rounded px-2 py-0.5 text-[10px] text-accent hover:bg-white/65"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            {menuEdit ? (
              <div className="flex flex-wrap items-end gap-2 rounded-lg border border-border/80 bg-white/70 p-2">
                <input
                  type="text"
                  placeholder="Item name"
                  value={menuEdit.name}
                  onChange={(e) => setMenuEdit((p) => (p ? { ...p, name: e.target.value } : null))}
                  className="h-8 flex-1 min-w-[100px] rounded border border-border/80 bg-white/75 px-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Price (e.g. R25)"
                  value={menuEdit.price}
                  onChange={(e) => setMenuEdit((p) => (p ? { ...p, price: e.target.value } : null))}
                  className="h-8 w-20 rounded border border-border/80 bg-white/75 px-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Unit (optional)"
                  value={menuEdit.unit}
                  onChange={(e) => setMenuEdit((p) => (p ? { ...p, unit: e.target.value } : null))}
                  className="h-8 w-20 rounded border border-border/80 bg-white/75 px-2 text-xs"
                />
                <button
                  type="button"
                  onClick={addMenuItem}
                  className="h-8 rounded bg-accent px-3 text-xs font-medium text-white"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setMenuEdit(null)}
                  className="h-8 rounded bg-white/80 px-3 text-xs text-text-muted"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setMenuEdit({ name: "", price: "R", unit: "" })
                }
                className="w-full rounded-full border border-dashed border-border py-2 text-xs font-medium text-text-muted"
              >
                + Add item
              </button>
            )}
          </section>

          <section className="mb-4 space-y-3">
            <p className="text-xs font-medium text-text">Tap your current status</p>
            <div className="grid grid-cols-2 gap-2">
              {statusOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={saving}
                  onClick={() => updateStatus(opt.value)}
                  className={`h-10 rounded-xl border text-xs font-semibold capitalize ${
                    opt.value === status
                      ? "border-accent bg-accent/20 text-text"
                      : "border-border/80 bg-white/65 text-text"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          <section className="mb-4 space-y-2">
            <label className="text-xs font-medium text-text">Short message to customers</label>
            <textarea
              className="min-h-[70px] w-full rounded-xl border border-border/80 bg-white/70 p-3 text-xs text-text"
              value={statusMessage}
              onChange={(e) => setStatusMessage(e.target.value)}
              placeholder="e.g. Taking last orders, queue ~10 min."
            />
            <button
              type="button"
              disabled={saving}
              onClick={saveMessage}
              className="h-9 w-full rounded-full bg-accent/30 text-xs font-semibold text-white"
            >
              {saving ? "Saving…" : "Save message"}
            </button>
          </section>

          {/* Reservations */}
          <section className="mb-4 rounded-2xl border border-border/80 bg-white/65 p-4">
            <h3 className="mb-3 text-xs font-semibold text-text">Reservations</h3>
            {orders.length === 0 ? (
              <p className="text-[11px] text-text-muted">No reservations yet.</p>
            ) : (
              <ul className="space-y-3">
                {orders.map((order) => (
                  <li
                    key={order.id}
                    className="rounded-xl border border-border/80 bg-white/60 p-3"
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-text">
                        {order.customer_name}
                      </span>
                      <span className="rounded px-2 py-0.5 text-[10px] font-medium text-text-muted">
                        {orderStatusLabel(order.status)}
                      </span>
                    </div>
                    <p className="mb-2 text-[11px] text-text-muted">
                      {order.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}
                    </p>
                    <p className="mb-2 text-[10px] text-text-muted">
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {order.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(order.id, "confirmed")}
                            className="rounded-full bg-accent/80 px-3 py-1 text-[10px] font-medium text-white"
                          >
                            Confirm
                          </button>
                        </>
                      )}
                      {(order.status === "pending" || order.status === "confirmed") && (
                        <>
                          <input
                            type="text"
                            placeholder="Pickup time"
                            value={pickupTime[order.id] ?? ""}
                            onChange={(e) =>
                              setPickupTime((p) => ({ ...p, [order.id]: e.target.value }))
                            }
                            className="h-7 w-24 rounded border border-border/80 bg-white/75 px-2 text-[10px]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateOrderStatus(
                                order.id,
                                "ready_for_pickup",
                                pickupTime[order.id] || undefined,
                              )
                            }
                            className="rounded-full bg-amber-600/80 px-3 py-1 text-[10px] font-medium text-white"
                          >
                            Ready for pickup
                          </button>
                        </>
                      )}
                      {order.status === "ready_for_pickup" && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, "completed")}
                          className="rounded-full bg-white-smoke/75 px-3 py-1 text-[10px] font-medium text-text"
                        >
                          Mark collected
                        </button>
                      )}
                      <a
                        href={whatsappCustomer(order)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[10px] font-medium text-accent"
                      >
                        WhatsApp customer
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-border/80 bg-white/65 p-4 text-[11px] text-text-muted">
            <p className="mb-1 font-semibold text-text">How customers see you</p>
            <p>
              On NearMe Kasi they see your icon, menu and status. They can reserve and you get
              notified here; use WhatsApp to confirm pickup.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
