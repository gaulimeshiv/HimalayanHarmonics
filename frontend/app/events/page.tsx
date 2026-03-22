"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Filter, X } from "lucide-react";
import Footer from "@/app/components/Footer";
import Header from "@/app/components/Header";

interface Event {
  id: string;
  event_title: string;
  poster_url: string;
  event_date: string;
  venue: string;
  city: string;
  genre: string;
  artist_name?: string;
  ticket_price?: string;
  event_type?: string;
}

interface FilterOptions {
  genres: string[];
  cities: string[];
}

type PriceFilter = "all" | "free" | "under300" | "above300";

export default function SeeAllEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({ genres: [], cities: [] });
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [selectedPriceFilter, setSelectedPriceFilter] = useState<PriceFilter>("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchAllEvents();
  }, []);

  useEffect(() => {
    // Apply filters and search
    let filtered = events;

    // Apply search term
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(event =>
        event.event_title.toLowerCase().includes(term) ||
        event.artist_name?.toLowerCase().includes(term)
      );
    }

    // Apply genre filters
    if (selectedGenres.length > 0) {
      filtered = filtered.filter(event =>
        selectedGenres.includes(event.genre)
      );
    }

    // Apply city filters
    if (selectedCities.length > 0) {
      filtered = filtered.filter(event =>
        selectedCities.includes(event.city)
      );
    }

    // Apply price filter
    if (selectedPriceFilter !== "all") {
      filtered = filtered.filter(event => {
        const price = event.ticket_price;
        
        // Handle free events
        if (selectedPriceFilter === "free") {
          return price === "0" || price === "Free" || price?.toLowerCase() === "free";
        }
        
        // Convert price to number for comparison
        const numericPrice = price ? parseFloat(price.replace(/[^0-9.-]+/g, '')) : NaN;
        
        if (isNaN(numericPrice)) return false;
        
        if (selectedPriceFilter === "under300") {
          return numericPrice < 300;
        }
        if (selectedPriceFilter === "above300") {
          return numericPrice >= 300;
        }
        return true;
      });
    }

    setFilteredEvents(filtered);
  }, [searchTerm, selectedGenres, selectedCities, selectedPriceFilter, events]);

  const fetchAllEvents = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:8000/dashboard/events/upcoming", {
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch events: ${response.statusText}`);
      }
      
      const data = await response.json();
      const allEvents = data.events || [];
      setEvents(allEvents);
      setFilteredEvents(allEvents);

      // Extract unique genres and cities for filters
      const uniqueGenres = new Set<string>();
      const uniqueCities = new Set<string>();

      allEvents.forEach((event: Event) => {
        if (event.city) uniqueCities.add(event.city);
        if (event.genre) uniqueGenres.add(event.genre);
      });

      setFilterOptions({
        genres: Array.from(uniqueGenres).sort(),
        cities: Array.from(uniqueCities).sort(),
      });
    } catch (err: any) {
      console.error("Error fetching events:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleGenre = (genre: string) => {
    setSelectedGenres(prev =>
      prev.includes(genre)
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };

  const toggleCity = (city: string) => {
    setSelectedCities(prev =>
      prev.includes(city)
        ? prev.filter(c => c !== city)
        : [...prev, city]
    );
  };

  const setPriceFilter = (filter: PriceFilter) => {
    setSelectedPriceFilter(filter);
  };

  const clearAllFilters = () => {
    setSelectedGenres([]);
    setSelectedCities([]);
    setSelectedPriceFilter("all");
    setSearchTerm("");
  };

  const formatTicketPrice = (price: string | undefined): string => {
    if (!price) return "Price N/A";
    if (price === "0" || price.toLowerCase() === "free") return "Free";
    
    // Check if it already has ₹ or Rs. prefix
    if (price.includes('₹') || price.includes('Rs.') || price.includes('Rs')) {
      return price;
    }
    
    return `Rs. ${price}`;
  };

  const totalFilters = selectedGenres.length + selectedCities.length + (selectedPriceFilter !== "all" ? 1 : 0);

  return (
    <div className="bg-black text-white min-h-screen flex flex-col">
      {/* HEADER */}
      <Header />

      {/* Main Content */}
      <main className="flex-1 px-4 md:px-10 py-8">
        <div className="mb-8">
          <button
            onClick={() => router.push("/dashboard")}
            className="flex items-center gap-2 text-gray-400 hover:text-orange-600 transition-colors group text-base font-abhaya"
          >
            <i className="fas fa-arrow-left group-hover:-translate-x-1 transition-transform"></i>
            <span>Back to Dashboard</span>
          </button>
        </div>

        {/* Page Header - Centered */}
        <div className="text-center mb-10">
          <h1 className="text-5xl md:text-7xl font-bold mb-4 text-orange-500 tracking-tight font-abhaya">
            ALL EVENTS
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto font-abhaya">
            Discover upcoming live music events from the Himalayan region
          </p>
        </div>

        {/* Search and Filter Bar - Increased width */}
        <div className="mb-10 md:mb-12 max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search Bar */}
            <div className="relative flex-grow">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search events by title or artist..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-gray-900 border border-gray-800 rounded-lg 
                         focus:outline-none focus:border-orange-500 text-white placeholder-gray-500 text-base font-abhaya"
              />
            </div>

            {/* Filter Button */}
            <div className="relative sm:w-36">
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="w-full flex items-center justify-center gap-2 px-4 py-4 bg-gray-900 border border-gray-800 rounded-lg 
                         hover:border-orange-500/50 transition-colors font-abhaya"
              >
                <Filter size={18} className="text-gray-400" />
                <span className="text-base font-medium text-gray-200">Filters</span>
                {totalFilters > 0 && (
                  <span className="bg-orange-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {totalFilters}
                  </span>
                )}
              </button>

            
            {/* Filter Dropdown - Fixed height with scroll */}
            {isFilterOpen && (
            <div className="absolute right-0 mt-2 w-96 bg-gray-900 border border-gray-800 rounded-lg shadow-xl z-50">
                <div className="p-6">
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-lg font-bold text-orange-500">Filter Events</h3>
                    {totalFilters > 0 && (
                    <button
                        onClick={clearAllFilters}
                        className="text-sm font-medium bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-600 transition-colors font-abhaya"
                    >
                        Clear all
                    </button>
                    )}
                </div>

                {/* Scrollable content - fixed height */}
                <div className="h-50 overflow-y-auto pr-1">
                    <div className="flex flex-col items-center space-y-6">
                    {/* Price Filter */}
                    <div className="w-full">
                        <h4 className="text-base font-bold text-gray-300 mb-3 text-center">PRICE</h4>
                        <div className="flex flex-wrap gap-2 justify-center">
                        <button
                            onClick={() => setPriceFilter("all")}
                            className={`px-4 py-2.5 text-sm font-medium rounded-full transition-colors font-abhaya ${
                            selectedPriceFilter === "all"
                                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                                : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                            }`}
                        >
                            All Prices
                        </button>
                        <button
                            onClick={() => setPriceFilter("free")}
                            className={`px-4 py-2.5 text-sm font-medium rounded-full transition-colors font-abhaya ${
                            selectedPriceFilter === "free"
                                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                                : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                            }`}
                        >
                            Free
                        </button>
                        <button
                            onClick={() => setPriceFilter("under300")}
                            className={`px-4 py-2.5 text-sm font-medium rounded-full transition-colors font-abhaya ${
                            selectedPriceFilter === "under300"
                                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                                : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                            }`}
                        >
                            Under ₹300
                        </button>
                        <button
                            onClick={() => setPriceFilter("above300")}
                            className={`px-4 py-2.5 text-sm font-medium rounded-full transition-colors font-abhaya ${
                            selectedPriceFilter === "above300"
                                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                                : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                            }`}
                        >
                            ₹300 & Above
                        </button>
                        </div>
                    </div>

                    {/* Genres Filter */}
                    {filterOptions.genres.length > 0 && (
                        <div className="w-full">
                        <h4 className="text-base font-bold text-gray-300 mb-3 text-center">GENRES</h4>
                        <div className="flex flex-wrap gap-2 justify-center">
                            {filterOptions.genres.map(genre => (
                            <button
                                key={genre}
                                onClick={() => toggleGenre(genre)}
                                className={`px-4 py-2.5 text-sm font-medium rounded-full transition-colors font-abhaya ${
                                selectedGenres.includes(genre)
                                    ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                                }`}
                            >
                                {genre}
                            </button>
                            ))}
                        </div>
                        </div>
                    )}

                    {/* Cities Filter */}
                    {filterOptions.cities.length > 0 && (
                        <div className="w-full">
                        <h4 className="text-base font-bold text-gray-300 mb-3 text-center">CITIES</h4>
                        <div className="flex flex-wrap gap-2 justify-center">
                            {filterOptions.cities.map(city => (
                            <button
                                key={city}
                                onClick={() => toggleCity(city)}
                                className={`px-4 py-2.5 text-sm font-medium rounded-full transition-colors font-abhaya ${
                                selectedCities.includes(city)
                                    ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                                }`}
                            >
                                {city}
                            </button>
                            ))}
                        </div>
                        </div>
                    )}
                    </div>
                </div>
                </div>
            </div>
            )}
            </div>
          </div>

          {/* Active Filters */}
          {totalFilters > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <span className="text-sm text-gray-500 font-abhaya">Active:</span>
              
              {/* Price filter chip */}
              {selectedPriceFilter !== "all" && (
                <span
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-500/20 text-orange-300 text-sm font-medium rounded-full font-abhaya"
                >
                  {selectedPriceFilter === "free" && "Free"}
                  {selectedPriceFilter === "under300" && "Under ₹300"}
                  {selectedPriceFilter === "above300" && "₹300 & Above"}
                  <button onClick={() => setPriceFilter("all")} className="hover:text-white ml-1">
                    <X size={14} />
                  </button>
                </span>
              )}
              
              {selectedGenres.map(genre => (
                <span
                  key={genre}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-500/20 text-orange-300 text-sm font-medium rounded-full font-abhaya"
                >
                  {genre}
                  <button onClick={() => toggleGenre(genre)} className="hover:text-white ml-1">
                    <X size={14} />
                  </button>
                </span>
              ))}
              
              {selectedCities.map(city => (
                <span
                  key={city}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-500/20 text-orange-300 text-sm font-medium rounded-full font-abhaya"
                >
                  {city}
                  <button onClick={() => toggleCity(city)} className="hover:text-white ml-1">
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Results Count */}
          <div className="mt-4 text-base text-gray-400 font-abhaya">
            {filteredEvents.length === 0 ? (
              <span>No events found</span>
            ) : (
              <span>
                Found <span className="text-orange-400 font-semibold">{filteredEvents.length}</span> event{filteredEvents.length !== 1 ? 's' : ''}
                {totalFilters > 0 && ' with selected filters'}
              </span>
            )}
          </div>
        </div>

        {/* Events Grid - Increased card sizes */}
        <div className="pb-8 max-w-7xl mx-auto">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-orange-500"></div>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-gray-400 mb-4">
                {searchTerm || totalFilters > 0 ? (
                  <>
                    <p className="text-xl mb-3 font-abhaya">No events match your criteria</p>
                    <p className="text-base font-abhaya">Try adjusting your filters or search term</p>
                    <button
                      onClick={clearAllFilters}
                      className="mt-6 px-6 py-3 text-base font-medium bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors font-abhaya"
                    >
                      Clear all filters
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-xl mb-3 font-abhaya">No upcoming events available</p>
                    <p className="text-base font-abhaya">Check back later for new events</p>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
              {filteredEvents.map((event) => (
                <div
                key={event.id}
                onClick={() => router.push(`/events/${event.id}`)}
                className="text-center transform transition-all duration-300
                hover:scale-[1.03] hover:shadow-[0_0_40px_rgba(255,140,40,0.3)] rounded-3xl
                cursor-pointer group relative w-full"
                >
                <div className="h-80 w-full mx-auto mb-4 overflow-hidden rounded-xl relative">
                    <img
                    src={event.poster_url || "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png"}
                    alt={event.event_title}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition"
                    onError={(e) => {
                        e.currentTarget.src = "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png";
                    }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                    <span className="text-white text-sm font-medium bg-orange-500/80 px-3 py-1 rounded-lg">
                        Book Now
                    </span>
                    </div>
                </div>
                  
                  {/* Event Info - Centered with hover effects */}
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
                      {formatTicketPrice(event.ticket_price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}