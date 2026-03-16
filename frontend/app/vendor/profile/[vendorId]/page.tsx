"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import { VendorIcon } from "@/app/components/VendorIcon";
import type { Vendor as VendorType } from "@/app/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

const QRCode = dynamic(() => import("qrcode.react"), { ssr: false });

export default function VendorPublicProfilePage() {
  const params = useParams<{ vendorId: string }>();
  const vendorId = params.vendorId;

  const [vendor, setVendor] = useState<VendorType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchVendor() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE}/vendors/${vendorId}`);
        if (!res.ok) throw new Error("Unable to load vendor");
        const data: VendorType = await res.json();
        setVendor(data);
      } catch (e) {
        setError(
          e instanceof Error ? e.message : "Could not load this profile.",
        );
      } finally {
        setLoading(false);
      }
    }

    if (vendorId) {
      void fetchVendor();
    }
  }, [vendorId]);

  const publicUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/vendor/profile/${vendorId}`
      : "";

  return (
    <div className="flex min-h-screen flex-col justify-center">
      {loading && (
        <div className="rounded-2xl border border-border/80 bg-white/55 p-4 text-sm text-text-muted">
          Loading profile…
        </div>
      )}

      {error && !loading && (
        <div className="rounded-2xl border border-accent/40 bg-white-smoke/75 p-4 text-sm text-accent">
          {error}
        </div>
      )}

      {!loading && vendor && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-border/80 bg-white/60 p-4 text-center">
            <div className="mb-2 flex justify-center">
              <VendorIcon vendor={vendor} size="lg" />
            </div>
            <h1 className="mb-1 text-lg font-semibold">{vendor.name}</h1>
            <p className="mb-2 text-xs text-text-muted">
              Show or print this QR code so customers can quickly open your
              profile or add you to their chats.
            </p>
            {publicUrl && (
              <div className="mx-auto mb-2 inline-block rounded-2xl bg-white p-3">
                <QRCode value={publicUrl} size={180} includeMargin />
              </div>
            )}
            <p className="break-all text-[11px] text-text-muted">{publicUrl}</p>
          </section>

          <section className="rounded-2xl border border-border/80 bg-white/55 p-4 text-xs text-text">
            <p className="mb-1 font-semibold text-text">What you sell</p>
            <p className="mb-2 text-text-muted">{vendor.description}</p>
            {vendor.menu && vendor.menu.length > 0 && (
              <ul className="mb-2 space-y-1">
                {vendor.menu.filter((m) => m.available !== false).map((m) => (
                  <li key={m.id} className="flex justify-between text-text-muted">
                    <span>{m.name}</span>
                    <span className="font-medium text-accent">{m.price}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-[11px] text-text-muted">
              Default hours: {vendor.default_hours}
            </p>
            <p className="mt-1 text-[11px] text-text-muted">
              Status message: {vendor.status_message}
            </p>
          </section>
        </div>
      )}
    </div>
  );
}

