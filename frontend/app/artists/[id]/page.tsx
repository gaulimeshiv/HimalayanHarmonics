"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { Artist, ActiveTab } from "@/app/types/artist";

export default function ArtistProfilePage() {
  const [artist, setArtist] = useState<Artist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const params = useParams();
  const router = useRouter();
  const artistId = params.id as string;

  useEffect(() => {
    if (artistId) {
      fetchArtistDetails();
    }
  }, [artistId]);

  const fetchArtistDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:8000/dashboard/artists/${artistId}`, {
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch artist details`);
      }
      
      const data = await response.json();
      setArtist(data.artist);
    } catch (err: any) {
      console.error("Error fetching artist details:", err);
      setError("Failed to load artist profile. The artist may not exist or is not approved.");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get social media icon
  const getSocialIcon = (platform: string) => {
    const lowerPlatform = platform.toLowerCase();
    
    if (lowerPlatform.includes('instagram')) return <i className="fab fa-instagram"></i>;
    if (lowerPlatform.includes('youtube')) return <i className="fab fa-youtube"></i>;
    if (lowerPlatform.includes('spotify')) return <i className="fab fa-spotify"></i>;
    if (lowerPlatform.includes('soundcloud')) return <i className="fab fa-soundcloud"></i>;
    if (lowerPlatform.includes('facebook')) return <i className="fab fa-facebook-f"></i>;
    if (lowerPlatform.includes('twitter') || lowerPlatform.includes('x.com')) return <i className="fab fa-twitter"></i>;
    if (lowerPlatform.includes('tiktok')) return <i className="fab fa-tiktok"></i>;
    if (lowerPlatform.includes('apple') || lowerPlatform.includes('itunes')) return <i className="fab fa-apple"></i>;
    if (lowerPlatform.includes('bandcamp')) return <i className="fab fa-bandcamp"></i>;
    if (lowerPlatform.includes('deezer')) return <i className="fab fa-deezer"></i>;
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
    return { color: artist?.theme_color ? `${artist.theme_color}` : '#F97316' };
  };

  const themeBorderStyle = (opacity: number = 0.3) => {
    return { borderColor: artist?.theme_color ? `${artist.theme_color}${Math.round(opacity * 100).toString(16).padStart(2, '0')}` : '#F973164D' };
  };

  const themeBgStyle = (opacity: number = 0.1) => {
    return { backgroundColor: artist?.theme_color ? `${artist.theme_color}${Math.round(opacity * 100).toString(16).padStart(2, '0')}` : '#F973161A' };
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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: artist?.theme_color || '#F97316' }}></div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !artist) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Header />
        <div className="flex flex-col items-center justify-center h-64 px-4">
          <p className="text-red-400 text-lg mb-4 text-center">{error || "Artist not found"}</p>
          <button
            onClick={() => router.push("/artists")}
            className="px-4 py-2 font-abhaya rounded-lg transition-colors flex items-center gap-2 "
            style={{ backgroundColor: artist?.theme_color || '#F97316' }}
          >
            <i className="fas fa-arrow-left"></i>
            Back to All Artists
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
        onClick={() => router.push("/artists")}
        className="flex items-center gap-2 text-gray-400 hover:text-orange-600 transition-colors group font-abhaya"
      >
        <i className="fas fa-arrow-left group-hover:-translate-x-1 transition-transform"></i>
        <span>Back to All Artists</span>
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
        
        {/* ARTIST INTRO - Left Text / Right Image */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-16 items-start mb-16">
          {/* LEFT — TEXT */}
          <div className="md:col-span-2">
            <h1 
              className="text-5xl md:text-7xl font-bold mb-6 tracking-tight"
              style={themeStyle()}
            >
              {artist.stage_name?.toUpperCase() || "ARTIST"}
            </h1>
            
            {/* Essential Info Grid */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              {/* Artist Type */}
              <div className="flex flex-col">
                <span className="text-gray-500 text-sm uppercase tracking-wider mb-1">Type</span>
                <span className="text-gray-300 text-base">
                  {artist.artist_type === "solo" ? "Solo Artist" : artist.artist_type === "band" ? "Band" : artist.artist_type}
                </span>
              </div>
              
              {/* Email */}
              <div className="flex flex-col">
                <span className="text-gray-500 text-sm uppercase tracking-wider mb-1">Email</span>
                <span className="text-gray-300 text-base truncate">{artist.email}</span>
              </div>
              
              {/* Based In */}
              <div className="flex flex-col">
                <span className="text-gray-500 text-sm uppercase tracking-wider mb-1">Based In</span>
                <span className="text-gray-300 text-base">{artist.city || "Not specified"}</span>
              </div>
              
              {/* Genres */}
              <div className="flex flex-col">
                <span className="text-gray-500 text-sm uppercase tracking-wider mb-1">Genres</span>
                <div className="flex flex-wrap gap-2">
                  {artist.genres?.map((genre, idx) => (
                    <span key={idx} className="text-gray-300 text-base">
                      {genre}{idx < artist.genres.length - 1 ? ',' : ''}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Description */}
            <p className="text-base md:text-lg text-gray-300 leading-relaxed max-w-2xl mb-8">
              {artist.description || "No description provided."}
            </p>

            {/* Booking & Collaboration Status */}
            <div className="flex flex-wrap gap-6 mb-6">
              {/* Open for Bookings */}
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${artist.open_for_bookings === "yes" ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm text-gray-400">
                  Bookings: <span className={artist.open_for_bookings === "yes" ? 'text-green-400' : 'text-red-400'}>
                    {artist.open_for_bookings === "yes" ? "Open" : "Closed"}
                  </span>
                </span>
              </div>

              {/* Open to Collaborations */}
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${
                  artist.open_to_collabs === "yes" ? 'bg-green-500' : 
                  artist.open_to_collabs === "maybe" ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
                <span className="text-sm text-gray-400">
                  Collabs: <span className={
                    artist.open_to_collabs === "yes" ? 'text-green-400' : 
                    artist.open_to_collabs === "maybe" ? 'text-yellow-400' : 'text-red-400'
                  }>
                    {artist.open_to_collabs === "yes" ? "Open" :
                     artist.open_to_collabs === "maybe" ? "Maybe" : "Closed"}
                  </span>
                </span>
              </div>
            </div>

            {/* Band Members (if band) */}
            {artist.artist_type === "band" && artist.band_members && artist.band_members.length > 0 && (
              <div className="mt-6">
                <span className="text-gray-500 text-sm uppercase tracking-wider block mb-3">Band Members</span>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {artist.band_members.map((member, index) => (
                    <div key={index} className="flex flex-col bg-gray-900/50 p-3 rounded-lg border border-gray-800">
                      <span className="text-base text-gray-200">{member.name}</span>
                      <span className="text-xs text-gray-500">{member.role}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Availability & Set Length (Optional) */}
            {(artist.availability || artist.set_length) && (
              <div className="flex gap-6 mt-6 pt-6 border-t border-gray-800">
                {artist.availability && (
                  <div>
                    <span className="text-gray-500 text-xs uppercase tracking-wider block">Availability</span>
                    <span className="text-base text-gray-300">{artist.availability}</span>
                  </div>
                )}
                {artist.set_length && (
                  <div>
                    <span className="text-gray-500 text-xs uppercase tracking-wider block">Set Length</span>
                    <span className="text-base text-gray-300">{artist.set_length}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT — PORTRAIT */}
          <div className="flex justify-center md:justify-end">
            <div className="relative">
              <img
                src={artist.profile_picture_url || "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png"}
                alt={artist.stage_name}
                className="w-56 h-72 object-cover rounded grayscale contrast-125"
                style={{ boxShadow: `0 20px 40px ${artist.theme_color}20` }}
                onError={(e) => {
                  e.currentTarget.src = "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png";
                }}
              />
              {/* Theme color accent line */}
              <div className="absolute -bottom-2 left-0 w-16 h-1" style={{ backgroundColor: artist.theme_color || '#F97316' }}></div>
            </div>
          </div>
        </section>

        {/* SOCIAL LINKS */}
        {artist.social_links && artist.social_links.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-1 h-6" style={{ backgroundColor: artist.theme_color || '#F97316' }}></div>
              <span className="text-gray-300 text-base uppercase tracking-wider">Connect</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {artist.social_links.map((link, index) => {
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
              { id: 'catalog', label: 'Artist Catalog', count: artist.artist_catalog?.length || 0 },
              { id: 'events', label: 'Upcoming Events', count: artist.artist_upcoming_events?.length || 0 },
              { id: 'past', label: 'Past Performances', count: artist.past_performances?.length || 0 },
              { id: 'gallery', label: 'Gallery', count: artist.gallery_images?.length || 0 },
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
                  <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: artist.theme_color || '#F97316' }}></div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* TAB CONTENT */}

        {/* catalog TAB - Artist Catalog */}
        {activeTab === 'catalog' && (
          <section className="mb-16">
            {artist.artist_catalog && artist.artist_catalog.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 md:gap-8 text-center">
                {artist.artist_catalog.map((project, index) => {
                  const hasValidLink = project.youtubeLink && (project.youtubeLink.startsWith('http://') || project.youtubeLink.startsWith('https://'));
                  
                  return (
                    <div key={index} className="group cursor-pointer">
                      <div className="aspect-square rounded-xl overflow-hidden mb-3 bg-gray-900 border border-gray-800 group-hover:scale-[1.02] transition-all duration-300 relative">
                        {project.coverArt ? (
                          <img
                            src={project.coverArt}
                            alt={project.projectName || "Project"}
                            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition duration-700"
                            onError={(e) => {
                              e.currentTarget.src = "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png";
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-800">
                            <i className="fas fa-music text-gray-600 text-3xl"></i>
                          </div>
                        )}
                        {hasValidLink && (
                          <a
                            href={project.youtubeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute top-2 right-2 w-8 h-8 bg-black/70 hover:bg-black rounded-full flex items-center justify-center transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <i className="fas fa-external-link-alt text-xs"></i>
                          </a>
                        )}
                      </div>
                      <p className="text-base text-gray-300 truncate group-hover:text-white transition-colors">
                        {project.projectName || "Untitled Project"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {project.projectType || "Release"} • {project.releaseYear || "N/A"}
                      </p>
                      {project.youtubeLink && !hasValidLink && (
                        <p className="text-xs text-gray-600 truncate mt-1">{project.youtubeLink}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-gray-500 text-lg py-12">No catalog items available</p>
            )}
          </section>
        )}

       {/* UPCOMING EVENTS TAB - Bottom Overlay Version */}
{activeTab === 'events' && (
  <section className="mb-16">
    {artist.artist_upcoming_events && artist.artist_upcoming_events.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-center">
        {artist.artist_upcoming_events.map((event) => (
          <div 
            key={event.id} 
            className="border border-gray-800 rounded-xl overflow-hidden hover:border-gray-700 group relative transform transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(255,140,40,0.2)]"
          >
            {event.poster_url && (
              <div className="aspect-video overflow-hidden relative">
                <img
                  src={event.poster_url}
                  alt={event.event_title}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition duration-700"
                />
                {/* BOTTOM GRADIENT OVERLAY WITH BOOK NOW BUTTON */}
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // Prevent triggering the parent div's onClick if any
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
              <h3 className="text-lg font-medium text-white mb-2 group-hover:text-orange-400 transition-colors">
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
       {/* PAST PERFORMANCES TAB - Catalog Style */}
{activeTab === 'past' && (
  <section className="mb-16">
    {artist.past_performances && artist.past_performances.length > 0 ? (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 md:gap-8 text-center">
        {artist.past_performances.map((perf, index) => (
          <div key={index} className="group cursor-pointer">
            <div className="aspect-square rounded-xl overflow-hidden mb-3 bg-gray-900 border border-gray-800 group-hover:scale-[1.02] transition-all duration-300">
              {perf.photo ? (
                <img
                  src={perf.photo}
                  alt={perf.artistName || artist.stage_name}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition duration-700"
                  onError={(e) => {
                    e.currentTarget.src = "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png";
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-800">
                  <i className="fas fa-music text-gray-600 text-3xl"></i>
                </div>
              )}
            </div>
            <p className="text-base text-gray-300 truncate group-hover:text-white transition-colors">
              {perf.artistName || artist.stage_name}
            </p>
            <p className="text-sm text-gray-500">
              {perf.city && `${perf.city}`}
              {(perf.month || perf.year) && (
                <> • {perf.month && `${perf.month} `}{perf.year || ''}</>
              )}
            </p>
            {perf.genre && (
              <p className="text-xs text-gray-500 mt-1 truncate">{perf.genre}</p>
            )}
          </div>
        ))}
      </div>
    ) : (
      <p className="text-center text-gray-500 text-lg py-12">No past performances</p>
    )}
  </section>
)}
        {/* GALLERY TAB - With click to open modal */}
        {activeTab === 'gallery' && (
          <section className="mb-16">
            {artist.gallery_images && artist.gallery_images.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {artist.gallery_images.map((image, index) => (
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