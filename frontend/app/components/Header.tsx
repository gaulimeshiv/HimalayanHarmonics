"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaUserCircle, FaBars, FaTimes } from "react-icons/fa";

export default function Header() {
  const pathname = usePathname();

  // ✅ prevents SSR/client mismatch
  const [mounted, setMounted] = useState(false);

  // mobile menu
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navLinks = [
    { name: "Home", href: "/dashboard" },
    { name: "Artists", href: "/artists" },
    { name: "Events", href: "/events" },
    { name: "Organizers", href: "/organizers" },
  ];

  /* ---------------- SAFE ROUTE MATCHING ---------------- */

  const matchRoute = (base: string) => {
    if (!mounted) return false;
    return pathname === base || pathname?.startsWith(`${base}/`);
  };

  const isActive = (path: string) => matchRoute(path);

  const isProfileActive =
    matchRoute("/profile") ||
    matchRoute("/artistProfile") ||
    matchRoute("/organizer") ||
    matchRoute("/audience");

  /* ---------------- COMPONENT ---------------- */

  return (
    <header className="w-full px-6 md:px-10 py-4 md:py-6 flex justify-between items-center bg-gradient-to-b from-black/90 to-transparent backdrop-blur-md sticky top-0 z-20">
      
      {/* ---------------- LOGO ---------------- */}
      <h1
        className="relative text-2xl md:text-3xl font-bold tracking-wider"
        style={{ fontFamily: "SFGrungeBoldItalic" }}
      >
        <Link
          href="/"
          className={`transition duration-300 ${
            mounted && pathname === "/"
              ? "text-orange-400"
              : "text-white"
          }`}
        >
          Himalayan Harmonics
        </Link>

        <span className="absolute -bottom-2 left-0 w-1/2 h-[2px] bg-orange-500/60 rounded-full" />
      </h1>

      {/* ---------------- DESKTOP NAV ---------------- */}
      <nav className="hidden md:flex gap-8 md:gap-10 items-center text-sm md:text-base text-gray-400 font-abhaya">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`transition duration-200 hover:text-orange-400 ${
              isActive(link.href)
                ? "text-orange-400"
                : "text-gray-400"
            }`}
          >
            {link.name}
          </Link>
        ))}

        {/* Profile Icon */}
        <Link
          href="/profile"
          className={`transition duration-200 text-2xl hover:text-orange-400 ${
            isProfileActive
              ? "text-orange-400"
              : "text-gray-400"
          }`}
        >
          <FaUserCircle />
        </Link>
      </nav>

      {/* ---------------- MOBILE MENU BUTTON ---------------- */}
      <div className="md:hidden flex items-center">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-white text-2xl focus:outline-none"
          aria-label="Toggle menu"
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* ---------------- MOBILE MENU ---------------- */}
      {menuOpen && (
        <div className="absolute top-full left-0 w-full bg-black/95 backdrop-blur-md flex flex-col items-center py-6 gap-6 md:hidden z-30">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`text-lg transition duration-200 hover:text-orange-400 ${
                isActive(link.href)
                  ? "text-orange-400"
                  : "text-white"
              }`}
            >
              {link.name}
            </Link>
          ))}

          <Link
            href="/profile"
            onClick={() => setMenuOpen(false)}
            className={`text-3xl transition duration-200 hover:text-orange-400 ${
              isProfileActive
                ? "text-orange-400"
                : "text-white"
            }`}
          >
            <FaUserCircle />
          </Link>
        </div>
      )}
    </header>
  );
}
