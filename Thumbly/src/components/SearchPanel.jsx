import { MapPin, Search } from "lucide-react";
import { locations } from "../data/directory";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getAllLocations } from "../features/location/location";
import useGetAllLocation from "../utils/getAllLocation";
import { useStateContext } from "../context/stateContext";

export default function SearchPanel({
  onSearch,
}) {
  const locations = useGetAllLocation();

    const { setCurrentLocation,currentLocation,searchQuery,setSearchQuery } = useStateContext();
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
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-transparent text-sm text-heading outline-none placeholder:text-muted"
          placeholder="Search cleaning, electricians, coconut climbers..."
        />
      </label>
      <label className="flex items-center gap-3 rounded-xl bg-background px-4 py-3">
        <MapPin size={20} className="text-muted" />
        <select
          aria-label="Select location"
          value={currentLocation}
          onChange={(e) => setCurrentLocation(e.target.value)}
          className="w-full bg-transparent text-sm text-heading outline-none"
        >
          {locations?.map((location) => (
            <option key={location._id}>{location?.place}</option>
          ))}
        </select>
      </label>
      <button className="rounded-xl bg-primary px-7 py-3 text-sm font-extrabold text-white hover:bg-primary-hover">
        Find workers
      </button>
    </form>
  );
}
