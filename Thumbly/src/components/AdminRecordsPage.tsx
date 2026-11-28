import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useAdminData } from "./AdminDataProvider";
import type {
  AdminEntity,
  AdminLocation,
  AdminProvider,
  AdminRecord,
  AdminService,
  AdminUser,
} from "../data/adminData";

const titles: Record<AdminEntity, string> = {
  services: "Services",
  users: "Users",
  "service-providers": "Service Providers",
  locations: "Locations",
};
function cells(
  entity: AdminEntity,
  record: AdminRecord,
  data: ReturnType<typeof useAdminData>["data"],
) {
  if (entity === "services") {
    const item = record as AdminService;
    return [
      item.title,
      item.description,
      item.providerIds
        ?.map(
          (id) =>
            data["service-providers"].find((provider) => provider.id === id)
              ?.name || id,
        )
        .join(", ") || "—",
      item.locations
        .map((id) => data.locations.find((loc) => loc.id === id)?.name || id)
        .join(", ") || "—",
      item.status,
      item.createdAt,
    ];
  }
  if (entity === "users") {
    const item = record as AdminUser;
    return [item.name, item.email, item.phone, item.status, item.createdAt];
  }
  if (entity === "service-providers") {
    const item = record as AdminProvider;
    const user = data.users.find((candidate) => candidate.id === item.userId);
    return [
      item.name || user?.name || "Provider",
      item.phone || user?.phone || "—",
      item.serviceIds
        .map(
          (id) =>
            data.services.find((service) => service.id === id)?.title || id,
        )
        .join(", ") || "—",
      item.locationIds
        .map((id) => data.locations.find((loc) => loc.id === id)?.name || id)
        .join(", ") || "—",
      item.status,
      item.createdAt,
    ];
  }
  const item = record as AdminLocation;
  return [
    item.name,
    item.district || "—",
    item.state || "—",
    item.country || "—",
    `${item.latitude || "—"}, ${item.longitude || "—"}`,
    item.status,
    item.createdAt,
  ];
}
function headings(entity: AdminEntity) {
  if (entity === "services")
    return [
      "Service",
      "Description",
      "Providers",
      "Locations",
      "Status",
      "Created",
    ];
  if (entity === "users")
    return ["Name", "Email", "Phone", "Status", "Created"];
  if (entity === "service-providers")
    return ["Provider", "Phone", "Services", "Locations", "Status", "Created"];
  return [
    "Location",
    "District",
    "State",
    "Country",
    "Coordinates",
    "Status",
    "Created",
  ];
}
export default function AdminRecordsPage({ entity }: { entity: AdminEntity }) {
  const { data, remove } = useAdminData();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All status");
  const [serviceFilter, setServiceFilter] = useState("All services");
  const [locationFilter, setLocationFilter] = useState("All locations");
  const [page, setPage] = useState(1);
  const pageSize = 6;
  const allRecords = data[entity] as AdminRecord[];
  const filtered = useMemo(
    () =>
      allRecords.filter((record) => {
        const text = cells(entity, record, data).join(" ").toLowerCase();
        const recordStatus = String((record as { status: string }).status);
        const serviceMatches =
          entity !== "service-providers" ||
          serviceFilter === "All services" ||
          (record as AdminProvider).serviceIds.includes(serviceFilter);
        const locationMatches =
          entity !== "service-providers" ||
          locationFilter === "All locations" ||
          (record as AdminProvider).locationIds.includes(locationFilter);
        return (
          text.includes(query.toLowerCase()) &&
          (status === "All status" || recordStatus === status) &&
          serviceMatches &&
          locationMatches
        );
      }),
    [allRecords, data, entity, query, status, serviceFilter, locationFilter],
  );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice(
    (Math.min(page, pages) - 1) * pageSize,
    Math.min(page, pages) * pageSize,
  );
  const base = `/admin/${entity}`;
  function deleteRecord(record: AdminRecord) {
    const label =
      entity === "services"
        ? (record as AdminService).title
        : entity === "users"
          ? (record as AdminUser).name
          : entity === "locations"
            ? (record as AdminLocation).name
            : cells(entity, record, data)[0];
    if (window.confirm(`Delete “${label}”? This demo action cannot be undone.`))
      remove(entity, record.id);
  }
  const headers = headings(entity);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-slate-500">
            Manage your directory records with local demo data.
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
            {titles[entity]}
          </h2>
        </div>
        <Link
          to={`${base}/create`}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-hover"
        >
          <Plus size={17} />
          Add{" "}
          {entity === "service-providers" ? "provider" : entity.slice(0, -1)}
        </Link>
      </div>
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row">
          <label className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-3 text-slate-400"
            />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary"
              placeholder={`Search ${titles[entity].toLowerCase()}...`}
            />
          </label>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
          >
            <option>All status</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
          {entity === "service-providers" && (
            <>
              <select
                value={serviceFilter}
                onChange={(event) => setServiceFilter(event.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
              >
                <option value="All services">All services</option>
                {data.services.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
              <select
                value={locationFilter}
                onChange={(event) => setLocationFilter(event.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
              >
                <option value="All locations">All locations</option>
                {data.locations.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
                {headers.map((header) => (
                  <th key={header} className="px-3 py-3 font-bold">
                    {header}
                  </th>
                ))}
                <th className="px-3 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((record) => {
                const values = cells(entity, record, data);
                return (
                  <tr key={record.id} className="text-sm text-slate-600">
                    <td className="whitespace-nowrap px-3 py-4 font-bold text-slate-800">
                      {values[0]}
                    </td>
                    {values.slice(1).map((value, index) => (
                      <td key={index} className="max-w-64 px-3 py-4">
                        <span
                          className={
                            value === "Active"
                              ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700"
                              : value === "Inactive"
                                ? "rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500"
                                : "line-clamp-2"
                          }
                        >
                          {value}
                        </span>
                      </td>
                    ))}
                    <td className="px-3 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => navigate(`${base}/${record.id}/edit`)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-primary"
                          aria-label={`Edit ${values[0]}`}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => deleteRecord(record)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${values[0]}`}
                        >
                          <Trash2 size={16} />
                        </button>
                        <Link
                          to={`${base}/${record.id}/edit`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-primary"
                          aria-label={`View ${values[0]}`}
                        >
                          <Eye size={16} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {visible.length === 0 && (
                <tr>
                  <td
                    colSpan={headers.length + 1}
                    className="px-3 py-14 text-center"
                  >
                    <Search className="mx-auto text-slate-300" />
                    <p className="mt-3 font-bold text-slate-700">
                      No records found
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Try changing the search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 text-sm text-slate-500 sm:flex-row sm:items-center">
          <span>
            Showing{" "}
            {filtered.length ? (Math.min(page, pages) - 1) * pageSize + 1 : 0}–
            {Math.min(page, pages) * pageSize} of {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="px-2">
              Page {Math.min(page, pages)} of {pages}
            </span>
            <button
              disabled={page >= pages}
              onClick={() => setPage((value) => Math.min(pages, value + 1))}
              className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
