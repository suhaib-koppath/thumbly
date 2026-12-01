import React, { useCallback, useEffect, useState } from "react";

const STATUS_BADGE_STYLES = {
  new: "bg-amber-50 text-amber-700 border-amber-200",
  reviewed: "bg-sky-50 text-sky-700 border-sky-200",
  resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function AdminSuggestionsPage({ onBack, backLabel = "Back to dashboard" }) {
  const [suggestions, setSuggestions] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [busyId, setBusyId] = useState("");

  // Load saved suggestions from backend API
  

//   useEffect(() => {
//     fetchSuggestions();
//   }, [fetchSuggestions]);

  // Update status of a suggestion entry
  const handleStatusChange = async (id, nextStatus) => {
    setBusyId(id);
    setErrorMessage("");

    
  };

  // Delete a suggestion record
  const handleDelete = async (id) => {
    setBusyId(id);
    setErrorMessage("");

    
  };

  const controlClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100";

  return (
    <div className="min-h-screen bg-slate-50/60 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Back Button */}
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800"
          >
            <span aria-hidden="true">&larr;</span>
            <span>{backLabel}</span>
          </button>
        )}

        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm text-slate-400">
              View user details, subjects, and suggestions submitted from your website.
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              User suggestions &amp; messages
            </h1>
          </div>

          <button
            type="button"
            onClick={()=>{}}
            className="self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 sm:self-auto"
          >
            Refresh
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <label htmlFor="suggestionSearch" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Search user, subject, or message
              </label>
              <input
                id="suggestionSearch"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, subject, or message..."
                className={controlClass}
              />
            </div>

            {/* <div>
              <label htmlFor="suggestionStatusFilter" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Filter by status
              </label>
              <select
                id="suggestionStatusFilter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={controlClass}
              >
                <option value="">All statuses</option>
                <option value="new">New</option>
                <option value="reviewed">Reviewed</option>
                <option value="resolved">Resolved</option>
              </select>
            </div> */}
          </div>
        </div>

        {/* Error Banner */}
        {errorMessage && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {errorMessage}
          </div>
        )}

        {/* Content List */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
            Loading suggestions...
          </div>
        ) : [1,2].length === 0 ? (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
            No suggestions found.
          </div>
        ) : (
          <div className="space-y-4">
            {[{
              _id:10,
              subject:"New",
              message:"Newk dajd asdk"
            },2].map((item) => {
              const user = item.userData || {};
              const badgeStyle =
                STATUS_BADGE_STYLES[item.status] ||
                "bg-slate-100 text-slate-700 border-slate-200";

              return (
                <article
                  key={item._id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-slate-300"
                >
                  {/* Top Row: Subject & Status */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        {item.subject || "General Suggestion"}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {item?.createdAt
                          ? new Date(item.createdAt).toLocaleString()
                          : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${badgeStyle}`}
                      >
                        {item.status || "new"}
                      </span>

                      <select
                        aria-label="Change suggestion status"
                        value={item.status || "new"}
                        disabled={busyId === item._id}
                        onChange={(e) => handleStatusChange(item._id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none transition focus:border-slate-400"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="resolved">Resolved</option>
                      </select>

                      <button
                        type="button"
                        disabled={busyId === item._id}
                        onClick={() => handleDelete(item._id)}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {/* Message Body */}
                  <div className="mt-4">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Message
                    </p>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                      {item.message}
                    </p>
                  </div>

                  {/* User Information Section */}
                  <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      User information
                    </p>
                    <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <span className="block text-xs text-slate-400">Name</span>
                        <span className="font-medium text-slate-800">
                          {user.name || "—"}
                        </span>
                      </div>

                      <div>
                        <span className="block text-xs text-slate-400">Email</span>
                        <span className="font-medium text-slate-800 break-all">
                          {user.email || "—"}
                        </span>
                      </div>

                      <div>
                        <span className="block text-xs text-slate-400">Phone</span>
                        <span className="font-medium text-slate-800">
                          {user.phone || "—"}
                        </span>
                      </div>

                      <div>
                        <span className="block text-xs text-slate-400">
                          User / Visitor ID
                        </span>
                        <span className="font-mono text-xs text-slate-700 break-all">
                          {user.userId || user.visitorId || "Guest"}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}