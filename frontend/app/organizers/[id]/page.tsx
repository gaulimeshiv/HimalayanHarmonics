"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { MapPin, Info, Calendar, Home } from "lucide-react";
import { Organizer, isVenueOwner, mapOrganizerPastEvent } from "@/app/types/organizer";

type ActiveTab = 'past' | 'events' | 'gallery';

export default function OrganizerProfilePage() {
  const [organizer, setOrganizer] = useState<Organizer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('events');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const params = useParams();
  const router = useRouter();
  const organizerId = params.id as string;

  // Helper to check if venue owner using imported function
  const venueOwner = organizer ? isVenueOwner(organizer) : false;

  useEffect(() => {
    if (organizerId) {
      fetchOrganizerDetails();
    }
  }, [organizerId]);

  const fetchOrganizerDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:8000/dashboard/organizers/${organizerId}`, {
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch organizer details`);
      }
      
      const data = await response.json();
      setOrganizer(data.organizer);
    } catch (err: any) {
      console.error("Error fetching organizer details:", err);
      setError("Failed to load organizer profile. The organizer may not exist or is not approved.");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get social media icon
  const getSocialIcon = (platform: string) => {
    const lowerPlatform = platform.toLowerCase();
    
    if (lowerPlatform.includes('instagram')) return <i className="fab fa-instagram"></i>;
    if (lowerPlatform.includes('youtube')) return <i className="fab fa-youtube"></i>;
    if (lowerPlatform.includes('facebook')) return <i className="fab fa-facebook-f"></i>;
    if (lowerPlatform.includes('twitter') || lowerPlatform.includes('x.com')) return <i className="fab fa-twitter"></i>;
    if (lowerPlatform.includes('tiktok')) return <i className="fab fa-tiktok"></i>;
    if (lowerPlatform.includes('website') || lowerPlatform.includes('web')) return <i className="fas fa-globe"></i>;
    if (lowerPlatform.includes('email')) return <i className="fas fa-envelope"></i>;
    
    return <i className="fas fa-link"></i>;
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  // Theme color style
  const themeStyle = (opacity: number = 1) => {
    return { color: organizer?.theme_color ? `${organizer.theme_color}` : '#F97316' };
  };

  const themeBorderStyle = (opacity: number = 0.3) => {
    return { borderColor: organizer?.theme_color ? `${organizer.theme_color}${Math.round(opacity * 100).toString(16).padStart(2, '0')}` : '#F973164D' };
  };

  const themeBgStyle = (opacity: number = 0.1) => {
    return { backgroundColor: organizer?.theme_color ? `${organizer.theme_color}${Math.round(opacity * 100).toString(16).padStart(2, '0')}` : '#F973161A' };
  };

  // Close modal when clicking outside
  const closeModal = () => {
    setSelectedImage(null);
  };

  // Handle escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Header />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: organizer?.theme_color || '#F97316' }}></div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !organizer) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Header />
        <div className="flex flex-col items-center justify-center h-64 px-4">
          <p className="text-red-400 text-lg mb-4 text-center">{error || "Organizer not found"}</p>
          <button
            onClick={() => router.push("/organizers")}
            className="px-4 py-2 font-abhaya rounded-lg transition-colors flex items-center gap-2 "
            style={{ backgroundColor: organizer?.theme_color || '#F97316' }}
          >
            <i className="fas fa-arrow-left"></i>
            Back to All Organizers
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  // Back button component
  const BackButton = () => (
    <div className="mb-8">
      <button
        onClick={() => router.push("/organizers")}
        className="flex items-center gap-2 text-gray-400 hover:text-orange-600 transition-colors group font-abhaya"
      >
        <i className="fas fa-arrow-left group-hover:-translate-x-1 transition-transform"></i>
        <span>Back to All Organizers</span>
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white">
      {/* HEADER */}
      <Header />

      {/* MAIN CONTENT */}
      <main className="px-4 md:px-10 py-10 max-w-7xl mx-auto">
        <BackButton />
        
        {/* ORGANIZER INTRO - Left Text / Right Logo */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-16 items-start mb-16">
          {/* LEFT — TEXT */}
          <div className="md:col-span-2">
            <h1 
              className="text-5xl md:text-7xl font-bold mb-6 tracking-tight"
              style={themeStyle()}
            >
              {organizer.organizer_name?.toUpperCase() || "ORGANIZER"}
            </h1>
            
            {/* Essential Info Grid */}
            <div className="grid grid-cols-3 gap-6 mb-8">
              {/* Email */}
              <div className="flex flex-col">
                <span className="text-gray-500 text-sm uppercase tracking-wider mb-1">Email</span>
                <span className="text-gray-300 text-base truncate">{organizer.email}</span>
              </div>
              
              {/* Based In */}
              <div className="flex flex-col">
                <span className="text-gray-500 text-sm uppercase tracking-wider mb-1">Based In</span>
                <span className="text-gray-300 text-base">{organizer.city || "Not specified"}</span>
              </div>
              
              {/* Organizer Type */}
              <div className="flex flex-col">
                <span className="text-gray-500 text-sm uppercase tracking-wider mb-1">Type</span>
                <span className="text-gray-300 text-base">
                  {venueOwner ? "Venue Owner / Organizer" : "Event Organizer"}
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="text-base md:text-lg text-gray-300 leading-relaxed max-w-2xl mb-8">
              {organizer.description || "No description provided."}
            </p>
          </div>

          {/* RIGHT — LOGO */}
          <div className="flex justify-center md:justify-end">
            <div className="relative">
              <img
                src={organizer.logo_url || "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png"}
                alt={organizer.organizer_name}
                className="w-56 h-56 object-cover rounded-full grayscale contrast-125"
                style={{ boxShadow: `0 20px 40px ${organizer.theme_color}20` }}
                onError={(e) => {
                  e.currentTarget.src = "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png";
                }}
              />
              {/* Theme color accent line */}
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-16 h-1" style={{ backgroundColor: organizer.theme_color || '#F97316' }}></div>
            </div>
          </div>
        </section>

        {/* VENUE DETAILS SECTION - Consolidated and beautified */}
        {venueOwner && (organizer.venue_name || organizer.venue_location || organizer.venue_logistics) && (
          <section className="mb-16">
            <div className="flex items-center gap-3 mb-6">
              <Home className="w-6 h-6" style={{ color: organizer.theme_color || '#F97316' }} />
              <h2 className="text-2xl font-bold tracking-tight" style={themeStyle()}>
                VENUE DETAILS
              </h2>
              <div className="flex-1 h-px bg-gradient-to-r" style={{ 
                backgroundImage: `linear-gradient(90deg, ${organizer.theme_color || '#F97316'} 0%, transparent 100%)` 
              }}></div>
            </div>

            <div 
              className="rounded-xl overflow-hidden border"
              style={{ borderColor: `${organizer.theme_color}20` || '#F9731620' }}
            >
              {/* Venue Header with Name and Location */}
              {(organizer.venue_name || organizer.venue_location) && (
                <div className="p-6" style={themeBgStyle(0.03)}>
                  {organizer.venue_name && (
                    <h3 className="text-2xl font-semibold text-white mb-3">
                      {organizer.venue_name}
                    </h3>
                  )}
                  
                  {organizer.venue_location && (
                    <div className="flex items-center gap-2 text-gray-300">
                      <MapPin className="w-4 h-4" style={{ color: organizer.theme_color || '#F97316' }} />
                      <span className="text-base">{organizer.venue_location}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Venue Logistics with nicer formatting */}
              {organizer.venue_logistics && (
                <div className="p-6 border-t" style={{ borderColor: `${organizer.theme_color}20` || '#F9731620' }}>
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 mt-1 flex-shrink-0" style={{ color: organizer.theme_color || '#F97316' }} />
                    <div className="prose prose-invert max-w-none">
                      <p className="text-gray-300 text-base leading-relaxed whitespace-pre-line">
                        {organizer.venue_logistics}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Decorative accent at bottom */}
              <div className="h-1 w-full" style={{ backgroundColor: organizer.theme_color || '#F97316' }}></div>
            </div>
          </section>
        )}

        {/* SOCIAL LINKS */}
        {organizer.social_links && organizer.social_links.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-1 h-6" style={{ backgroundColor: organizer.theme_color || '#F97316' }}></div>
              <span className="text-gray-300 text-base uppercase tracking-wider">Connect</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {organizer.social_links.map((link, index) => {
                const fixedUrl = link.url.startsWith('http://') || link.url.startsWith('https://') 
                  ? link.url 
                  : `https://${link.url}`;
                
                return (
                  <a
                    key={index}
                    href={fixedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 border border-gray-800 rounded hover:border-gray-600 transition-colors"
                  >
                    <span className="text-gray-400 text-lg">{getSocialIcon(link.platform)}</span>
                    <span className="text-sm text-gray-300">{link.platform}</span>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION TABS */}
        <div className="mb-8 border-b border-gray-800">
          <div className="flex gap-8">
            {[
              { id: 'events', label: 'Upcoming Events', count: organizer.organizer_upcoming_events?.length || 0 },
              { id: 'past', label: 'Past Events', count: organizer.past_events?.length || 0 },
              { id: 'gallery', label: 'Gallery', count: organizer.gallery_images?.length || 0 },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ActiveTab)}
                className={`pb-3 px-1 text-base font-medium transition-colors relative ${
                  activeTab === tab.id ? 'text-white' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className="ml-2 text-sm px-2 py-0.5 rounded-full" style={themeBgStyle(0.2)}>
                    {tab.count}
                  </span>
                )}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: organizer.theme_color || '#F97316' }}></div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* TAB CONTENT */}

       {/* UPCOMING EVENTS TAB */}
{activeTab === 'events' && (
  <section className="mb-16">
    {organizer.organizer_upcoming_events && organizer.organizer_upcoming_events.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-center">
        {organizer.organizer_upcoming_events.map((event) => (
          <div 
            key={event.id} 
            className="border border-gray-800 rounded-xl overflow-hidden hover:border-gray-700 transition-colors group relative transform transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(255,140,40,0.2)]"
          >
            {event.poster_url && (
              <div className="aspect-video overflow-hidden relative">
                <img
                  src={event.poster_url}
                  alt={event.event_title}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition duration-700"
                />
                {/* BOTTOM GRADIENT OVERLAY WITH GET TICKETS BUTTON */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/events/${event.id}`);
                    }}
                    className="text-white text-sm font-medium px-4 py-2 bg-orange-600 rounded-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 hover:bg-orange-700"
                  >
                    Get Tickets
                  </button>
                </div>
              </div>
            )}
            <div className="p-5">
              <h3 className="text-lg font-medium text-white mb-2 transition-colors group-hover:[color:var(--theme-color)]" 
                  style={{ '--theme-color': organizer?.theme_color || '#F97316' } as React.CSSProperties}>
                {event.event_title}
              </h3>
              <p className="text-sm text-gray-400 mb-2">{formatDate(event.event_date)}</p>
              <p className="text-sm text-gray-500">{event.venue}, {event.city}</p>
              {event.genre && (
                <p className="text-sm text-gray-500 mt-2">Genre: {event.genre}</p>
              )}
              {event.artist_name && (
                <p className="text-sm text-gray-500">Artist: {event.artist_name}</p>
              )}
              {event.ticket_price && (
                <p className="text-base mt-3 font-medium" style={themeStyle()}>{event.ticket_price}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    ) : (
      <p className="text-center text-gray-500 text-lg py-12">No upcoming events</p>
    )}
  </section>
)}

        {/* PAST EVENTS TAB - Catalog Style with mapping helper */}
        {activeTab === 'past' && (
          <section className="mb-16">
            {organizer.past_events && organizer.past_events.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 md:gap-8 text-center">
                {organizer.past_events.map((rawEvent, index) => {
                  const event = mapOrganizerPastEvent(rawEvent);
                  return (
                    <div key={index} className="group cursor-pointer">
                      <div className="aspect-square rounded-xl overflow-hidden mb-3 bg-gray-900 border border-gray-800 group-hover:scale-[1.02] transition-all duration-300">
                        {event.photo_url ? (
                          <img
                            src={event.photo_url}
                            alt={event.event_title || "Event"}
                            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition duration-700"
                            onError={(e) => {
                              e.currentTarget.src = "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png";
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-800">
                            <i className="fas fa-calendar text-gray-600 text-3xl"></i>
                          </div>
                        )}
                      </div>
                      <p className="text-base text-gray-300 truncate group-hover:text-white transition-colors">
                        {event.event_title || "Untitled Event"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {event.city && `${event.city}`}
                        {(event.month || event.year) && (
                          <> • {event.month && `${event.month} `}{event.year || ''}</>
                        )}
                      </p>
                      {event.genre && (
                        <p className="text-xs text-gray-500 mt-1 truncate">{event.genre}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 border border-dashed border-gray-800 rounded-lg">
                <p className="text-gray-500">No past events</p>
                <p className="text-sm text-gray-600 mt-2">Past events will appear here when events are completed</p>
              </div>
            )}
          </section>
        )}

        {/* GALLERY TAB */}
        {activeTab === 'gallery' && (
          <section className="mb-16">
            {organizer.gallery_images && organizer.gallery_images.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {organizer.gallery_images.map((image, index) => (
                  <div 
                    key={index} 
                    className="group cursor-pointer"
                    onClick={() => setSelectedImage(image.url)}
                  >
                    <div className="aspect-square rounded-lg overflow-hidden border border-gray-800 group-hover:border-orange-500/50 transition-all duration-300 group-hover:scale-[1.02]">
                      <img
                        src={image.url}
                        alt={`Gallery ${index + 1}`}
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition duration-700"
                        onError={(e) => {
                          e.currentTarget.src = "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png";
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 text-lg py-12">No gallery images</p>
            )}
          </section>
        )}
      </main>

      {/* FOOTER */}
      <Footer />

      {/* GALLERY MODAL */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl"
          onClick={closeModal}
        >
          <div className="relative max-w-5xl max-h-[90vh] w-full h-full flex items-center justify-center">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-colors"
            >
              <i className="fas fa-times text-xl"></i>
            </button>
            <img
              src={selectedImage}
              alt="Gallery full view"
              className="max-w-full max-h-full object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
}