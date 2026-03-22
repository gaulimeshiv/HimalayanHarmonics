"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Filter, X } from "lucide-react";
import Footer from "@/app/components/Footer";
import Header from "@/app/components/Header";
import { Organizer } from "@/app/types/organizer";

interface FilterOptions {
  cities: string[];
  venueOwners: boolean;
}

export default function SeeAllOrganizersPage() {
  const [organizers, setOrganizers] = useState<Organizer[]>([]);
  const [filteredOrganizers, setFilteredOrganizers] = useState<Organizer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({ cities: [], venueOwners: false });
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [showVenueOwnersOnly, setShowVenueOwnersOnly] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchAllOrganizers();
  }, []);

  useEffect(() => {
    // Apply filters and search
    let filtered = organizers;

    // Apply search term
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(organizer =>
        organizer.organizer_name?.toLowerCase().includes(term) ||
        organizer.venue_name?.toLowerCase().includes(term)
      );
    }

    // Apply city filters
    if (selectedCities.length > 0) {
      filtered = filtered.filter(organizer =>
        selectedCities.includes(organizer.city)
      );
    }

    // Apply venue owner filter
    if (showVenueOwnersOnly) {
      filtered = filtered.filter(organizer => organizer.is_venue_owner === "yes");
    }

    setFilteredOrganizers(filtered);
  }, [searchTerm, selectedCities, showVenueOwnersOnly, organizers]);

  const fetchAllOrganizers = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:8000/dashboard/organizers/approved", {
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch organizers: ${response.statusText}`);
      }
      
      const data = await response.json();
      const allOrganizers = data.organizers || [];
      setOrganizers(allOrganizers);
      setFilteredOrganizers(allOrganizers);

      // Extract unique cities for filters
      const uniqueCities = new Set<string>();

      allOrganizers.forEach((organizer: Organizer) => {
        if (organizer.city) uniqueCities.add(organizer.city);
      });

      setFilterOptions({
        cities: Array.from(uniqueCities).sort(),
        venueOwners: allOrganizers.some((o: Organizer) => o.is_venue_owner),
      });
    } catch (err: any) {
      console.error("Error fetching organizers:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleCity = (city: string) => {
    setSelectedCities(prev =>
      prev.includes(city)
        ? prev.filter(c => c !== city)
        : [...prev, city]
    );
  };

  const clearAllFilters = () => {
    setSelectedCities([]);
    setShowVenueOwnersOnly(false);
    setSearchTerm("");
  };

  const totalFilters = selectedCities.length + (showVenueOwnersOnly ? 1 : 0);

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
            ALL ORGANIZERS
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto font-abhaya">
            Discover event organizers and venues from the Himalayan region
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-10 md:mb-12 max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search Bar */}
            <div className="relative flex-grow">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search organizers or venues by name..."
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

              {/* Filter Dropdown */}
              {isFilterOpen && (
                <div className="absolute right-0 mt-2 w-96 bg-gray-900 border border-gray-800 rounded-lg shadow-xl z-50">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-5">
                      <h3 className="text-lg font-bold text-orange-500">Filter Organizers</h3>
                      {totalFilters > 0 && (
                        <button
                          onClick={clearAllFilters}
                          className="text-sm font-medium bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-600 transition-colors font-abhaya"
                        >
                          Clear all
                        </button>
                      )}
                    </div>

                    {/* Scrollable content */}
                    <div className="h-auto overflow-y-auto pr-1">
                      <div className="flex flex-col items-center space-y-6">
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

                        {/* Venue Owners Filter */}
                        {filterOptions.venueOwners && (
                          <div className="w-full">
                            <h4 className="text-base font-bold text-gray-300 mb-3 text-center">VENUE OWNERS</h4>
                            <div className="flex flex-wrap gap-2 justify-center">
                              <button
                                onClick={() => setShowVenueOwnersOnly(!showVenueOwnersOnly)}
                                className={`px-4 py-2.5 text-sm font-medium rounded-full transition-colors font-abhaya ${
                                  showVenueOwnersOnly
                                    ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                                }`}
                              >
                                Show Only Venue Owners
                              </button>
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
              {showVenueOwnersOnly && (
                <span
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-500/20 text-orange-300 text-sm font-medium rounded-full font-abhaya"
                >
                  Venue Owners Only
                  <button onClick={() => setShowVenueOwnersOnly(false)} className="hover:text-white ml-1">
                    <X size={14} />
                  </button>
                </span>
              )}
            </div>
          )}

          {/* Results Count */}
          <div className="mt-4 text-base text-gray-400 font-abhaya">
            {filteredOrganizers.length === 0 ? (
              <span>No organizers found</span>
            ) : (
              <span>
                Found <span className="text-orange-400 font-semibold">{filteredOrganizers.length}</span> organizer{filteredOrganizers.length !== 1 ? 's' : ''}
                {totalFilters > 0 && ' with selected filters'}
              </span>
            )}
          </div>
        </div>

        {/* Organizers Grid */}
        <div className="pb-8 max-w-7xl mx-auto">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-orange-500"></div>
            </div>
          ) : filteredOrganizers.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-gray-400 mb-4">
                {searchTerm || totalFilters > 0 ? (
                  <>
                    <p className="text-xl mb-3 font-abhaya">No organizers match your criteria</p>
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
                    <p className="text-xl mb-3 font-abhaya">No organizers available</p>
                    <p className="text-base font-abhaya">Check back later for new organizers</p>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-12">
              {filteredOrganizers.map((organizer) => (
                <div
                  key={organizer.id}
                  onClick={() => router.push(`/organizers/${organizer.id}`)}
                  className="text-center transform transition-all duration-300
                  hover:scale-[1.03] hover:shadow-[0_0_40px_rgba(255,140,40,0.3)] rounded-3xl
                  cursor-pointer group relative"
                >
                  <div className="h-80 w-full mx-auto mb-4 overflow-hidden rounded-xl relative">
                    <img
                      src={organizer.logo_url || "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png"}
                      alt={organizer.organizer_name || "Unnamed Organizer"}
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
                    {organizer.organizer_name || "Unnamed Organizer"}
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    {organizer.city || "Location N/A"}
                    {organizer.is_venue_owner === "yes" && organizer.venue_name && (
                      <> • {organizer.venue_name}</>
                    )}
                  </p>
                  {organizer.is_venue_owner === "yes" && (
                  <span className="inline-block mt-2 px-2 py-1 text-xs bg-gray-800 text-gray-300 rounded-full">
                    Venue Owner
                  </span>
                )}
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