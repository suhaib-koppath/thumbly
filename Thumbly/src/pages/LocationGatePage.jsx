import React from "react";
import { MapPin, RefreshCw, AlertTriangle, Navigation, Compass } from "lucide-react";
import { useLocationContext } from "../context/locationContext";



export default function LocationGatePage(
  onSelectManual,
) {
  const { isError, isFetching, error, refreshLocation } = useLocationContext();

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#2701B6] via-[#7905FC] to-[#B92AFF] text-white flex flex-col justify-between">

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Status, Headline & Actions */}
          <div className="lg:col-span-7 space-y-6">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-medium text-white">
              <Compass className="w-4 h-4 text-amber-300" />
              <span>
                {isError
                  ? "Location permission or GPS issue"
                  : "Neighbourhood help, close by"}
              </span>
            </div>

            {/* Dynamic Heading (Loading vs Error) */}
            {!isError ? (
              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                  Finding your{" "}
                  <span className="text-amber-300">exact location.</span>
                </h1>
                <p className="text-base sm:text-lg text-purple-100 max-w-xl leading-relaxed">
                  Please wait while we detect your current place, district, and
                  state so we can show trusted local service providers near you.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                  Couldn&apos;t fetch{" "}
                  <span className="text-amber-300">your location.</span>
                </h1>
                <p className="text-base sm:text-lg text-purple-100 max-w-xl leading-relaxed">
                  {error?.message ||
                    "Location access was denied or timed out. Enable GPS/location permission and try again, or choose your area manually."}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={refreshLocation}
                disabled={isFetching}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-70 text-slate-950 font-semibold text-sm sm:text-base shadow-lg shadow-black/15 transition cursor-pointer"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`}
                />
                <span>
                  {isFetching
                    ? "Fetching Location..."
                    : isError
                    ? "Try Again"
                    : "Refresh GPS"}
                </span>
              </button>

              {/* {onSelectManual && (
                <button
                  type="button"
                  onClick={onSelectManual}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white font-semibold text-sm sm:text-base transition cursor-pointer"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Choose location manually</span>
                </button>
              )} */}
            </div>
          </div>

          {/* Right Column: Visual Card + Floating Status Badge */}
          <div className="lg:col-span-5 relative">
            <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-6 sm:p-8 shadow-2xl">
              <div className="rounded-2xl bg-gradient-to-br from-white to-purple-50 text-slate-900 p-6 sm:p-8 min-h-[260px] flex flex-col justify-between relative overflow-hidden">
                {/* Subtle decorative circle */}
                <div className="w-44 h-44 rounded-full bg-[#7905FC]/10 absolute -top-12 -right-12 pointer-events-none" />

                <div className="flex items-center justify-between relative z-10">
                  <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-purple-100 text-[#7905FC]">
                    {isError ? "Action Needed" : "GPS + Reverse Geocode"}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    Place • District • State
                  </span>
                </div>

                {/* Center Loader or Error Graphic */}
                <div className="my-6 flex flex-col items-center text-center relative z-10">
                  {!isError ? (
                    <>
                      <div className="w-16 h-16 rounded-2xl bg-purple-100 text-[#7905FC] flex items-center justify-center mb-4">
                        <MapPin className="w-8 h-8 animate-bounce" />
                      </div>
                      <p className="text-base font-bold text-slate-900">
                        {isFetching
                          ? "Scanning GPS coordinates..."
                          : "Preparing your local feed"}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Resolving nearby services around you
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
                        <AlertTriangle className="w-8 h-8" />
                      </div>
                      <p className="text-base font-bold text-slate-900">
                        Location Unavailable
                      </p>
                      <p className="text-xs text-slate-600 mt-1 max-w-xs">
                        Check browser site settings &rarr; Location &rarr; Allow,
                        then tap Try Again.
                      </p>
                    </>
                  )}
                </div>

                <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden relative z-10">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isError
                        ? "w-full bg-amber-500"
                        : "w-2/3 bg-gradient-to-r from-[#7905FC] to-[#CF27F0] animate-pulse"
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Bottom-Left Floating White Card (Matches screenshot's "Local workers" badge) */}
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:-left-5 bg-white text-slate-900 rounded-2xl px-4 py-3 shadow-xl border border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#7905FC] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 leading-tight">
                  {isError ? "Location blocked or off" : "Nearby service area"}
                </p>
                <p className="text-xs text-slate-500">
                  {isError
                    ? "Tap Try Again to retry"
                    : "Ready to load local results"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

    </div>
  );
}