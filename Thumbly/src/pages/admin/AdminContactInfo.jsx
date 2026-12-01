import React, { useEffect, useState } from "react";
import { useStateContext } from "../../context/stateContext";
import contactInfoApis from "../../features/contactInfo/contactInfoApis";
import toast from "react-hot-toast";

const INITIAL_CONTACT_DATA = {
  mobileNumber: "+91 9876543210",
  whatsappNumber: "+91 9876543210",
  email: "contact@example.com",
  customerContact: {
    phone: "+91 1800123456",
    email: "support@example.com",
    supportHours: "Mon - Sat, 9:00 AM - 6:00 PM",
  },
  mainBranchLocation: {
    branchName: "Kochi Main Branch",
    addressLine1: "MG Road, Shenoys",
    city: "Kochi",
    state: "Kerala",
    postalCode: "682011",
    country: "India",
    googleMapsUrl: "https://maps.google.com/?q=9.9718,76.2825",
    coordinates: {
      lat: 9.9718,
      lng: 76.2825,
    },
  },
  isActive: true,
};

function normalizeFormData(data = INITIAL_CONTACT_DATA) {
  const source = data || INITIAL_CONTACT_DATA;
  return {
    mobileNumber: source.mobileNumber ?? "",
    whatsappNumber: source.whatsappNumber ?? "",
    email: source.email ?? "",
    customerContact: {
      phone: source.customerContact?.phone ?? "",
      email: source.customerContact?.email ?? "",
      supportHours: source.customerContact?.supportHours ?? "",
    },
    mainBranchLocation: {
      branchName: source.mainBranchLocation?.branchName ?? "",
      addressLine1: source.mainBranchLocation?.addressLine1 ?? "",
      city: source.mainBranchLocation?.city ?? "",
      state: source.mainBranchLocation?.state ?? "",
      postalCode: source.mainBranchLocation?.postalCode ?? "",
      country: source.mainBranchLocation?.country ?? "",
      googleMapsUrl: source.mainBranchLocation?.googleMapsUrl ?? "",
      coordinates: {
        lat:
          source.mainBranchLocation?.coordinates?.lat !== undefined &&
          source.mainBranchLocation?.coordinates?.lat !== null
            ? String(source.mainBranchLocation.coordinates.lat)
            : "",
        lng:
          source.mainBranchLocation?.coordinates?.lng !== undefined &&
          source.mainBranchLocation?.coordinates?.lng !== null
            ? String(source.mainBranchLocation.coordinates.lng)
            : "",
      },
    },
    isActive: Boolean(source.isActive),
  };
}

export default function AdminContactInfo({
  initialData = INITIAL_CONTACT_DATA,
  onSave,
  backLabel = "Back to dashboard",
  onBack,
}) {
  const [formData, setFormData] = useState(() =>
    normalizeFormData(initialData),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const { setContactInfo, contactInfo, contactInfoLoading } = useStateContext();

  useEffect(() => {
    setFormData(normalizeFormData(contactInfo));
  }, [contactInfo]);

  // Top-level fields handler (mobileNumber, whatsappNumber, email)
  const handleRootChange = (e) => {
    const { name, value } = e.target;
    setStatusMessage("");
    setErrorMessage("");
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (contactInfoLoading) return <h1>Loading..</h1>;

  // Status select handler ("true" | "false")
  const handleStatusChange = (e) => {
    setStatusMessage("");
    setErrorMessage("");
    setFormData((prev) => ({
      ...prev,
      isActive: e.target.value === "true",
    }));
  };

  // customerContact nested fields handler
  const handleCustomerContactChange = (e) => {
    const { name, value } = e.target;
    setStatusMessage("");
    setErrorMessage("");
    setFormData((prev) => ({
      ...prev,
      customerContact: {
        ...prev.customerContact,
        [name]: value,
      },
    }));
  };

  // mainBranchLocation nested fields handler
  const handleBranchChange = (e) => {
    const { name, value } = e.target;
    setStatusMessage("");
    setErrorMessage("");
    setFormData((prev) => ({
      ...prev,
      mainBranchLocation: {
        ...prev.mainBranchLocation,
        [name]: value,
      },
    }));
  };

  // coordinates nested fields handler (lat, lng)
  const handleCoordinateChange = (e) => {
    const { name, value } = e.target;
    setStatusMessage("");
    setErrorMessage("");
    setFormData((prev) => ({
      ...prev,
      mainBranchLocation: {
        ...prev.mainBranchLocation,
        coordinates: {
          ...prev.mainBranchLocation.coordinates,
          [name]: value,
        },
      },
    }));
  };

  // Reset form back to initial/saved data
  const handleReset = () => {
    setFormData(normalizeFormData(contactInfo));
    setStatusMessage("Changes reset.");
    toast.success("Changes reset.");
    setErrorMessage("");
  };

  // Build clean JSON payload & handle update submission
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    setStatusMessage("");
    setErrorMessage("");

    const latNum =
      formData.mainBranchLocation.coordinates.lat === ""
        ? null
        : Number(formData.mainBranchLocation.coordinates.lat);
    const lngNum =
      formData.mainBranchLocation.coordinates.lng === ""
        ? null
        : Number(formData.mainBranchLocation.coordinates.lng);

    const updatedPayload = {
      mobileNumber: formData.mobileNumber.trim(),
      whatsappNumber: formData.whatsappNumber.trim(),
      email: formData.email.trim(),
      customerContact: {
        phone: formData.customerContact.phone.trim(),
        email: formData.customerContact.email.trim(),
        supportHours: formData.customerContact.supportHours.trim(),
      },
      mainBranchLocation: {
        branchName: formData.mainBranchLocation.branchName.trim(),
        addressLine1: formData.mainBranchLocation.addressLine1.trim(),
        city: formData.mainBranchLocation.city.trim(),
        state: formData.mainBranchLocation.state.trim(),
        postalCode: formData.mainBranchLocation.postalCode.trim(),
        country: formData.mainBranchLocation.country.trim(),
        googleMapsUrl: formData.mainBranchLocation.googleMapsUrl.trim(),
        coordinates: {
          lat: Number.isNaN(latNum) ? null : latNum,
          lng: Number.isNaN(lngNum) ? null : lngNum,
        },
      },
      isActive: Boolean(formData.isActive),
    };

    try {
      const updateContact = await contactInfoApis.updateContact(
        contactInfo._id,
        updatedPayload,
      );
      setContactInfo(updateContact.data);

      setStatusMessage(
        updateContact?.message ||
          "Contact and branch settings updated successfully.",
      );
      toast.success(
        updateContact?.message ||
          "Contact and branch settings updated successfully.",
      );
    } catch (error) {
      setErrorMessage(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update contact details.",
      );
      toast.error(
        error?.response?.data?.message || "Failed to update contact details.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100";
  const labelClass = "mb-2 block text-sm font-semibold text-slate-800";
  const sectionTitleClass =
    "mb-5 border-b border-slate-100 pb-3 text-base font-semibold text-slate-900";

  return (
    <div className="min-h-screen bg-slate-50/60 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Back Link */}
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800"
        >
          <span aria-hidden="true">&larr;</span>
          <span>{backLabel}</span>
        </button>

        {/* Page Header */}
        <div className="mb-6">
          <p className="text-sm text-slate-400">
            Manage contact numbers, support details, and main branch location.
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Contact &amp; branch details
          </h1>
        </div>

        {/* Main Form Card */}
        <form
          onSubmit={handleUpdateSubmit}
          className="space-y-8 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
        >
          {/* Primary Contact & Status */}
          <div>
            <h2 className={sectionTitleClass}>Primary contact &amp; status</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="mobileNumber" className={labelClass}>
                  Mobile number
                </label>
                <input
                  id="mobileNumber"
                  name="mobileNumber"
                  type="text"
                  value={formData.mobileNumber}
                  onChange={handleRootChange}
                  placeholder="+91 9876543210"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="whatsappNumber" className={labelClass}>
                  WhatsApp number
                </label>
                <input
                  id="whatsappNumber"
                  name="whatsappNumber"
                  type="text"
                  value={formData.whatsappNumber}
                  onChange={handleRootChange}
                  placeholder="+91 9876543210"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleRootChange}
                  placeholder="contact@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="isActive" className={labelClass}>
                  Status
                </label>
                <select
                disabled={true}
                  id="isActive"
                  name="isActive"
                  value={String(formData.isActive)}
                  onChange={handleStatusChange}
                  className={inputClass}
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            </div>
          </div>

          {/* Customer Support Contact */}
          <div>
            <h2 className={sectionTitleClass}>Customer support contact</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="supportPhone" className={labelClass}>
                  Support phone
                </label>
                <input
                  id="supportPhone"
                  name="phone"
                  type="text"
                  value={formData.customerContact.phone}
                  onChange={handleCustomerContactChange}
                  placeholder="+91 1800123456"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="supportEmail" className={labelClass}>
                  Support email
                </label>
                <input
                  id="supportEmail"
                  name="email"
                  type="email"
                  value={formData.customerContact.email}
                  onChange={handleCustomerContactChange}
                  placeholder="support@example.com"
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="supportHours" className={labelClass}>
                  Support hours
                </label>
                <input
                  id="supportHours"
                  name="supportHours"
                  type="text"
                  value={formData.customerContact.supportHours}
                  onChange={handleCustomerContactChange}
                  placeholder="Mon - Sat, 9:00 AM - 6:00 PM"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Main Branch Location */}
          <div>
            <h2 className={sectionTitleClass}>Main branch location</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="branchName" className={labelClass}>
                  Branch name
                </label>
                <input
                  id="branchName"
                  name="branchName"
                  type="text"
                  value={formData.mainBranchLocation.branchName}
                  onChange={handleBranchChange}
                  placeholder="Kochi Main Branch"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="addressLine1" className={labelClass}>
                  Address line 1
                </label>
                <input
                  id="addressLine1"
                  name="addressLine1"
                  type="text"
                  value={formData.mainBranchLocation.addressLine1}
                  onChange={handleBranchChange}
                  placeholder="MG Road, Shenoys"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="city" className={labelClass}>
                  City
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  value={formData.mainBranchLocation.city}
                  onChange={handleBranchChange}
                  placeholder="Kochi"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="state" className={labelClass}>
                  State
                </label>
                <input
                  id="state"
                  name="state"
                  type="text"
                  value={formData.mainBranchLocation.state}
                  onChange={handleBranchChange}
                  placeholder="Kerala"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="postalCode" className={labelClass}>
                  Postal code
                </label>
                <input
                  id="postalCode"
                  name="postalCode"
                  type="text"
                  value={formData.mainBranchLocation.postalCode}
                  onChange={handleBranchChange}
                  placeholder="682011"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="country" className={labelClass}>
                  Country
                </label>
                <input
                  id="country"
                  name="country"
                  type="text"
                  value={formData.mainBranchLocation.country}
                  onChange={handleBranchChange}
                  placeholder="India"
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="googleMapsUrl" className={labelClass}>
                  Google Maps URL
                </label>
                <input
                  id="googleMapsUrl"
                  name="googleMapsUrl"
                  type="url"
                  value={formData.mainBranchLocation.googleMapsUrl}
                  onChange={handleBranchChange}
                  placeholder="https://maps.google.com/?q=9.9718,76.2825"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="lat" className={labelClass}>
                  Latitude
                </label>
                <input
                  id="lat"
                  name="lat"
                  type="number"
                  step="any"
                  value={formData.mainBranchLocation.coordinates.lat}
                  onChange={handleCoordinateChange}
                  placeholder="9.9718"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="lng" className={labelClass}>
                  Longitude
                </label>
                <input
                  id="lng"
                  name="lng"
                  type="number"
                  step="any"
                  value={formData.mainBranchLocation.coordinates.lng}
                  onChange={handleCoordinateChange}
                  placeholder="76.2825"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Feedback Messages */}
          {statusMessage && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              {statusMessage}
            </div>
          )}

          {errorMessage && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {errorMessage}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-6">
            <button
              type="button"
              onClick={handleReset}
              disabled={isSaving}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Reset
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              {isSaving ? "Updating..." : "Update details"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
