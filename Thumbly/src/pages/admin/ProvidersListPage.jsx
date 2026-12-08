import React, { useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  deleteServiceProvider,
  getAllServiceProviders,
} from "../../features/providers/providers";
import toast from "react-hot-toast";
import normalizeList from "../../utils/normalizeList";
import ServiceProviderMobileCards from "../../components/ServiceProviderMobileCards";

/**
 * Admin Service Providers directory table page.
 * Supports search, status/service/location filters, pagination, and row actions.
 */
export default function ProvidersListPage({}) {
  const navigate = useNavigate();
  const [serviceProvider, setserviceProvider] = useState({});
  const [currentPage, setCurrentPage] = useState(1);

  const [searchQuery, setSearchQuery] = useState();
  const [statusFilter, setStatusFilter] = useState();
  const [serviceFilter, setServiceFilter] = useState();
  const [locationFilter, setLocationFilter] = useState();

  // Sync rows when parent provides updated data
  useEffect(() => {
    fetchProviders();
  }, [currentPage, searchQuery, statusFilter, locationFilter, serviceFilter]);
  const fetchProviders = async () => {
    try {
      const data = await getAllServiceProviders({
        page: currentPage,
        limit: 5,
        search: searchQuery,
        status: statusFilter,
        locationId: locationFilter,
        serviceId: serviceFilter,
      });
      console.log(data);
      setserviceProvider(data);
    } catch (error) {
      console.log(error?.response?.data || error?.message);
    }
  };

  const handleEdit = (id) => {
    navigate(`/admin/service-providers/edit/${id}`);
  };
  // Delete provider via parent callback or local state fallback
  const handleDeleteClick = async (providerId, providerName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete this ${providerName} service provider ?`,
    );

    if (!confirmed) return;

    try {
      const data = await deleteServiceProvider(providerId);
      toast.success(data?.message || `${providerName} service deleted`);
      setserviceProvider((prevProvider) => {
        if (!prevProvider) return prevProvider;

        const updatedData = prevProvider.data.filter(
          (item) => item._id !== providerId,
        );

        return {
          ...prevProvider,
          count: updatedData.length,
          data: updatedData,
        };
      });
      // Update state / refetch services list here
    } catch (error) {
      console.error("Failed to delete service:", error);
      toast.error(error?.response?.data?.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 px-0 sm:px-6 py-6 text-slate-900">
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
            onClick={() => {
              navigate("/admin/service-providers/new");
            }}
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
                className="capitalize w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-slate-300 focus:outline-none sm:w-36"
              >
                {serviceProvider?.filters?.statuses?.map((status) => (
                  <option key={status._id || status.value}  value={status.value}>{status.label}</option>
                ))}
              </select>

              <select
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                aria-label="Filter by service"
                className="capitalize w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-slate-300 focus:outline-none sm:w-40"
              >
                <option value="">All services</option>
                {serviceProvider?.filters?.services?.map((service) => (
                  <option key={service._id || service.title} value={service._id}>{service.title}</option>
                ))}
              </select>

              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                aria-label="Filter by location"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-slate-300 focus:outline-none sm:w-40"
              >
                <option value="">All locations</option>
                {serviceProvider?.filters?.locations?.map((location) => (
                  <option key={location._id || location.title} value={location._id}>{location.place}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="hidden sm:block capitalize w-full border-collapse text-left">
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

              <tbody className="capitalize divide-y divide-slate-100 text-sm">
                {serviceProvider?.data?.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-sm text-slate-500"
                    >
                      No matching service providers found.
                    </td>
                  </tr>
                ) : (
                  serviceProvider?.data?.map((provider) => {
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
                              provider?.status == "active"
                                ? "bg-teal-50 text-teal-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {provider?.status == "active"
                              ? "Active"
                              : "Inactive"}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-slate-600 tabular-nums">
                          {formatDate(provider.createdAt)}
                        </td>
                        <td className="py-4 pl-4 text-right">
                          <div className="inline-flex items-center justify-end gap-3 text-slate-500">
                            <button
                              type="button"
                              onClick={() => {
                                handleEdit(provider._id);
                              }}
                              title="Edit provider"
                              aria-label={`Edit ${provider.name}`}
                              className="transition hover:text-slate-800"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                handleDeleteClick(provider._id, provider.name);
                              }}
                              title="Delete provider"
                              aria-label={`Delete ${provider.name}`}
                              className="transition hover:text-slate-800"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {}}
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
            <ServiceProviderMobileCards providers={serviceProvider?.data} onEdit={handleEdit} onDelete={handleDeleteClick} />
          </div>

          {/* Footer + Pagination */}
          <div className="mt-5 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-4 text-sm sm:flex-row">
            <p className="text-slate-500">
              {/* Showing {startIndex}–{endIndex} of {totalCount} */}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={serviceProvider?.pagination?.page <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Previous
              </button>

              <span className="px-1 text-sm text-slate-500">
                Page {serviceProvider?.pagination?.page} of{" "}
                {serviceProvider?.pagination?.totalPages}
              </span>

              <button
                type="button"
                disabled={
                  serviceProvider?.pagination?.page >=
                  serviceProvider?.pagination?.totalPages
                }
                onClick={() =>
                  setCurrentPage((p) =>
                    Math.min(serviceProvider?.pagination?.totalPages, p + 1),
                  )
                }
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
 * Format ISO or YYYY-MM-DD date string cleanly.
 */
function formatDate(dateValue) {
  if (!dateValue) return "—";
  const str = String(dateValue);
  return str.includes("T") ? str.split("T")[0] : str;
}
