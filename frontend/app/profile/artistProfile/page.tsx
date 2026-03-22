"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ArtistProfileView from "./ArtistProfileView";
import ArtistProfileEditor from "./ArtistProfileEditor";
import { useUser } from "@/app/auth/hooks/useUser";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import toast from "react-hot-toast";
import { Artist } from "@/app/types/artist";

export default function ArtistProfilePage() {
  const [artist, setArtist] = useState<Artist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const router = useRouter();
  const { user, loading: userLoading } = useUser();

  // Authentication & role check
  useEffect(() => {
    if (!userLoading) {
      if (!user) {
        toast.error("Please log in to view your profile");
        router.replace("/auth/login");
        return;
      }
      if (user.role?.toLowerCase() !== "artist") {
        toast.error("Please log in as an artist to view this profile");
        router.replace("/auth/login");
        return;
      }

      fetchArtistDetails(user.id);
    }
  }, [user, userLoading]);
// Refresh data when switching to view mode
useEffect(() => {
  if (!isEditMode && artist?.id) {
    fetchArtistDetails(artist.id);
  }
}, [isEditMode]);
  // Fetch artist using the new endpoint (all events)
  const fetchArtistDetails = async (artistId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:8000/profile/artist/${artistId}`, {
        credentials: "include",
        headers: { "Accept": "application/json" },
      });

      if (!response.ok) throw new Error("Failed to fetch artist details");

      const data = await response.json();
      setArtist(data.artist);
    } catch (err: any) {
      console.error("Error fetching artist details:", err);
      setError("Failed to load your profile. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => setIsEditMode(true);
  const handleCancel = () => setIsEditMode(false);

  // Save handler: update local state + refetch to get latest events
  const handleSaveFromEditor = async (updatedArtist: Artist) => {
    // Optimistically update artist info
    setArtist({ ...updatedArtist });

    // Refetch full profile to ensure events and latest DB data are up-to-date
    if (updatedArtist.id) {
      await fetchArtistDetails(updatedArtist.id);
    }
    setIsEditMode(false);
  };

  // Loading state
  if (userLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Header />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
        </div>
        <Footer />
      </div>
    );
  }

  // Error state
  if (error || !artist) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Header />
        <div className="flex items-center justify-center h-64 text-gray-400">
          {error || "Artist not found"}
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <>
      {isEditMode ? (
        <ArtistProfileEditor 
          artist={artist}
          onCancel={handleCancel}
          onSave={handleSaveFromEditor}
        />
      ) : (
        <ArtistProfileView 
          artist={artist} 
          onEdit={handleEdit}
        />
      )}
    </>
  );
}
