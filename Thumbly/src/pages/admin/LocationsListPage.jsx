import { useEffect, useMemo, useState } from "react";
import AdminRecordsPage from "../../components/AdminRecordsPage";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { getAllLocations } from "../../features/location/location";
import { useNavigate } from "react-router-dom";
export default function LocationsListPage({
}) {

  const navigate = useNavigate()
  const [locationData,setLocationData] = useState({})
  const [locationDataLoading,setLocationDataLoading] = useState(true)
  const [locationStatus,setlocationStatus] = useState(true)
  const [currentPage,setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState("");
  useEffect(()=>{
    fetchAllLocations()
  },[currentPage,searchQuery])
  async function fetchAllLocations(){
    try {
      setLocationDataLoading(true)
      const data =await getAllLocations({page:currentPage,limit:5,search:searchQuery})
      console.log(data?.data);
      setLocationData(data?.data)
    } catch (error) {
      console.error(error?.response?.data?.message || error.message)
    }finally{
      setLocationDataLoading(false)
    }
  }
  // Fallback demo records matching the screenshot when no external list is passed
  const initialLocations = [
        {
          _id: "1",
          name: "Kottayam",
          district: "Kottayam",
          state: "Kerala",
          country: "India",
          coordinates: { type: "Point", coordinates: [76.5222, 9.5916] },
          isActive: true,
          createdAt: "2026-11-05",
        },
        {
          _id: "2",
          name: "Changanassery",
          district: "Kottayam",
          state: "Kerala",
          country: "India",
          coordinates: { type: "Point", coordinates: [76.55, 9.4667] },
          isActive: true,
          createdAt: "2026-11-06",
        },
        {
          _id: "3",
          name: "Kumarakom",
          district: "Kottayam",
          state: "Kerala",
          country: "India",
          coordinates: { type: "Point", coordinates: [76.43, 9.6175] },
          isActive: true,
          createdAt: "2026-11-07",
        },
      ]
        const [rows, setRows] = useState(initialLocations);
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "active" | "inactive"
  const [page, setPage] = useState(1);
  const pageSize = 6;

  // Sync rows when parent passes updated locations array
  useEffect(() => {
   
  }, []);

  // Reset to page 1 whenever search or status filter changes
  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter]);

  // Filter rows by search text and status dropdown
  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return rows.filter((item) => {
      const isActive = Boolean(item.isActive);
      if (statusFilter === "active" && !isActive) return false;
      if (statusFilter === "inactive" && isActive) return false;

      if (!q) return true;

      const coordsText = formatCoordinates(item.coordinates).toLowerCase();
      return (
        item.name?.toLowerCase().includes(q) ||
        item.district?.toLowerCase().includes(q) ||
        item.state?.toLowerCase().includes(q) ||
        item.country?.toLowerCase().includes(q) ||
        coordsText.includes(q)
      );
    });
  }, [rows, searchQuery, statusFilter]);

  const totalCount = filteredLocations.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedLocations = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredLocations.slice(start, start + pageSize);
  }, [filteredLocations, safePage, pageSize]);

  const startIndex = totalCount === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, totalCount);

  // Delete handler with parent callback or local state fallback
  const handleDeleteClick = async () => {
    if (true) {
    //   await onDeleteLocation(location);
    //   return;
    }
    // setRows((prev) => prev.filter((item) => item._id !== location._id));
  };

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
              Locations
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {}}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0b3b36] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#092f2b] active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            <span>Add location</span>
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
                placeholder="Search locations..."
                aria-label="Search locations"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
              />
            </div>

            <select
              value={locationStatus}
              onChange={(e) => setlocationStatus(e.target.value)}
              aria-label="Filter by status"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-slate-300 focus:outline-none sm:w-36"
            >
              <option value="" >All status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Locations Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  <th className="py-3 pr-4">Location</th>
                  <th className="px-4 py-3">District</th>
                  <th className="px-4 py-3">State</th>
                  <th className="px-4 py-3">Country</th>
                  <th className="px-4 py-3">Coordinates</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="py-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-sm">
                {locationData?.locations?.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-10 text-center text-sm text-slate-500"
                    >
                      No matching locations found.
                    </td>
                  </tr>
                ) : (
                  locationData?.locations?.map((location) => {
                    const active = Boolean(location.isActive);
                    return (
                      <tr
                        key={location._id || location.place}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="py-4 pr-4 font-bold text-slate-900">
                          {location.place}
                        </td>
                        <td className="px-4 py-4 text-slate-600">
                          {location.district}
                        </td>
                        <td className="px-4 py-4 text-slate-600">
                          {location.state || "Kerala"}
                        </td>
                        <td className="px-4 py-4 text-slate-600">
                          {location.country || "India"}
                        </td>
                        <td className="px-4 py-4 text-slate-600 tabular-nums">
                          {formatCoordinates(location.coordinates)}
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
                          {formatDate(location.createdAt)}
                        </td>
                        <td className="py-4 pl-4 text-right">
                          <div className="inline-flex items-center justify-end gap-3 text-slate-500">
                            <button
                              type="button"
                              onClick={() => {}}
                              title="Edit location"
                              aria-label={`Edit ${location.name}`}
                              className="transition hover:text-slate-800"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {}}
                              title="Delete location"
                              aria-label={`Delete ${location.name}`}
                              className="transition hover:text-slate-800"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>{}}
                              title="View location"
                              aria-label={`View ${location.name}`}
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
 * Format GeoJSON coordinates [lng, lat] or "lat, lng" string as "lat, lng".
 */
function formatCoordinates(coordinates) {
  if (!coordinates) return "—";
  if (typeof coordinates === "string") return coordinates;

  const pair = Array.isArray(coordinates)
    ? coordinates
    : coordinates.coordinates;

  if (!Array.isArray(pair) || pair.length < 2) return "—";

  const [lng, lat] = pair;
  if (typeof lng !== "number" || typeof lat !== "number") return "—";

  // Display as "latitude, longitude" to match 9.5916, 76.5222 in the table
  return `${lat}, ${lng}`;
}

/**
 * Format ISO or YYYY-MM-DD date string cleanly.
 */
function formatDate(dateValue) {
  if (!dateValue) return "—";
  const str = String(dateValue);
  return str.includes("T") ? str.split("T")[0] : str;
}