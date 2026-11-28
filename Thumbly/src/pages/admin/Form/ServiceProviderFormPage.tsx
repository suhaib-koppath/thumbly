import React, { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Plus,
  Search,
  Upload,
  X,
} from "lucide-react";

export interface ServiceOption {
  _id: string;
  name: string;
  code?: string;
}

export interface LocationOption {
  _id: string;
  name: string;
  district: string;
  state: string;
}

export interface ServiceProviderPayload {
  name: string;
  phone: string;
  isActive: boolean;
  services: string[];
  locations: string[];
  profileImage: File | null;
}

interface CreateServiceProviderPageProps {
  services?: ServiceOption[];
  locations?: LocationOption[];
  onBack?: () => void;
  onCancel?: () => void;
  onSubmitProvider?: (payload: ServiceProviderPayload) => Promise<void> | void;
}

/**
 * Admin Create Service Provider form page in TypeScript (.tsx).
 * Supports profile image upload & preview, searchable multi-select chips
 * for services offered and service locations, and console logging on submit.
 */
export default function CreateServiceProviderPage({
  services: externalServices,
  locations: externalLocations,
  onBack,
  onCancel,
  onSubmitProvider,
}: CreateServiceProviderPageProps) {
  // Default service options matching the screenshot
  const serviceOptions = useMemo<ServiceOption[]>(
    () =>
      externalServices ?? [
        { _id: "s101", name: "Electrical Work", code: "S101" },
        { _id: "s102", name: "Plumbing", code: "S102" },
        { _id: "s103", name: "Home Cleaning", code: "S103" },
        { _id: "s104", name: "Coconut Climbing", code: "S104" },
      ],
    [externalServices]
  );

  // Default location options including Pattambi, Palakkad, Kerala
  const locationOptions = useMemo<LocationOption[]>(
    () =>
      externalLocations ?? [
        { _id: "l1", name: "Pattambi", district: "Palakkad", state: "Kerala" },
        {
          _id: "l2",
          name: "Changanassery",
          district: "Kottayam",
          state: "Kerala",
        },
        {
          _id: "l3",
          name: "Kumarakom",
          district: "Kottayam",
          state: "Kerala",
        },
      ],
    [externalLocations]
  );

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    isActive: true,
    services: ["s101", "s102"],
    locations: [] as string[],
    profileImage: null as File | null,
  });

  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [serviceSearch, setServiceSearch] = useState("");
  const [locationSearch, setLocationSearch] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Filter services by name or service code
  const filteredServices = useMemo(() => {
    const q = serviceSearch.trim().toLowerCase();
    if (!q) return serviceOptions;
    return serviceOptions.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code?.toLowerCase().includes(q)
    );
  }, [serviceOptions, serviceSearch]);

  // Filter locations by name, district, or state
  const filteredLocations = useMemo(() => {
    const q = locationSearch.trim().toLowerCase();
    if (!q) return locationOptions;
    return locationOptions.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.district.toLowerCase().includes(q) ||
        loc.state.toLowerCase().includes(q)
    );
  }, [locationOptions, locationSearch]);

  // Programmatically open the hidden file picker
  const handleTriggerImagePick = () => {
    fileInputRef.current?.click();
  };

  // Pick image file via e.target.files?.[0], validate, and display preview
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      setErrorMessage("Please select a JPG, PNG, WebP, or GIF image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Profile image size must be 5 MB or less.");
      return;
    }

    setErrorMessage("");
    setFormData((prev) => ({
      ...prev,
      profileImage: file,
    }));

    const objectUrl = URL.createObjectURL(file);
    setImagePreviewUrl(objectUrl);
  };

  // Toggle service selection immutably
  const toggleService = (serviceId: string) => {
    setFormData((prev) => {
      const exists = prev.services.includes(serviceId);
      const nextServices = exists
        ? prev.services.filter((id) => id !== serviceId)
        : [...prev.services, serviceId];
      return { ...prev, services: nextServices };
    });
  };

  // Toggle location selection immutably
  const toggleLocation = (locationId: string) => {
    setFormData((prev) => {
      const exists = prev.locations.includes(locationId);
      const nextLocations = exists
        ? prev.locations.filter((id) => id !== locationId)
        : [...prev.locations, locationId];
      return { ...prev, locations: nextLocations };
    });
  };

  // Submit handler: logs form payload to console and calls optional parent handler
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setErrorMessage("Provider name is required.");
      return;
    }

    setErrorMessage("");
    setSubmitting(true);

    try {
      const payload: ServiceProviderPayload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        isActive: formData.isActive,
        services: formData.services,
        locations: formData.locations,
        profileImage: formData.profileImage,
      };

      console.log("Create service provider payload:", {
        ...payload,
        profileImage: payload.profileImage
          ? {
              name: payload.profileImage.name,
              size: payload.profileImage.size,
              type: payload.profileImage.type,
            }
          : null,
      });

      if (onSubmitProvider) {
        await onSubmitProvider(payload);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const selectedServices = formData.services
    .map((id) => serviceOptions.find((s) => s._id === id))
    .filter((item): item is ServiceOption => Boolean(item));

  const selectedLocations = formData.locations
    .map((id) => locationOptions.find((l) => l._id === id))
    .filter((item): item is LocationOption => Boolean(item));

  return (
    <div className="min-h-screen bg-slate-50/70 px-4 py-6 text-slate-900">
      <div className="mx-auto max-w-2xl">
        {/* Top Back Link & Heading */}
        <div className="mb-5">
          <button
            type="button"
            onClick={() => onBack?.()}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Service provider list</span>
          </button>

          <p className="mt-3 text-xs text-slate-500">
            Add a record to your local demo workspace.
          </p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
            Create service provider
          </h1>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
        >
          {errorMessage && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {errorMessage}
            </div>
          )}

          {/* Row 1: Provider name + Phone number */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="provider-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Provider name
              </label>
              <input
                id="provider-name"
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Provider display name"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="provider-phone"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Phone number
              </label>
              <input
                id="provider-phone"
                type="text"
                value={formData.phone}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="Optional phone number"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
              />
            </div>
          </div>

          {/* Row 2: Provider profile image */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Provider profile image
            </label>

            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
                  {imagePreviewUrl ? (
                    <img
                      src={imagePreviewUrl}
                      alt="Provider profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6" />
                  )}
                </div>

                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleImageChange}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={handleTriggerImagePick}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
                  >
                    <Upload className="h-3.5 w-3.5 text-slate-500" />
                    <span>Upload image</span>
                  </button>
                </div>
              </div>

              <p className="mt-3 text-[11px] text-slate-400">
                JPG, PNG, WebP or GIF · up to 5 MB
              </p>
            </div>
          </div>

          {/* Row 3: Services offered */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Services offered
            </label>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="relative border-b border-slate-100">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                  placeholder="Search options..."
                  className="w-full py-2.5 pr-3.5 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {selectedServices.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-b border-slate-100 bg-slate-50/40 px-3 py-2">
                  {selectedServices.map((service) => (
                    <span
                      key={service._id}
                      className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-800"
                    >
                      <span>{service.name}</span>
                      <button
                        type="button"
                        onClick={() => toggleService(service._id)}
                        aria-label={`Remove ${service.name}`}
                        className="text-teal-600 hover:text-teal-900"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="max-h-36 divide-y divide-slate-100 overflow-y-auto">
                {filteredServices.length === 0 ? (
                  <p className="px-3.5 py-3 text-xs text-slate-400">
                    No matching services found.
                  </p>
                ) : (
                  filteredServices.map((service) => {
                    const isSelected = formData.services.includes(service._id);
                    return (
                      <button
                        key={service._id}
                        type="button"
                        onClick={() => toggleService(service._id)}
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-slate-50"
                      >
                        <div>
                          <p className="text-xs font-semibold text-slate-800">
                            {service.name}
                          </p>
                          {service.code && (
                            <p className="text-[11px] text-slate-400">
                              {service.code}
                            </p>
                          )}
                        </div>

                        {isSelected && (
                          <Check className="h-4 w-4 shrink-0 text-slate-700" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Row 4: Status */}
          <div className="mt-4 max-w-xs">
            <label
              htmlFor="provider-status"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Status
            </label>
            <select
              id="provider-status"
              value={formData.isActive ? "active" : "inactive"}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  isActive: e.target.value === "active",
                }))
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:border-slate-300 focus:outline-none"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Row 5: Service locations */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Service locations
            </label>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="relative border-b border-slate-100">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.target.value)}
                  placeholder="Search options..."
                  className="w-full py-2.5 pr-3.5 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {selectedLocations.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-b border-slate-100 bg-slate-50/40 px-3 py-2">
                  {selectedLocations.map((loc) => (
                    <span
                      key={loc._id}
                      className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-800"
                    >
                      <span>{loc.name}</span>
                      <button
                        type="button"
                        onClick={() => toggleLocation(loc._id)}
                        aria-label={`Remove ${loc.name}`}
                        className="text-teal-600 hover:text-teal-900"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="max-h-36 divide-y divide-slate-100 overflow-y-auto">
                {filteredLocations.length === 0 ? (
                  <p className="px-3.5 py-3 text-xs text-slate-400">
                    No matching locations found.
                  </p>
                ) : (
                  filteredLocations.map((loc) => {
                    const isSelected = formData.locations.includes(loc._id);
                    return (
                      <button
                        key={loc._id}
                        type="button"
                        onClick={() => toggleLocation(loc._id)}
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-slate-50"
                      >
                        <div>
                          <p className="text-xs font-semibold text-slate-800">
                            {loc.name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {loc.district}, {loc.state}
                          </p>
                        </div>

                        {isSelected && (
                          <Check className="h-4 w-4 shrink-0 text-slate-700" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Footer Action Buttons */}
          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => (onCancel ? onCancel() : onBack?.())}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b3b36] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#092f2b] disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>
                {submitting ? "Creating..." : "Create service provider"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}