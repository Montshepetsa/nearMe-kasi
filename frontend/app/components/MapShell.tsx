"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { Vendor } from "../types";

const token = (process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "").trim();

if (token) {
  mapboxgl.accessToken = token;
}

type Props = {
  vendors: Vendor[];
  center: { lat: number; lng: number };
  selectedId: string | null;
  onSelect: (id: string) => void;
};

function statusPillLabel(status: Vendor["status"]) {
  switch (status) {
    case "open":
      return "OPEN";
    case "busy":
      return "BUSY";
    case "closingSoon":
      return "SOON";
    case "soldOut":
      return "SOLD OUT";
    case "closed":
      return "CLOSED";
    default:
      return "—";
  }
}

// Larger, more visible markers: big icon + optional label
const MARKER_ICON_SIZE = 52;
const MARKER_PADDING = 10;

function createMarkerElement(v: Vendor, isSelected: boolean): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.setAttribute("aria-label", v.name);
  btn.className = "mapbox-marker-business";

  const shadow = "0 4px 14px rgba(0,0,0,0.5)";
  const base =
    "display:flex;align-items:center;gap:10px;padding:" +
    MARKER_PADDING +
    "px " +
    (MARKER_PADDING + 4) +
    "px;border-radius:14px;cursor:pointer;white-space:nowrap;box-shadow:" +
    shadow +
    ";border-width:3px;";
  const border = isSelected ? "3px solid #dee2e6" : "3px solid rgba(255,255,255,0.8)";
  const bg = isSelected ? "rgba(222,226,230,0.4)" : "rgba(33,37,41,0.97)";
  const color = isSelected ? "#f8f9fa" : "#f8f9fa";
  btn.style.cssText = base + "border:" + border + ";background:" + bg + ";color:" + color + ";";

  // Icon: image or initial — bigger
  const icon = document.createElement("span");
  icon.style.cssText =
    "width:" +
    MARKER_ICON_SIZE +
    "px;height:" +
    MARKER_ICON_SIZE +
    "px;border-radius:12px;overflow:hidden;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800;background:rgba(255,255,255,0.15);color:inherit;";
  if (v.icon_url) {
    const img = document.createElement("img");
    img.src = v.icon_url;
    img.alt = "";
    img.style.cssText = "width:100%;height:100%;object-fit:cover;";
    img.onerror = () => {
      icon.innerHTML = "";
      icon.textContent = v.name.charAt(0).toUpperCase();
    };
    icon.appendChild(img);
  } else {
    icon.textContent = v.name.charAt(0).toUpperCase();
  }
  btn.appendChild(icon);

  // Label: "From Rxx" or status — bigger text
  const label = document.createElement("span");
  label.style.cssText = "font-size:14px;font-weight:700;letter-spacing:0.02em;";
  const fromPrice = v.menu?.length && v.menu[0].price ? v.menu[0].price : null;
  label.textContent = fromPrice ? `From ${fromPrice}` : statusPillLabel(v.status);
  btn.appendChild(label);

  return btn;
}

function applyMarkerStyle(el: HTMLElement, isSelected: boolean) {
  const border = isSelected ? "3px solid #dee2e6" : "3px solid rgba(255,255,255,0.8)";
  const bg = isSelected ? "rgba(222,226,230,0.4)" : "rgba(33,37,41,0.97)";
  const color = isSelected ? "#f8f9fa" : "#f8f9fa";
  el.style.border = border;
  el.style.background = bg;
  el.style.color = color;
  const label = el.querySelector("span:last-child");
  if (label && label instanceof HTMLElement) {
    label.style.color = color;
  }
}

function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function buildHoverPopupContent(v: Vendor): string {
  const categoryLabel =
    v.category === "food_stall" ? "Food stall" : v.category;
  const fromPrice =
    v.menu?.length && v.menu[0].price ? v.menu[0].price : null;
  const desc = (v.description || "").slice(0, 120);
  const descSuffix = (v.description || "").length > 120 ? "…" : "";

  return (
    '<div style="font-family:system-ui,sans-serif;min-width:220px;max-width:280px;padding:2px;">' +
    '<div style="font-size:15px;font-weight:700;color:#1a1a1a;margin-bottom:4px;">' +
    escapeHtml(v.name) +
    "</div>" +
    '<div style="font-size:11px;color:#6c757d;text-transform:uppercase;margin-bottom:6px;">' +
    escapeHtml(categoryLabel) +
    "</div>" +
    '<div style="font-size:12px;color:#1a1a1a;margin-bottom:4px;">' +
    (fromPrice ? "From " + escapeHtml(fromPrice) : statusPillLabel(v.status)) +
    "</div>" +
    '<div style="font-size:11px;color:#6c757d;margin-bottom:4px;">' +
    escapeHtml(v.default_hours) +
    "</div>" +
    (desc
      ? '<div style="font-size:11px;color:#6c757d;line-height:1.35;">' +
        escapeHtml(desc) +
        escapeHtml(descSuffix) +
        "</div>"
      : "") +
    '<div style="font-size:10px;color:#6c757d;margin-top:6px;">Click for full details</div>' +
    "</div>"
  );
}

export function MapShell({
  vendors,
  center,
  selectedId,
  onSelect,
}: Props) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markers = useRef<Record<string, mapboxgl.Marker>>({});
  const hoverPopupRef = useRef<mapboxgl.Popup | null>(null);
  const prevVendorIdsRef = useRef<string>("");
  const prevSelectedIdRef = useRef<string | null>(null);
  const onSelectRef = useRef(onSelect);
  const runMarkerUpdateRef = useRef<() => void>(() => {});
  const vendorsRef = useRef<Vendor[]>([]);
  const selectedIdRef = useRef<string | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  onSelectRef.current = onSelect;
  vendorsRef.current = vendors;
  selectedIdRef.current = selectedId;

  // Create map once on mount; center only at creation (no recenter on search)
  useEffect(() => {
    if (!mapRef.current || !token) return;
    if (map.current) return;

    mapboxgl.accessToken = token;

    function handleMapError(e: { error?: { message?: string } }) {
      setMapError(e?.error?.message ?? "Invalid or expired Mapbox token");
    }

    try {
      map.current = new mapboxgl.Map({
        container: mapRef.current,
        style: "mapbox://styles/mapbox/satellite-streets-v12",
        center: [center.lng, center.lat],
        zoom: 14,
      });

      map.current.addControl(
        new mapboxgl.NavigationControl({ showCompass: false }),
        "top-right",
      );

      map.current.on("error", handleMapError);
      map.current.on("load", () => {
        map.current?.resize();
        runMarkerUpdateRef.current();
      });
      requestAnimationFrame(() => map.current?.resize());
    } catch (err) {
      setMapError(err instanceof Error ? err.message : "Map failed to load");
    }
  }, [center.lat, center.lng]);

  // Update markers when vendor list or selection changes; also run once when map loads
  useEffect(() => {
    if (!map.current) return;

    const vendorIds = vendors.map((v) => v.id).sort().join(",");
    const vendorsChanged = vendorIds !== prevVendorIdsRef.current;
    const selectionChanged = selectedId !== prevSelectedIdRef.current;

    prevVendorIdsRef.current = vendorIds;
    prevSelectedIdRef.current = selectedId;

    function runFullMarkerUpdate() {
      if (!map.current) return;
      const currentVendors = vendorsRef.current;
      const currentSelectedId = selectedIdRef.current;

      if (hoverPopupRef.current) {
        hoverPopupRef.current.remove();
        hoverPopupRef.current = null;
      }
      Object.values(markers.current).forEach((m) => m.remove());
      markers.current = {};

      currentVendors.forEach((v) => {
        const isSelected = currentSelectedId === v.id;
        const el = createMarkerElement(v, isSelected);
        el.addEventListener("click", () => onSelectRef.current(v.id));

        el.addEventListener("mouseenter", () => {
          if (hoverPopupRef.current) {
            hoverPopupRef.current.remove();
            hoverPopupRef.current = null;
          }
          const popup = new mapboxgl.Popup({
            closeButton: false,
            closeOnClick: false,
            offset: [0, -16],
            className: "mapbox-popup-hover",
          })
            .setLngLat([v.location.lng, v.location.lat])
            .setHTML(buildHoverPopupContent(v))
            .addTo(map.current!);
          hoverPopupRef.current = popup;
        });

        el.addEventListener("mouseleave", () => {
          if (hoverPopupRef.current) {
            hoverPopupRef.current.remove();
            hoverPopupRef.current = null;
          }
        });

        const marker = new mapboxgl.Marker({ element: el, anchor: "bottom" })
          .setLngLat([v.location.lng, v.location.lat])
          .addTo(map.current!);
        markers.current[v.id] = marker;
      });

      map.current.resize();
    }

    runMarkerUpdateRef.current = runFullMarkerUpdate;

    if (vendorsChanged) {
      runFullMarkerUpdate();
    } else if (selectionChanged && Object.keys(markers.current).length > 0) {
      Object.entries(markers.current).forEach(([id, marker]) => {
        const el = marker.getElement();
        if (el) applyMarkerStyle(el, id === selectedId);
      });
    }
  }, [vendors, selectedId]);

  // Pan to selected vendor only when user picks a different card (not when vendor list updates from search)
  const easeToSelectedIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!map.current || !selectedId) return;
    if (easeToSelectedIdRef.current === selectedId) return;
    easeToSelectedIdRef.current = selectedId;
    const v = vendors.find((x) => x.id === selectedId);
    if (!v) return;
    map.current.easeTo({
      center: [v.location.lng, v.location.lat],
      zoom: 15,
      duration: 400,
    });
  }, [selectedId, vendors]);

  const isSecretToken = token.startsWith("sk.");
  const showError = !token || mapError || isSecretToken;

  if (showError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-white-smoke/80 px-4 py-6 text-center text-text-muted">
        <p className="text-sm font-medium text-text">
          {isSecretToken
            ? "Use a public token, not a secret"
            : mapError
              ? "Mapbox error"
              : "No Mapbox token set"}
        </p>
        {mapError && (
          <p className="text-xs text-accent">{mapError}</p>
        )}
        {isSecretToken && (
          <p className="text-xs max-w-sm">
            Mapbox GL JS needs a <strong>public</strong> token (starts with <code className="rounded bg-white-smoke/75 px-1">pk.</code>).
            Secret tokens (<code className="rounded bg-white-smoke/75 px-1">sk.</code>) are for server-only and will not work in the browser.
          </p>
        )}
        <ul className="list-inside list-disc text-left text-xs space-y-1 max-w-sm">
          <li>Use a <strong>public</strong> token (<code className="rounded bg-white-smoke/75 px-0.5">pk.eyJ...</code>) from{" "}
            <a href="https://account.mapbox.com/access-tokens/" target="_blank" rel="noopener noreferrer" className="text-accent underline">account.mapbox.com</a>
          </li>
          <li>If the token has <strong>URL restrictions</strong>, add <code className="rounded bg-white-smoke/75 px-0.5">http://localhost:*</code> (or leave unrestricted for dev)</li>
          <li>Put it in <code className="rounded bg-white-smoke/75 px-0.5">frontend/.env.local</code> as <code className="rounded bg-white-smoke/75 px-0.5">NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ...</code></li>
          <li><strong>Restart the dev server</strong> after changing .env.local</li>
        </ul>
      </div>
    );
  }

  return (
    <div
      ref={mapRef}
      className="absolute inset-0"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100%",
        height: "100%",
        minHeight: 320,
      }}
    />
  );
}
