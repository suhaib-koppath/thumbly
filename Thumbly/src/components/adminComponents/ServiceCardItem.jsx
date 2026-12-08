import React, { useState } from "react";
import { Pencil, Trash2, MapPin, Users, ChevronDown, ChevronUp } from "lucide-react";
import normalizeList from "../../utils/normalizeList";

function ServiceCardItem({ service, onEdit, onDelete }) {
  const [showAllProviders, setShowAllProviders] = useState(false);

  const isActive = service?.status === "active";
  const providers = Array.isArray(service?.providers) ? service.providers : [];
  const locations = Array.isArray(service?.locations) ? service.locations : [];

  const visibleProviders = showAllProviders ? providers : providers.slice(0, 2);
  const remainingCount = providers.length - 2;

  const formattedLocations = normalizeList(locations)

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:shadow-md">
      <div>
        {/* Top Section: Service Image + Title + Status */}
        <div className="flex items-start gap-3.5">
          {
            <img
              src={service?.imageUrl || "/defaultService.jpg"}
              className="h-20 w-28 shrink-0 rounded-xl border border-slate-100 object-cover"
            />
          
          }

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="truncate text-base font-bold text-slate-900 capitalize">
                {service?.title || "Untitled Service"}
              </h3>

              <span
                className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  isActive
                    ? "bg-teal-50 text-teal-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {isActive ? "Active" : "Inactive"}
              </span>
            </div>
            
               <h3 className="text-base  text-slate-900 ">
                {service?.slug || "Untitled Service Slug"}
              </h3>

            
          </div>
        </div>
        {/* Description - 2 Lines Only */}
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
              {service?.description || "No description available."}
            </p>

        {/* Service Locations */}
        <div className="mt-3.5 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
          <div className="min-w-0 flex-1 capitalize">
            <span className="font-semibold text-slate-700">Locations: </span>
            {formattedLocations.length > 0 ? (
              <span>{formattedLocations.join(", ")}</span>
            ) : (
              <span className="text-slate-400">No locations added</span>
            )}
          </div>
        </div>

        {/* Service Providers List (Image + Name only, max 3 + More button) */}
        <div className="mt-3.5">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-slate-400" />
              Providers ({providers.length})
            </span>
          </div>

          {providers.length === 0 ? (
            <p className="text-xs text-slate-400">No providers assigned yet.</p>
          ) : (
            <div className="space-y-2">
              {visibleProviders.map((provider, idx) => {
                const providerName = provider?.name || "Unnamed Provider";
                const providerImg = provider?.imageUrlNull || null;

                return (
                  <div
                    key={provider?._id || provider.name}
                    className="flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50/50 px-2.5 py-1.5"
                  >
                    {providerImg ? (
                      <img
                        src={providerImg}
                        alt={providerName}
                        className="h-7 w-7 shrink-0 rounded-full border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-700 uppercase">
                        {providerName.charAt(0)}
                      </div>
                    )}

                    <span className="truncate text-xs font-medium text-slate-800 capitalize">
                      {providerName}
                    </span>
                  </div>
                );
              })}

              {/* More / Less Button */}
              {remainingCount > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAllProviders((prev) => !prev)}
                  className="mt-1 inline-flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 py-1.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-50/60"
                >
                  {showAllProviders ? (
                    <>
                      <span>Show Less</span>
                      <ChevronUp className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      <span>+{remainingCount} More Providers</span>
                      <ChevronDown className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Actions: Edit & Delete */}
      <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => onEdit?.(service?.slug)}
          title="Edit service"
          aria-label={`Edit ${service?.title}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>Edit</span>
        </button>

        <button
          type="button"
          onClick={() => onDelete?.(service?._id, service?.title)}
          title="Delete service"
          aria-label={`Delete ${service?.title}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );
}

export default function ServiceCards({
  services = [],
  editeServices,
  handleDeleteClick,
}) {
  if (!services || services.length === 0) {
    return (
      <div className="block sm:hidden rounded-2xl border border-slate-200/80 bg-white py-10 text-center text-sm text-slate-500">
        No matching services found.
      </div>
    );
  }

  return (
    <div className="sm:hidden grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((service) => (
        <ServiceCardItem
          key={service?._id || service?.slug}
          service={service}
          onEdit={editeServices}
          onDelete={handleDeleteClick}
        />
      ))}
    </div>
  );
}