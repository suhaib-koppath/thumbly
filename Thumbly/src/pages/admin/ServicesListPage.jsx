import React, { useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { deleteService, getServices } from "../../features/service/serviceApis";
import toast from "react-hot-toast";
import ServiceCards from "../../components/adminComponents/ServiceCardItem";

/**
 * Admin Services directory table page.
 * Supports search, status filter, pagination, and row actions (edit, delete, view).
 */
export default function ServicesListPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "active" | "inactive"
  const [page, setPage] = useState(1);
  const pageSize = 6;

  //
  const [pagination, setPagination] = useState({});
  const [services, setServices] = useState([]);
  const [loading, setloading] = useState(true);
  // Sync local rows when parent passes updated services
  useEffect(() => {
    fetchServices();
  }, [page, searchQuery]);
  async function fetchServices() {
    try {
      const data = await getServices({ limit: 4, page, search: searchQuery });
      console.log("getServices");
      console.log(data);
      setServices(data?.data?.services);
      setPagination(data?.data?.pagination);
    } catch (error) {
      console.error(error?.response?.data);
    } finally {
      setloading(false);
    }
  }

  //Editing Page Routing
  const editeServices = (slug) => {
    navigate(`/admin/services/edit/${slug}`);
  };

  // Delete handler via parent callback or local state fallback
  const handleDeleteClick = async (serviceId, serviceName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete this ${serviceName} service?`,
    );

    if (!confirmed) return;

    try {
      const data = await deleteService(serviceId);
      toast.success(data?.message || `${serviceName} service deleted`);
      setServices((prevServices) =>
        prevServices.filter((service) => service._id !== serviceId),
      );
      // Update state / refetch services list here
    } catch (error) {
      console.error("Failed to delete service:", error?.response?.data || error.message);
      toast.error(error?.response?.data?.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 px-1 sm:px-6 py-6 text-slate-900">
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
            onClick={() => {
              navigate("/admin/services/new");
            }}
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
                onChange={(e) => {
                  setPage(1);
                  setSearchQuery(e.target.value);
                }}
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
              <option value={null}>All status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Services Table */}
          <div className="overflow-x-auto">
            <table
              className="hidden sm:block capitalize w-full border-collapse text-left"
              onClick={() => console.log(services)}
            >
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  <th className="py-3 pr-4">Service</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Providers</th>
                  <th className="px-4 py-3">Locations</th>
                  <th className="px-4 py-3">Status</th>
                  {/* <th className="px-4 py-3">Created</th> */}
                  <th className="py-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-sm">
                {services?.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-sm text-slate-500"
                    >
                      No matching services found.
                    </td>
                  </tr>
                ) : (
                  services?.map((service) => {
                    const active = service.status;
                    return (
                      <tr
                        key={service._id}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="py-4 pr-4 font-bold text-slate-900">
                          {service?.title}
                        </td>
                        <td className="px-4 py-4 text-slate-600">
                          {service?.description || "—"}
                        </td>
                        <td className="px-4 py-4 text-slate-600">{service?.providers?.length || "—"}</td>
                        <td className="px-4 py-4 text-slate-600">{service?.locations?.length || "—"}</td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                              active == "active"
                                ? "bg-teal-50 text-teal-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        {/* <td className="px-4 py-4 text-slate-600 tabular-nums">
                          {formatDate(service?.createdAt)}
                        </td> */}
                        <td className="py-4 pl-4 text-right">
                          <div className="inline-flex items-center justify-end gap-3 text-slate-500">
                            <button
                              type="button"
                              onClick={() => {
                                editeServices(service?.slug);
                              }}
                              title="Edit service"
                              aria-label={`Edit ${service?.title}`}
                              className="transition hover:text-slate-800"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                handleDeleteClick(service?._id, service?.title);
                              }}
                              title="Delete service"
                              aria-label={`Delete ${service?.title}`}
                              className="transition hover:text-slate-800"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {}}
                              title="View service"
                              aria-label={`View ${service?.title}`}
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
            <ServiceCards services={services} editeServices={editeServices} handleDeleteClick={handleDeleteClick} />
          </div>

          {/* Footer: Summary + Pagination */}
          <div className="mt-5 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-4 text-sm sm:flex-row">
            <p className="text-slate-500">
              {/* Showing {pagination?.currentPage*pagination?.limit}–{endIndex} of {pagination?.totalCount} */}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={!pagination?.hasPrevPage}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Previous
              </button>

              <span className="px-1 text-sm text-slate-500">
                Page {pagination?.currentPage} of {pagination?.totalPages}
              </span>

              <button
                type="button"
                disabled={!pagination?.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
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
