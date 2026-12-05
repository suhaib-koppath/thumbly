import { useEffect, useState } from "react";
import { ArrowRight, Sparkles, Users } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import CategoryGrid from "../components/CategoryGrid";
import ProviderCard from "../components/ProviderCard";
import SearchPanel from "../components/SearchPanel";
import { useStateContext } from "../context/stateContext";
import LoadingPage from "./LoadingPage";
export default function HomePage() {
  const navigate = useNavigate();

  const { currentLocation, searchQuery, homePageData, homeDataLoading } =
    useStateContext();
  // if (homeDataLoading) return <LoadingPage />;
  return (
    <main className="min-h-screen">
      <section className="relative isolate overflow-hidden bg-primary px-5 pb-16 pt-16 lg:px-8 lg:pb-24 lg:pt-24 bg-[linear-gradient(135deg,#CF27F0_0%,#A420FF_10%,#7905FC_25%,#2701B6_48%,#16007A_75%,#0B0047_100%)]">
        <div className="absolute -right-28 -top-32 -z-10 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-primary-light">
              <Sparkles size={14} className="text-accent" /> Neighbourhood help,
              close by
            </div>
            <h1 className="max-w-2xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find the right people for{" "}
              <span className="text-accent">every job.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-primary-light/75 lg:text-lg">
              Need help at home, in the garden or on the farm? Find skilled
              local workers and contact them directly.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => navigate("/services")}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3.5 text-sm font-extrabold text-primary transition hover:bg-accent-hover"
              >
                Find local help <ArrowRight size={17} />
              </button>
              <a
                href="#categories"
                className="rounded-xl border border-white/20 px-5 py-3.5 text-center text-sm font-bold text-white hover:bg-white/10"
              >
                Explore services
              </a>
            </div>
          </div>
          <div className="relative">
            <div className="hidden sm:flex  absolute -bottom-5 -left-5 z-10 items-center gap-3 rounded-2xl bg-surface px-4 py-3 shadow-xl">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-primary-light text-primary">
                <Users size={18} />
              </div>
              <div>
                <p className="text-xs font-bold text-heading">Local workers</p>
                <p className="text-[11px] text-muted">Ready to lend a hand</p>
              </div>
            </div>
            <img
              className="hidden sm:block h-80 w-full rounded-[2rem] object-cover shadow-2xl lg:h-[26rem]"
              src="https://images.unsplash.com/photo-1595846519845-68e298c2edd8?auto=format&fit=crop&w=1100&q=85"
              alt="Farmer working in a green field"
            />
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-t from-primary/40 to-transparent" />
          </div>
        </div>
        <div className="mx-auto mt-0 sm:mt-14 max-w-7xl lg:mt-20">
          <SearchPanel
            onSearch={() =>
              navigate(
                `/services?q=${encodeURIComponent(searchQuery)}&location=${encodeURIComponent(currentLocation?.place)}`,
              )
            }
          />
        </div>
      </section>
      <section
        id="categories"
        className="mx-auto max-w-7xl px-3 sm:px-0 py-20 lg:px-3 xl:px-5"
      >
        <div className="mb-8">
          <p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-accent">
            Browse by need
          </p>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-heading">
            What can we help with?
          </h2>
        </div>
        {homePageData?.servicesData?.length ? (
          <CategoryGrid homePageData={homePageData?.servicesData} />
        ) : (
          <div className="mt-5 text-sm text-muted">
            No services found in your area. Please check back later.
          </div>
        )}
      </section>
      <section className="bg-surface px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between">
            <div>
              <p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-accent">
                Available nearby
              </p>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-heading">
                Meet local helpers
              </h2>
              <p className="mt-2 text-sm text-body">
                Sample profiles to show how local listings work.
              </p>
            </div>
            <Link
              to="/services"
              className="hidden items-center gap-1 text-sm font-bold text-primary sm:flex"
            >
              See all workers <ArrowRight size={16} />
            </Link>
          </div>
          {homePageData?.length === 0 ? (
            <div className="mt-5 text-sm text-muted">
              No service providers found in your area. Please check back later.
            </div>
          ) : (
            <div className="mt-9 grid gap-5 lg:grid-cols-3">
              {homePageData?.topProvidersData.slice(0, 3).map((provider) => (
                <ProviderCard key={provider._id} provider={provider} />
              ))}
            </div>
          )}
        </div>
      </section>
      {/* <section
        id="how-it-works"
        className="mx-auto max-w-7xl px-5 py-20 lg:px-8"
      >
        <div className="rounded-[2rem] bg-primary px-6 py-12 text-white lg:px-16">
          <h2 className="font-display text-3xl font-extrabold tracking-tight">
            Find help in three easy steps.
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              [
                "01",
                "Search your need",
                "Find a service and choose your area.",
              ],
              [
                "02",
                "Choose a local helper",
                "Compare skills, location and availability.",
              ],
              [
                "03",
                "Call or message directly",
                "Get the work started without complicated forms.",
              ],
            ].map(([n, title, body]) => (
              <div key={n} className="border-t border-white/15 pt-5">
                <span className="font-display text-sm font-extrabold text-accent">
                  {n}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-primary-light/70">
                  {body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section> */}
    </main>
  );
}
