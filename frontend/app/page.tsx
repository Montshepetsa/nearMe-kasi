"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Vendor, VendorStatus } from "./types";
import { VendorIcon } from "./components/VendorIcon";
import { VendorDetailSheet } from "./components/VendorDetailSheet";
import { VendorDetailPanel } from "./components/VendorDetailPanel";

const MapShell = dynamic(
  () => import("./components/MapShell").then((m) => m.MapShell),
  { ssr: false },
);

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

export default function Home() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | VendorStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [productSearch, setProductSearch] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null,
  );

  useEffect(() => {
    if (!navigator.geolocation) {
      setCoords({ lat: -25.936628, lng: 28.013256 });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        setCoords({ lat: -25.936628, lng: 28.013256 });
      },
      { timeout: 5000 },
    );
  }, []);

  useEffect(() => {
    if (!coords) return;

    let cancelled = false;

    async function fetchVendors() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          lat: String(coords.lat),
          lng: String(coords.lng),
        });
        if (productSearch.trim()) {
          params.set("product", productSearch.trim());
        }
        if (statusFilter !== "all") params.set("status", statusFilter);
        if (categoryFilter !== "all") params.set("category", categoryFilter);

        const res = await fetch(`${API_BASE}/vendors?${params.toString()}`);
        if (!res.ok) {
          throw new Error("Failed to load vendors");
        }
        const data: Vendor[] = await res.json();
        if (!cancelled) {
          setVendors(data);
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Unable to load nearby vendors.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchVendors();

    const id = setInterval(fetchVendors, 15000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [coords, productSearch, statusFilter, categoryFilter]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    vendors.forEach((v) => set.add(v.category));
    return Array.from(set);
  }, [vendors]);

  const filtered = useMemo(() => vendors, [vendors]);

  function selectVendor(id: string) {
    setSelectedId(id);
  }

  function statusLabel(status: VendorStatus) {
    switch (status) {
      case "open":
        return "Open";
      case "busy":
        return "Busy";
      case "closingSoon":
        return "Closing soon";
      case "soldOut":
        return "Sold out";
      case "closed":
        return "Closed";
    }
  }

  function statusClass(status: VendorStatus) {
    return `status-pill status-${status}`;
  }

  const mapCenter = coords ?? { lat: -25.936628, lng: 28.013256 };
  const selectedVendor = selectedId
    ? filtered.find((v) => v.id === selectedId) ?? null
    : null;

  return (
      <div className="fixed inset-0 z-0 flex h-screen overflow-hidden bg-white-smoke/75 text-text">
        {/* Left: map - explicit height so Mapbox + markers render */}
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col" style={{ height: "100vh" }}>
          {coords ? (
            <div className="absolute inset-0" style={{ height: "100%", width: "100%" }}>
              <MapShell
                vendors={filtered}
                center={mapCenter}
                selectedId={selectedId}
                onSelect={selectVendor}
              />
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center bg-white/65 text-text-muted">
              Getting your location…
            </div>
          )}

          {/* Search bar over map */}
          <div className="absolute left-0 right-0 top-0 z-20 flex items-center gap-2 p-3">
            <input
              type="search"
              placeholder="Search product or place (e.g. chicken, kota)"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              className="h-10 flex-1 rounded-full border border-border/80 bg-white/75 px-4 text-sm text-text placeholder:text-text-muted backdrop-blur-sm"
            />
            <button
              type="button"
              onClick={() => setFiltersOpen((o) => !o)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/75 text-text-muted backdrop-blur-sm"
              aria-label="Filters"
            >
              ▦
            </button>
          </div>

          {/* Filters dropdown */}
          {filtersOpen && (
            <div className="absolute left-0 right-0 top-14 z-20 mx-3 rounded-xl border border-border/80 bg-white/75 p-3 shadow-xl backdrop-blur-sm">
              <div className="flex gap-2">
                <select
                  className="h-9 flex-1 rounded-lg border border-border bg-white px-3 text-xs text-text"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as "all" | VendorStatus)
                  }
                >
                  <option value="all">All statuses</option>
                  <option value="open">Open</option>
                  <option value="busy">Busy</option>
                  <option value="closingSoon">Closing soon</option>
                  <option value="soldOut">Sold out</option>
                  <option value="closed">Closed</option>
                </select>
                <select
                  className="h-9 flex-1 rounded-lg border border-border bg-white px-3 text-xs text-text"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">All types</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === "food_stall" ? "Food stall" : cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <p className="absolute bottom-3 left-3 z-10 rounded-lg bg-white/70 px-2 py-1 text-[10px] text-text-muted backdrop-blur-sm">
            {filtered.length} vendor{filtered.length !== 1 ? "s" : ""} nearby
          </p>
        </div>

        {/* Right: detail panel */}
        <aside className="flex w-full shrink-0 flex-col border-l border-border/80 bg-white/85 md:max-w-[420px] backdrop-blur-sm">
          {loading && (
            <div className="flex flex-1 items-center justify-center p-6 text-sm text-text-muted">
              Finding nearby vendors…
            </div>
          )}
          {error && !loading && (
            <div className="flex flex-1 items-center p-4 text-sm text-accent">
              {error}
            </div>
          )}
          {!loading && !error && !selectedVendor && (
            <div className="flex flex-1 flex-col p-4">
              <p className="mb-3 text-sm font-medium text-text">
                Select a business
              </p>
              <p className="mb-4 text-xs text-text-muted">
                Tap a marker on the map or pick one below to see menu, prices and info.
              </p>
              {filtered.length === 0 ? (
                <p className="text-xs text-text-muted">
                  No vendors match. Try different filters or search.
                </p>
              ) : (
                <ul className="space-y-2 overflow-y-auto">
                  {filtered.map((vendor) => (
                    <li key={vendor.id}>
                      <button
                        type="button"
                        onClick={() => selectVendor(vendor.id)}
                        className="flex w-full items-center gap-3 rounded-xl border border-border/80 bg-white/60 p-3 text-left transition hover:border-border hover:bg-white/75"
                      >
                        <VendorIcon vendor={vendor} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-text">
                            {vendor.name}
                          </p>
                          <p className="text-[11px] text-text-muted">
                            {vendor.category === "food_stall"
                              ? "Food stall"
                              : vendor.category}
                            {vendor.menu?.length
                              ? ` · From ${vendor.menu[0].price}`
                              : ""}
                          </p>
                        </div>
                        <span className={statusClass(vendor.status)}>
                          {statusLabel(vendor.status)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {!loading && !error && selectedVendor && (
            <>
              {filtered.length > 1 && (
                <div className="flex shrink-0 items-center justify-end border-b border-border/80 px-3 py-2">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const i = filtered.findIndex(
                          (v) => v.id === selectedVendor.id,
                        );
                        const prev = filtered[i - 1];
                        if (prev) selectVendor(prev.id);
                      }}
                      className="rounded p-1 text-text-muted hover:bg-white hover:text-text"
                      aria-label="Previous business"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const i = filtered.findIndex(
                          (v) => v.id === selectedVendor.id,
                        );
                        const next = filtered[i + 1];
                        if (next) selectVendor(next.id);
                      }}
                      className="rounded p-1 text-text-muted hover:bg-white hover:text-text"
                      aria-label="Next business"
                    >
                      ›
                    </button>
                  </div>
                </div>
              )}
              <div className="min-h-0 flex-1">
                <VendorDetailPanel
                  vendor={selectedVendor}
                  userCoords={coords}
                  onReserve={() => setSheetOpen(true)}
                />
              </div>
            </>
          )}
        </aside>

        {/* Reserve sheet (overlay) */}
        {sheetOpen && selectedVendor && (
          <VendorDetailSheet
            vendor={selectedVendor}
            userCoords={coords}
            onClose={() => setSheetOpen(false)}
          />
        )}
      </div>
  );
}
