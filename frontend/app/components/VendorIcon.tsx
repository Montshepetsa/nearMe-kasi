"use client";

import { useState } from "react";
import type { Vendor } from "@/app/types";

type Props = {
  vendor: Pick<Vendor, "name" | "category" | "icon_url">;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeClasses = {
  sm: "h-10 w-10 text-sm",
  md: "h-12 w-12 text-base",
  lg: "h-14 w-14 text-lg",
};

export function VendorIcon({ vendor, size = "md", className = "" }: Props) {
  const [imgError, setImgError] = useState(false);
  const showImg = vendor.icon_url && !imgError;

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white-smoke/75 font-semibold text-text-muted ${sizeClasses[size]} ${className}`}
    >
      {showImg ? (
        <img
          src={vendor.icon_url}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <span aria-hidden>{vendor.name.charAt(0).toUpperCase()}</span>
      )}
    </div>
  );
}
