import { useEffect, useMemo } from "react";
import SearchPanel from "../components/SearchPanel";
import ServiceCard from "../components/ServiceCard";
import { getServices } from "../features/service/serviceApis";
import { useStateContext } from "../context/stateContext";
import { useInfiniteQuery } from "@tanstack/react-query";
import LoadingPage from "./LoadingPage";

export default function ServicesPage() {
  const { currentLocation, searchQuery } = useStateContext();

  const locationId =
    typeof currentLocation === "object"
      ? currentLocation?._id || currentLocation?.id || ""
      : currentLocation || "";

  const query = useInfiniteQuery({
    queryKey: ["services", locationId, searchQuery],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const res = await getServices({
        page: pageParam,
        limit: 16,
        search: searchQuery,
        locationId,
      });
      return res?.data;
    },
    getNextPageParam: (lastPage) => {
      console.log(lastPage?.pagination?.totalPages)
      const pagination = lastPage?.pagination;
      const page = pagination?.page ?? 1;
      const totalPages = pagination?.totalPages ?? 1;
      if (page < totalPages) {
        return page + 1;
      }
      return undefined;
    },
  });

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    isError,
    error,
  } = query;

  // Combine pages from useInfiniteQuery and remove duplicate items
  const services = useMemo(() => {
    const pages = data?.pages || [];
    const seenIds = new Set();
    const merged = [];

    for (const pageData of pages) {
      const list = Array.isArray(pageData?.services) ? pageData.services : [];
      for (const item of list) {
        const id = item?.id ?? item?._id;
        if (id != null) {
          if (seenIds.has(id)) continue;
          seenIds.add(id);
        }
        merged.push(item);
      }
    }

    return merged;
  }, [data]);

  const firstPagination = data?.pages?.[0]?.pagination;
  const totalServices =
    firstPagination?.totalCount ?? firstPagination?.total ?? services.length;

  // Trigger next page load when scrolled past 75%
  useEffect(() => {
    const handleScroll = () => {
      const scrollPercentage =
        ((window.scrollY + window.innerHeight) /
          document.documentElement.scrollHeight) *
        100;
      if (scrollPercentage >= 75 && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);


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

      <SearchPanel />

      <section className="mt-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-heading">
              Services for everyday needs
            </h2>
            <p className="mt-1 text-sm text-body">
              {totalServices} services
            </p>
          </div>
        </div>

        {isError ? (
          <p className="mt-5 rounded-2xl border border-dashed border-border py-12 text-center text-body">
            {error?.response?.data?.message ||
              error?.message ||
              "Could not load services. Please try again."}
          </p>
        ) : isLoading?
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          { [1,2,3,4].map(item => <LoadingPage key={item} type={"ServiceCard"} />)}
        </div>
       
        :services.length > 0 ? (
          <>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service, index) => (
                <ServiceCard
                  key={service?.id || service?._id || service?.slug || index}
                  service={service}
                />
              ))}
            </div>

            
          </>
        ) : (
          <p className="mt-5 rounded-2xl border border-dashed border-border py-12 text-center text-body">
            No services match your search. Try another term.
          </p>
         
        )}
      </section>
    </main>
  );
}