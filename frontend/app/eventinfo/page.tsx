"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { Calendar, MapPin, Clock, Users, Ticket, Music } from "lucide-react";

interface Event {
  id: string;
  eventTitle: string;
  artistName: string;
  city: string;
  venue: string;
  genre: string;
  month: string;
  year: string;
  ticketPrice: string;
  description?: string;
  posterUrl: string;
  galleryImages?: Array<{ url: string }>;
  performingArtists?: Array<{
    name: string;
    role: string;
    profilePicture?: string;
  }>;
  organizer?: {
    id: string;
    organizerName: string;
    logo?: string;
  };
}

export default function EventDetailsPage() {
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;

  useEffect(() => {
    if (eventId) {
      fetchEventDetails();
    }
  }, [eventId]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:8000/api/events/${eventId}`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch event details");
      }
      
      const data = await response.json();
      setEvent(data.event);
    } catch (err: any) {
      console.error("Error fetching event details:", err);
      setError("Failed to load event. The event may not exist or is not approved.");
    } finally {
      setLoading(false);
    }
  };

  // Get theme color based on genre
  const getThemeColor = () => {
    if (!event) return "#F97316";
    
    const genre = event.genre.toLowerCase();
    if (genre.includes("hip-hop") || genre.includes("rap")) return "#FFD700";
    if (genre.includes("rock") || genre.includes("metal")) return "#D40000";
    if (genre.includes("electronic") || genre.includes("dance")) return "#00E5FF";
    if (genre.includes("jazz") || genre.includes("blues")) return "#D6C7A1";
    if (genre.includes("classical") || genre.includes("folk")) return "#CBD5E1";
    
    return "#F97316"; // Default orange
  };

  // Format date from month/year
  const formatEventDate = () => {
    if (!event) return "";
    return `${event.month} ${event.year}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Header />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Header />
        <div className="flex flex-col items-center justify-center h-64 px-4">
          <p className="text-red-400 text-lg mb-4 text-center">{error || "Event not found"}</p>
          <button
            onClick={() => router.push("/events")}
            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors flex items-center gap-2"
          >
            <Calendar size={18} />
            Browse Events
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const themeColor = getThemeColor();

  return (
    <div className="min-h-screen bg-black text-white">
      <Header />

      {/* Hero Section with Event Poster */}
      <div className="relative h-[70vh] w-full">
        {event.posterUrl ? (
          <Image
            src={event.posterUrl}
            alt={event.eventTitle}
            fill
            className="object-cover"
            priority
            onError={(e) => {
              e.currentTarget.src = "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png";
            }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
            <Music size={80} className="text-gray-700" />
          </div>
        )}
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
        
        {/* Event Title & Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-3 mb-3">
              <span 
                className="px-3 py-1 rounded-full text-xs font-medium"
                style={{ 
                  backgroundColor: `${themeColor}20`,
                  color: themeColor,
                  border: `1px solid ${themeColor}40`
                }}
              >
                {event.genre}
              </span>
              <span className="text-gray-400 text-sm">{event.city}</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
              {event.eventTitle}
            </h1>
            
            <div className="flex flex-wrap gap-6 text-gray-300">
              <div className="flex items-center gap-2">
                <Calendar size={18} className="text-gray-400" />
                <span>{formatEventDate()}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={18} className="text-gray-400" />
                <span>{event.venue}, {event.city}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users size={18} className="text-gray-400" />
                <span>{event.artistName}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 md:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Left Column - Event Details */}
          <div className="lg:col-span-2 space-y-10">
            
            {/* About Section */}
            <section>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <div className="w-1 h-6 rounded-full" style={{ backgroundColor: themeColor }} />
                About the Event
              </h2>
              <div className="bg-gray-900/30 p-6 rounded-xl border border-gray-800">
                <p className="text-gray-300 leading-relaxed">
                  {event.description || `Join us for an incredible night with ${event.artistName} at ${event.venue}. This ${event.genre.toLowerCase()} event promises to be an unforgettable experience.`}
                </p>
              </div>
            </section>

            {/* Performing Artists Section */}
            <section>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <div className="w-1 h-6 rounded-full" style={{ backgroundColor: themeColor }} />
                Performing Artists
              </h2>
              
              <div className="bg-gray-900/30 p-6 rounded-xl border border-gray-800">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center overflow-hidden">
                    {event.organizer?.logo ? (
                      <img 
                        src={event.organizer.logo} 
                        alt={event.artistName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Users size={28} className="text-gray-500" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">{event.artistName}</h3>
                    <p className="text-gray-400">{event.genre}</p>
                  </div>
                </div>

                {event.performingArtists && event.performingArtists.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-gray-800">
                    <h4 className="text-sm uppercase tracking-wider text-gray-400 mb-4">Lineup</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {event.performingArtists.map((artist, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center overflow-hidden">
                            {artist.profilePicture ? (
                              <img src={artist.profilePicture} alt={artist.name} className="w-full h-full object-cover" />
                            ) : (
                              <Users size={14} className="text-gray-500" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{artist.name}</p>
                            <p className="text-xs text-gray-500">{artist.role}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Venue Details */}
            <section>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <div className="w-1 h-6 rounded-full" style={{ backgroundColor: themeColor }} />
                Venue Information
              </h2>
              <div className="bg-gray-900/30 p-6 rounded-xl border border-gray-800">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin size={18} className="text-gray-400 mt-1" />
                    <div>
                      <p className="font-medium">{event.venue}</p>
                      <p className="text-sm text-gray-400">{event.city}</p>
                    </div>
                  </div>
                  {event.organizer && (
                    <div className="flex items-center gap-3 pt-3 border-t border-gray-800">
                      <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center overflow-hidden">
                        {event.organizer.logo ? (
                          <img src={event.organizer.logo} alt={event.organizer.organizerName} className="w-full h-full object-cover" />
                        ) : (
                          <Users size={14} className="text-gray-500" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Presented by</p>
                        <p className="text-sm font-medium">{event.organizer.organizerName}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Gallery - if available */}
            {event.galleryImages && event.galleryImages.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <div className="w-1 h-6 rounded-full" style={{ backgroundColor: themeColor }} />
                  Gallery
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {event.galleryImages.slice(0, 6).map((image, idx) => (
                    <div key={idx} className="aspect-square rounded-lg overflow-hidden border border-gray-800">
                      <img 
                        src={image.url} 
                        alt={`Event gallery ${idx + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.currentTarget.src = "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png";
                        }}
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column - Ticket Box */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <div 
                className="bg-gray-900/50 rounded-2xl border overflow-hidden"
                style={{ borderColor: `${themeColor}30` }}
              >
                {/* Ticket Header */}
                <div 
                  className="p-5 border-b border-gray-800"
                  style={{ background: `linear-gradient(145deg, ${themeColor}15, transparent)` }}
                >
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <Ticket size={20} style={{ color: themeColor }} />
                    Tickets
                  </h3>
                </div>

                {/* Ticket Info */}
                <div className="p-6 space-y-6">
                  <div className="flex justify-between items-center pb-4 border-b border-gray-800">
                    <div>
                      <p className="text-sm text-gray-400">General Admission</p>
                      <p className="text-xs text-gray-500 mt-1">{event.artistName}</p>
                    </div>
                    <div className="text-right">
                      <p 
                        className="text-2xl font-bold"
                        style={{ color: themeColor }}
                      >
                        {event.ticketPrice || "Free"}
                      </p>
                      {event.ticketPrice && !event.ticketPrice.toLowerCase().includes('free') && (
                        <p className="text-xs text-gray-500">incl. fees</p>
                      )}
                    </div>
                  </div>

                  {/* Event Date/Time Summary */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Calendar size={14} />
                      <span>{formatEventDate()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400">
                      <Clock size={14} />
                      <span>Doors open at 7:00 PM</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400">
                      <MapPin size={14} />
                      <span className="truncate">{event.venue}</span>
                    </div>
                  </div>

                  {/* Buy Button */}
                  <button 
                    className="w-full py-4 rounded-xl font-bold text-lg transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                    style={{ 
                      backgroundColor: themeColor,
                      boxShadow: `0 0 30px ${themeColor}60`
                    }}
                    onClick={() => {
                      console.log("Ticket purchase clicked for event:", event.id);
                      // Will be replaced with actual ticket purchase flow
                    }}
                  >
                    <Ticket size={20} />
                    Get Tickets
                  </button>

                  <p className="text-xs text-center text-gray-500">
                    Secure checkout powered by Himalayan Harmonics
                  </p>
                </div>
              </div>

              {/* Back to Events Button */}
              <button
                onClick={() => router.push("/events")}
                className="w-full mt-4 py-3 rounded-xl border border-gray-800 hover:border-gray-600 text-gray-400 hover:text-white transition-colors flex items-center justify-center gap-2"
              >
                <Calendar size={16} />
                Browse All Events
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}