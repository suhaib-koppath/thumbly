import { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
export default function AdminMultiSelect({
  label,
  options,
  selected,
  onChange,
  placeholder = "Search options...",
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(
    () =>
      options.filter((option) =>
        `${option.label} ${option.detail || ""}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [options, query],
  );
  function toggle(id) {
    onChange(
      selected.includes(id)
        ? selected.filter((value) => value !== id)
        : [...selected, id],
    );
  }
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-semibold text-slate-700">
        {label}
      </legend>
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="relative border-b border-slate-100">
          <Search size={15} className="absolute left-3 top-3 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={placeholder}
            className="w-full rounded-t-xl px-9 py-2.5 text-sm outline-none"
          />
        </div>
        {selected.length > 0 && (
          <div className="flex flex-wrap gap-2 border-b border-slate-100 p-3">
            {selected.map((id) => {
              const option = options.find((item) => item.id === id);
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-800"
                >
                  {option?.label || id}
                  <button
                    type="button"
                    onClick={() => toggle(id)}
                    aria-label={`Remove ${option?.label || id}`}
                  >
                    <X size={13} />
                  </button>
                </span>
              );
            })}
          </div>
        )}
        <div className="max-h-40 overflow-y-auto p-1">
          {filtered.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => toggle(option.id)}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-slate-50"
            >
              <span>
                <span className="block text-sm font-semibold text-slate-700">
                  {option.label}
                </span>
                {option.detail && (
                  <span className="block text-xs text-slate-400">
                    {option.detail}
                  </span>
                )}
              </span>
              {selected.includes(option.id) && (
                <Check size={16} className="text-primary" />
              )}
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="px-3 py-4 text-center text-xs text-slate-400">
              No matches
            </p>
          )}
        </div>
      </div>
    </fieldset>
  );
}
