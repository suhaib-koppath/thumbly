import { MapPin, Search } from "lucide-react";
import { locations } from "../data/directory";
import { useEffect, useState } from "react";
type Props = {
  query: string;
  setQuery: (value: string) => void;
  location: string;
  setLocation: (value: string) => void;
  onSearch?: () => void;
};
export default function SearchPanel({
  query,
  setQuery,
  location,
  setLocation,
  onSearch,
}: Props) {
  const [allLocations, setAllLocations] = useState([]);
  useEffect(() => {}, []);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch?.();
      }}
      className="grid gap-2 rounded-2xl bg-surface p-2 shadow-xl lg:grid-cols-[1.4fr_1fr_auto]"
    >
      <label className="flex items-center gap-3 rounded-xl bg-background px-4 py-3">
        <Search size={20} className="text-muted" />
        <input
          aria-label="Search services or workers"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-transparent text-sm text-heading outline-none placeholder:text-muted"
          placeholder="Search cleaning, electricians, coconut climbers..."
        />
      </label>
      <label className="flex items-center gap-3 rounded-xl bg-background px-4 py-3">
        <MapPin size={20} className="text-muted" />
        <select
          aria-label="Select location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full bg-transparent text-sm text-heading outline-none"
        >
          {locations.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <button className="rounded-xl bg-primary px-7 py-3 text-sm font-extrabold text-white hover:bg-primary-hover">
        Find workers
      </button>
    </form>
  );
}
