import { useEffect, useState } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type Point = { latitude: number; longitude: number };
const markerIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
function MapClick({ onSelect }: { onSelect: (point: Point) => void }) {
  useMapEvents({
    click: (event) =>
      onSelect({ latitude: event.latlng.lat, longitude: event.latlng.lng }),
  });
  return null;
}
function Recenter({ point }: { point: Point }) {
  const map = useMap();
  useEffect(() => {
    map.setView([point.latitude, point.longitude], Math.max(map.getZoom(), 12));
  }, [map, point.latitude, point.longitude]);
  return null;
}
export default function AdminLocationMap({
  value,
  onChange,
}: {
  value: Point;
  onChange: (point: Point) => void;
}) {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState("");
  async function search(event: React.FormEvent) {
    event.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setMessage("");
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query.trim())}`,
        { headers: { Accept: "application/json" } },
      );
      if (!response.ok) throw new Error("Search unavailable");
      const results = (await response.json()) as Array<{
        lat: string;
        lon: string;
      }>;
      if (!results.length) {
        setMessage("No place found. Try another search.");
        return;
      }
      onChange({
        latitude: Number(results[0].lat),
        longitude: Number(results[0].lon),
      });
    } catch {
      setMessage(
        "Place search is unavailable. You can still choose a point on the map.",
      );
    } finally {
      setSearching(false);
    }
  }
  return (
    <div className="sm:col-span-2">
      <p className="mb-2 text-sm font-semibold text-slate-700">
        Select location on map
      </p>
      <form onSubmit={search} className="mb-2 flex gap-2">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search for a place"
          className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <button
          disabled={searching}
          className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {searching ? "Searching…" : "Search"}
        </button>
      </form>
      {message && <p className="mb-2 text-xs text-amber-700">{message}</p>}
      <div className="h-72 overflow-hidden rounded-xl border border-slate-200 sm:h-80">
        <MapContainer
          center={[value.latitude, value.longitude]}
          zoom={12}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClick onSelect={onChange} />
          <Recenter point={value} />
          <Marker
            position={[value.latitude, value.longitude]}
            icon={markerIcon}
            draggable
            eventHandlers={{
              dragend: (event) => {
                const point = event.target.getLatLng();
                onChange({ latitude: point.lat, longitude: point.lng });
              },
            }}
          />
        </MapContainer>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Click anywhere on the map or drag the marker to set coordinates.
      </p>
    </div>
  );
}
