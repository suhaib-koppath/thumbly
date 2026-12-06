import { Link, useParams } from "react-router-dom";
import { ArrowRight, MapPin, Phone, Users } from "lucide-react";
import ProviderCard from "../components/ProviderCard";
import { providers, services } from "../data/directory";
import { useEffect, useState } from "react";
import { getServiceBySlug } from "../features/service/serviceApis";
import LoadingAnimation from "../components/LoadingAnimation";
import normalizeList from "../utils/normalizeList";
import { getServiceProvidersByServiceSlug } from "../features/providers/providers";
import LoadingPage from "./LoadingPage";
export default function ServiceDetailsPage() {
  const { slug } = useParams();

  const [isLoading, setIsLoading] = useState(true);
  const [detailData, setDetailData] = useState(null);
  const fetchServicesBySlug = async () => {
    if (!isLoading) return;
    try {
      setIsLoading(true);
      const srevice = await getServiceBySlug({ slug });
      const providers = await getServiceProvidersByServiceSlug({
        serviceSlug: slug,
        limit: 20,
      });

      setDetailData({ srevice: srevice?.data, providers: providers });
      // console.log({ srevice: srevice?.data, providers: providers });
    } catch (error) {
      console.error(error?.response?.data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchServicesBySlug();
  }, [slug]);

  if (isLoading) return <LoadingPage />;
  if (!detailData?.srevice)
    return (
      <main className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl font-extrabold text-heading">
          Service not found
        </h1>
        <p className="mt-3 text-body">
          Choose a service from the directory to see its details.
        </p>
        <Link
          to="/services"
          className="mt-5 inline-flex items-center gap-2 font-bold text-primary"
        >
          Browse services <ArrowRight size={16} />
        </Link>
      </main>
    );
  return (
    <main className="mt-5 min-h-screen sm:min-h-auto mx-auto max-w-7xl px-5 py-3 sm:py-10 lg:px-8 lg:py-19">
      <Link to="/services" className="text-sm font-bold text-primary ">
        ← All services
      </Link>

      <>
        <section className="hidden mt-5 sm:grid overflow-hidden rounded-3xl bg-primary md:grid-cols-2">
          <div className="flex flex-col justify-center p-7 text-white sm:p-10 lg:p-14">
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-accent">
              Local service
            </p>
            <h1 className="capitalize mt-3 font-display text-3xl font-extrabold sm:text-4xl">
              {detailData?.srevice.title} Near You
            </h1>
            <p className="hidden sm:block mt-4 leading-7 text-primary-light/80">
              {detailData?.srevice?.description} Contact workers directly to
              discuss availability and pricing.
            </p>
            <div className="  mt-6 flex flex-wrap gap-4 text-sm font-semibold text-primary-light">
              <span className="flex items-center gap-2">
                <MapPin size={16} />
                {normalizeList(detailData?.srevice?.locations)}
              </span>
              <span className="flex items-center gap-2">
                <Users size={16} />
                {detailData?.providers?.providers?.length} sample workers
              </span>
            </div>
            <p className=" mt-5 text-sm font-semibold text-accent">
              Contact for price
            </p>
          </div>
          <div className="relative h-60 sm:h-auto p-5">
            <img
              src={detailData?.srevice.imageUrl}
              alt={detailData?.srevice.title}
              className=" rounded-2xl w-full object-cover  sm:max-h-90 sm:min-h-0"
            />
          </div>
        </section>
        <section className="mt-5 sm:mt-12">
          
          <div className="mb-6">
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-accent">
              Get in touch directly
            </p><div className="relative h-60 sm:h-auto mt-3">
            <img
              src={detailData?.srevice.imageUrl}
              alt={detailData?.srevice.title}
              className="block sm:hidden rounded-xl w-full object-cover h-full sm:max-h-50 sm:min-h-0"
            />
          </div>

            <h2 className="mt-2 capitalize font-display text-2xl font-extrabold text-heading">
              Available workers for {detailData?.srevice.title}
            </h2>
            <p className="hidden sm:block mt-2 text-sm text-body">
              Sample profiles for demonstration. Contact workers to confirm
              their current availability and rates.
            </p>
          </div>
          {detailData?.providers?.providers?.length ? (
            <div className="grid gap-5 lg:grid-cols-3">
              {detailData?.providers?.providers?.map((worker) => (
                <ProviderCard key={worker._id} provider={worker} serviceName={detailData?.srevice.title} />
              ))}
            </div>
          ) : (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/50 px-6 py-12 text-center">
              <div className="mb-3 flex h-17 w-17 items-center justify-center rounded-full bg-primary/10 text-primary">
                <svg
                  className="h-9 w-9"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>

              <p className="hidden sm:block text-base font-bold text-heading">
                No sample workers listed for this service yet.
              </p>

              <p className="mt-1.5 text-sm text-body">
                Check back soon or browse other local services.
              </p>

              <Link
                to="/services"
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                Browse services
              </Link>
            </div>
          )}
        </section>
      </>

      {/* {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 font-display text-2xl font-extrabold text-heading">
            Related services
          </h2>
          <div className="flex flex-wrap gap-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                to={`/services/${item.slug}`}
                className="rounded-xl border border-border bg-surface px-4 py-3 text-sm font-bold text-primary hover:bg-primary-light"
              >
                {item.name}
              </Link>
            ))}
          </div>
        </section>
      )} */}
      {detailData?.providers?.providers[0]?.phone && (
        <a
          href={`tel:+91${detailData?.providers?.providers[0]?.phone}`}
          className="fixed bottom-5 right-5 z-20 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-4 text-sm font-extrabold text-primary shadow-xl hover:bg-accent-hover"
        >
          <Phone size={17} />
          Call a worker
        </a>
      )}
    </main>
  );
}
