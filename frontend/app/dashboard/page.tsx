"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Slideshow from "../components/Slideshow";
import { Artist } from "../types/artist";
import { Organizer } from "../types/organizer";

interface Event {
  id: number;
  event_title: string;
  poster_url: string;
  event_date: string;
  venue: string;
  city: string;
  genre?: string;
  artist_name?: string;
  event_type?: string;
  ticket_price?: string;
}

export default function DashboardPage() {
  const [featuredArtists, setFeaturedArtists] = useState<Artist[]>([]);
  const [featuredOrganizers, setFeaturedOrganizers] = useState<Organizer[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Slides for the hero section
  const heroSlides = [
    "https://res.cloudinary.com/djs3txboe/image/upload/v1764428287/3_ygzmpd.jpg",
    "https://res.cloudinary.com/djs3txboe/image/upload/v1764428286/2_tmevv7.jpg",
    "https://res.cloudinary.com/djs3txboe/image/upload/v1764428350/4_wnf4rp.jpg",
  ];

  useEffect(() => {
    fetchFeaturedContent();
  }, []);

  const fetchFeaturedContent = async () => {
    try {
      setLoading(true);
      
      const response = await fetch("http://localhost:8000/dashboard/featured", {
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        setFeaturedArtists(data.featured.artists || []);
        setFeaturedOrganizers(data.featured.organizers || []);
        setUpcomingEvents(data.featured.events || []);
      }
    } catch (err: any) {
      console.error("Error fetching featured content:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-black text-white min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            <p className="mt-4 text-gray-400">Loading featured content...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-black text-white min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-400 mb-4">Error: {error}</p>
            <button
              onClick={fetchFeaturedContent}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-black text-white min-h-screen flex flex-col font-abhaya">
      {/* HEADER */}
      <Header />

      {/* HERO SECTION WITH SLIDESHOW */}
      <section className="relative w-full">
        <div className="relative w-full h-[70vh] min-h-[520px] max-h-[820px] overflow-hidden">
          <Slideshow slides={heroSlides} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          
          {/* Centered text at bottom */}
          <div className="absolute bottom-8 left-0 right-0 flex justify-center z-10">
            <button
              onClick={() => router.push("/artists")}
              className="text-gray-300 text-sm md:text-base italic tracking-wide hover:text-orange-400 transition-colors cursor-pointer border-b border-gray-500/30 pb-0.5 hover:border-orange-400/50"
            >
              explore artists →
            </button>
          </div>
        </div>
      </section>

     {/* EVENTS SECTION */}
<section className="px-10 py-16">
  <div
    className="p-10 rounded-3xl bg-[#0d0f1a]/60 backdrop-blur-xl
    border border-white/5 shadow-[0_0_40px_rgba(255,140,40,0.15)] 
    relative before:absolute before:inset-0 before:rounded-3xl before:bg-orange-500/5 before:blur-xl before:-z-10"
  >
    <div className="flex justify-between items-center mb-4">
      <h2 className="text-3xl md:text-4xl font-bold text-orange-500 tracking-tight">
        EVENTS
      </h2>
      <button
        onClick={() => router.push("/events")}
        className="text-sm text-gray-400 hover:text-orange-400 transition cursor-pointer font-medium"
        >
        See All Events →
        </button>
    </div>

    <p className="text-gray-300 text-base mb-10 italic">Discover the hottest live experiences</p>

    {upcomingEvents.length === 0 ? (
      <p className="text-center text-gray-400 py-10">No upcoming events found.</p>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
        {upcomingEvents.map((event) => (
          <div
            key={event.id}
            onClick={() => router.push(`/events/${event.id}`)}
            className="text-center transform transition-all duration-300
            hover:scale-[1.03] hover:shadow-[0_0_40px_rgba(255,140,40,0.3)] rounded-3xl
            cursor-pointer group relative"
          >
            <div className="h-80 w-72 md:w-80 mx-auto mb-4 overflow-hidden rounded-xl relative">
              <img
                src={event.poster_url}
                alt={event.event_title}
                className="w-full h-full object-cover grayscale hover:grayscale-0 transition"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                <span className="text-white text-sm font-medium bg-orange-500/80 px-3 py-1 rounded-lg">
                  Book Now
                </span>
              </div>
            </div>
            
            {/* Centered info section with hover effects */}
            <div className="text-center px-2">
              <p className="text-lg font-semibold text-white group-hover:text-orange-400 transition-colors mb-1">
                {event.event_title}
              </p>
              
              {event.artist_name && (
                <p className="text-sm text-gray-400">{event.artist_name}</p>
              )}
              
              {event.genre && (
                <p className="text-sm text-gray-500 mt-1">{event.genre}</p>
              )}
              
              <p className="text-sm text-gray-400 mt-2">
                {event.city} • {event.venue}
              </p>
              
              <p className="text-sm text-gray-500 mt-1">
                {new Date(event.event_date).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric', 
                  year: 'numeric' 
                })}
              </p>
              
              <p className="mt-2 text-gray-400 group-hover:text-orange-400 transition-colors font-medium">
                {event.ticket_price === "0" || event.ticket_price === "Free" 
                  ? "Free" 
                  : `${event.ticket_price}`}
              </p>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
</section>

      {/* ARTISTS SECTION */}
      <section className="px-10 py-16">
        <div
          className="p-10 rounded-3xl bg-[#0d0f1a]/60 backdrop-blur-xl
          border border-white/5 shadow-[0_0_40px_rgba(255,140,40,0.15)]
          relative before:absolute before:inset-0 before:rounded-3xl before:bg-orange-500/5 before:blur-xl before:-z-10"
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-3xl md:text-4xl font-bold text-orange-500 tracking-tight">
              ARTISTS
            </h2>
            <button
              onClick={() => router.push("/artists")}
              className="text-sm text-gray-400 hover:text-orange-400 transition cursor-pointer font-medium"
            >
              See All Artists →
            </button>
          </div>

          <p className="text-gray-300 text-base mb-10 italic">Featured talent from our community</p>

          {featuredArtists.length === 0 ? (
            <p className="text-center text-gray-400 py-10">No featured artists found.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {featuredArtists.map((artist) => (
                <div
                  key={artist.id}
                  onClick={() => router.push(`/artists/${artist.id}`)}
                  className="text-center transform transition-all duration-300
                  hover:scale-[1.03] hover:shadow-[0_0_40px_rgba(255,140,40,0.3)] rounded-3xl
                  cursor-pointer group relative"
                >
                  <div className="h-80 w-72 md:w-80 mx-auto mb-4 overflow-hidden rounded-xl relative">
                    <img
                      src={artist.profile_picture_url}
                      alt={artist.stage_name}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition"
                      onError={(e) => {
                        e.currentTarget.src = "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                      <span className="text-white text-sm font-medium bg-orange-500/80 px-3 py-1 rounded-lg">
                        View Profile
                      </span>
                    </div>
                  </div>
                  <p className="text-lg font-semibold text-white group-hover:text-orange-400 transition-colors">
                    {artist.stage_name}
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    {artist.genres?.slice(0, 2).join(" • ")} • {artist.city}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ORGANIZERS SECTION */}
      <section className="px-10 pb-20">
        <div
          className="p-10 rounded-3xl bg-[#0d0f1a]/60 backdrop-blur-xl
          border border-white/5 shadow-[0_0_40px_rgba(255,140,40,0.15)]
          relative before:absolute before:inset-0 before:rounded-3xl before:bg-orange-500/5 before:blur-xl before:-z-10"
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-3xl md:text-4xl font-bold text-orange-500 tracking-tight">
              ORGANIZERS
            </h2>
            <button
        onClick={() => router.push("/organizers")}
        className="text-sm text-gray-400 hover:text-orange-400 transition cursor-pointer font-medium"
        >
        See All Organizers →
        </button>
          </div>

          <p className="text-gray-300 text-base mb-10 italic">Meet the people behind the scenes</p>

          {featuredOrganizers.length === 0 ? (
            <p className="text-center text-gray-400 py-10">No featured organizers found.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {featuredOrganizers.map((organizer) => (
                <div
                  key={organizer.id}
                  onClick={() => router.push(`/organizers/${organizer.id}`)}
                  className="text-center transform transition-all duration-300
                  hover:scale-[1.03] hover:shadow-[0_0_40px_rgba(255,140,40,0.3)] rounded-3xl
                  cursor-pointer group relative"
                >
                  <div className="h-80 w-72 md:w-80 mx-auto mb-4 overflow-hidden rounded-xl relative">
                    <img
                      src={organizer.logo_url}
                      alt={organizer.organizer_name}
                      className="w-full h-full object-cover grayscale hover:grayscale-0 transition"
                      onError={(e) => {
                        e.currentTarget.src = "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                      <span className="text-white text-sm font-medium bg-orange-500/80 px-3 py-1 rounded-lg">
                        View Profile
                      </span>
                    </div>
                  </div>
                  <p className="text-lg font-semibold text-white group-hover:text-orange-400 transition-colors">
                    {organizer.organizer_name}
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    {organizer.city}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}