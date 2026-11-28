import { categories } from "../data/directory";
import { Link } from "react-router-dom";
export default function CategoryGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {categories.map((item) => (
        <Link
          key={item.name}
          to={`/services?category=${encodeURIComponent(item.name)}`}
          className="group rounded-2xl border border-border bg-surface p-4 transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
        >
          <span className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-primary-light text-2xl">
            {item.icon}
          </span>
          <p className="text-sm font-bold leading-5 text-heading">
            {item.name}
          </p>
          <p className="mt-1 text-xs text-muted">Browse workers</p>
        </Link>
      ))}
    </div>
  );
}
