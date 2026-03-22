"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { 
  Search, CheckCircle, XCircle, Eye, RefreshCw, 
  Users, Building2, LogOut, Calendar, Music, 
  MapPin, Link as LinkIcon, Youtube, Instagram, 
  Facebook, Twitter, Globe, Image as ImageIcon,
  Disc, Mic2, Clock, DollarSign, Star,
  ChevronDown, ChevronUp, ExternalLink, X, Hourglass, CheckCircle2, HelpCircle 
} from "lucide-react";

type UserType = "artists" | "organizers";

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<UserType>("artists");
  const [artists, setArtists] = useState<any[]>([]);
  const [organizers, setOrganizers] = useState<any[]>([]);
  const [filteredItems, setFilteredItems] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [actionType, setActionType] = useState<"approve" | "reject" | null>(null);
  const [reason, setReason] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState({
    catalog: false,
    pastPerformances: false,
    upcomingEvents: false,
    gallery: false,
    socialLinks: false,
    bandMembers: false,
    venueInfo: false,
    pastEvents: false
  });
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [stats, setStats] = useState({
    artists: { total: 0, pending: 0, approved: 0, rejected: 0 },
    organizers: { total: 0, pending: 0, approved: 0, rejected: 0 }
  });

  const API_BASE = "http://localhost:8000/api";

  // Check authentication on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch(`${API_BASE}/admin/artists`, {
        credentials: "include",
      });
      
      if (response.status === 401 || response.status === 403) {
        router.push("/auth/login");
        toast.error("Please login as admin");
      }
    } catch (error) {
      router.push("/auth/login");
    }
  };

  // Fetch artists
  const fetchArtists = async () => {
    try {
      const response = await fetch(`${API_BASE}/admin/artists`, {
        credentials: "include",
      });
      
      if (response.status === 401 || response.status === 403) {
        router.push("/admin/login");
        return;
      }
      
      if (!response.ok) throw new Error("Failed to fetch artists");
      const data = await response.json();
      setArtists(data.artists || []);
      if (activeTab === "artists") {
        setFilteredItems(data.artists || []);
      }
    } catch (error) {
      console.error("Error fetching artists:", error);
      toast.error("Failed to load artists");
    }
  };

  // Fetch organizers
  const fetchOrganizers = async () => {
    try {
      const response = await fetch(`${API_BASE}/admin/organizers`, {
        credentials: "include",
      });
      
      if (response.status === 401 || response.status === 403) {
        router.push("/admin/login");
        return;
      }
      
      if (!response.ok) throw new Error("Failed to fetch organizers");
      const data = await response.json();
      setOrganizers(data.organizers || []);
      if (activeTab === "organizers") {
        setFilteredItems(data.organizers || []);
      }
    } catch (error) {
      console.error("Error fetching organizers:", error);
      toast.error("Failed to load organizers");
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE}/admin/stats`, {
        credentials: "include",
      });
      
      if (!response.ok) throw new Error("Failed to fetch stats");
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  // Initial fetch
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchArtists(),
        fetchOrganizers(),
        fetchStats()
      ]);
      setLoading(false);
    };
    loadData();
  }, []);

  // Filter items based on search and status
  useEffect(() => {
    const items = activeTab === "artists" ? artists : organizers;
    let result = items;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(item => {
        if (activeTab === "artists") {
          return (
            item.stage_name?.toLowerCase().includes(term) ||
            item.email?.toLowerCase().includes(term) ||
            item.city?.toLowerCase().includes(term) ||
            item.genres?.some((g: string) => g.toLowerCase().includes(term))
          );
        } else {
          return (
            item.organizer_name?.toLowerCase().includes(term) ||
            item.email?.toLowerCase().includes(term) ||
            item.city?.toLowerCase().includes(term) ||
            item.venue_name?.toLowerCase().includes(term)
          );
        }
      });
    }
    
    if (statusFilter !== "all") {
      result = result.filter(item => item.status === statusFilter);
    }
    
    setFilteredItems(result);
  }, [searchTerm, statusFilter, artists, organizers, activeTab]);

  const handleApprove = (id: string) => {
    setActionType("approve");
    setProcessingId(id);
    setReason("Your profile has been approved! Welcome to Himalayan Harmonics.");
    setShowReasonModal(true);
  };

  const handleReject = (id: string) => {
    setActionType("reject");
    setProcessingId(id);
    setReason("");
    setShowReasonModal(true);
  };

  const confirmAction = async () => {
    if (!processingId || !actionType) return;

    if (actionType === "reject" && !reason.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }

    setLoading(true);
    try {
      const endpoint = `${API_BASE}/admin/${activeTab}/${processingId}/status`;
      const status = actionType === "approve" ? "approved" : "rejected";
      
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          status,
          reason: reason.trim(),

        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update status");
      }

      // Update local state
      if (activeTab === "artists") {
        setArtists(prev => prev.map(item =>
          item.id === processingId
            ? { ...item, status, status_reason: reason.trim(), updated_at: new Date().toISOString() }
            : item
        ));
      } else {
        setOrganizers(prev => prev.map(item =>
          item.id === processingId
            ? { ...item, status, status_reason: reason.trim(), updated_at: new Date().toISOString() }
            : item
        ));
      }
      
      toast.success(data.message || `${activeTab.slice(0, -1)} ${status} successfully!`);
      
      // Refresh stats
      fetchStats();
      
      // Clear selected item if it was updated
      if (selectedItem?.id === processingId) {
        setSelectedItem(null);
      }
      
      // Close modal and reset
      setShowReasonModal(false);
      setActionType(null);
      setProcessingId(null);
      setReason("");
      
    } catch (error: any) {
      console.error("Error updating status:", error);
      toast.error(error.message || "Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
    router.push("/admin/login");
    toast.success("Logged out successfully");
  };

  const refreshData = () => {
    setLoading(true);
    Promise.all([
      fetchArtists(),
      fetchOrganizers(),
      fetchStats()
    ]).finally(() => setLoading(false));
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-500/20 text-yellow-400";
      case "approved": return "bg-green-500/20 text-green-400";
      case "rejected": return "bg-red-500/20 text-red-400";
      default: return "bg-gray-500/20 text-gray-400";
    }
  };

  const getStatusIcon = (status: string) => {
  switch (status) {
    case "pending": return <Hourglass size={14} className="inline mr-1" />;
    case "approved": return <CheckCircle2 size={14} className="inline mr-1" />;
    case "rejected": return <XCircle size={14} className="inline mr-1" />;
    default: return <HelpCircle size={14} className="inline mr-1" />;
  }
};

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatEventDate = (dateString: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getPlatformIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes('youtube')) return <Youtube size={16} className="text-red-500" />;
    if (p.includes('instagram')) return <Instagram size={16} className="text-pink-500" />;
    if (p.includes('facebook')) return <Facebook size={16} className="text-blue-500" />;
    if (p.includes('twitter') || p.includes('x')) return <Twitter size={16} className="text-blue-400" />;
    if (p.includes('spotify')) return <Music size={16} className="text-green-500" />;
    if (p.includes('soundcloud')) return <Music size={16} className="text-orange-500" />;
    return <Globe size={16} className="text-gray-400" />;
  };

  const renderArtistCatalog = (catalog: any[]) => {
    if (!catalog || catalog.length === 0) return null;
    return (
      <div className="space-y-3">
        {catalog.map((item, idx) => (
          <div key={idx} className="bg-gray-900/50 rounded-lg p-3 flex gap-3">
            {item.coverArt || item.cover_art_url ? (
              <img 
                src={item.coverArt || item.cover_art_url} 
                alt={item.projectName || item.project_name}
                className="w-16 h-16 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setSelectedImage(item.coverArt || item.cover_art_url)}
              />
            ) : (
              <div className="w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center">
                <Disc size={24} className="text-gray-600" />
              </div>
            )}
            <div className="flex-1">
              <div className="font-medium">{item.projectName || item.project_name}</div>
              <div className="text-sm text-gray-400 flex items-center gap-2">
                <span className="px-2 py-0.5 bg-gray-800 rounded-full text-xs">
                  {item.projectType || item.project_type}
                </span>
                <span>{item.releaseYear || item.release_year}</span>
              </div>
              {item.youtubeLink || item.youtube_link ? (
                <a 
                  href={item.youtubeLink || item.youtube_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 mt-1"
                >
                  <Youtube size={12} /> Watch on YouTube
                </a>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderPastPerformances = (performances: any[]) => {
    if (!performances || performances.length === 0) return null;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {performances.map((perf, idx) => (
          <div key={idx} className="bg-gray-900/50 rounded-lg p-3 flex gap-3">
            {perf.photo || perf.photo_url ? (
              <img 
                src={perf.photo || perf.photo_url} 
                alt={perf.artistName || perf.artist_name}
                className="w-16 h-16 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setSelectedImage(perf.photo || perf.photo_url)}
              />
            ) : (
              <div className="w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center">
                <Music size={24} className="text-gray-600" />
              </div>
            )}
            <div className="flex-1">
              <div className="font-medium">{perf.artistName || perf.artist_name}</div>
              <div className="text-sm text-gray-400">
                <div className="flex items-center gap-1">
                  <MapPin size={12} /> {perf.city}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={12} /> {perf.month} {perf.year}
                </div>
                {perf.genre && (
                  <span className="text-xs px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded-full mt-1 inline-block">
                    {perf.genre}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderUpcomingEvents = (events: any[]) => {
    if (!events || events.length === 0) return null;
    const upcoming = events.filter(e => !e.is_past);
    if (upcoming.length === 0) return null;
    
    return (
      <div className="space-y-3">
        {upcoming.map((event, idx) => (
          <div key={idx} className="bg-gray-900/50 rounded-lg p-3 flex gap-3">
            {event.poster_url ? (
              <img 
                src={event.poster_url} 
                alt={event.event_title}
                className="w-16 h-16 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setSelectedImage(event.poster_url)}
              />
            ) : (
              <div className="w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center">
                <Calendar size={24} className="text-gray-600" />
              </div>
            )}
            <div className="flex-1">
              <div className="font-medium">{event.event_title}</div>
              <div className="text-sm text-gray-400">
                <div className="flex items-center gap-1">
                  <MapPin size={12} /> {event.venue}, {event.city}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={12} /> {formatEventDate(event.event_date)}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded-full">
                    {event.genre}
                  </span>
                  {event.ticket_price && (
                    <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-300 rounded-full">
                      {event.ticket_price}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderSocialLinks = (links: any[]) => {
    if (!links || links.length === 0) return null;
    return (
      <div className="flex flex-wrap gap-2">
        {links.map((link, idx) => (
          <a
            key={idx}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm transition-colors"
          >
            {getPlatformIcon(link.platform)}
            <span>{link.platform}</span>
            <ExternalLink size={12} className="ml-1 text-gray-400" />
          </a>
        ))}
      </div>
    );
  };

  const renderGallery = (images: any[]) => {
    if (!images || images.length === 0) return null;
    return (
      <div className="grid grid-cols-3 gap-2">
        {images.slice(0, 6).map((img, idx) => (
          <div 
            key={idx} 
            className="relative group cursor-pointer"
            onClick={() => setSelectedImage(img.url)}
          >
            <img 
              src={img.url} 
              alt={`Gallery ${idx + 1}`}
              className="w-full h-20 object-cover rounded-lg"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
              <Eye size={16} className="text-white" />
            </div>
          </div>
        ))}
        {images.length > 6 && (
          <div className="col-span-3 text-xs text-gray-400 text-center py-1">
            +{images.length - 6} more images
          </div>
        )}
      </div>
    );
  };

  const renderBandMembers = (members: any[]) => {
    if (!members || members.length === 0) return null;
    return (
      <div className="space-y-2">
        {members.map((member, idx) => (
          <div key={idx} className="flex items-center justify-between p-2 bg-gray-900/50 rounded-lg">
            <span className="font-medium">{member.name}</span>
            <span className="text-sm text-gray-400 px-2 py-0.5 bg-gray-800 rounded-full">
              {member.role}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const renderOrganizerPastEvents = (events: any[]) => {
    if (!events || events.length === 0) return null;
    return (
      <div className="space-y-3">
        {events.slice(0, 5).map((event, idx) => (
          <div key={idx} className="bg-gray-900/50 rounded-lg p-3 flex gap-3">
            {event.photo ? (
              <img 
                src={event.photo} 
                alt={event.eventTitle}
                className="w-16 h-16 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setSelectedImage(event.photo)}
              />
            ) : (
              <div className="w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center">
                <Calendar size={24} className="text-gray-600" />
              </div>
            )}
            <div className="flex-1">
              <div className="font-medium">{event.eventTitle}</div>
              <div className="text-sm text-gray-400">
                <div className="flex items-center gap-1">
                  <Mic2 size={12} /> {event.artistName}
                </div>
                <div className="flex items-center gap-1">
                  <MapPin size={12} /> {event.venue}, {event.city}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={12} /> {event.month} {event.year}
                </div>
                {event.genre && (
                  <span className="text-xs px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded-full mt-1 inline-block">
                    {event.genre}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
        {events.length > 5 && (
          <p className="text-xs text-gray-400">+{events.length - 5} more events</p>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white p-4 md:p-6">
      {/* Full Screen Image Modal */}
      {selectedImage && (
        <div 
          className="fixed inset-0 bg-black/95 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-7xl max-h-[90vh]">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
            >
              <X size={24} />
            </button>
            <img 
              src={selectedImage} 
              alt="Full screen view"
              className="max-w-full max-h-[90vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}

      {/* Reason Modal */}
      {showReasonModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">
              {actionType === "approve" ? "Approve" : "Reject"} {activeTab === "artists" ? "Artist" : "Organizer"}
            </h3>
            
            {actionType === "approve" ? (
              <p className="text-gray-300 mb-4">
                Are you sure you want to approve this {activeTab === "artists" ? "artist" : "organizer"}? 
                They will receive an email notification and gain access to their account.
              </p>
            ) : (
              <div className="mb-4">
                <p className="text-gray-300 mb-3">
                  Please provide a reason for rejection. This will be shown to the {activeTab === "artists" ? "artist" : "organizer"}.
                </p>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter reason for rejection..."
                  className="w-full h-32 p-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-red-500 resize-none text-white"
                  required
                />
              </div>
            )}
            
            <div className="flex gap-3">
              <button
                onClick={confirmAction}
                disabled={loading || (actionType === "reject" && !reason.trim())}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 ${
                  actionType === "approve" 
                    ? "bg-green-600 hover:bg-green-700" 
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {loading ? "Processing..." : actionType === "approve" ? "Approve" : "Reject"}
              </button>
              <button
                onClick={() => {
                  setShowReasonModal(false);
                  setActionType(null);
                  setProcessingId(null);
                  setReason("");
                }}
                disabled={loading}
                className="flex-1 py-2 px-4 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-400">User Verification & Management</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={refreshData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-800/50 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <Users size={24} className="text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Artists</p>
              <p className="text-2xl font-bold">{stats.artists.total}</p>
            </div>
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-500/20 rounded-lg">
              <Users size={24} className="text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Pending Artists</p>
              <p className="text-2xl font-bold text-yellow-400">{stats.artists.pending}</p>
            </div>
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-500/20 rounded-lg">
              <Building2 size={24} className="text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Organizers</p>
              <p className="text-2xl font-bold">{stats.organizers.total}</p>
            </div>
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-500/20 rounded-lg">
              <Building2 size={24} className="text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Pending Organizers</p>
              <p className="text-2xl font-bold text-yellow-400">{stats.organizers.pending}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-gray-700">
        <button
          onClick={() => {
            setActiveTab("artists");
            setSelectedItem(null);
            setFilteredItems(artists);
            setSearchTerm("");
            setStatusFilter("all");
          }}
          className={`px-6 py-3 font-medium transition-colors relative ${
            activeTab === "artists"
              ? "text-orange-500 border-b-2 border-orange-500"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Artists
          {stats.artists.pending > 0 && (
            <span className="ml-2 px-2 py-0.5 text-xs bg-yellow-500 text-white rounded-full">
              {stats.artists.pending}
            </span>
          )}
        </button>
        <button
          onClick={() => {
            setActiveTab("organizers");
            setSelectedItem(null);
            setFilteredItems(organizers);
            setSearchTerm("");
            setStatusFilter("all");
          }}
          className={`px-6 py-3 font-medium transition-colors relative ${
            activeTab === "organizers"
              ? "text-orange-500 border-b-2 border-orange-500"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Organizers
          {stats.organizers.pending > 0 && (
            <span className="ml-2 px-2 py-0.5 text-xs bg-yellow-500 text-white rounded-full">
              {stats.organizers.pending}
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: List */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filters */}
          <div className="bg-gray-800/50 rounded-xl p-4 space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder={`Search ${activeTab}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-orange-500 text-white"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setStatusFilter("all")}
                  className={`px-4 py-2 rounded-lg ${
                    statusFilter === "all" ? "bg-orange-500" : "bg-gray-700 hover:bg-gray-600"
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setStatusFilter("pending")}
                  className={`px-4 py-2 rounded-lg ${
                    statusFilter === "pending" ? "bg-yellow-500" : "bg-gray-700 hover:bg-gray-600"
                  }`}
                >
                  Pending
                </button>
                <button
                  onClick={() => setStatusFilter("approved")}
                  className={`px-4 py-2 rounded-lg ${
                    statusFilter === "approved" ? "bg-green-500" : "bg-gray-700 hover:bg-gray-600"
                  }`}
                >
                  Approved
                </button>
                <button
                  onClick={() => setStatusFilter("rejected")}
                  className={`px-4 py-2 rounded-lg ${
                    statusFilter === "rejected" ? "bg-red-500" : "bg-gray-700 hover:bg-gray-600"
                  }`}
                >
                  Rejected
                </button>
              </div>
            </div>
          </div>

          {/* List */}
          <div className="bg-gray-800/50 rounded-xl p-4">
            <h2 className="text-xl font-semibold mb-4">
              {activeTab === "artists" ? "Artist" : "Organizer"} Applications
              <span className="ml-2 text-sm font-normal text-gray-400">
                ({filteredItems.length} {filteredItems.length === 1 ? "item" : "items"})
              </span>
            </h2>
            
            {loading && filteredItems.length === 0 ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
                <p className="text-gray-400 mt-2">Loading...</p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                No {activeTab} found matching your criteria.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className={`p-4 rounded-lg border transition-all cursor-pointer hover:scale-[1.02] ${
                      selectedItem?.id === item.id
                        ? "border-orange-500 bg-gray-700/50"
                        : "border-gray-700 hover:border-gray-500"
                    }`}
                    onClick={() => setSelectedItem(item)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-700 flex-shrink-0">
                          {activeTab === "artists" ? (
                            item.profile_picture_url ? (
                              <img
                                src={item.profile_picture_url}
                                alt={item.stage_name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gray-600">
                                <span className="text-lg">🎵</span>
                              </div>
                            )
                          ) : (
                            item.logo_url ? (
                              <img
                                src={item.logo_url}
                                alt={item.organizer_name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gray-600">
                                <span className="text-lg">🏢</span>
                              </div>
                            )
                          )}
                        </div>
                        <div>
                         <div className="flex items-center gap-2">
  <h3 className="font-medium">
    {activeTab === "artists" ? item.stage_name : item.organizer_name}
  </h3>
  <span className={`px-2 py-1 rounded text-xs ${getStatusColor(item.status)} inline-flex items-center`}>
    {getStatusIcon(item.status)} {item.status}
  </span>
</div>
<p className="text-sm text-gray-400">{item.email}</p>
<div className="flex flex-wrap gap-1 mt-1">
  <span className="text-xs px-2 py-1 bg-gray-700 rounded inline-flex items-center gap-1">
    <MapPin size={12} className="text-gray-400" />
    {item.city}
  </span>
  {activeTab === "artists" ? (
    <>
      <span className="text-xs px-2 py-1 bg-gray-700 rounded inline-flex items-center gap-1">
        {item.artist_type === "solo" ? <Mic2 size={12} /> : <Users size={12} />}
        {item.artist_type}
      </span>
      {item.genres?.slice(0, 2).map((genre: string, idx: number) => (
        <span key={idx} className="text-xs px-2 py-1 bg-blue-500/20 text-blue-300 rounded">
          {genre}
        </span>
      ))}
      {item.past_performances?.length > 0 && (
        <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-300 rounded inline-flex items-center gap-1">
          <Star size={12} />
          {item.past_performances.length} past {item.past_performances.length === 1 ? 'performance' : 'performances'}
        </span>
      )}
    </>
  ) : (
    <>
      {item.is_venue_owner === "yes" && (
        <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-300 rounded inline-flex items-center gap-1">
          <Building2 size={12} />
          Venue Owner
        </span>
      )}
      {item.past_events?.length > 0 && (
        <span className="text-xs px-2 py-1 bg-green-500/20 text-green-300 rounded inline-flex items-center gap-1">
          <Calendar size={12} />
          {item.past_events.length} past {item.past_events.length === 1 ? 'event' : 'events'}
        </span>
      )}
    </>
  )}
</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {item.status === "pending" && (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApprove(item.id);
                              }}
                              disabled={loading}
                              className="p-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors disabled:opacity-50"
                              title="Approve"
                            >
                              <CheckCircle size={18} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleReject(item.id);
                              }}
                              disabled={loading}
                              className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50"
                              title="Reject"
                            >
                              <XCircle size={18} />
                            </button>
                          </>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedItem(item);
                          }}
                          className={`p-2 rounded-lg ${
                            selectedItem?.id === item.id
                              ? "bg-orange-500"
                              : "bg-gray-700 hover:bg-gray-600"
                          }`}
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Details Panel */}
        <div className="space-y-6">
          {selectedItem ? (
            <div className="bg-gray-800/50 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Profile Details</h2>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              {/* Profile Header */}
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-orange-500 flex-shrink-0">
                  {activeTab === "artists" ? (
                    selectedItem.profile_picture_url ? (
                      <img
                        src={selectedItem.profile_picture_url}
                        alt={selectedItem.stage_name}
                        className="w-full h-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => setSelectedImage(selectedItem.profile_picture_url)}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-600">
                        <span className="text-3xl">🎵</span>
                      </div>
                    )
                  ) : (
                    selectedItem.logo_url ? (
                      <img
                        src={selectedItem.logo_url}
                        alt={selectedItem.organizer_name}
                        className="w-full h-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => setSelectedImage(selectedItem.logo_url)}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-600">
                        <span className="text-3xl">🏢</span>
                      </div>
                    )
                  )}
                </div>
                <div>
                  <h3 className="text-2xl font-bold">
                    {activeTab === "artists" ? selectedItem.stage_name : selectedItem.organizer_name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(selectedItem.status)}`}>
                      {getStatusIcon(selectedItem.status)} {selectedItem.status.toUpperCase()}
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-400">
                      {activeTab === "artists" ? selectedItem.artist_type : "Organizer"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Information */}
              <div className="mb-6 p-4 bg-gray-900/50 rounded-lg">
                <h4 className="font-medium text-gray-300 mb-3">Status Information</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-sm text-gray-400">Current Status</div>
                    <div className="font-medium capitalize">{selectedItem.status}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">Submitted On</div>
                    <div>{formatDate(selectedItem.created_at)}</div>
                  </div>
                </div>
                {selectedItem.status_reason && (
                  <div className="mt-3 pt-3 border-t border-gray-700">
                    <div className="text-sm text-gray-400 mb-1">
                      {selectedItem.status === "rejected" ? "Rejection Reason" : "Approval Note"}
                    </div>
                    <div className="text-gray-300 bg-gray-800 p-3 rounded">
                      {selectedItem.status_reason}
                    </div>
                  </div>
                )}
              </div>

              {/* Basic Information */}
              <div className="space-y-6">
                {/* Contact & Location */}
                <div className="bg-gray-900/30 rounded-lg p-4">
                  <h4 className="font-medium text-gray-300 mb-3 flex items-center gap-2">
                    <Users size={16} className="text-orange-500" />
                    Basic Information
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-gray-400 text-xs">Email</div>
                      <div className="font-medium">{selectedItem.email}</div>
                    </div>
                    <div>
                      <div className="text-gray-400 text-xs">City</div>
                      <div className="font-medium flex items-center gap-1">
                        <MapPin size={12} className="text-gray-500" />
                        {selectedItem.city}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                {selectedItem.description && (
                  <div className="bg-gray-900/30 rounded-lg p-4">
                    <h4 className="font-medium text-gray-300 mb-2 flex items-center gap-2">
                      <Mic2 size={16} className="text-orange-500" />
                      Description
                    </h4>
                    <p className="text-gray-300 text-sm whitespace-pre-wrap">
                      {selectedItem.description}
                    </p>
                  </div>
                )}

                {/* ARTIST-SPECIFIC SECTIONS */}
                {activeTab === "artists" && (
                  <>
                    {/* Genres */}
                    {selectedItem.genres && selectedItem.genres.length > 0 && (
                      <div className="bg-gray-900/30 rounded-lg p-4">
                        <h4 className="font-medium text-gray-300 mb-3 flex items-center gap-2">
                          <Music size={16} className="text-orange-500" />
                          Genres
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedItem.genres.map((genre: string, idx: number) => (
                            <span key={idx} className="px-3 py-1.5 bg-blue-500/20 text-blue-300 rounded-full text-xs">
                              {genre}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Availability & Performance */}
                    <div className="bg-gray-900/30 rounded-lg p-4">
                      <h4 className="font-medium text-gray-300 mb-3 flex items-center gap-2">
                        <Clock size={16} className="text-orange-500" />
                        Availability & Performance
                      </h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        {selectedItem.availability && (
                          <div>
                            <div className="text-gray-400 text-xs">Availability</div>
                            <div className="font-medium capitalize">{selectedItem.availability}</div>
                          </div>
                        )}
                        {selectedItem.set_length && (
                          <div>
                            <div className="text-gray-400 text-xs">Set Length</div>
                            <div className="font-medium">{selectedItem.set_length}</div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Booking & Collaborations */}
                    <div className="bg-gray-900/30 rounded-lg p-4">
                      <h4 className="font-medium text-gray-300 mb-3 flex items-center gap-2">
                        <DollarSign size={16} className="text-orange-500" />
                        Booking & Collaborations
                      </h4>
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <div className="text-gray-400 text-xs">Open for Bookings</div>
                          <div className={`font-medium ${
                            selectedItem.open_for_bookings === "yes" ? "text-green-400" : "text-red-400"
                          }`}>
                            {selectedItem.open_for_bookings?.toUpperCase() || "NO"}
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="text-gray-400 text-xs">Open to Collaborations</div>
                          <div className={`font-medium ${
                            selectedItem.open_to_collabs === "yes" ? "text-green-400" :
                            selectedItem.open_to_collabs === "maybe" ? "text-yellow-400" : "text-red-400"
                          }`}>
                            {selectedItem.open_to_collabs?.toUpperCase() || "NO"}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Band Members */}
                    {selectedItem.artist_type === "band" && 
                     selectedItem.band_members && 
                     selectedItem.band_members.length > 0 && (
                      <div className="bg-gray-900/30 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-300 flex items-center gap-2">
                            <Users size={16} className="text-orange-500" />
                            Band Members ({selectedItem.band_members.length})
                          </h4>
                          <button
                            onClick={() => toggleSection('bandMembers')}
                            className="text-gray-400 hover:text-white"
                          >
                            {expandedSections.bandMembers ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {expandedSections.bandMembers && renderBandMembers(selectedItem.band_members)}
                      </div>
                    )}

                    {/* Artist Catalog / Projects */}
                    {selectedItem.artist_catalog && selectedItem.artist_catalog.length > 0 && (
                      <div className="bg-gray-900/30 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-300 flex items-center gap-2">
                            <Disc size={16} className="text-orange-500" />
                            Projects & Releases ({selectedItem.artist_catalog.length})
                          </h4>
                          <button
                            onClick={() => toggleSection('catalog')}
                            className="text-gray-400 hover:text-white"
                          >
                            {expandedSections.catalog ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {expandedSections.catalog && renderArtistCatalog(selectedItem.artist_catalog)}
                      </div>
                    )}

                    {/* Past Performances */}
                    {selectedItem.past_performances && selectedItem.past_performances.length > 0 && (
                      <div className="bg-gray-900/30 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-300 flex items-center gap-2">
                            <Star size={16} className="text-orange-500" />
                            Past Performances ({selectedItem.past_performances.length})
                          </h4>
                          <button
                            onClick={() => toggleSection('pastPerformances')}
                            className="text-gray-400 hover:text-white"
                          >
                            {expandedSections.pastPerformances ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {expandedSections.pastPerformances && renderPastPerformances(selectedItem.past_performances)}
                      </div>
                    )}

                    {/* Upcoming Events */}
                    {selectedItem.artist_upcoming_events && 
                     selectedItem.artist_upcoming_events.filter((e: any) => !e.is_past).length > 0 && (
                      <div className="bg-gray-900/30 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-300 flex items-center gap-2">
                            <Calendar size={16} className="text-orange-500" />
                            Upcoming Events
                          </h4>
                          <button
                            onClick={() => toggleSection('upcomingEvents')}
                            className="text-gray-400 hover:text-white"
                          >
                            {expandedSections.upcomingEvents ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {expandedSections.upcomingEvents && renderUpcomingEvents(selectedItem.artist_upcoming_events)}
                      </div>
                    )}

                    {/* Social Links */}
                    {selectedItem.social_links && selectedItem.social_links.length > 0 && (
                      <div className="bg-gray-900/30 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-300 flex items-center gap-2">
                            <LinkIcon size={16} className="text-orange-500" />
                            Social Links ({selectedItem.social_links.length})
                          </h4>
                          <button
                            onClick={() => toggleSection('socialLinks')}
                            className="text-gray-400 hover:text-white"
                          >
                            {expandedSections.socialLinks ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {expandedSections.socialLinks && renderSocialLinks(selectedItem.social_links)}
                      </div>
                    )}

                    {/* Gallery Images */}
                    {selectedItem.gallery_images && selectedItem.gallery_images.length > 0 && (
                      <div className="bg-gray-900/30 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-300 flex items-center gap-2">
                            <ImageIcon size={16} className="text-orange-500" />
                            Gallery ({selectedItem.gallery_images.length})
                          </h4>
                          <button
                            onClick={() => toggleSection('gallery')}
                            className="text-gray-400 hover:text-white"
                          >
                            {expandedSections.gallery ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {expandedSections.gallery && renderGallery(selectedItem.gallery_images)}
                      </div>
                    )}
                  </>
                )}

                {/* ORGANIZER-SPECIFIC SECTIONS */}
                {activeTab === "organizers" && (
                  <>
                    {/* Venue Information */}
                    {selectedItem.is_venue_owner === "yes" && (
                      <div className="bg-gray-900/30 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-300 flex items-center gap-2">
                            <Building2 size={16} className="text-orange-500" />
                            Venue Information
                          </h4>
                          <button
                            onClick={() => toggleSection('venueInfo')}
                            className="text-gray-400 hover:text-white"
                          >
                            {expandedSections.venueInfo ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {expandedSections.venueInfo && (
                          <div className="space-y-3">
                            <div>
                              <div className="text-xs text-gray-400">Venue Name</div>
                              <div className="font-medium">{selectedItem.venue_name}</div>
                            </div>
                            {selectedItem.venue_location && (
                              <div>
                                <div className="text-xs text-gray-400">Location</div>
                                <div className="flex items-center gap-1">
                                  <MapPin size={12} className="text-gray-500" />
                                  {selectedItem.venue_location}
                                </div>
                              </div>
                            )}
                            {selectedItem.venue_logistics && (
                              <div>
                                <div className="text-xs text-gray-400">Logistics</div>
                                <div className="text-sm">{selectedItem.venue_logistics}</div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Past Events */}
                    {selectedItem.past_events && selectedItem.past_events.length > 0 && (
                      <div className="bg-gray-900/30 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-300 flex items-center gap-2">
                            <Calendar size={16} className="text-orange-500" />
                            Past Events ({selectedItem.past_events.length})
                          </h4>
                          <button
                            onClick={() => toggleSection('pastEvents')}
                            className="text-gray-400 hover:text-white"
                          >
                            {expandedSections.pastEvents ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {expandedSections.pastEvents && renderOrganizerPastEvents(selectedItem.past_events)}
                      </div>
                    )}

                    {/* Organizer Upcoming Events */}
                    {selectedItem.organizer_upcoming_events && 
                     selectedItem.organizer_upcoming_events.filter((e: any) => !e.is_past).length > 0 && (
                      <div className="bg-gray-900/30 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-300 flex items-center gap-2">
                            <Calendar size={16} className="text-orange-500" />
                            Upcoming Events
                          </h4>
                          <button
                            onClick={() => toggleSection('upcomingEvents')}
                            className="text-gray-400 hover:text-white"
                          >
                            {expandedSections.upcomingEvents ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {expandedSections.upcomingEvents && renderUpcomingEvents(selectedItem.organizer_upcoming_events)}
                      </div>
                    )}

                    {/* Organizer Social Links */}
                    {selectedItem.social_links && selectedItem.social_links.length > 0 && (
                      <div className="bg-gray-900/30 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-300 flex items-center gap-2">
                            <LinkIcon size={16} className="text-orange-500" />
                            Social Links ({selectedItem.social_links.length})
                          </h4>
                          <button
                            onClick={() => toggleSection('socialLinks')}
                            className="text-gray-400 hover:text-white"
                          >
                            {expandedSections.socialLinks ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {expandedSections.socialLinks && renderSocialLinks(selectedItem.social_links)}
                      </div>
                    )}

                    {/* Organizer Gallery */}
                    {selectedItem.gallery_images && selectedItem.gallery_images.length > 0 && (
                      <div className="bg-gray-900/30 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-300 flex items-center gap-2">
                            <ImageIcon size={16} className="text-orange-500" />
                            Gallery ({selectedItem.gallery_images.length})
                          </h4>
                          <button
                            onClick={() => toggleSection('gallery')}
                            className="text-gray-400 hover:text-white"
                          >
                            {expandedSections.gallery ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {expandedSections.gallery && renderGallery(selectedItem.gallery_images)}
                      </div>
                    )}
                  </>
                )}

                {/* Action Buttons */}
                {selectedItem.status === "pending" && (
                  <div className="pt-4 border-t border-gray-700">
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleApprove(selectedItem.id)}
                        disabled={loading}
                        className="flex-1 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        <CheckCircle size={20} />
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(selectedItem.id)}
                        disabled={loading}
                        className="flex-1 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        <XCircle size={20} />
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-gray-800/50 rounded-xl p-8 text-center">
              <div className="text-gray-400 mb-4">
                👈 Select a profile to view details
              </div>
              <p className="text-sm text-gray-500">
                Click on any {activeTab === "artists" ? "artist" : "organizer"} from the list to see their complete profile and take action.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}