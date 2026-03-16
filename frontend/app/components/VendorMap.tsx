"use client";

import { useEffect, useRef } from "react";
import type { Vendor } from "../types";

type VendorMapProps = {
  vendors: Vendor[];
  center: { lat: number; lng: number };
  userCoords: { lat: number; lng: number } | null;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare let L: any;

export function VendorMap({ vendors, center, userCoords }: VendorMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    if (!mapRef.current || typeof window === "undefined") return;

    const Leaflet = require("leaflet");
    const L = Leaflet;

    if (!mapInstance.current) {
      mapInstance.current = L.map(mapRef.current).setView(
        [center.lat, center.lng],
        15,
      );
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(mapInstance.current);
    } else {
      mapInstance.current.setView([center.lat, center.lng], 15);
    }

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const defaultIcon = L.divIcon({
      className: "vendor-marker",
      html: `<span style="
        width:12px;height:12px;border-radius:50%;
        background:#22c55e;border:2px solid #fff;display:block;
        box-shadow:0 1px 3px rgba(0,0,0,0.3);
      "></span>`,
      iconSize: [12, 12],
      iconAnchor: [6, 6],
    });

    vendors.forEach((v) => {
      const marker = L.marker([v.location.lat, v.location.lng], {
        icon: defaultIcon,
      });

      const originParam = userCoords
        ? `&origin=${userCoords.lat},${userCoords.lng}`
        : "";
      const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${v.location.lat},${v.location.lng}${originParam}`;

      marker
        .bindPopup(
          `<div style="min-width:140px;font-family:sans-serif;">
            <strong style="font-size:13px;">${escapeHtml(v.name)}</strong>
            <p style="margin:4px 0;font-size:12px;color:#555;">${escapeHtml(v.status_message)}</p>
            <a href="${dirUrl}" target="_blank" rel="noopener noreferrer" style="font-size:12px;color:#16a34a;">Get directions</a>
          </div>`,
        )
        .addTo(mapInstance.current!);
      markersRef.current.push(marker);
    });

    return () => {
      markersRef.current.forEach((m) => {
        m.remove();
      });
      markersRef.current = [];
    };
  }, [vendors, center, userCoords]);

  return <div ref={mapRef} className="h-full w-full rounded-2xl" />;
}

function escapeHtml(text: string) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
