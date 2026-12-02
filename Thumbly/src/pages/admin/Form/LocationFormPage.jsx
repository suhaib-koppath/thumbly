import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ArrowLeft, Plus, Search } from "lucide-react";
import { createNewLocation } from "../../../features/location/location";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

// Fix default Leaflet marker icon paths in Vite / bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Default coordinates for Pattambi, Palakkad, Kerala
const DEFAULT_LAT = 10.8058;
const DEFAULT_LNG = 76.1912;

/**
 * Admin Create Location page matching /admin/locations/create.
 * Supports form fields, Leaflet map click/drag marker pinning,
 * place search (Nominatim), reverse geocoding for place/district/state,
 * manual lat/lng sync, and GeoJSON [lng, lat] payload.
 */
export default function CreateLocationPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    district: "",
    state: "",
    country: "",
    latitude: "",
    longitude: "",
    isActive: true,
  });

  const [mapSearch, setMapSearch] = useState("Pattambi, Palakkad, Kerala");
  const [searchingPlace, setSearchingPlace] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const skipNextSyncRef = useRef(false);

  // Reverse geocode coordinates to fill place name, district, state, and country
  const fillLocationDetailsFromCoords = async (lat, lng, fallbackName) => {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lng)}&addressdetails=1`;

      const res = await fetch(url, {
        headers: { Accept: "application/json" },
      });
      const data = await res.json();
      const addr = data?.address || {};

      const placeName =
        fallbackName ||
        addr.village ||
        addr.town ||
        addr.suburb ||
        addr.city ||
        addr.municipality ||
        addr.county ||
        (typeof data?.name === "string" ? data.name : "");

      const rawDistrict = addr.state_district || addr.county || "";
      const districtName = rawDistrict.replace(/\s+District$/i, "").trim();

      setFormData((prev) => ({
        ...prev,
        name: placeName || prev.name,
        district: districtName || prev.district,
        state: addr.state || prev.state,
        country: addr.country || prev.country,
        latitude: lat,
        longitude: lng,
      }));
    } catch {
      setFormData((prev) => ({
        ...prev,
        latitude: lat,
        longitude: lng,
      }));
    }
  };

  // Initialize Leaflet map with click & draggable marker
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [DEFAULT_LAT, DEFAULT_LNG],
      zoom: 13,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([DEFAULT_LAT, DEFAULT_LNG], {
      draggable: true,
    }).addTo(map);

    // Update lat/lng and location fields when marker is dragged
    marker.on("dragend", () => {
      const { lat, lng } = marker.getLatLng();
      skipNextSyncRef.current = true;
      setFormData((prev) => ({
        ...prev,
        latitude: lat,
        longitude: lng,
      }));
      fillLocationDetailsFromCoords(lat, lng);
    });

    // Move marker and update lat/lng + location fields when user clicks anywhere on the map
    map.on("click", (e) => {
      const { lat, lng } = e.latlng;
      skipNextSyncRef.current = true;
      marker.setLatLng([lat, lng]);
      setFormData((prev) => ({
        ...prev,
        latitude: lat,
        longitude: lng,
      }));
      fillLocationDetailsFromCoords(lat, lng);
    });

    mapInstanceRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Keep map center and marker synced when latitude/longitude inputs change manually
  useEffect(() => {
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }

    const lat = Number(formData.latitude);
    const lng = Number(formData.longitude);
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      mapInstanceRef.current &&
      markerRef.current
    ) {
      markerRef.current.setLatLng([lat, lng]);
      mapInstanceRef.current.setView([lat, lng], 14, { animate: true });
    }
  }, [formData.latitude, formData.longitude]);

  // Search place using OpenStreetMap Nominatim API without page reload
  const handleMapSearch = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const query = mapSearch.trim();
    if (!query) return;

    setSearchingPlace(true);
    setErrorMessage("");

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&addressdetails=1&q=${encodeURIComponent(
        query
      )}`;
      const res = await fetch(url, {
        headers: { Accept: "application/json" },
      });
      const results = await res.json();

      if (!Array.isArray(results) || results.length === 0) {
        setErrorMessage("No matching place found on map.");
        return;
      }

      const lat = Number(results[0].lat);
      const lng = Number(results[0].lon);
      const cleanPlace =
        results[0]?.address?.village ||
        results[0]?.address?.town ||
        results[0]?.address?.city ||
        query.split(",")[0].trim();

      skipNextSyncRef.current = true;
      mapInstanceRef.current?.setView([lat, lng], 14, { animate: true });
      markerRef.current?.setLatLng([lat, lng]);

      await fillLocationDetailsFromCoords(lat, lng, cleanPlace);
    } catch {
      setErrorMessage("Failed to search place on map.");
    } finally {
      setSearchingPlace(false);
    }
  };

  // Handle form submit, log values to console, and build GeoJSON [longitude, latitude] payload
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.district.trim()) {
      setErrorMessage("Location name and district are required.");
      return;
    }

    const lat = Number(formData.latitude);
    const lng = Number(formData.longitude);

    setErrorMessage("");
    setSubmitting(true);

    try {
      const payload = {
        place: formData.name.trim(),
        district: formData.district.trim(),
        state: formData.state.trim() || "Kerala",
        country: formData.country.trim() || "India",
        status: formData.isActive ? "active" : "inactive",
        coordinates:
          Number.isFinite(lat) && Number.isFinite(lng)
            ? {
                type: "Point",
                coordinates: [lng, lat], // GeoJSON order: [longitude, latitude]
              }
            : undefined,
      };

      // console.log("Create location formData:", formData);
      // console.log("Create location payload:", payload);

      
      const data=await createNewLocation(payload);
      toast.success(data?.message || "Location created successfully!");
      
    }catch (error) {
      console.error("Error creating location:", error.response?.data || error);
      setErrorMessage(
        error?.response?.data?.message || "Failed to create location."
      );
      toast.error(
        error?.response?.data?.message || "Failed to create location."
      );
    } 
    finally {
      setSubmitting(false);
    }
  };

  const formattedCoordsFooter = `${Number(formData.latitude).toFixed(
    6
  )}, ${Number(formData.longitude).toFixed(6)}`;

  return (
    <div className="min-h-screen bg-slate-50/70 px-0 sm:p-4 py-6 text-slate-900">
      <div className="mx-auto max-w-2xl">
        {/* Top Back Link & Heading */}
        <div className="mb-5">
          <button
            type="button"
            onClick={() => {navigate(-1)}}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Location list</span>
          </button>

          <p className="mt-3 text-xs text-slate-500">
            Add a record to your local demo workspace.
          </p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
            Create location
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

          {/* Row 1: Location name + District */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="location-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Location name
              </label>
              <input
                id="location-name"
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Pattambi"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="location-district"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                District
              </label>
              <input
                id="location-district"
                type="text"
                value={formData.district}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, district: e.target.value }))
                }
                placeholder="Palakkad"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
              />
            </div>
          </div>

          {/* Row 2: State + Country */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="location-state"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                State
              </label>
              <input
                id="location-state"
                type="text"
                value={formData.state}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, state: e.target.value }))
                }
                placeholder="Kerala"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="location-country"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Country
              </label>
              <input
                id="location-country"
                type="text"
                value={formData.country}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, country: e.target.value }))
                }
                placeholder="India"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
              />
            </div>
          </div>

          {/* Row 3: Select location on map */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Select location on map
            </label>

            {/* Place Search Input + Search Button */}
            <div className="mb-3 flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={mapSearch}
                  onChange={(e) => setMapSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.stopPropagation();
                      handleMapSearch(e);
                    }
                  }}
                  placeholder="Search for a place"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3.5 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleMapSearch}
                disabled={searchingPlace}
                className="rounded-xl bg-[#0b3b36] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#092f2b] disabled:opacity-50"
              >
                {searchingPlace ? "Searching..." : "Search"}
              </button>
            </div>

            {/* Map Box */}
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div ref={mapContainerRef} className="h-60 w-full z-0" />
            </div>

            <p className="mt-1.5 text-[11px] text-slate-400">
              Click anywhere on the map or drag the marker to set coordinates
            </p>
          </div>

          {/* Row 4: Latitude + Longitude */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="location-latitude"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Latitude
              </label>
              <input
                id="location-latitude"
                type="number"
                step="any"
                value={formData.latitude}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    latitude: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700 tabular-nums focus:border-slate-300 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="location-longitude"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Longitude
              </label>
              <input
                id="location-longitude"
                type="number"
                step="any"
                value={formData.longitude}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    longitude: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700 tabular-nums focus:border-slate-300 focus:outline-none"
              />
            </div>
          </div>

          <p className="mt-1.5 text-[11px] text-slate-400 tabular-nums">
            Point({formattedCoordsFooter})
          </p>

          {/* Row 5: Status */}
          <div className="mt-4 max-w-xs">
            <label
              htmlFor="location-status"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Status
            </label>
            <select
              id="location-status"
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

          {/* Footer Action Buttons */}
          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => (onCancel ? onCancel() : onBack?.())}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b3b36] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#092f2b] disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{submitting ? "Creating..." : "Create location"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}