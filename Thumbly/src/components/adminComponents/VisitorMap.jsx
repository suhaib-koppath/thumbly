import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Dummy dataset containing both logged-in users and anonymous visitors across locations
const DUMMY_RESPONSE = {
  success: true,
  count: 7,
  data: [
    {
      count: 1,
      x: 76.3694,
      y: 10.0275,
      place: "Kakkanad",
      country: "India",
      userId: null,
      userDetails: null,
      visiterType: "visit",
    },
    {
      count: 2,
      x: 76.176392,
      y: 10.804077,
      place: "Pattambi",
      country: "India",
      userId: null,
      userDetails: null,
      visiterType: "visit",
    },
    {
      count: 222,
      x: 76.176392,
      y: 10.804077,
      place: "Pattambi",
      country: "India",
      userId: null,
      userDetails: null,
      visiterType: "visit",
    },
    {
      count: 1,
      x: 76.176392,
      y: 10.804077,
      place: "Pattambi",
      country: "India",
      userId: "6b0fe989013a1fa43081bb85",
      userDetails: {
        _id: "6b0fe989013a1fa43081bb85",
        fullName: "Thumbly in",
        email: "thumbly.in@gmail.com",
        imageUrl:
          "https://lh3.googleusercontent.com/a/ACg8ocJ-hTAJtGNGircIvx7ZIblME7giXGJ_YoUcip27zBKm0tomFiQ=s96-c",
      },
      visiterType: "login",
    },
    {
      count: 8,
      x: 76.2673,
      y: 9.9312,
      place: "Kochi",
      country: "India",
      userId: "u102",
      userDetails: {
        _id: "u102",
        fullName: "Arjun Menon",
        email: "arjun@example.com",
        imageUrl: "",
      },
      visiterType: "login",
    },
    {
      count: 14,
      x: 75.7804,
      y: 11.2588,
      place: "Kozhikode",
      country: "India",
      userId: "u103",
      userDetails: {
        _id: "u103",
        fullName: "Diya Nair",
        email: "diya@example.com",
        imageUrl: "",
      },
      visiterType: "login",
    },
    {
      count: 35,
      x: 76.9366,
      y: 8.5241,
      place: "Thiruvananthapuram",
      country: "India",
      userId: null,
      userDetails: null,
      visiterType: "visit",
    },
  ],
};

// Spread overlapping markers radially based on the current map zoom level
function getSpreadCoordinates(lat, lng, indexInGroup, totalInGroup, zoom) {
  if (totalInGroup <= 1) return [lat, lng];

  const angle = (2 * Math.PI * indexInGroup) / totalInGroup;
  // Shrink spread radius as zoom increases so markers stay closer at street/city zoom
  const radius = Math.max(
    0.0004,
    0.012 / Math.pow(1.35, Math.max(0, zoom - 8)),
  );

  return [lat + radius * Math.sin(angle), lng + radius * Math.cos(angle)];
}

// Return Tailwind size classes based on the active zoom level
function getMarkerSizeClasses(zoom) {
  if (zoom >= 12) {
    return {
      box: "h-11 w-11",
      text: "text-sm",
    };
  }
  if (zoom >= 9) {
    return {
      box: "h-9 w-9",
      text: "text-xs",
    };
  }
  return {
    box: "h-8 w-8",
    text: "text-[11px]",
  };
}

export default function VisitorMap({ apiData = DUMMY_RESPONSE }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  // UI filter, selected marker details, and live map zoom state
  const [onlyUsers, setOnlyUsers] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [currentZoom, setCurrentZoom] = useState(8);

  // Normalize incoming API/dummy points and optionally filter to authenticated users
  const rawPoints = Array.isArray(apiData)
    ? apiData
    : [];
  const filteredPoints = onlyUsers
    ? rawPoints.filter((item) => Boolean(item?.userDetails))
    : rawPoints;

  // Initialize Leaflet map instance and zoom listener once on mount
  useEffect(() => {
    console.log("apiData =", apiData);

    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [10.4, 76.25],
      zoom: 8,
      zoomControl: true,
    });

    // Add OpenStreetMap tile layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    // Create a dedicated layer group so markers can be cleanly refreshed
    const layerGroup = L.layerGroup().addTo(map);
    markersLayerRef.current = layerGroup;
    mapInstanceRef.current = map;

    const handleZoomChange = () => {
      setCurrentZoom(map.getZoom());
    };

    map.on("zoomend", handleZoomChange);

    // Clean up map instance and listeners on unmount
    return () => {
      map.off("zoomend", handleZoomChange);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [apiData]);

  // Re-render markers whenever filtered points or zoom level change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = markersLayerRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    // Group points that share identical latitude and longitude coordinates
    const coordGroups = new Map();
    filteredPoints.forEach((pt) => {
      if (typeof pt.y !== "number" || typeof pt.x !== "number") return;
      const key = `${pt.y.toFixed(6)},${pt.x.toFixed(6)}`;
      if (!coordGroups.has(key)) coordGroups.set(key, []);
      coordGroups.get(key).push(pt);
    });

    const sizeClasses = getMarkerSizeClasses(currentZoom);

    coordGroups.forEach((groupItems) => {
      groupItems.forEach((pt, idx) => {
        const [lat, lng] = getSpreadCoordinates(
          pt.y,
          pt.x,
          idx,
          groupItems.length,
          currentZoom,
        );

        const user = pt.userDetails;
        const hasUser = Boolean(user);
        const initial = (user?.fullName || "V").charAt(0).toUpperCase();

        // Build Tailwind-styled marker markup for logged-in users vs. anonymous counts
        const iconHtml = hasUser
          ? `
            <div class="relative flex ${sizeClasses.box} items-center justify-center overflow-hidden rounded-full border-2 border-teal-600 bg-white shadow-md">
              ${
                user.imageUrl
                  ? `<img src="${user.imageUrl}" alt="${user.fullName}" class="h-full w-full object-cover" />`
                  : `<span class="font-bold text-teal-700 ${sizeClasses.text}">${initial}</span>`
              }
            </div>
            ${
              currentZoom >= 9
                ? `<div class="mt-1 whitespace-nowrap rounded-full bg-slate-900 px-2 py-0.5 text-center text-[10px] font-semibold text-white shadow">${user.fullName}</div>`
                : ""
            }
          `
          : `
            <div class="flex h-8 min-w-8 items-center justify-center rounded-full border-2 border-white bg-slate-800 px-2 text-xs font-bold text-white shadow-md">
              ${pt.count}
            </div>
          `;

        const customIcon = L.divIcon({
          html: `<div class="flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">${iconHtml}</div>`,
          className: "bg-transparent border-0",
          iconSize: [0, 0],
        });

        const marker = L.marker([lat, lng], { icon: customIcon }).addTo(
          layerGroup,
        );

        // Select visitor on click and smoothly zoom into the location
        marker.on("click", () => {
          setSelectedPoint(pt);
          map.flyTo([pt.y, pt.x], Math.max(map.getZoom(), 12), {
            duration: 0.6,
          });
        });
      });
    });
  }, [filteredPoints, currentZoom]);

  return (
    <div className="space-y-3 h-full">
      {/* Top control bar for point summary, zoom indicator, and user filter */}
      <div className="h-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 shadow-xs">
        <div className="flex items-center gap-3 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">
            Total Points: {filteredPoints.length}
          </span>
          <span className="text-slate-300">•</span>
          <span className="tabular-nums">Zoom: {currentZoom}x</span>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 select-none">
          <input
            type="checkbox"
            checked={onlyUsers}
            onChange={(e) => setOnlyUsers(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-teal-600 accent-teal-600 focus:ring-teal-500"
          />
          <span>Show Logged-in Users Only</span>
        </label>
      </div>

      {/* Main map container and collapsible detail drawer */}
      <div className="h-[calc(100%-2.5rem)] relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div ref={mapContainerRef} className="z-0 h-full w-full" />

        {/* Selected marker details card */}
        {selectedPoint && (
          <div className="border-t border-slate-200 bg-slate-50 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {selectedPoint.userDetails?.imageUrl ? (
                  <img
                    src={selectedPoint.userDetails.imageUrl}
                    alt={selectedPoint.userDetails.fullName}
                    className="h-11 w-11 shrink-0 rounded-full border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-100 text-sm font-bold text-teal-700">
                    {(
                      selectedPoint.userDetails?.fullName ||
                      selectedPoint.place ||
                      "V"
                    )
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <h4 className="truncate text-sm font-bold text-slate-900">
                    {selectedPoint.userDetails?.fullName || "Anonymous Visitor"}
                  </h4>
                  {selectedPoint.userDetails?.email && (
                    <p className="truncate text-xs text-slate-600">
                      {selectedPoint.userDetails.email}
                    </p>
                  )}
                  <p className="mt-0.5 text-xs text-slate-500">
                    {selectedPoint.place || "Unknown Place"},{" "}
                    {selectedPoint.country} • Type:{" "}
                    <span className="font-semibold text-slate-700 capitalize">
                      {selectedPoint.visiterType}
                    </span>{" "}
                    • Count:{" "}
                    <span className="font-semibold text-slate-700 tabular-nums">
                      {selectedPoint.count}
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPoint(null)}
                className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
