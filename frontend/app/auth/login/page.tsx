"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Slideshow from "@/app/components/Slideshow";
import toast from "react-hot-toast";

const slides = [
  "https://res.cloudinary.com/djs3txboe/image/upload/v1764428287/3_ygzmpd.jpg",
  "https://res.cloudinary.com/djs3txboe/image/upload/v1764428286/2_tmevv7.jpg",
  "https://res.cloudinary.com/djs3txboe/image/upload/v1764428350/4_wnf4rp.jpg",
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"audience" | "artist" | "organizer">("audience");
  const [loading, setLoading] = useState(false);

const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  setLoading(true);

  try {
    // ------------------------
    // ADMIN LOGIN
    // ------------------------
    if (email.trim().toLowerCase() === "admin@gmail.com") {
      const res = await fetch("http://localhost:8000/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Admin login failed");

      toast.success("Welcome back, Admin!");

      setTimeout(() => {
        window.location.href = "/adminDashboard/verification";
      }, 1000);

      return; // exit after admin login
    }

    // ------------------------
    // OTHER ROLES LOGIN
    // ------------------------
    const loginURL =
      role === "audience"
        ? "http://localhost:8000/api/audience/login"
        : role === "artist"
        ? "http://localhost:8000/api/artist/login"
        : role === "organizer"
        ? "http://localhost:8000/api/organizer/login"
        : "/";

    const res = await fetch(loginURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      credentials: "include",
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Login failed");

    // Personalized welcome message for everyone
    let userName: string;
    if (role === "artist") userName = data.stageName;
    else if (role === "organizer") userName = data.organizerName;
    else if (role === "audience") {
      // use email prefix as a friendly name
      userName = email.split("@")[0] || "User";
    } else {
      userName = "User";
    }

    toast.success(`Welcome back, ${userName}!`);

    // Redirect everyone to the same dashboard (except admin)
    setTimeout(() => {
      window.location.href = "/dashboard";
    }, 1000);

  } catch (err: any) {
    toast.error(err.message);
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="flex flex-col md:flex-row h-screen bg-black text-white">
      {/* LEFT */}
      <div className="w-full md:w-1/2 flex justify-center items-center overflow-auto">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md p-10 rounded-3xl backdrop-blur-xl
          bg-[#0d0f1a]/70 border border-white/10 
          shadow-[0_0_50px_rgba(255,140,40,0.20),0_0_20px_rgba(255,140,40,0.15)_inset]
          transition-all duration-500 
          hover:shadow-[0_0_60px_rgba(255,140,40,0.35),0_0_25px_rgba(255,140,40,0.20)_inset]
          font-abhaya"
        >
          {/* Logo & Title */}
          <div className="flex justify-center mb-4">
            <img
              src="https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png"
              className="w-24 md:w-28"
            />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-center leading-tight">
            <span className="text-white">Welcome</span>{" "}
            <span className="text-orange-500">Back!</span>
          </h1>
          <p className="text-center text-gray-400 mt-2 tracking-wide text-sm md:text-base font-light">
            UNLOCK THE UNDERGROUND MUSIC SCENE
          </p>

          {/* ROLE SELECTOR */}
          <div className="flex justify-center mt-6">
            <div className="flex bg-[#12141f] p-1 rounded-xl border border-white/10">
              {["audience", "artist", "organizer"].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r as any)}
                  className={`px-4 py-2 rounded-lg text-sm capitalize transition-all
                    ${role === r ? "bg-orange-500 text-black font-semibold" : "text-gray-300 hover:text-white"}`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Inputs */}
          <div className="mt-8">
            <label className="text-sm text-gray-300">EMAIL</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full mt-2 p-3 rounded-xl bg-[#10121d] border border-white/10 
              text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-all"
            />

            <label className="text-sm text-gray-300 mt-6 block">PASSWORD</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full mt-2 p-3 pr-12 rounded-xl bg-[#10121d] border border-white/10 
                text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-8 py-3 rounded-xl font-semibold text-white 
            bg-gradient-to-r from-orange-500 to-orange-600 
            shadow-lg shadow-orange-500/30
            transform transition-all duration-300 
            hover:scale-105 hover:-translate-y-1 hover:shadow-2xl hover:brightness-110"
          >
            {loading ? "Logging in..." : "Log In"}
          </button>

          {/* Google Login (audience only) */}
          {role === "audience" && (
            <button
              type="button"
              onClick={() => {
                // Redirect to Google OAuth
                window.location.href = "http://localhost:8000/api/audience/google";
              }}
              className="w-full mt-5 py-3 rounded-xl bg-[#111318] border border-white/10
              text-white font-medium flex items-center justify-center gap-3
              hover:scale-105 hover:-translate-y-1 transition-all"
            >
              <img
                src="https://www.svgrepo.com/show/475656/google-color.svg"
                className="w-5 h-5 invert brightness-200"
              />
              Continue with Google
            </button>
          )}

          <p className="text-center mt-6 text-sm text-gray-300">
            New here?{" "}
            <a href="/auth/signup" className="text-orange-400 hover:underline">
              Sign up
            </a>
          </p>
        </form>
      </div>

      {/* RIGHT SLIDES */}
      <div className="w-full md:w-1/2 relative hidden md:flex">
        <Slideshow slides={slides} className="w-full h-full" />
      </div>
    </div>
  );
}
