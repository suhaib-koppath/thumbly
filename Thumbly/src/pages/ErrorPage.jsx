import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Home, Search, Compass, Sparkles } from "lucide-react";

const ErrorPage = ({error=''}) => {
  const navigate = useNavigate();
const {message} = useParams(); // Get the error message from the URL parameters
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#5B21B6] via-[#4318D1] to-[#2E1065] text-white flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Subtle decorative background glow */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-3xl w-full text-center relative z-10 flex flex-col items-center">
        {/* Top Pill Badge matching Home Page */}
        <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/20 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium text-white mb-6 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Error 404 • Wrong neighbourhood</span>
        </div>

        {/* Big 404 Display */}
        <div className="relative mb-4 select-none">
          <h1 className="text-8xl sm:text-9xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-purple-200/70 drop-shadow-sm">
            404
          </h1>
        </div>

        {/* Main Heading */}
        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white mb-4">
          {error || message || "We couldn’t find that page."}
        </h2>

        {/* Subtext */}
        <p className="text-sm sm:text-base text-purple-100/90 max-w-lg mx-auto mb-8 leading-relaxed">
          The link might be broken or the page may have moved. Let’s get you
          back to finding trusted local workers near you.
        </p>

        {/* Action Buttons matching Home Page CTA styles */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto mb-10">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#FBBF24] hover:bg-[#F59E0B] text-slate-900 font-semibold px-6 py-3 rounded-xl shadow-lg shadow-black/15 transition-all duration-200 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Back to home</span>
          </Link>

          <Link
            to="/services"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-medium px-6 py-3 rounded-xl backdrop-blur-sm transition-all duration-200 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>Explore services</span>
          </Link>

          <button
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-purple-200 hover:text-white font-medium px-4 py-3 rounded-xl transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go back</span>
          </button>
        </div>

        {/* Floating Quick-Help Card matching "Local workers" badge */}
        <div className="bg-white text-slate-900 rounded-2xl p-4 sm:px-6 sm:py-4 shadow-xl max-w-md w-full flex items-center justify-between gap-4 border border-purple-100">
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#4318D1] flex items-center justify-center shrink-0">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Looking for a service?
              </p>
              <p className="text-xs text-slate-500">
                Search cleaning, electricians, climbers & more
              </p>
            </div>
          </div>

          <Link
            to="/workers"
            className="text-xs font-semibold text-[#4318D1] hover:text-[#5B21B6] bg-purple-50 hover:bg-purple-100 px-3 py-2 rounded-lg transition-colors shrink-0"
          >
            Find workers
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;