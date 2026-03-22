"use client";

import React, { useState } from "react";
import Slideshow from "@/app/components/Slideshow";

import UserSignup from "./AudienceSignup";
import ArtistSignup from "./ArtistSignup";
import OrganizerSignup from "./OrganizerSignup";

const slides = [
  "https://res.cloudinary.com/djs3txboe/image/upload/v1764428287/3_ygzmpd.jpg",
  "https://res.cloudinary.com/djs3txboe/image/upload/v1764428286/2_tmevv7.jpg",
  "https://res.cloudinary.com/djs3txboe/image/upload/v1764428350/4_wnf4rp.jpg",
];

export default function SignupPage() {
  const [selectedRole, setSelectedRole] = useState<
    null | "audience" | "artist" | "organizer"
  >(null);

  return (
    <div className="flex flex-col md:flex-row h-screen bg-black text-white">

      {/* LEFT — SLIDESHOW STICKY */}
      <div className="w-full md:w-1/2 relative hidden md:block">
        <div className="sticky top-0 h-screen">
          <Slideshow slides={slides} className="w-full h-full" />
        </div>
      </div>

      {/* RIGHT — FORM SCROLLABLE */}
      <div className="w-full md:w-1/2 flex justify-center items-start overflow-y-auto h-screen py-20">
        <div
  className="w-full max-w-xl md:max-w-2xl p-6 md:p-10 rounded-3xl backdrop-blur-xl
             bg-[#0d0f1a]/70 border border-white/10 
             shadow-[0_0_50px_rgba(255,140,40,0.20),0_0_20px_rgba(255,140,40,0.15)_inset]
             transition-all duration-500 
             hover:shadow-[0_0_60px_rgba(255,140,40,0.35),0_0_25px_rgba(255,140,40,0.20)_inset]"
>

          {/* If no role is selected — show role choices */}
          {selectedRole === null && (
            <>
              {/* Logo */}
              <div className="flex justify-center mb-6">
                <img
                  src="https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png"
                  className="w-24 md:w-28"
                />
              </div>

              {/* Heading */}
              <h1 className="text-3xl md:text-4xl text-center leading-tight font-abhaya font-extrabold">
                <span className="text-white">Join</span>{" "}
                <span className="text-orange-500">Us</span>
              </h1>

              {/* Description */}
              <p className="text-center text-gray-400 mt-2 tracking-wide text-sm md:text-base font-abhaya font-light">
                Select your role to begin your Himalayan Harmonics journey.
              </p>

              {/* Mobile slideshow */}
              <div className="w-full h-40 mt-6 md:hidden rounded-xl overflow-hidden">
                <Slideshow slides={slides} />
              </div>

              {/* Role Buttons */}
              <div className="w-full flex flex-col gap-4 mt-10">
                {["audience", "artist", "organizer"].map((role) => (
                  <button
                    key={role}
                    onClick={() =>
                      setSelectedRole(role as "audience" | "artist" | "organizer")
                    }
                    className="w-full py-3 rounded-xl font-extrabold text-white 
                      bg-gradient-to-r from-orange-500 to-orange-600 
                      shadow-lg shadow-orange-500/30
                      transform transition-all duration-300 
                      hover:scale-105 hover:-translate-y-1 
                      hover:shadow-2xl hover:brightness-110
                      font-abhaya"
                  >
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </button>
                ))}
              </div>

              <p className="text-center mt-6 text-sm text-gray-300 font-abhaya">
                Already have an account?{" "}
                <a href="/auth/login" className="text-orange-400 hover:underline">
                  Login
                </a>
              </p>
            </>
          )}

          {/* Render Selected Form */}
          {selectedRole === "audience" && <UserSignup />}
          {selectedRole === "artist" && <ArtistSignup />}
          {selectedRole === "organizer" && <OrganizerSignup />}

          {/* Back Button */}
          {selectedRole !== null && (
            <button
              className="mt-6 text-orange-400 hover:underline font-abhaya"
              onClick={() => setSelectedRole(null)}
            >
              ← Back
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
