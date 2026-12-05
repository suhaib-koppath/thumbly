import { ArrowRight, Users } from "lucide-react";
import { categories } from "../data/directory";
import { Link } from "react-router-dom";
import imageUrl from "../utils/imageUrl";
export default function CategoryGrid({homePageData}) {
  return (
    <div className="grid grid-cols-2 sm:gap-3 gap-1 sm:grid-cols-3 lg:grid-cols-4">
      {homePageData?.map((item) => (
        <Link
          key={item._id || item?.title}
          to={`/services/${item?.slug}`}
          className=" hover:sm:rotate-1 duration-100 group rounded-2xl border border-border bg-surface sm:p-3 p-2 transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
        >
          {/* <span className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-primary-light text-2xl">
            {item.icon}
          </span> */}
          <div className="relative">
            <img
              className="h-30 sm:h-40 w-full rounded-md"
              src={item?.imageUrl || "/defaultService.jpg"}
              alt={item?.title}
              srcSet=""
            />
            <div className="py-1 px-2  flex flex-col justify-end absolute top-0 left-0 h-30 sm:h-40 w-full bg-gradient-to-t from-black/50 via-black/10 to-transparent">
              {" "}
              <p className="hidden sm:block capitalize mb-0.5 text-sm sm:text-lg sm:text-md font-extrabold leading-5 text-white">
                {item?.title}
              </p>
              <p className="capitalize mb-2 text-sm sm:text-lg sm:text-md font-extrabold leading-5 text-white">
                {item?.title_loc}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
              <Users size={15} />
              {item.providers.length} {item.providers.length === 1 ? "worker" : "workers"}
              {/* workers */}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-primary">
              View details
              <ArrowRight size={15} />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
