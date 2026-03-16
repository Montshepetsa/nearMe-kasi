"use client";

import { VendorIcon } from "./VendorIcon";
import type { Vendor, VendorStatus } from "@/app/types";

function getDirectionsUrl(
  vendor: Vendor,
  userCoords: { lat: number; lng: number } | null,
) {
  const dest = `${vendor.location.lat},${vendor.location.lng}`;
  const origin = userCoords
    ? `&origin=${userCoords.lat},${userCoords.lng}`
    : "";
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}${origin}`;
}

function whatsappUrl(vendor: Vendor) {
  const num = (vendor.whatsapp_number || "").replace(/\D/g, "");
  const text = encodeURIComponent(`Hi, I saw you on NearMe Kasi.`);
  return `https://wa.me/${num}?text=${text}`;
}

function statusLabel(s: VendorStatus) {
  switch (s) {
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
    default:
      return s;
  }
}

function statusClass(s: VendorStatus) {
  return `status-pill status-${s}`;
}

type Props = {
  vendor: Vendor;
  userCoords: { lat: number; lng: number } | null;
  onReserve: () => void;
};

export function VendorDetailPanel({
  vendor,
  userCoords,
  onReserve,
}: Props) {
  const menu = vendor.menu?.filter((m) => m.available !== false) ?? [];
  const categoryLabel =
    vendor.category === "food_stall" ? "Food stall" : vendor.category;

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white/75">
      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Hero: icon + name + category */}
        <div className="border-b border-border/80 bg-white/60 p-4">
          <div className="flex items-start gap-3">
            <VendorIcon vendor={vendor} size="lg" />
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-semibold text-text">
                {vendor.name}
              </h1>
              <p className="mt-0.5 text-xs uppercase tracking-wide text-text-muted">
                {categoryLabel}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className={statusClass(vendor.status)}>
                  {statusLabel(vendor.status)}
                </span>
                {typeof vendor.distanceKm === "number" && (
                  <span className="text-xs text-text-muted">
                    {vendor.distanceKm.toFixed(1)} km away
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Key info grid */}
        <section className="border-b border-border/80 p-4">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
            Details
          </h2>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div>
              <dt className="text-text-muted">Hours</dt>
              <dd className="font-medium text-text">
                {vendor.default_hours}
              </dd>
            </div>
            <div>
              <dt className="text-text-muted">Status</dt>
              <dd>
                <span className={statusClass(vendor.status)}>
                  {statusLabel(vendor.status)}
                </span>
              </dd>
            </div>
          </dl>
          {vendor.status_message && (
            <p className="mt-2 text-xs text-text-muted">
              {vendor.status_message}
            </p>
          )}
        </section>

        {/* Menu / Prices */}
        <section className="border-b border-border/80 p-4">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
            Menu & prices
          </h2>
          {menu.length === 0 ? (
            <p className="text-sm text-text-muted">
              No menu listed. Ask on WhatsApp.
            </p>
          ) : (
            <ul className="space-y-2">
              {menu.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border border-border/80 bg-white/50 px-3 py-2"
                >
                  <span className="text-sm text-text">{item.name}</span>
                  <span className="text-sm font-semibold text-accent">
                    {item.price}
                    {item.unit ? (
                      <span className="font-normal text-text-muted">
                        {" "}
                        / {item.unit}
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Description */}
        {vendor.description && (
          <section className="border-b border-border/80 p-4">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
              About
            </h2>
            <p className="text-sm text-text-muted">{vendor.description}</p>
          </section>
        )}

        {/* Spacer before actions */}
        <div className="h-4" />
      </div>

      {/* Actions: WhatsApp, Directions, Reserve */}
      <div className="shrink-0 border-t border-border/80 bg-white/80 p-4">
        <div className="flex flex-col gap-2">
          <a
            href={whatsappUrl(vendor)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            WhatsApp
          </a>
          <a
            href={getDirectionsUrl(vendor, userCoords)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-border/80 bg-white/75 py-3 text-sm font-medium text-text hover:bg-white/85"
          >
            Get directions
          </a>
          {menu.length > 0 && (
            <button
              type="button"
              onClick={onReserve}
              className="rounded-xl border-2 border-accent bg-transparent py-3 text-sm font-semibold text-accent hover:bg-accent/10"
            >
              Reserve / Order ahead
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
