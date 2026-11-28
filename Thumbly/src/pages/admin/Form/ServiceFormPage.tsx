import React, { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Save,
  Search,
  Upload,
  X,
} from "lucide-react";

/**
 * Admin Create Service form page matching /admin/services/create.
 * Supports image upload with preview, searchable multi-select chips for
 * service providers and available locations, and console logging on submit.
 */
export default function ServiceFormPage() {
  // Fallback demo providers matching the screenshot
  const providersList = useMemo(
    () => [
      {
        _id: "p1",
        name: "Suresh Kumar",
        phone: "+919876543212",
        isActive: true,
      },
      {
        _id: "p2",
        name: "Niyas Basheer",
        phone: "+919876543215",
        isActive: true,
      },
      {
        _id: "p3",
        name: "Abdul Rahman",
        phone: "+919876543210",
        isActive: false,
      },
    ],
    []
  );

  // Fallback demo locations matching the screenshot
  const locationsList = useMemo(
    () => [
      {
        _id: "l1",
        name: "Kottayam",
        district: "Kottayam",
        state: "Kerala",
      },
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
    []
  );

  // Form state
  const [serviceFormData, setServiceFormData] = useState<{
    name: string;
    isActive: boolean;
    description: string;
    imageFile: File | null;
    providerIds: string[];
    locations: string[];
  }>({
    name: "",
    isActive: true,
    description: "",
    imageFile: null,
    providerIds: ["p1"],
    locations: ["l2", "l1"],
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [providerSearch, setProviderSearch] = useState("");
  const [locationSearch, setLocationSearch] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Filter providers by name or phone
  const filteredProviders = useMemo(() => {
    const q = providerSearch.trim().toLowerCase();
    if (!q) return providersList;
    return providersList.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.phone?.toLowerCase().includes(q)
    );
  }, [providersList, providerSearch]);

  // Filter locations by name, district, or state
  const filteredLocations = useMemo(() => {
    const q = locationSearch.trim().toLowerCase();
    if (!q) return locationsList;
    return locationsList.filter(
      (loc) =>
        loc.name?.toLowerCase().includes(q) ||
        loc.district?.toLowerCase().includes(q) ||
        loc.state?.toLowerCase().includes(q)
    );
  }, [locationsList, locationSearch]);

  // Trigger hidden file input
  const handleUploadButtonClick = () => {
    fileInputRef.current?.click();
  };

  // Validate, store, and display preview of selected image file
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      setErrorMessage("Please upload a JPG, PNG, WebP, or GIF image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Image size must be 5 MB or less.");
      return;
    }

    setErrorMessage("");
    setServiceFormData((prev) => ({ ...prev, imageFile: file }));
    setImagePreview(URL.createObjectURL(file));
  };

  // Toggle provider ID immutably inside serviceFormData.providerIds
  const toggleProvider = (providerId: string) => {
    setServiceFormData((prev) => {
      const exists = prev.providerIds.includes(providerId);
      const updatedIds = exists
        ? prev.providerIds.filter((id) => id !== providerId)
        : [...prev.providerIds, providerId];
      return { ...prev, providerIds: updatedIds };
    });
  };

  // Toggle location ID immutably inside serviceFormData.locations
  const toggleLocation = (locationId: string) => {
    setServiceFormData((prev) => {
      const exists = prev.locations.includes(locationId);
      const updatedLocations = exists
        ? prev.locations.filter((id) => id !== locationId)
        : [...prev.locations, locationId];
      return { ...prev, locations: updatedLocations };
    });
  };

  // Handle form submit and log created service details to console
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!serviceFormData.name.trim()) {
      setErrorMessage("Service title is required.");
      return;
    }

    setErrorMessage("");
    setSubmitting(true);

    try {
      const matchedProviders = providersList.filter((p) =>
        serviceFormData.providerIds.includes(p._id)
      );
      const matchedLocations = locationsList.filter((l) =>
        serviceFormData.locations.includes(l._id)
      );

      const payload = {
        serviceName: serviceFormData.name.trim(),
        name: serviceFormData.name.trim(),
        description: serviceFormData.description.trim(),
        isActive: serviceFormData.isActive,
        providerIds: serviceFormData.providerIds,
        providers: matchedProviders.map((p) => ({
          id: p._id,
          name: p.name,
          phone: p.phone,
          mobileNumber: p.phone,
        })),
        phoneNumbers: matchedProviders.map((p) => p.phone),
        mobileNumbers: matchedProviders.map((p) => p.phone),
        locationIds: serviceFormData.locations,
        locations: matchedLocations.map((l) => l.name),
        imageFile: serviceFormData.imageFile
          ? {
              name: serviceFormData.imageFile.name,
              size: serviceFormData.imageFile.size,
              type: serviceFormData.imageFile.type,
            }
          : null,
      };

      console.log("Created Service Details:", payload);
    } finally {
      setSubmitting(false);
    }
  };

  // Resolve selected objects for rendering chips
  const selectedProviders = serviceFormData.providerIds
    .map((id) => providersList.find((p) => p._id === id))
    .filter((item): item is (typeof providersList)[number] => Boolean(item));

  const selectedLocations = serviceFormData.locations
    .map((id) => locationsList.find((l) => l._id === id))
    .filter((item): item is (typeof locationsList)[number] => Boolean(item));

  return (
    <div className="min-h-screen bg-slate-50/70 px-4 py-6 text-slate-900">
      <div className="mx-auto max-w-2xl">
        {/* Top Back Link & Heading */}
        <div className="mb-5">
          <button
            type="button"
            onClick={() => {}}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Service list</span>
          </button>

          <p className="mt-3 text-xs text-slate-500">
            Add a record to your local demo workspace.
          </p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
            Create service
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

          {/* Row 1: Service title + Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="service-title"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Service title
              </label>
              <input
                id="service-title"
                type="text"
                value={serviceFormData.name}
                onChange={(e) =>
                  setServiceFormData((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder="e.g. Electrical Work"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="service-status"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Status
              </label>
              <select
                id="service-status"
                value={serviceFormData.isActive ? "active" : "inactive"}
                onChange={(e) =>
                  setServiceFormData((prev) => ({
                    ...prev,
                    isActive: e.target.value === "active",
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-slate-300 focus:outline-none"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Row 2: Description */}
          <div className="mt-4">
            <label
              htmlFor="service-description"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Description
            </label>
            <textarea
              id="service-description"
              rows={3}
              value={serviceFormData.description}
              onChange={(e) =>
                setServiceFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Describe this service"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
            />
          </div>

          {/* Row 3: Service image */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Service image
            </label>

            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Service preview"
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
                    onClick={handleUploadButtonClick}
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

          {/* Row 4: Service providers multi-select */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Service providers
            </label>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              {/* Search bar */}
              <div className="relative border-b border-slate-100">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={providerSearch}
                  onChange={(e) => setProviderSearch(e.target.value)}
                  placeholder="Search providers by name or phone..."
                  className="w-full py-2.5 pr-3.5 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {/* Selected chips */}
              {selectedProviders.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-b border-slate-100 bg-slate-50/40 px-3 py-2">
                  {selectedProviders.map((provider) => (
                    <span
                      key={provider._id}
                      className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-800"
                    >
                      <span>{provider.name}</span>
                      <button
                        type="button"
                        onClick={() => toggleProvider(provider._id)}
                        aria-label={`Remove ${provider.name}`}
                        className="text-teal-600 hover:text-teal-900"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Scrollable options list */}
              <div className="max-h-36 divide-y divide-slate-100 overflow-y-auto">
                {filteredProviders.length === 0 ? (
                  <p className="px-3.5 py-3 text-xs text-slate-400">
                    No matching providers found.
                  </p>
                ) : (
                  filteredProviders.map((provider) => {
                    const selected = serviceFormData.providerIds.includes(
                      provider._id
                    );
                    return (
                      <button
                        key={provider._id}
                        type="button"
                        onClick={() => toggleProvider(provider._id)}
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-slate-50"
                      >
                        <div>
                          <p className="text-xs font-semibold text-slate-800">
                            {provider.name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {provider.phone} ·{" "}
                            {provider.isActive ? "Active" : "Inactive"}
                          </p>
                        </div>

                        {selected && (
                          <Check className="h-4 w-4 shrink-0 text-slate-700" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Row 5: Available locations multi-select */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Available locations
            </label>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              {/* Search bar */}
              <div className="relative border-b border-slate-100">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.target.value)}
                  placeholder="Search locations..."
                  className="w-full py-2.5 pr-3.5 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {/* Selected chips */}
              {selectedLocations.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-b border-slate-100 bg-slate-50/40 px-3 py-2">
                  {selectedLocations.map((location) => (
                    <span
                      key={location._id}
                      className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-800"
                    >
                      <span>{location.name}</span>
                      <button
                        type="button"
                        onClick={() => toggleLocation(location._id)}
                        aria-label={`Remove ${location.name}`}
                        className="text-teal-600 hover:text-teal-900"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Scrollable options list */}
              <div className="max-h-36 divide-y divide-slate-100 overflow-y-auto">
                {filteredLocations.length === 0 ? (
                  <p className="px-3.5 py-3 text-xs text-slate-400">
                    No matching locations found.
                  </p>
                ) : (
                  filteredLocations.map((location) => {
                    const selected = serviceFormData.locations.includes(
                      location._id
                    );
                    return (
                      <button
                        key={location._id}
                        type="button"
                        onClick={() => toggleLocation(location._id)}
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-slate-50"
                      >
                        <div>
                          <p className="text-xs font-semibold text-slate-800">
                            {location.name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {location.district}
                            {location.state ? `, ${location.state}` : ""}
                          </p>
                        </div>

                        {selected && (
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
              onClick={() => {}}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b3b36] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#092f2b] disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{submitting ? "Creating..." : "Create service"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
