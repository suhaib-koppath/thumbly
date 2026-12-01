import { Clock3, MapPin, Phone, Star } from "lucide-react";
import { Link } from "react-router-dom";
import normalizeList from "../utils/normalizeList";
import { useAuth } from "../context/authContext";
export default function ProviderCard({ provider }) {
  const locationsText = normalizeList(provider.locations).join(", ") || "—";
  const {user} = useAuth()
  return (
    <article className=" flex overflow-hidden rounded-3xl border border-border bg-background transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-full sm:h-52 flex sm:block items-center p-4">
        <img
          src={provider.imageUrl || '/defaultProfile.jpg'}
          alt={provider?.name}
          className="sm:mt-0 m-2 sm:m-0 sm:min-h-40 min-h-30 w-30 sm:w-40 sm:rounded-2xl rounded-xl object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t sm:from-primary/1 from-primary/2 to-transparent" />
        <span
          className={`hidden absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold ${provider.available ? "bg-primary-light text-primary" : "bg-surface/90 text-muted"}`}
        >
          {provider.available ? "Available today" : "Usually responds soon"}
        </span>
        <div className="absolute bottom-4 left-4 flex items-center gap-1 text-sm font-bold text-black sm:text-white">
          <Star size={15} fill="currentColor" className="text-accent" />
          {/* {provider.rating} */}
          {/* <span className="font-normal text-white/75">
            ({provider.reviews})
          </span> */}
        </div>
      </div>
      <div className="p-3 pr-2">
        <h3 className="font-display text-lg font-extrabold text-heading">
          {provider?.name}
        </h3>
        {/* <p className="mt-1 text-sm font-semibold text-primary">
          {provider?.description}
        </p> */}
        <div className="mt-4 space-y-2 text-xs text-body">
          <p className="hidden sm:flex  items-center gap-2">
            <MapPin size={15} className="text-muted" />
            {locationsText}
          </p>
          <p className="flex items-center gap-2">
            <Clock3 size={15} className="text-muted" />
            {provider.experience ? `${provider.experience} experience` : "fresher"} 
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {provider?.services?.map((service) => (
            <span
              key={service?._id || service?.title}
              className="rounded-md bg-primary-light px-2 py-1 text-[11px] font-semibold text-primary"
            >
              {service?.title}
            </span>
          ))}
        </div>
        <div className="mt-5 flex gap-2">
          <a
            href={`${user ? `tel:${provider?.phone}` : '/login'}`}
            className="w-40 sm:w-auto flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-2.5 px-6 sm:px-2 text-xs font-extrabold text-white hover:bg-primary-hover"
          >
            <Phone size={14} />
            <span className="block sm:hidden">Call now</span>
            <span className="hidden sm:block text-md">{provider?.phone}</span>
          </a>
          <Link
            to={`/providers/${provider.id}`}
            className="hidden sm:block rounded-xl border border-border px-4 py-2.5 text-xs font-bold text-primary hover:bg-primary-light"
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
