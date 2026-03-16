"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

const DEMO_VENDORS = [
  { id: "butchery_1", name: "Kasi Fresh Butchery" },
  { id: "spaza_1", name: "Corner Spaza" },
  { id: "food_1", name: "Mama D Food Stall" },
];

export default function VendorLoginPage() {
  const router = useRouter();
  const [vendorId, setVendorId] = useState<string>(DEMO_VENDORS[0]?.id ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    // For the demo, use a single shared password
    if (password.trim() !== "kasi123") {
      setError("Incorrect demo password. Ask the team for the code.");
      return;
    }

    if (!vendorId) {
      setError("Select your business to continue.");
      return;
    }

    router.push(`/vendor/dashboard/${vendorId}`);
  }

  return (
    <div className="flex min-h-screen flex-col justify-center">
      <h1 className="mb-2 text-xl font-semibold tracking-tight">
        Vendor sign in
      </h1>
      <p className="mb-6 text-xs text-text-muted">
        This is a demo login. Choose your business and use the shared code to
        control your live status.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-medium text-text">
            Your business
          </label>
          <select
            className="h-10 w-full rounded-xl border border-border/80 bg-white/75 px-3 text-sm text-text"
            value={vendorId}
            onChange={(e) => setVendorId(e.target.value)}
          >
            {DEMO_VENDORS.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-text">
            Demo access code
          </label>
          <input
            type="password"
            className="h-10 w-full rounded-xl border border-border/80 bg-white/75 px-3 text-sm text-text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter code"
          />
          <p className="text-[10px] text-text-muted">
            For competitions: prefill this code for judges or print it on the
            demo card.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-accent/40 bg-white-smoke/75 p-3 text-xs text-accent">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="mt-2 h-10 w-full rounded-full bg-accent text-sm font-semibold text-white shadow-lg transition hover:bg-accent-hover"
        >
          Continue to dashboard
        </button>
      </form>
    </div>
  );
}

