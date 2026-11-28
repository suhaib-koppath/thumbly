import React, { useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

/**
 * Admin Services directory table page.
 * Supports search, status filter, pagination, and row actions (edit, delete, view).
 */
export default function ServicesListPage() {
    const navigate = useNavigate()
  // Fallback demo records matching the screenshot when no external services array is passed
  const initialServices = [
    {
      _id: "1",
      name: "Electrical Work",
      description: "Home wiring, fittings and electrical repairs.",
      providerIds: [],
      locations: ["Kottayam", "Changanassery"],
      isActive: true,
      createdAt: "2026-11-10",
    },
    {
      _id: "2",
      name: "Plumbing",
      description: "Pipe repairs, taps and household plumbing.",
      providerIds: [],
      locations: ["Kottayam", "Kumarakom"],
      isActive: true,
      createdAt: "2026-11-12",
    },
    {
      _id: "3",
      name: "Home Cleaning",
      description: "Regular housekeeping and deep cleaning.",
      providerIds: [],
      locations: ["Changanassery", "Kumarakom"],
      isActive: true,
      createdAt: "2026-11-14",
    },
    {
      _id: "4",
      name: "Coconut Climbing",
      description: "Harvesting and coconut tree maintenance.",
      providerIds: [],
      locations: ["Kottayam"],
      isActive: false,
      createdAt: "2026-11-16",
    },
  ];

  const [rows, setRows] = useState(initialServices);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "active" | "inactive"
  const [page, setPage] = useState(1);
  const pageSize = 6;

  // Sync local rows when parent passes updated services
  useEffect(() => {}, []);

  // Reset pagination to page 1 when search query or status filter changes
  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter]);

  // Filter services by search input and status dropdown
  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return rows.filter((service) => {
      const active = Boolean(service.isActive);
      if (statusFilter === "active" && !active) return false;
      if (statusFilter === "inactive" && active) return false;

      if (!q) return true;

      const providersList = normalizeList(service.providerIds);
      const locationsList = normalizeList(service.locations);

      return (
        service.name?.toLowerCase().includes(q) ||
        service.description?.toLowerCase().includes(q) ||
        providersList.join(", ").toLowerCase().includes(q) ||
        locationsList.join(", ").toLowerCase().includes(q)
      );
    });
  }, [rows, searchQuery, statusFilter]);

  const totalCount = filteredServices.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedServices = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredServices.slice(start, start + pageSize);
  }, [filteredServices, safePage, pageSize]);

  const startIndex = totalCount === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, totalCount);

  // Delete handler via parent callback or local state fallback
  const handleDeleteClick = async () => {};

  return (
    <div className="min-h-screen bg-slate-50/70 px-6 py-6 text-slate-900">
      <div className="mx-auto max-w-6xl">
        {/* Page Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-normal text-slate-500">
              Manage your directory records with local demo data.
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Services
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {navigate('/admin/services/new')}}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0b3b36] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#092f2b] active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            <span>Add service</span>
          </button>
        </div>

        {/* Main Card Container */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          {/* Toolbar: Search + Status Filter */}
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search services..."
                aria-label="Search services"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
              />
            </div>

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
          </div>

          {/* Services Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  <th className="py-3 pr-4">Service</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Providers</th>
                  <th className="px-4 py-3">Locations</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="py-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-sm">
                {paginatedServices.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-sm text-slate-500"
                    >
                      No matching services found.
                    </td>
                  </tr>
                ) : (
                  paginatedServices.map((service) => {
                    const active = Boolean(service.isActive);
                    const providersText =
                      normalizeList(service.providerIds).join(", ") || "—";
                    const locationsText =
                      normalizeList(service.locations).join(", ") || "—";

                    return (
                      <tr
                        key={service._id || service.name}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="py-4 pr-4 font-bold text-slate-900">
                          {service.name}
                        </td>
                        <td className="px-4 py-4 text-slate-600">
                          {service.description || "—"}
                        </td>
                        <td className="px-4 py-4 text-slate-600">
                          {providersText}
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
                          {formatDate(service.createdAt)}
                        </td>
                        <td className="py-4 pl-4 text-right">
                          <div className="inline-flex items-center justify-end gap-3 text-slate-500">
                            <button
                              type="button"
                              onClick={() => {}}
                              title="Edit service"
                              aria-label={`Edit ${service.name}`}
                              className="transition hover:text-slate-800"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {}}
                              title="Delete service"
                              aria-label={`Delete ${service.name}`}
                              className="transition hover:text-slate-800"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {}}
                              title="View service"
                              aria-label={`View ${service.name}`}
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

          {/* Footer: Summary + Pagination */}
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
 * Normalize strings, string arrays, or populated objects ({ name } / { title })
 * into a clean array of strings.
 */
function normalizeList(value: any) {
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
function formatDate(dateValue: any) {
  if (!dateValue) return "—";
  const str = String(dateValue);
  return str.includes("T") ? str.split("T")[0] : str;
}
