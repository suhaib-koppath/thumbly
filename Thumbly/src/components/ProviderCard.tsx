import { Clock3, MapPin, Phone, Star } from "lucide-react";
import { Link } from "react-router-dom";
import type { Provider } from "../data/directory";
export default function ProviderCard({ provider }: { provider: Provider }) {
  return (
    <article className="flex sm:block overflow-hidden rounded-2xl border border-border bg-background transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-full sm:h-52 flex sm:block items-center">
        <img
          src={provider.image}
          alt={provider.specialty}
          className="sm:mt-0 m-2 sm:m-0 h-30 w-30 rounded-3xl sm:h-full sm:w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t sm:from-primary/40 from-primary/5 to-transparent" />
        <span
          className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold ${provider.available ? "bg-primary-light text-primary" : "bg-surface/90 text-muted"}`}
        >
          {provider.available ? "Available today" : "Usually responds soon"}
        </span>
        <div className="absolute bottom-4 left-4 flex items-center gap-1 text-sm font-bold text-black sm:text-white">
          <Star size={15} fill="currentColor" className="text-accent" />
          {provider.rating}
          {/* <span className="font-normal text-white/75">
            ({provider.reviews})
          </span> */}
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-display text-lg font-extrabold text-heading">
          {provider.name}
        </h3>
        <p className="mt-1 text-sm font-semibold text-primary">
          {provider.specialty}
        </p>
        <div className="mt-4 space-y-2 text-xs text-body">
          <p className="flex items-center gap-2">
            <MapPin size={15} className="text-muted" />
            {provider.location}
          </p>
          <p className="flex items-center gap-2">
            <Clock3 size={15} className="text-muted" />
            {provider.experience} experience
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {provider.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-primary-light px-2 py-1 text-[11px] font-semibold text-primary"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-5 flex gap-2">
          <a
            href={`tel:${provider.phone}`}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-extrabold text-white hover:bg-primary-hover"
          >
            <Phone size={14} />
            Call now
          </a>
          <Link
            to={`/providers/${provider.id}`}
            className="rounded-xl border border-border px-4 py-2.5 text-xs font-bold text-primary hover:bg-primary-light"
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
