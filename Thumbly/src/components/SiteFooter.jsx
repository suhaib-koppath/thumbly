import { Link } from "react-router-dom";
export default function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface px-5 py-8 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm text-muted sm:flex-row">
        <p>© 2026 nishin.local · Helping neighbours get things done.</p>
        <nav aria-label="Footer" className="flex flex-wrap sm:gap-5 gap-4">
          <Link to="/services" className="hover:text-primary">
            Services
          </Link>
          <a href="/#how-it-works" className="hover:text-primary">
            How it works
          </a>
          <Link to="/about" className="hover:text-primary">
            About us
          </Link>
          <Link to="/contact" className="hover:text-primary">
            Contact us
          </Link>
          <Link to="/register" className="hover:text-primary">
            For workers
          </Link>
        </nav>
      </div>
    </footer>
  );
}
