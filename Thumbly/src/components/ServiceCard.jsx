import { ArrowRight, Users } from "lucide-react";
import { Link } from "react-router-dom";
export default function ServiceCard({
  service,
  workerCount,
}) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-surface transition hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/services/${service.slug}`} className="block">
        <div className="relative h-44 overflow-hidden">
          <img
            src={service?.imageUrl || "/defaultService.jpg"}
            alt={service?.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <div className="absolute bottom-4 left-4 ">
          <h2 className="capitalize font-display text-xl font-extrabold text-white">
            {service?.title}
          </h2>
          <h2 className="capitalize bottom-4 left-4 font-display text-xl font-extrabold text-white">
            {service?.title_loc}
          </h2>
          </div>
        </div>
        <div className="h-full p-5 flex flex-col  justify-between">
          <p className="min-h-12 text-sm leading-6 text-body">
            {service?.description}
          </p>
          <div className="mt-4 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
              <Users size={15} />
              {service.providers.length} {service.providers.length === 1 ? "worker" : "workers"}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-primary">
              View details
              <ArrowRight size={15} />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
