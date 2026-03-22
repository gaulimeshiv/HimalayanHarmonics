"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;

  const navLinks = [
    { name: "Home", href: "/dashboard" },
    { name: "Artists", href: "/artists" },
    { name: "Events", href: "/events" },
    { name: "Organizers", href: "/organizers" },
  ];

  return (
    <footer className="mt-auto bg-black text-gray-400 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Logo & Description - Centered alignment for text under logo */}
          <div className="flex flex-col items-center max-w-xs">
            <img
              src="https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png"
              alt="Himalayan Harmonics Logo"
              className="w-28 mb-4 object-contain"
            />
            <p className="text-sm leading-relaxed">
              Nepal&apos;s underground hub for musicians. Built for and by original music appreciators.
            </p>
          </div>

          {/* Platform Links */}
          <div className="md:ml-auto text-center">
            <h4 className="text-white font-medium mb-4">Platform</h4>
            <ul className="space-y-2 text-sm">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`transition duration-200 hover:text-orange-400 ${
                      isActive(link.href) ? "text-orange-400 font-medium" : "text-gray-400"
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div className="md:ml-auto text-center">
            <h4 className="text-white font-medium mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="transition duration-200 hover:text-orange-400">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/" className="transition duration-200 hover:text-orange-400">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/" className="transition duration-200 hover:text-orange-400">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="md:ml-auto text-center">
            <h4 className="text-white font-medium mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="transition duration-200 hover:text-orange-400">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/" className="transition duration-200 hover:text-orange-400">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/" className="transition duration-200 hover:text-orange-400">
                  Careers
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-10 pt-6 border-t border-white/5 text-center">
          <p className="text-[12px] uppercase tracking-widest text-white">
            © Himalayan Harmonics 2025. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}