import React, { useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

/**
 * Admin Service Providers directory table page.
 * Supports search, status/service/location filters, pagination, and row actions.
 */
export default function ProvidersListPage({}) {
  // Fallback demo records matching the screenshot when external providers aren't passed
  const initialProviders = [
    {
      _id: "1",
      name: "Suresh Kumar",
      phone: "+919876543212",
      services: ["Electrical Work"],
      locations: ["Kottayam"],
      isActive: true,
      createdAt: "2026-11-15",
    },
    {
      _id: "2",
      name: "Niyas Basheer",
      phone: "+919876543215",
      services: ["Plumbing"],
      locations: ["Kottayam", "Kumarakom"],
      isActive: true,
      createdAt: "2026-11-16",
    },
    {
      _id: "3",
      name: "Abdul Rahman",
      phone: "+919876543210",
      services: ["Coconut Climbing"],
      locations: ["Changanassery"],
      isActive: false,
      createdAt: "2026-11-17",
    },
  ];
  const [rows, setRows] = useState(initialProviders);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "active" | "inactive"
  const [serviceFilter, setServiceFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const navigate = useNavigate()

  // Sync rows when parent provides updated data
  useEffect(() => {}, []);

  // Reset pagination to page 1 when filters or search change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, serviceFilter, locationFilter]);

  // Extract unique service names for the "All services" dropdown
  const serviceOptions = useMemo(() => {
    const set = new Set();
    rows.forEach((p) => {
      normalizeList(p.services).forEach((s) => set.add(s));
    });
    return Array.from(set);
  }, [rows]);

  // Extract unique location names for the "All locations" dropdown
  const locationOptions = useMemo(() => {
    const set = new Set();
    rows.forEach((p) => {
      normalizeList(p.locations).forEach((l) => set.add(l));
    });
    return Array.from(set);
  }, [rows]);

  // Filter rows across search query, status, service, and location
  const filteredProviders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return rows.filter((provider) => {
      const active = Boolean(provider.isActive);
      if (statusFilter === "active" && !active) return false;
      if (statusFilter === "inactive" && active) return false;

      const servicesList = normalizeList(provider.services);
      const locationsList = normalizeList(provider.locations);

      if (serviceFilter !== "all" && !servicesList.includes(serviceFilter)) {
        return false;
      }

      if (locationFilter !== "all" && !locationsList.includes(locationFilter)) {
        return false;
      }

      if (!q) return true;

      const servicesText = servicesList.join(", ").toLowerCase();
      const locationsText = locationsList.join(", ").toLowerCase();

      return (
        provider.name?.toLowerCase().includes(q) ||
        provider.phone?.toLowerCase().includes(q) ||
        servicesText.includes(q) ||
        locationsText.includes(q)
      );
    });
  }, [rows, searchQuery, statusFilter, serviceFilter, locationFilter]);

  const totalCount = filteredProviders.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedProviders = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredProviders.slice(start, start + pageSize);
  }, [filteredProviders, safePage, pageSize]);

  const startIndex = totalCount === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, totalCount);

  // Delete provider via parent callback or local state fallback
  const handleDeleteClick = async () => {};

  return (
    <div className="min-h-screen bg-slate-50/70 px-6 py-6 text-slate-900">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm text-slate-500">
              Manage your directory records with local demo data.
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Service Providers
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {navigate("/admin/service-providers/new")}}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0b3b36] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#092f2b] active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            <span>Add provider</span>
          </button>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          {/* Search + Dropdown Filters */}
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search service providers..."
                aria-label="Search service providers"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-3 sm:flex-nowrap">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-slate-300 focus:outline-none sm:w-36"
              >
                <option value="all">All status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              <select
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                aria-label="Filter by service"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-slate-300 focus:outline-none sm:w-40"
              >
                <option value="all">All services</option>
                {serviceOptions.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>

              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                aria-label="Filter by location"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-slate-300 focus:outline-none sm:w-40"
              >
                <option value="all">All locations</option>
                {locationOptions.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  <th className="py-3 pr-4">Provider</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Services</th>
                  <th className="px-4 py-3">Locations</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="py-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-sm">
                {paginatedProviders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-sm text-slate-500"
                    >
                      No matching service providers found.
                    </td>
                  </tr>
                ) : (
                  paginatedProviders.map((provider) => {
                    const active = Boolean(provider.isActive);
                    const servicesText =
                      normalizeList(provider.services).join(", ") || "—";
                    const locationsText =
                      normalizeList(provider.locations).join(", ") || "—";

                    return (
                      <tr
                        key={provider._id || provider.phone || provider.name}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="py-4 pr-4 font-bold text-slate-900">
                          {provider.name}
                        </td>
                        <td className="px-4 py-4 text-slate-600 tabular-nums">
                          {provider.phone || "—"}
                        </td>
                        <td className="px-4 py-4 text-slate-600">
                          {servicesText}
                        </td>
                        <td className="px-4 py-4 text-slate-600">
                          {locationsText}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                              active
                                ? "bg-teal-50 text-teal-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-slate-600 tabular-nums">
                          {formatDate(provider.createdAt)}
                        </td>
                        <td className="py-4 pl-4 text-right">
                          <div className="inline-flex items-center justify-end gap-3 text-slate-500">
                            <button
                              type="button"
                              onClick={() => {}}
                              title="Edit provider"
                              aria-label={`Edit ${provider.name}`}
                              className="transition hover:text-slate-800"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {}}
                              title="Delete provider"
                              aria-label={`Delete ${provider.name}`}
                              className="transition hover:text-slate-800"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>{}}
                              title="View provider"
                              aria-label={`View ${provider.name}`}
                              className="transition hover:text-slate-800"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Footer + Pagination */}
          <div className="mt-5 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-4 text-sm sm:flex-row">
            <p className="text-slate-500">
              Showing {startIndex}–{endIndex} of {totalCount}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Previous
              </button>

              <span className="px-1 text-sm text-slate-500">
                Page {safePage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Normalize string, array of strings, or array of populated objects ({ name } / { title })
 * into a clean array of display labels.
 */
function normalizeList(value) {
  if (!value) return [];
  const arr = Array.isArray(value) ? value : [value];
  return arr
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (item && typeof item === "object") {
        return (item.name || item.title || "").trim();
      }
      return "";
    })
    .filter(Boolean);
}

/**
 * Format ISO or YYYY-MM-DD date string cleanly.
 */
function formatDate(dateValue) {
  if (!dateValue) return "—";
  const str = String(dateValue);
  return str.includes("T") ? str.split("T")[0] : str;
}
