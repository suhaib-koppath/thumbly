import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import AdminMultiSelect from "../../components/AdminMultiSelect";
import AdminImageUpload from "../../components/AdminImageUpload";
import AdminLocationMap from "../../components/AdminLocationMap";
import {
  createAdminId,
  useAdminData,
} from "../../components/AdminDataProvider";
import type {
  AdminEntity,
  AdminLocation,
  AdminProvider,
  AdminService,
  AdminUser,
  RecordStatus,
} from "../../data/adminData";

type Draft = {
  title: string;
  name: string;
  district: string;
  state: string;
  country: string;
  description: string;
  image: string;
  locations: string[];
  providerIds: string[];
  status: RecordStatus;
  email: string;
  phone: string;
  eligibleServiceIds: string[];
  serviceIds: string[];
  locationIds: string[];
  latitude: string;
  longitude: string;
};
const emptyDraft = (): Draft => ({
  title: "",
  name: "",
  district: "",
  state: "",
  country: "",
  description: "",
  image: "",
  locations: [],
  providerIds: [],
  status: "Active",
  email: "",
  phone: "",
  eligibleServiceIds: [],
  serviceIds: [],
  locationIds: [],
  latitude: "9.5916",
  longitude: "76.5222",
});
const entityLabels: Record<AdminEntity, string> = {
  services: "Service",
  users: "User",
  "service-providers": "Service provider",
  locations: "Location",
};
function fromRecord(entity: AdminEntity, value: unknown): Draft {
  const draft = emptyDraft();
  if (entity === "services") {
    const item = value as AdminService;
    return {
      ...draft,
      title: item.title,
      description: item.description,
      image: item.image || "",
      locations: [...item.locations],
      providerIds: [...(item.providerIds || [])],
      status: item.status,
    };
  }
  if (entity === "users") {
    const item = value as AdminUser;
    return {
      ...draft,
      name: item.name,
      email: item.email,
      phone: item.phone,
      eligibleServiceIds: [...item.eligibleServiceIds],
      status: item.status,
    };
  }
  if (entity === "service-providers") {
    const item = value as AdminProvider;
    return {
      ...draft,
      name: item.name || "",
      phone: item.phone || "",
      image: item.image || "",
      serviceIds: [...item.serviceIds],
      locationIds: [...item.locationIds],
      status: item.status,
    };
  }
  const item = value as AdminLocation;
  return {
    ...draft,
    name: item.name,
    district: item.district || "",
    state: item.state || "",
    country: item.country || "",
    latitude: String(item.latitude),
    longitude: String(item.longitude),
    status: item.status,
  };
}
function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-semibold text-slate-700">
      {label}
      {children}
    </label>
  );
}
function textClass() {
  return "mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-primary";
}
export default function AdminRecordFormPage() {
  const { entity: routeEntity, id } = useParams();
  const navigate = useNavigate();
  const { data, save } = useAdminData();
  const entity = routeEntity as AdminEntity;
  const valid = [
    "services",
    "users",
    "service-providers",
    "locations",
  ].includes(entity);
  const record =
    valid && id ? data[entity].find((item) => item.id === id) : undefined;
  const [draft, setDraft] = useState<Draft>(() =>
    record ? fromRecord(entity, record) : emptyDraft(),
  );
  const [error, setError] = useState("");
  const [placeStatus, setPlaceStatus] = useState("");
  useEffect(() => {
    setDraft(record ? fromRecord(entity, record) : emptyDraft());
    setError("");
  }, [entity, id, record]);
  const editing = Boolean(id);
  const base = `/admin/${routeEntity}`;
  const title = entityLabels[entity] || "Record";
  const activeProviders = useMemo(
    () =>
      data["service-providers"].filter(
        (provider) =>
          provider.status === "Active" ||
          draft.providerIds.includes(provider.id),
      ),
    [data["service-providers"], draft.providerIds],
  );
  const providerOptions = activeProviders.map((provider) => ({
    id: provider.id,
    label:
      provider.name ||
      (provider.userId
        ? data.users.find((user) => user.id === provider.userId)?.name
        : "") ||
      provider.id,
    detail: `${provider.phone || (provider.userId ? data.users.find((user) => user.id === provider.userId)?.phone : "") || "No phone"} · ${provider.status}`,
  }));
  if (!valid)
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8">
        Unknown record type.{" "}
        <Link to="/admin/dashboard" className="font-bold text-primary">
          Return to dashboard
        </Link>
      </div>
    );
  if (editing && !record)
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8">
        <h2 className="font-bold text-slate-900">Record not found</h2>
        <Link to={base} className="mt-3 inline-block font-bold text-primary">
          Back to list
        </Link>
      </div>
    );
  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }
  async function reverseGeocode(latitude: number, longitude: number) {
    setPlaceStatus("Looking up place…");
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=14&addressdetails=1`,
        { headers: { Accept: "application/json" } },
      );
      if (!response.ok) throw new Error("Lookup unavailable");
      const result = (await response.json()) as {
        address?: Record<string, string>;
        name?: string;
      };
      const address = result.address || {};
      const place =
        address.suburb ||
        address.town ||
        address.city ||
        address.village ||
        address.hamlet ||
        address.municipality ||
        result.name ||
        "";
      setDraft((current) => ({
        ...current,
        name: place || current.name,
        district: address.county || address.state_district || current.district,
        state: address.state || current.state,
        country: address.country || current.country,
      }));
      setPlaceStatus(
        place
          ? `Found ${place}`
          : "No place name returned. Enter the location name manually.",
      );
    } catch {
      setPlaceStatus(
        "Reverse geocoding unavailable. Enter address details manually.",
      );
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (entity === "locations") {
      const latitude = Number(draft.latitude);
      const longitude = Number(draft.longitude);
      if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
        setError("Select a valid point on the map.");
        return;
      }
      if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
        setError("Select a valid point on the map.");
        return;
      }
    }
    let value: AdminService | AdminUser | AdminProvider | AdminLocation;
    const idValue = record?.id || createAdminId(entity);
    const createdAt =
      (record as { createdAt: string } | undefined)?.createdAt ||
      new Date().toISOString().slice(0, 10);
    if (entity === "services")
      value = {
        id: idValue,
        title: draft.title.trim(),
        description: draft.description.trim(),
        image: draft.image,
        locations: draft.locations,
        providerIds: draft.providerIds,
        status: draft.status,
        createdAt,
      };
    else if (entity === "users")
      value = {
        id: idValue,
        name: draft.name.trim(),
        email: draft.email.trim(),
        phone: draft.phone.trim(),
        status: draft.status,
        createdAt,
        eligibleServiceIds: draft.eligibleServiceIds,
      };
    else if (entity === "service-providers") {
      if (
        !draft.name.trim() ||
        !draft.serviceIds.length ||
        !draft.locationIds.length
      ) {
        setError(
          "Enter a provider name, select at least one service and one location.",
        );
        return;
      }
      const previous = record as AdminProvider | undefined;
      value = {
        id: idValue,
        userId: previous?.userId,
        name: draft.name.trim(),
        phone: draft.phone.trim(),
        image: draft.image,
        serviceIds: draft.serviceIds,
        locationIds: draft.locationIds,
        status: draft.status,
        createdAt,
      };
    } else
      value = {
        id: idValue,
        name: draft.name.trim(),
        district: draft.district.trim(),
        state: draft.state.trim(),
        country: draft.country.trim(),
        latitude: Number(draft.latitude),
        longitude: Number(draft.longitude),
        status: draft.status,
        createdAt,
      };
    save(entity, value);
    navigate(base);
  }
  const serviceOptions = data.services.map((item) => ({
    id: item.id,
    label: item.title,
    detail: item.id,
  }));
  const locationOptions = data.locations
    .filter((item) => entity !== "locations" || item.id !== id)
    .map((item) => ({
      id: item.id,
      label: item.name,
      detail: [item.district, item.state].filter(Boolean).join(", "),
    }));
  const point = {
    latitude: Number(draft.latitude) || 9.5916,
    longitude: Number(draft.longitude) || 76.5222,
  };
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to={base}
        className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-primary"
      >
        <ArrowLeft size={16} />
        Back to {entityLabels[entity]} list
      </Link>
      <div>
        <p className="text-sm text-slate-500">
          {editing
            ? "Update this record and save your changes."
            : "Add a record to your local demo workspace."}
        </p>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
          {editing ? "Edit" : "Create"} {title.toLowerCase()}
        </h2>
      </div>
      <form
        onSubmit={submit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {entity === "services" && (
            <>
              <Field label="Service title">
                <input
                  required
                  value={draft.title}
                  onChange={(event) => set("title", event.target.value)}
                  className={textClass()}
                  placeholder="e.g. Electrical Work"
                />
              </Field>
              <Field label="Status">
                <select
                  value={draft.status}
                  onChange={(event) =>
                    set("status", event.target.value as RecordStatus)
                  }
                  className={`${textClass()} bg-white`}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </Field>
              <div className="sm:col-span-2">
                <Field label="Description">
                  <textarea
                    required
                    rows={4}
                    value={draft.description}
                    onChange={(event) => set("description", event.target.value)}
                    className={textClass()}
                    placeholder="Describe this service"
                  />
                </Field>
              </div>
              <AdminImageUpload
                label="Service image"
                value={draft.image}
                onChange={(image) => set("image", image)}
              />
              <div className="sm:col-span-2">
                <AdminMultiSelect
                  label="Service providers"
                  options={providerOptions}
                  selected={draft.providerIds}
                  onChange={(value) => set("providerIds", value)}
                  placeholder="Search providers by name or phone..."
                />
              </div>
              <div className="sm:col-span-2">
                <AdminMultiSelect
                  label="Available locations"
                  options={locationOptions}
                  selected={draft.locations}
                  onChange={(value) => set("locations", value)}
                  placeholder="Search locations..."
                />
              </div>
            </>
          )}
          {entity === "users" && (
            <>
              <Field label="Full name">
                <input
                  required
                  value={draft.name}
                  onChange={(event) => set("name", event.target.value)}
                  className={textClass()}
                />
              </Field>
              <Field label="Status">
                <select
                  value={draft.status}
                  onChange={(event) =>
                    set("status", event.target.value as RecordStatus)
                  }
                  className={`${textClass()} bg-white`}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </Field>
              <Field label="Email address">
                <input
                  required
                  type="email"
                  value={draft.email}
                  onChange={(event) => set("email", event.target.value)}
                  className={textClass()}
                />
              </Field>
              <Field label="Phone number">
                <input
                  required
                  type="tel"
                  value={draft.phone}
                  onChange={(event) => set("phone", event.target.value)}
                  className={textClass()}
                />
              </Field>
              <div className="sm:col-span-2">
                <AdminMultiSelect
                  label="Services this user can provide"
                  options={serviceOptions}
                  selected={draft.eligibleServiceIds}
                  onChange={(value) => set("eligibleServiceIds", value)}
                  placeholder="Search eligible services..."
                />
              </div>
            </>
          )}
          {entity === "service-providers" && (
            <>
              <Field label="Provider name">
                <input
                  required
                  value={draft.name}
                  onChange={(event) => set("name", event.target.value)}
                  className={textClass()}
                  placeholder="Provider display name"
                />
              </Field>
              <Field label="Phone number">
                <input
                  type="tel"
                  value={draft.phone}
                  onChange={(event) => set("phone", event.target.value)}
                  className={textClass()}
                  placeholder="Optional phone number"
                />
              </Field>
              <AdminImageUpload
                label="Provider profile image"
                value={draft.image}
                onChange={(image) => set("image", image)}
              />
              <div className="sm:col-span-2">
                <AdminMultiSelect
                  label="Services offered"
                  options={serviceOptions}
                  selected={draft.serviceIds}
                  onChange={(value) => set("serviceIds", value)}
                />
              </div>
              <Field label="Status">
                <select
                  value={draft.status}
                  onChange={(event) =>
                    set("status", event.target.value as RecordStatus)
                  }
                  className={`${textClass()} bg-white`}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </Field>
              <div className="sm:col-span-2">
                <AdminMultiSelect
                  label="Service locations"
                  options={locationOptions}
                  selected={draft.locationIds}
                  onChange={(value) => set("locationIds", value)}
                />
              </div>
            </>
          )}
          {entity === "locations" && (
            <>
              <Field label="Location name">
                <input
                  required
                  value={draft.name}
                  onChange={(event) => set("name", event.target.value)}
                  className={textClass()}
                  placeholder="e.g. Pattambi"
                />
              </Field>
              <Field label="District">
                <input
                  value={draft.district}
                  onChange={(event) => set("district", event.target.value)}
                  className={textClass()}
                />
              </Field>
              <Field label="State">
                <input
                  value={draft.state}
                  onChange={(event) => set("state", event.target.value)}
                  className={textClass()}
                />
              </Field>
              <Field label="Country">
                <input
                  value={draft.country}
                  onChange={(event) => set("country", event.target.value)}
                  className={textClass()}
                />
              </Field>
              <AdminLocationMap
                value={point}
                onChange={(selected) => {
                  set("latitude", String(selected.latitude));
                  set("longitude", String(selected.longitude));
                  void reverseGeocode(selected.latitude, selected.longitude);
                }}
              />
              <Field label="Latitude">
                <input
                  readOnly
                  value={draft.latitude}
                  className={`${textClass()} bg-slate-50 text-slate-500`}
                />
              </Field>
              <Field label="Longitude">
                <input
                  readOnly
                  value={draft.longitude}
                  className={`${textClass()} bg-slate-50 text-slate-500`}
                />
              </Field>
              {placeStatus && (
                <p
                  aria-live="polite"
                  className="sm:col-span-2 text-xs text-slate-500"
                >
                  {placeStatus}
                </p>
              )}
              <Field label="Status">
                <select
                  value={draft.status}
                  onChange={(event) =>
                    set("status", event.target.value as RecordStatus)
                  }
                  className={`${textClass()} bg-white`}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </Field>
            </>
          )}
        </div>
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700"
          >
            {error}
          </p>
        )}
        <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
          <Link
            to={base}
            className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-bold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-extrabold text-white hover:bg-primary-hover">
            <Save size={16} />
            {editing ? "Save changes" : `Create ${title.toLowerCase()}`}
          </button>
        </div>
      </form>
    </div>
  );
}
