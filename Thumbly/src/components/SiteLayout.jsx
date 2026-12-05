import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import SiteFooter from "./SiteFooter";
import UserAvatarMenu from "./UserAvatarMenu";
import { useAuth } from "../context/authContext";
import { useStateContext } from "../context/stateContext";
import ErrorPage from "../pages/ErrorPage";
import { useLocationContext } from "../context/locationContext";
import LocationGatePage from "../pages/LocationGatePage";
export default function SiteLayout() {
  const [open, setOpen] = useState(false);
  const {isOnline} = useStateContext()
  const { user } = useAuth();
  const {pathname} = useLocation()
  const { activeLocation } = useLocationContext();
  useEffect(()=>{window.scrollTo(0,0)},[pathname])

  if(!isOnline) return <ErrorPage error="Please check your internet connection" replace />
  if (!activeLocation) return <LocationGatePage />;
  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="fixed w-full top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            {/* <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-lg font-bold text-white">
              T
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight text-primary">
              Thumbly<span className="text-accent">.</span>In
            </span> */}
            <img className="w-auto h-10 sm:h-15" src="/logo/light_logo.png" alt="" srcSet="" />
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-body md:flex">
            <NavLink to="/services" className="hover:text-primary">
              Browse services
            </NavLink>
            {/* <NavLink to="/services" className="hover:text-primary">
              Find a worker
            </NavLink> */}
            <Link to="/" className="hover:text-primary">
              How it works
            </Link>
            <NavLink to="/about" className="hover:text-primary">About</NavLink>
            <NavLink to="/contact" className="hover:text-primary">Contact</NavLink>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            {user ? <UserAvatarMenu /> : <>
            <Link
              to="/login"
              className="rounded-xl px-3 py-2.5 text-sm font-bold text-primary hover:bg-primary-light"
            >
              Sign in
            </Link>
            <Link
              to="/services"
              className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-hover"
            >
              Explore local help
            </Link>
            </>}
          </div>
          {user && <div className="ml-auto mr-2 md:hidden"><UserAvatarMenu /></div>}
          <button
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 text-primary md:hidden"
            aria-label="Toggle menu"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <nav className="grid gap-4 border-t border-border bg-surface px-5 py-4 text-sm font-semibold text-body md:hidden">
            <Link to="/services" onClick={() => setOpen(false)}>
              Browse services
            </Link>
            <Link to="/services" onClick={() => setOpen(false)}>
              Find a worker
            </Link>
            <Link to="/" onClick={() => setOpen(false)}>
              How it works
            </Link>
            <Link to="/about" onClick={() => setOpen(false)}>About</Link>
            <Link to="/contact" onClick={() => setOpen(false)}>Contact</Link>
            {!user && <><Link to="/login" onClick={() => setOpen(false)}>Sign in</Link><Link to="/register" onClick={() => setOpen(false)}>Create an account</Link></>}
          </nav>
        )}
      </header>
      <div className="pt-15">
      <Outlet /></div>
      <SiteFooter />
    </div>
  );
}
