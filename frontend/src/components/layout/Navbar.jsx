import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { brand, navigation } from "../../data/siteContent";
import { serviceDomains } from "../../data/servicesSymbolsData";

// Services dropdown sub-label for each domain
const serviceDropdownItems = serviceDomains.map((d) => ({
  id: d.id,
  num: d.num,
  title: d.title,
  subtitle: d.isSymbolLibrary
    ? "10 custom PI Vision symbols"
    : d.desc
    ? d.desc.length > 48
      ? d.desc.slice(0, 48).trimEnd() + "…"
      : d.desc
    : "",
  badge: d.isSymbolLibrary ? "02" : null,
}));

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [headerBottom, setHeaderBottom] = useState(65);
  const [servicesOpen, setServicesOpen] = useState(false);
  const headerRef = useRef(null);
  const servicesDropRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Close mobile menu and services dropdown on route change
  useEffect(() => {
    setOpen(false);
    setServicesOpen(false);
  }, [location.pathname]);

  // Keep drawer anchored cleanly below header bottom edge
  const syncHeaderBottom = () => {
    if (headerRef.current) {
      setHeaderBottom(Math.round(headerRef.current.getBoundingClientRect().bottom));
    }
  };

  // Handle scroll state and progress line
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress((window.scrollY / totalHeight) * 100);
      }
      syncHeaderBottom();
    };

    syncHeaderBottom();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", syncHeaderBottom, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", syncHeaderBottom);
    };
  }, []);

  // Body scroll lock & dynamic header measurement when mobile menu opens
  useEffect(() => {
    if (open) {
      syncHeaderBottom();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Close services dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (servicesDropRef.current && !servicesDropRef.current.contains(e.target)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setServicesOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleServiceClick = (domainId) => {
    setServicesOpen(false);
    setOpen(false);
    navigate(`/services?domain=${domainId}`);
  };

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
        scrolled
          ? "border-white/15 bg-[#08101d] shadow-2xl py-2.5 sm:py-3"
          : "border-white/10 bg-[#08101d]/95 backdrop-blur-md py-3 sm:py-3.5"
      }`}
    >
      {/* Scroll Progress Indicator Line */}
      <div
        className="scroll-progress-bar"
        style={{ width: `${scrollProgress}%` }}
      />

      <div className="shell flex items-center justify-between gap-3 sm:gap-6">
        {/* LOGO & BRANDING */}
        <Link
          to="/"
          className="flex items-center gap-2.5 sm:gap-3.5 group min-w-0"
          onClick={() => setOpen(false)}
        >
          <div className="bg-white/95 p-1 sm:p-1.5 rounded-xl shadow-md flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
            <img
              src={brand.logo}
              alt={brand.logoAlt}
              className="h-8 sm:h-10 md:h-11 w-auto max-w-[110px] sm:max-w-none object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="font-display text-[13px] min-[375px]:text-sm sm:text-base md:text-lg font-bold text-white tracking-tight truncate">
              {brand.companyName}
            </div>
            <div className="hidden min-[400px]:block text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-[0.18em] sm:tracking-[0.25em] text-sky-400 truncate">
              {brand.tagline}
            </div>
          </div>
        </Link>

        {/* ACCESSIBLE MOBILE HAMBURGER BUTTON (Min 44x44px Touch Target) */}
        <button
          type="button"
          className="relative inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 md:hidden hover:border-sky-400/50 hover:bg-white/10 hover:text-white transition-all focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 focus:ring-offset-[#08101d]"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((prev) => !prev)}
        >
          <div className="relative h-3.5 w-5">
            <span
              className={`absolute left-0 top-0 h-0.5 w-full rounded-full bg-current transition-all duration-300 origin-center ${
                open ? "translate-y-[6px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-[6px] h-0.5 w-full rounded-full bg-current transition-all duration-200 origin-center ${
                open ? "opacity-0 scale-x-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute left-0 top-[12px] h-0.5 w-full rounded-full bg-current transition-all duration-300 origin-center ${
                open ? "-translate-y-[6px] -rotate-45" : ""
              }`}
            />
          </div>
        </button>

        {/* DESKTOP NAVIGATION LINKS */}
        <nav className="hidden md:flex md:items-center md:gap-2 lg:gap-3">
          {navigation.map((item) => {
            const isServices = item.to === "/services";

            if (isServices) {
              return (
                <div
                  key={item.to}
                  ref={servicesDropRef}
                  className="relative"
                  onMouseEnter={() => setServicesOpen(true)}
                  onMouseLeave={() => setServicesOpen(false)}
                >
                  {/* Services trigger button */}
                  <button
                    type="button"
                    onClick={() => setServicesOpen((prev) => !prev)}
                    className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs lg:text-sm font-semibold transition-all duration-200 ${
                      location.pathname === "/services" || servicesOpen
                        ? "bg-sky-500 text-white shadow-lg shadow-sky-500/20 font-bold"
                        : "text-slate-300 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                    <svg
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        servicesOpen ? "rotate-180" : ""
                      }`}
                      viewBox="0 0 12 12"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M2 4L6 8L10 4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  {/* SERVICES MEGA DROPDOWN */}
                  {servicesOpen && (
                    <div
                      className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-80 rounded-2xl border border-white/15 bg-[#0d1a2d]/98 backdrop-blur-xl shadow-2xl shadow-black/50 overflow-hidden animate-mobile-drawer z-50"
                      style={{ minWidth: "320px" }}
                    >
                      {/* Dropdown header */}
                      <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-white/10">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-400">
                          OUR SERVICES
                        </span>
                        <span className="flex items-center justify-center h-6 w-6 rounded-full bg-sky-500/20 border border-sky-400/40 font-mono text-[11px] font-bold text-sky-300">
                          07
                        </span>
                      </div>

                      {/* Service items */}
                      <div className="py-2">
                        {serviceDropdownItems.map((svc, idx) => (
                          <button
                            key={svc.id}
                            type="button"
                            onClick={() => handleServiceClick(svc.id)}
                            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-sky-500/10 transition-colors duration-150 group"
                          >
                            {/* Number badge */}
                            <span className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-lg border border-sky-400/30 bg-sky-500/10 font-mono text-[11px] font-bold text-sky-300 group-hover:bg-sky-500/20 group-hover:border-sky-400/60 transition-all">
                              {svc.num}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="font-display text-sm font-bold text-white group-hover:text-sky-200 transition-colors truncate">
                                {svc.title}
                              </div>
                              <div className="text-[11px] text-slate-400 group-hover:text-slate-300 transition-colors mt-0.5 truncate">
                                {svc.subtitle}
                              </div>
                            </div>
                            {/* Arrow for symbol library */}
                            {svc.badge && (
                              <span className="flex-shrink-0 text-sky-400 font-bold text-sm">→</span>
                            )}
                          </button>
                        ))}
                      </div>

                      {/* Footer CTA */}
                      <div className="px-4 py-3 border-t border-white/10 bg-white/[0.02]">
                        <Link
                          to="/services"
                          onClick={() => setServicesOpen(false)}
                          className="flex items-center justify-center gap-2 w-full rounded-xl bg-sky-500/15 border border-sky-400/30 py-2 text-xs font-mono font-bold text-sky-300 hover:bg-sky-500/25 hover:text-white transition-all"
                        >
                          View All Services →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2 text-xs lg:text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-sky-500 text-white shadow-lg shadow-sky-500/20 font-bold"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`
                }
              >
                {item.label}
              </NavLink>
            );
          })}
          <a
            href={brand.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-3.5 py-2 text-xs lg:text-sm font-semibold font-mono text-sky-300 transition-all hover:border-sky-400 hover:bg-sky-500/20 hover:text-white"
          >
            LinkedIn ↗
          </a>
        </nav>
      </div>

      {/* MOBILE NAVIGATION OVERLAY & STABLE FULL-SCREEN DRAWER */}
      {open && (
        <div
          className="fixed inset-x-0 z-50 bg-[#08101d] border-t border-white/10 md:hidden flex flex-col justify-between overflow-y-auto animate-mobile-drawer"
          style={{
            top: `${headerBottom}px`,
            height: `calc(100dvh - ${headerBottom}px)`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-[#08101d] via-[#08101d] to-[#060c17] pointer-events-none" />

          <div className="shell relative z-10 py-6 flex flex-col justify-between flex-1">
            {/* ALL NAVIGATION LINKS */}
            <nav className="flex flex-col gap-2.5" aria-label="Mobile Navigation">
              {navigation.map((item) => {
                const isServices = item.to === "/services";
                if (isServices) {
                  return (
                    <div key={item.to} className="flex flex-col gap-1.5">
                      {/* Services parent link */}
                      <NavLink
                        to="/services"
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center justify-between rounded-2xl px-5 py-3.5 text-base font-bold transition-all ${
                            isActive
                              ? "bg-sky-500/20 text-sky-400 border border-sky-400/50 shadow-lg shadow-sky-500/10"
                              : "bg-white/[0.03] text-slate-200 border border-white/10 hover:border-sky-400/30 hover:bg-white/10 hover:text-white"
                          }`
                        }
                      >
                        <span>{item.label}</span>
                        <span className="font-mono text-xs text-sky-400">→</span>
                      </NavLink>
                      {/* Service sub-items in mobile */}
                      <div className="ml-4 flex flex-col gap-1">
                        {serviceDropdownItems.map((svc) => (
                          <button
                            key={svc.id}
                            type="button"
                            onClick={() => handleServiceClick(svc.id)}
                            className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-left bg-white/[0.02] border border-white/8 hover:bg-sky-500/10 hover:border-sky-400/30 transition-all group"
                          >
                            <span className="flex-shrink-0 flex items-center justify-center h-7 w-7 rounded-lg border border-sky-400/25 bg-sky-500/10 font-mono text-[10px] font-bold text-sky-400">
                              {svc.num}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-slate-200 group-hover:text-white truncate">
                                {svc.title}
                              </div>
                              <div className="text-[11px] text-slate-500 group-hover:text-slate-400 truncate">
                                {svc.subtitle}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                }
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-2xl px-5 py-3.5 text-base font-bold transition-all ${
                        isActive
                          ? "bg-sky-500/20 text-sky-400 border border-sky-400/50 shadow-lg shadow-sky-500/10"
                          : "bg-white/[0.03] text-slate-200 border border-white/10 hover:border-sky-400/30 hover:bg-white/10 hover:text-white"
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-sky-400">→</span>
                  </NavLink>
                );
              })}
            </nav>

            {/* BOTTOM SECTION */}
            <div className="pt-6 mt-6 border-t border-white/10 space-y-4">
              <a
                href={brand.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between w-full rounded-2xl border border-sky-400/40 bg-sky-500/10 px-5 py-3.5 text-sm font-bold font-mono text-sky-300 transition-all hover:bg-sky-500/20"
              >
                <span>Connect on LinkedIn</span>
                <span>↗</span>
              </a>

              <div className="px-2 text-center text-xs font-mono text-slate-400">
                {brand.companyName} • Plant Operations & Analytics
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
