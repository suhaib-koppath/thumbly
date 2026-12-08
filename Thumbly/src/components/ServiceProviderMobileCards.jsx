import React from "react";
import { Phone, MapPin, Wrench, Calendar } from "lucide-react";
import { Pencil, Trash2 } from "lucide-react";
import normalizeList from "../utils/normalizeList";

const formatDate = (dateValue) => {
  if (!dateValue) return "—";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return String(dateValue);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function ServiceProviderMobileCards({
  providers = [],
  onEdit = () => {},
  onDelete = () => {},
}) {
  if (!providers || providers?.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-10 text-center text-sm text-slate-500 shadow-xs sm:hidden">
        No matching service providers found.
      </div>
    );
  }

  return (
    <div className="space-y-3.5 sm:hidden">
      {providers?.map((provider) => {
        const servicesText = normalizeList(provider.services).join(", ") || "—";
        const locationsText =
          normalizeList(provider.locations).join(", ") || "—";
        const isActive = provider?.status === "active";

        return (
          <div
            key={provider._id || provider.phone || provider.name}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition active:scale-[0.995]"
          >
            {/* Top Row: Image + Name + Status */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                { 
                  <img
                    src={provider.imageUrl || "/defaultProfile.jpg"}
                    alt={provider.name || "Service provider"}
                    className="h-20 w-20 shrink-0 rounded-lg border border-slate-200 object-cover"
                  />
                 }

                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold text-slate-900 capitalize">
                    {provider.name || "Unnamed Provider"}
                  </h3>
                  <p className="text-xs font-medium text-slate-500 tabular-nums">
                    {provider.phone || "No phone number"}
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  isActive
                    ? "bg-teal-50 text-teal-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {isActive ? "Active" : "Inactive"}
              </span>
            </div>
            {/*Provider controller*/}
            <div className="mt-3 flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit?.(provider?._id)}
                aria-label={`Edit ${provider?.name || "item"}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => onDelete?.(provider?._id, provider?.name)}
                aria-label={`Delete ${provider?.name || "item"}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
            {/* Description */}
            {provider.description && (
              <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
                {provider.description}
              </p>
            )}

            {/* Details */}
            <div className="mt-3.5 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="capitalize">
                  <strong className="font-semibold text-slate-700">
                    Services:
                  </strong>{" "}
                  {servicesText}
                </span>
              </div>

              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="capitalize">
                  <strong className="font-semibold text-slate-700">
                    Locations:
                  </strong>{" "}
                  {locationsText}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="tabular-nums">
                  <strong className="font-semibold text-slate-700">
                    Created:
                  </strong>{" "}
                  {formatDate(provider?.createdAt)}
                </span>
              </div>
            </div>

            {/* Call Button */}
            <div className="mt-4">
              {provider.phone ? (
                <a
                  href={`tel:${provider.phone}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700 active:bg-teal-800"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call {provider.phone}</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-400"
                >
                  <Phone className="h-4 w-4" />
                  <span>Phone Unavailable</span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
