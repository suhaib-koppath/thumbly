import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import ProviderCard from "../components/ProviderCard";
import SearchPanel from "../components/SearchPanel";
import ServiceCard from "../components/ServiceCard";
import { categories, locations, providers, services } from "../data/directory";
export default function ServicesPage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");
  const [location, setLocation] = useState(
    params.get("location") || "All locations",
  );
  const [category, setCategory] = useState(
    params.get("category") || "All services",
  );
  const [availableOnly, setAvailableOnly] = useState(false);
  const normalizedQuery = query.trim().toLowerCase();
  const matchingServices = useMemo(
    () =>
      services.filter((service) => {
        const haystack =
          `${service.name} ${service.category} ${service.description} ${service.keywords.join(" ")}`.toLowerCase();
        return (
          (!normalizedQuery || haystack.includes(normalizedQuery)) &&
          (category === "All services" || service.category === category)
        );
      }),
    [normalizedQuery, category],
  );
  const filtered = useMemo(
    () =>
      providers.filter((p) => {
        const haystack =
          `${p.name} ${p.specialty} ${p.category} ${p.location} ${p.tags.join(" ")} ${categories.find((c) => c.name === p.category)?.keywords.join(" ") || ""}`.toLowerCase();
        return (
          (!normalizedQuery || haystack.includes(normalizedQuery)) &&
          (location === "All locations" || p.location.includes(location)) &&
          (category === "All services" || p.category === category) &&
          (!availableOnly || p.available)
        );
      }),
    [normalizedQuery, location, category, availableOnly],
  );
  function search() {
    setParams({
      ...(query ? { q: query } : {}),
      ...(location !== "All locations" ? { location } : {}),
      ...(category !== "All services" ? { category } : {}),
    });
  }
  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
      <div className="mb-8">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-accent">
          Local service directory
        </p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-heading">
          Find a service near you
        </h1>
        <p className="mt-3 max-w-2xl text-body">
          Explore local services, see who can help in your area and contact
          workers directly.
        </p>
      </div>
      <SearchPanel
        query={query}
        setQuery={setQuery}
        location={location}
        setLocation={setLocation}
        onSearch={search}
      />
      <section className="mt-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-heading">
              Services for everyday needs
            </h2>
            <p className="mt-1 text-sm text-body">
              {matchingServices.length} services
            </p>
          </div>
          <select
            aria-label="Filter services by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-fit rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-semibold text-body"
          >
            <option>All services</option>
            {categories.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
        {matchingServices.length ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {matchingServices.map((service) => (
              <ServiceCard
                key={service.slug}
                service={service}
                workerCount={
                  providers.filter((p) => p.category === service.category)
                    .length
                }
              />
            ))}
          </div>
        ) : (
          <p className="mt-5 rounded-2xl border border-dashed border-border py-12 text-center text-body">
            No services match your search. Try another term.
          </p>
        )}
      </section>
      <section className="mt-14">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-heading">
              Local workers
            </h2>
            <p className="mt-1 text-sm text-body">
              {filtered.length} sample{" "}
              {filtered.length === 1 ? "worker" : "workers"} · demo profiles
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter workers by location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-semibold text-body"
            >
              {locations.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-semibold text-body">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="accent-primary"
              />
              Available
            </label>
          </div>
        </div>
        {filtered.length ? (
          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            {filtered.map((provider) => (
              <ProviderCard key={provider.id} provider={provider} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-border py-12 text-center">
            <Search className="mx-auto text-muted" />
            <h3 className="mt-3 font-display text-lg font-bold">
              No workers found in this area.
            </h3>
            <p className="mt-1 text-sm text-muted">
              Try another location or search for a different service.
            </p>
            <button
              onClick={() => {
                setQuery("");
                setLocation("All locations");
                setCategory("All services");
                setAvailableOnly(false);
                setParams({});
              }}
              className="mt-4 text-sm font-bold text-primary"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
