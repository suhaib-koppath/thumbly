import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Save,
  Search,
  Upload,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { getAllLocations } from "../../../features/location/location";
import { useEffect } from "react";
import {
  createNewService,
  getServiceBySlug,
  updateService,
} from "../../../features/service/serviceApis";
import { useNavigate, useParams } from "react-router-dom";
import imageUrl from "../../../utils/imageUrl";

export default function ServiceFormPage() {
  const { slug = null } = useParams();
  const navigate = useNavigate();
  const [locations, setLocations] = useState([]);
  const [searchlocation, setSearchLocation] = useState("");
  // Form state
  const [serviceFormData, setServiceFormData] = useState({
    name: "",
    localName: "",
    isActive: true,
    description: "",
    imageFile: null,
    image_network_url: "",
    locations: [],
  });

  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchlocations();
  }, [searchlocation]);

  async function fetchlocations() {
    try {
      const data = await getAllLocations({ search: searchlocation });
      console.log(data?.data.locations);

      setLocations(data?.data?.locations);
    } catch (error) {
      console.log(error?.response);

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Location fetch failed",
      );
    }
  }
  useEffect(() => {
    fetchService();
  }, [slug]);

  async function fetchService() {
    if (!slug) return;
    try {
      const data = await getServiceBySlug({ slug });
      const locationData = data?.data?.locations?.map((location) => {
        return { locationId: location._id, locationPlace: location.place };
      });
      setServiceFormData({
        image_network_url: data?.data?.imageUrl,
        id: data?.data?._id,
        name: data?.data?.title,
        isActive: data?.data?.status == "active" ? true : false,
        description: data?.data?.description,
        localName: data?.data?.title_loc,
        imageFile: null,
        locations: locationData,
      });
      setImagePreview(imageUrl(data?.data?.imageUrl));
    } catch (error) {
      console.log(error?.response?.data);
    } finally {
    }
  }

  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef(null);

  // Trigger hidden file input
  const handleUploadButtonClick = () => {
    fileInputRef.current?.click();
  };

  // Validate, store, and display preview of selected image file
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please upload a JPG, PNG, WebP, or GIF image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be 5 MB or less.");
      return;
    }

    setServiceFormData((prev) => ({ ...prev, imageFile: file }));
    setImagePreview(URL.createObjectURL(file));
  };

  const toggleLocation = (location) => {
    setServiceFormData((prev) => {
      const exists = prev.locations.some(
        (item) => item.locationId === location.locationId,
      );
      const updatedLocations = exists
        ? prev.locations.filter(
            (item) => item.locationId !== location.locationId,
          )
        : [...prev.locations, location];
      return { ...prev, locations: updatedLocations };
    });
  };

  // Handle form submit and log created service details to console
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!serviceFormData.name.trim()) {
      toast.error("Service title is required.");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      const locationIds = serviceFormData?.locations?.map(
        (location) => location.locationId,
      );
      // Text / string fields

      formData.append("title", serviceFormData.name);
      formData.append("title_loc", serviceFormData.localName);
      formData.append("description", serviceFormData.description);
      locationIds.forEach((id) => {
        formData.append("locations[]", id);
      });
      formData.append("imageFile", serviceFormData.imageFile);
      formData.append("image_network_url", serviceFormData.image_network_url);
      formData.append(
        "status",
        serviceFormData.isActive ? "active" : "inactive",
      );

      const service = slug
        ? await updateService(serviceFormData?.id, formData)
        : await createNewService(formData);
      toast.success(service?.message);
      setServiceFormData({
        name: "",
        localName: "",
        isActive: true,
        description: "",
        imageFile: null,
        locations: [],
        image_network_url: "",
      });
      setImagePreview(null);
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Service is not create",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 px-1 sm:px-4 py-6 text-slate-900">
      <div className="mx-auto max-w-2xl">
        {/* Top Back Link & Heading */}
        <div className="mb-5">
          <button
            type="button"
            onClick={() => navigate("/admin/services")}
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
          {/* {errorMessage && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {errorMessage}
            </div>
          )} */}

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
                htmlFor="service-title"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Service local title
              </label>
              <input
                id="service-title"
                type="text"
                value={serviceFormData.localName}
                onChange={(e) =>
                  // console.log(e.target.value)
                  setServiceFormData((prev) => ({
                    ...prev,
                    localName: e.target.value,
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
              <div className="sm:flex items-center gap-4">
                <div className="flex h-40 sm:h-30 min-w-30 w-auto shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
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

                <div className="mt-2 sm:mt-0">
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
              <div>
                <input
                  id="image_network_url"
                  type="text"
                  value={serviceFormData.image_network_url}
                  onChange={(e) => {
                    setServiceFormData((prev) => ({
                      ...prev,
                      image_network_url: e.target.value,
                    }));
                    setImagePreview(e.target.value);
                  }}
                  placeholder="e.g. https://example.com/service-image.jpg"
                  className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
                />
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

            {/* <div className="overflow-hidden rounded-xl border border-slate-200">
              // Search bar 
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

              // Selected chips 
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

              // Scrollable options list 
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
            </div> */}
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
                  value={searchlocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  placeholder="Search locations..."
                  className="w-full py-2.5 pr-3.5 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {/* Selected chips */}
              {serviceFormData?.locations?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-b border-slate-100 bg-slate-50/40 px-3 py-2">
                  {serviceFormData?.locations?.map((location) => (
                    <span
                      key={location?.locationId}
                      className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-800"
                    >
                      <span>{location?.locationPlace}</span>
                      <button
                        type="button"
                        onClick={() =>
                          toggleLocation({
                            locationId: location?.locationId,
                            locationPlace: location?.locationPlace,
                          })
                        }
                        aria-label={`Remove ${location?.place}`}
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
                {locations?.length === 0 ? (
                  <p className="px-3.5 py-3 text-xs text-slate-400">
                    No matching locations found.
                  </p>
                ) : (
                  locations?.map((location) => {
                    const selected = serviceFormData.locations.includes(
                      location?._id,
                    );
                    return (
                      <button
                        key={location?._id}
                        type="button"
                        onClick={() =>
                          toggleLocation({
                            locationId: location?._id,
                            locationPlace: location?.place,
                          })
                        }
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-slate-50"
                      >
                        <div>
                          <p className="text-xs font-semibold text-slate-800">
                            {location?.place}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {location?.district}
                            {location.state ? `, ${location?.state}` : ""}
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
              onClick={() => navigate("/admin/services")}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b3b36] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#092f2b] disabled:opacity-50"
            >
              <Save className="h-4.5 w-3.5" />
              <span>
                {submitting
                  ? "Creating..."
                  : slug
                    ? "Update Service"
                    : "Create service"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
