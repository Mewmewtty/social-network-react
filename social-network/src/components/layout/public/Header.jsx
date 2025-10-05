import React, { useState } from 'react';
import { Nav } from './Nav';
import { Link } from 'react-router-dom';

export const Header = () => {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <header className="sticky top-0 z-50 border-b border-emerald-100/60 bg-white/80 backdrop-blur">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
                {/* Logo → home */}
                <Link to="/" className="flex items-center gap-1">
                    <div className="size-8 rounded-full bg-brand grid place-items-center text-white font-bold">
                        S
                    </div>
                    <span className="text-xl font-extrabold text-brand">Linksy</span>
                </Link>

                {/* Hamburguesa solo <768px */}
                <button
                    onClick={() => setMenuOpen((v) => !v)}
                    className="md:hidden p-2 text-muted hover:text-brand"
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                >
                    <i className={`fa-solid ${menuOpen ? 'fa-xmark' : 'fa-bars'}`} />
                </button>

                {/* Nav desktop */}
                <div className="hidden md:flex">
                    <Nav />
                </div>
            </div>

            {/* Nav móvil (colapsable, no overlay) */}
            {menuOpen && (
                <div className="md:hidden border-t border-emerald-100/60 bg-white px-4 py-3">
                    <Nav mobile onNavigate={() => setMenuOpen(false)} />
                </div>
            )}
        </header>
    );
};
