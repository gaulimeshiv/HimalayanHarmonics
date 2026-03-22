"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/app/auth/hooks/useUser";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import toast from "react-hot-toast";
import { Organizer } from "@/app/types/organizer";
import OrganizerProfileEditor from "./OrganizerProfileEditor";
import OrganizerProfileView from "./OrganizerProfileView";

export default function OrganizerProfilePage() {
  const [organizer, setOrganizer] = useState<Organizer | null>(null);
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
      if (user.role?.toLowerCase() !== "organizer") {
        toast.error("Please log in as an organizer to view this profile");
        router.replace("/auth/login");
        return;
      }

      console.log("User authenticated, fetching organizer details for ID:", user.id);
      fetchOrganizerDetails(user.id);
    }
  }, [user, userLoading]);

  // Refresh data when switching to view mode
  useEffect(() => {
    if (!isEditMode && organizer?.id) {
      console.log("Refreshing organizer data for ID:", organizer.id);
      fetchOrganizerDetails(organizer.id);
    }
  }, [isEditMode]);

  // Fetch organizer using the endpoint
  const fetchOrganizerDetails = async (organizerId: string) => {
    try {
      setLoading(true);
      setError(null); // Clear any previous errors
      
      console.log("Fetching organizer details for ID:", organizerId);
      const response = await fetch(`http://localhost:8000/profile/organizer/${organizerId}`, {
        credentials: "include",
        headers: { "Accept": "application/json" },
      });

      console.log("Response status:", response.status);
      
      const data = await response.json();
      console.log("Response data:", data);

      if (!response.ok) {
        // Handle specific error cases
        if (response.status === 404) {
          throw new Error(data.error || "Organizer profile not found. Please complete your registration.");
        } else if (response.status === 403) {
          throw new Error(data.error || "Your account is pending approval or deactivated.");
        } else {
          throw new Error(data.error || "Failed to fetch organizer details");
        }
      }

      if (!data.organizer) {
        throw new Error("No organizer data received");
      }

      setOrganizer(data.organizer);
      console.log("Organizer data set successfully:", data.organizer);
      
    } catch (err: any) {
      console.error("Error fetching organizer details:", err);
      setError(err.message || "Failed to load your profile. Please try again later.");
      toast.error(err.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => setIsEditMode(true);
  const handleCancel = () => setIsEditMode(false);

  // Save handler: update local state + refetch to get latest events
  const handleSaveFromEditor = async (updatedOrganizer: Organizer) => {
    // Optimistically update organizer info
    setOrganizer({ ...updatedOrganizer });

    // Refetch full profile to ensure events and latest DB data are up-to-date
    if (updatedOrganizer.id) {
      await fetchOrganizerDetails(updatedOrganizer.id);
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
  if (error || !organizer) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Header />
        <div className="flex flex-col items-center justify-center h-64 px-4">
          <p className="text-red-400 text-lg mb-4 text-center">{error || "Organizer not found"}</p>
          <button
            onClick={() => router.push("/auth/login")}
            className="px-6 py-3 bg-orange-600 hover:bg-orange-700 rounded-lg text-white font-medium transition-colors"
          >
            Go to Login
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <>
      {isEditMode ? (
        <OrganizerProfileEditor 
          organizer={organizer}
          onCancel={handleCancel}
          onSave={handleSaveFromEditor}
        />
      ) : (
        <OrganizerProfileView 
          organizer={organizer} 
          onEdit={handleEdit}
        />
      )}
    </>
  );
}