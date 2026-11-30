import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Plus,
  Search,
  Upload,
  X,
} from "lucide-react";
import { getServices } from "../../../features/service/serviceApis";
import { getAllLocations } from "../../../features/location/location";
import toast from "react-hot-toast";
import {
  createServiceProvider,
  getServiceProviderById,
  updateServiceProvider,
} from "../../../features/providers/providers";
import { useNavigate, useParams } from "react-router-dom";
import imageUrl from "../../../utils/imageUrl";

/**
 * Admin Create Service Provider form page in TypeScript (.tsx).
 * Supports profile image upload & preview, searchable multi-select chips
 * for services offered and service locations, and console logging on submit.
 */
export default function CreateServiceProviderPage() {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    description: "",
    experience: null,
    isActive: true,
    services: [],
    locations: [],
    profileImage: null,
  });

  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const [serviceSearch, setServiceSearch] = useState("");
  const [locationSearch, setLocationSearch] = useState("");
  const [serviceDeatils, setServiceDeatils] = useState(null);
  const [locationDeatils, setLocationDeatils] = useState(null);
  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingLocation, setLoadingLocation] = useState(true);
  // fetch datas
  useEffect(() => {
    fetchServices();
  }, [serviceSearch]);
  async function fetchServices() {
    try {
      setLoadingServices(true);
      const data = await getServices({
        page: 1,
        limit: 5,
        search: serviceSearch,
      });
      setServiceDeatils(data?.data);
    } catch (error) {
      console.log(
        error?.response?.data?.message ||
          error?.message ||
          "service fetch failed",
      );
    } finally {
      setLoadingServices(false);
    }
  }
  useEffect(() => {
    fetchLocations();
  }, [locationSearch]);
  async function fetchLocations() {
    try {
      setLoadingLocation(true);
      const data = await getAllLocations({
        page: 1,
        limit: 5,
        search: locationSearch,
      });
      console.log(data?.data);
      setLocationDeatils(data?.data);
    } catch (error) {
      console.log(
        error?.response?.data?.message ||
          error?.message ||
          "service fetch failed",
      );
    } finally {
      setLoadingLocation(false);
    }
  }
  useEffect(() => {
    fetchServiceProvider();
  }, [id]);
  async function fetchServiceProvider() {
    if (!id) return;
    try {
      setLoadingLocation(true);
      const data = await getServiceProviderById(id);
      console.log(data);
      const {
        name,
        phone,
        description,
        experience,
        locations,
        services,
        status,
        imageUrl: image,
      } = data?.data;
      const locationIds = locations?.map((loc) => {
        return { id: loc._id, label: loc.place };
      });
      const servicesIds = services?.map((ser) => {
        return { id: ser._id, label: ser.title };
      });
      setImagePreviewUrl(imageUrl(image));
      setFormData({
        name,
        phone,
        description,
        experience,
        isActive: status == "active" ? true : false,
        services: servicesIds || [],
        locations: locationIds || [],
        profileImage: null,
      });
    } catch (error) {
      console.log(
        error?.response?.data?.message ||
          error?.message ||
          "service fetch failed",
      );
    } finally {
      setLoadingLocation(false);
    }
  }
  // Filter services by name or service code
  // Filter locations by name, district, or state

  // Programmatically open the hidden file picker
  const handleTriggerImagePick = () => {
    fileInputRef.current?.click();
  };

  // Pick image file via e.target.files?.[0], validate, and display preview
  const handleImageChange = (e) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a JPG, PNG, WebP, or GIF image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile image size must be 5 MB or less.");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      profileImage: file,
    }));

    const objectUrl = URL.createObjectURL(file);
    setImagePreviewUrl(objectUrl);
  };

  // Toggle service selection immutably
  const toggleService = (service) => {
    setFormData((prev) => {
      const exists = prev.services.some((item) => item.id === service.id);
      const nextServices = exists
        ? prev.services.filter((item) => item.id !== service.id)
        : [...prev.services, service];
      return { ...prev, services: nextServices };
    });
  };

  // Toggle location selection immutably
  const toggleLocation = (location) => {
    setFormData((prev) => {
      const exists = prev.locations.some((item) => item.id === location.id);
      const nextLocations = exists
        ? prev.locations.filter((item) => item.id !== location.id)
        : [...prev.locations, location];
      return { ...prev, locations: nextLocations };
    });
  };

  // Submit handler: logs form payload to console and calls optional parent handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Provider name is required.");
      return;
    }
    const digitsOnlyPhone = (formData.phone || "").replace(/\D/g, "");

    if (!digitsOnlyPhone) {
      toast.error("Phone number is required.");
      return;
    }

    if (!/^\d{10}$/.test(digitsOnlyPhone)) {
      toast.error("Phone number must be exactly 10 digits.");
      return;
    }
    setSubmitting(true);

    try {
      const servicesIds = formData?.services?.map((service) => service.id);
      const locationIds = formData?.locations?.map((location) => location.id);
      const Data = new FormData();
      Data.append("name", formData.name);
      Data.append("phone", digitsOnlyPhone);
      Data.append("description", formData.description);
      Data.append("imageFile", formData.profileImage);
      servicesIds.forEach((id) => {
        Data.append("services[]", id);
      });

      
      locationIds.forEach((id) => {
        Data.append("locations[]", id);
      });
      Data.append("status", formData.isActive ? "active" : "inactive");
      Data.append("experience", formData.experience);
      
      const data = id? await updateServiceProvider({id,data:Data}) :await createServiceProvider({ data: Data });
      toast.success(data?.message);
      
      if(id) navigate('/admin/service-providers')
    } catch (error) {
      console.log(error?.response?.data);
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Provider is not Created",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 px-0 sm:px-4 py-6 text-slate-900">
      <div className="mx-auto max-w-2xl">
        {/* Top Back Link & Heading */}
        <div className="mb-5">
          <button
            type="button"
            onClick={() => navigate("/admin/service-providers")}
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
                placeholder="9876543210"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
              />
            </div>
          </div>
          {/* Row 3: Status */}
          <div className="sm:flex gap-3 ">
            <div className="mt-4  flex-1">
              <label
                htmlFor="provider-status"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Expirience
              </label>
              <input
                id="provider-experience"
                type="number"
                value={formData.experience}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    experience: e.target.value,
                  }))
                }
                placeholder="optional (12)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
              />
            </div>
            <div className="mt-4  flex-1">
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
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Describe this service"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
            />
          </div>

          {/* Row 2: Provider profile image */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Provider profile image
            </label>

            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-30 w-30 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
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

          {/* Row 4: Services offered */}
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

              {formData?.services?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-b border-slate-100 bg-slate-50/40 px-3 py-2">
                  {formData?.services.map((service) => (
                    <span
                      key={service.id}
                      className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-800"
                    >
                      <span className="capitalize">{service.label}</span>
                      <button
                        type="button"
                        onClick={() =>
                          toggleService({
                            id: service.id,
                            label: service.label,
                          })
                        }
                        aria-label={`Remove ${service.label}`}
                        className="text-teal-600 hover:text-teal-900"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="max-h-36 divide-y divide-slate-100 overflow-y-auto">
                {serviceDeatils?.services.length === 0 ? (
                  <p className="px-3.5 py-3 text-xs text-slate-400">
                    No matching services found.
                  </p>
                ) : (
                  serviceDeatils?.services.map((service) => {
                    const isSelected = formData.services.some(
                      (item) => item.id === service._id,
                    );
                    return (
                      <button
                        key={service._id}
                        type="button"
                        onClick={() =>
                          toggleService({
                            id: service._id,
                            label: service.title,
                          })
                        }
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-slate-50"
                      >
                        <div>
                          <p className="capitalize text-xs font-semibold text-slate-800">
                            {service.title}
                          </p>
                          {service.slug && (
                            <p className="text-[11px] text-slate-400">
                              {service.slug}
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

              {formData?.locations?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-b border-slate-100 bg-slate-50/40 px-3 py-2">
                  {formData?.locations?.map((loc) => (
                    <span
                      key={loc.id}
                      className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-800"
                    >
                      <span className="capitalize">{loc.label}</span>
                      <button
                        type="button"
                        onClick={() =>
                          toggleLocation({ id: loc.id, label: loc.label })
                        }
                        aria-label={`Remove ${loc.label}`}
                        className="text-teal-600 hover:text-teal-900"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="max-h-36 divide-y divide-slate-100 overflow-y-auto">
                {locationDeatils?.locations?.length === 0 ? (
                  <p className="px-3.5 py-3 text-xs text-slate-400">
                    No matching locations found.
                  </p>
                ) : (
                  locationDeatils?.locations.map((loc) => {
                    const isSelected = formData.locations.some(
                      (item) => item.id === loc._id,
                    );
                    return (
                      <button
                        key={loc._id}
                        type="button"
                        onClick={() =>
                          toggleLocation({ id: loc._id, label: loc.place })
                        }
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-slate-50"
                      >
                        <div>
                          <p className="capitalize text-xs font-semibold text-slate-800">
                            {loc.place}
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
              onClick={() => navigate("/admin/service-providers")}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b3b36] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#092f2b] disabled:opacity-50"
            >
              <Plus className="h-5 w-3.5" />
              <span>
                {submitting
                  ? "Creating..."
                  : id
                    ? "Update Service Provider"
                    : "Create service provider"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
