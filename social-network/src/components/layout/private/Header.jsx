import React, { useState } from "react";
import { Nav } from "./Nav";
import { Link } from "react-router-dom";

export const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    /* Sticky header with brand + responsive menu */
    <header className="sticky top-0 z-50 border-b border-emerald-100/60 bg-white/80 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">

        {/* Logo → link to feed */}
        <Link to="/" className="flex items-center gap-1">
          <div className="size-8 rounded-full bg-brand grid place-items-center text-white font-bold">
            S
          </div>
          <span className="text-xl font-extrabold text-brand">
            Linksy
          </span>
        </Link>

        {/* Hamburger (mobile only) */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 text-muted hover:text-brand cursor-pointer"
          aria-label="Toggle navigation"
        >
          <i className={`fa-solid ${menuOpen ? "fa-xmark" : "fa-bars"}`} />
        </button>

        {/* Desktop nav */}
        <div className="hidden md:flex flex-1 justify-end px-4 sm:px-6 lg:px-8 h-14">
          <Nav />
        </div>
      </div>

      {/* Mobile nav (dropdown) */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-white px-4 py-4">
          {/* Force vertical layout in mobile */}
          <Nav mobile />
        </div>
      )}
    </header>
  );
};
