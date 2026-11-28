import {
  BriefcaseBusiness,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { providers } from "../data/directory";
export default function ProviderPage() {
  const { id } = useParams();
  const provider = providers.find((item) => item.id === id);
  if (!provider)
    return (
      <main className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl font-extrabold">
          Worker not found
        </h1>
        <Link
          to="/services"
          className="mt-5 inline-block font-bold text-primary"
        >
          Browse local services
        </Link>
      </main>
    );
  return (
    <main className="mx-auto max-w-5xl px-5 py-12 lg:px-8 lg:py-16">
      <Link to="/services" className="text-sm font-bold text-primary">
        ← All services
      </Link>
      <article className="mt-6 overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
        <img
          src={provider.image}
          alt={provider.specialty}
          className="h-64 w-full object-cover sm:h-96"
        />
        <div className="p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <span className="rounded-full bg-primary-light px-3 py-1.5 text-xs font-bold text-primary">
                {provider.available
                  ? "Available today"
                  : "Usually responds soon"}
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold text-heading">
                {provider.name}
              </h1>
              <p className="mt-1 text-lg font-semibold text-primary">
                {provider.specialty}
              </p>
            </div>
            <p className="flex items-center gap-1 text-sm font-bold text-heading">
              <Star size={17} fill="currentColor" className="text-accent" />
              {provider.rating}
              <span className="font-normal text-muted">
                ({provider.reviews})
              </span>
            </p>
          </div>
          <p className="mt-6 max-w-3xl leading-7 text-body">
            {provider.description}
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <p className="flex items-center gap-3 rounded-xl bg-background p-4 text-sm text-body">
              <MapPin className="text-primary" />
              {provider.location}
            </p>
            <p className="flex items-center gap-3 rounded-xl bg-background p-4 text-sm text-body">
              <BriefcaseBusiness className="text-primary" />
              {provider.experience} experience
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {provider.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-lg bg-primary-light px-3 py-2 text-sm font-semibold text-primary"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={`tel:${provider.phone}`}
              className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-extrabold text-white hover:bg-primary-hover"
            >
              <Phone size={17} />
              Call now
            </a>
            <a
              href={`https://wa.me/${provider.phone.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl bg-primary-light px-6 py-3.5 text-sm font-extrabold text-primary hover:bg-primary-light"
            >
              <MessageCircle size={17} />
              WhatsApp
            </a>
          </div>
        </div>
      </article>
    </main>
  );
}
