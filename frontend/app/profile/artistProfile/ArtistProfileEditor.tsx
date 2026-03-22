// profile/artistProfile/ArtistProfileEditor.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import toast from "react-hot-toast";
import { AiOutlineUpload } from "react-icons/ai";
import { Plus, X, Calendar, ArrowRight, RotateCcw } from "lucide-react";
import { 
  Artist, 
  ArtistProfileEditorProps, 
  ActiveTab,
  GENRES,
  NEPALI_CITIES,
  AVAILABILITY_TYPES,
  SET_LENGTHS,
  BAND_ROLES,
  SOCIAL_PLATFORMS,
  THEME_GROUPS,
  UpcomingEvent
} from "@/app/types/artist";
import Form from "@/app/components/Form";

export default function ArtistProfileEditor({ artist, onCancel, onSave }: ArtistProfileEditorProps) {
  const [formData, setFormData] = useState<Artist>({ ...artist });
  const [activeTab, setActiveTab] = useState<ActiveTab>('events'); // Default to events tab
  const [isSavingBasics, setIsSavingBasics] = useState(false);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [isMovingEvent, setIsMovingEvent] = useState<Record<string, boolean>>({});
  const [profilePictureFile, setProfilePictureFile] = useState<File | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [newEventData, setNewEventData] = useState<any>(null);
const [isUploadingGallery, setIsUploadingGallery] = useState(false);
const [selectedImage, setSelectedImage] = useState<string | null>(null);
const [showCatalogModal, setShowCatalogModal] = useState(false);
const [isAddingCatalog, setIsAddingCatalog] = useState(false);
const [newCatalogData, setNewCatalogData] = useState<any>(null);
const [isDeletingCatalog, setIsDeletingCatalog] = useState<Record<string, boolean>>({});
  const router = useRouter();
  const [originalFormData] = useState<Artist>({ ...artist });
  
  const resetForm = () => {
  setFormData({ ...originalFormData });
  setProfilePictureFile(null);
  toast.success("Form reset to original values");
};
// Add this function after your useState declarations
const refreshArtistData = async () => {
  try {
    const response = await fetch(`http://localhost:8000/profile/artist/${artist.id}`, {
      credentials: 'include',
      headers: { 'Accept': 'application/json' },
    });
    
    if (!response.ok) throw new Error("Failed to fetch updated artist data");
    
    const data = await response.json();
    setFormData(data.artist);
    
  } catch (error: any) {
    console.error("Error refreshing artist data:", error);
    toast.error("Failed to refresh data. Please reload the page.");
  }
};
  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle genres (multi-select)
  const toggleGenre = (genre: string) => {
    setFormData(prev => ({
      ...prev,
      genres: prev.genres?.includes(genre)
        ? prev.genres.filter(g => g !== genre)
        : [...(prev.genres || []), genre]
    }));
  };

  // Handle band members
  const handleBandMemberChange = (index: number, field: keyof typeof formData.band_members[0], value: string) => {
    const updatedMembers = [...(formData.band_members || [])];
    updatedMembers[index] = { ...updatedMembers[index], [field]: value };
    setFormData(prev => ({ ...prev, band_members: updatedMembers }));
  };

  const addBandMember = () => {
    setFormData(prev => ({
      ...prev,
      band_members: [...(prev.band_members || []), { name: '', role: '' }]
    }));
  };

  const removeBandMember = (index: number) => {
    setFormData(prev => ({
      ...prev,
      band_members: prev.band_members.filter((_, i) => i !== index)
    }));
  };

  // Handle social links
  const handleSocialLinkChange = (index: number, field: keyof typeof formData.social_links[0], value: string) => {
    const updatedLinks = [...(formData.social_links || [])];
    updatedLinks[index] = { ...updatedLinks[index], [field]: value };
    setFormData(prev => ({ ...prev, social_links: updatedLinks }));
  };

  const addSocialLink = () => {
    setFormData(prev => ({
      ...prev,
      social_links: [...(prev.social_links || []), { platform: '', url: '' }]
    }));
  };

  const removeSocialLink = (index: number) => {
    setFormData(prev => ({
      ...prev,
      social_links: prev.social_links.filter((_, i) => i !== index)
    }));
  };

  // Handle profile picture upload
  const handleProfilePictureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilePictureFile(file);
      // Create a temporary URL for preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          profile_picture_url: reader.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeProfilePicture = () => {
    setProfilePictureFile(null);
    setFormData(prev => ({
      ...prev,
      profile_picture_url: ""
    }));
  };
const validateBasics = (data: Artist): string[] => {
  const errors: string[] = [];

  // Stage/Band Name validation
  if (!data.stage_name || data.stage_name.trim() === '') {
    errors.push("Stage/Band name is required");
  } else if (data.stage_name.length < 2) {
    errors.push("Stage/Band name must be at least 2 characters");
  } else if (data.stage_name.length > 100) {
    errors.push("Stage/Band name must be less than 100 characters");
  }

  // City validation
  if (!data.city || data.city.trim() === '') {
    errors.push("City is required");
  } else if (!NEPALI_CITIES.includes(data.city)) {
    errors.push("Please select a valid city from the list");
  }

  // Description validation
  if (!data.description || data.description.trim() === '') {
    errors.push("Description is required");
  } else if (data.description.length < 50) {
    errors.push("Description should be at least 50 characters");
  } else if (data.description.length > 2000) {
    errors.push("Description must be less than 2000 characters");
  }

  // Genres validation
  if (!data.genres || data.genres.length === 0) {
    errors.push("At least one genre is required");
  }

  // Band members validation (if artist_type is 'band')
  if (data.artist_type === 'band') {
    if (!data.band_members || data.band_members.length === 0) {
      errors.push("At least one band member is required");
    } else {
      data.band_members.forEach((member, index) => {
        if (!member.name || member.name.trim() === '') {
          errors.push(`Band member #${index + 1} must have a name`);
        }
        if (!member.role || member.role.trim() === '') {
          errors.push(`Band member #${index + 1} must have a role selected`);
        }
      });
    }
  }

  // Social links validation
  if (data.social_links && data.social_links.length > 0) {
    data.social_links.forEach((link, index) => {
      // Only validate if platform is selected
      if (link.platform && link.platform.trim() !== '') {
        // Check if URL is provided
        if (!link.url || link.url.trim() === '') {
          errors.push(`URL is required for ${link.platform}`);
        } else {
          const url = link.url.trim().toLowerCase();
          
          // Check if it starts with http:// or https://
          if (!url.startsWith('http://') && !url.startsWith('https://')) {
            errors.push(`${link.platform} URL must start with http:// or https://`);
          }
          
          // Check if it contains .com (or other common TLDs)
          const hasValidTLD = url.includes('.com') || 
                              url.includes('.org') || 
                              url.includes('.net') || 
                              url.includes('.io') || 
                              url.includes('.co') || 
                              url.includes('.np') ||
                              url.includes('.com.np');
          
          if (!hasValidTLD) {
            errors.push(`${link.platform} URL must contain a valid domain (e.g., .com, .org, .net, .np)`);
          }

          // Additional platform-specific validation
          if (link.platform.toLowerCase().includes('instagram') && !url.includes('instagram.com')) {
            errors.push(`Instagram URL should contain instagram.com`);
          }
          if (link.platform.toLowerCase().includes('facebook') && !url.includes('facebook.com')) {
            errors.push(`Facebook URL should contain facebook.com`);
          }
          if (link.platform.toLowerCase().includes('youtube') && !url.includes('youtube.com') && !url.includes('youtu.be')) {
            errors.push(`YouTube URL should contain youtube.com or youtu.be`);
          }
          if (link.platform.toLowerCase().includes('twitter') && !url.includes('twitter.com') && !url.includes('x.com')) {
            errors.push(`Twitter URL should contain twitter.com or x.com`);
          }
          if (link.platform.toLowerCase().includes('tiktok') && !url.includes('tiktok.com')) {
            errors.push(`TikTok URL should contain tiktok.com`);
          }
        }
      }
    });
  }

  return errors;
};

// Validation function for events
const validateNewEvent = (event: any): string[] => {
  const errors: string[] = [];

  if (!event?.event_title?.trim()) {
    errors.push("Event title is required");
  }

  if (!event?.city?.trim()) {
    errors.push("City is required");
  } else if (!NEPALI_CITIES.includes(event.city)) {
    errors.push("Please select a valid city");
  }

  if (!event?.venue?.trim()) {
    errors.push("Venue is required");
  }

  if (!event?.genre?.trim()) {
    errors.push("Genre is required");
  }

  if (!event?.event_date) {
    errors.push("Event date is required");
  } else {
    const eventDate = new Date(event.event_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (eventDate < today) {
      errors.push("Event date cannot be in the past");
    }
  }

  if (event?.ticket_price && event.ticket_price.trim() !== '') {
    const priceRegex = /^(Rs\.?\s?\d+|NRs\.?\s?\d+|\$\s?\d+|Free)$/i;
    if (!priceRegex.test(event.ticket_price.trim())) {
      errors.push("Invalid ticket price format. Use formats like: 'Rs. 500', 'NRs. 500', '$10', or 'Free'");
    }
  }

  return errors;
};

// Validation function for catalog items
const validateCatalogItem = (item: any): string[] => {
  const errors: string[] = [];

  if (!item?.projectName?.trim()) {
    errors.push("Project name is required");
  }

  if (!item?.projectType?.trim()) {
    errors.push("Project type is required");
  }

  if (!item?.releaseYear?.trim()) {
    errors.push("Release year is required");
  } else {
    const year = parseInt(item.releaseYear);
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1900 || year > currentYear + 1) {
      errors.push(`Release year must be between 1900 and ${currentYear + 1}`);
    }
  }

  if (item?.youtubeLink && item.youtubeLink.trim() !== '') {
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;
    if (!youtubeRegex.test(item.youtubeLink)) {
      errors.push("Invalid YouTube URL");
    }
  }

  return errors;
};
  // Handle save basics
// Handle save basics
const handleSaveBasics = async () => {
  // Frontend validation
  const validationErrors = validateBasics(formData);
  
  if (validationErrors.length > 0) {
    validationErrors.forEach(error => toast.error(error));
    return;
  }

  setIsSavingBasics(true);
  
  try {
    const formDataToSend = new FormData();
    
    // Append all basic fields
    formDataToSend.append("stageName", formData.stage_name);
    formDataToSend.append("city", formData.city);
    formDataToSend.append("description", formData.description);
    formDataToSend.append("themeColor", formData.theme_color);
    formDataToSend.append("availability", formData.availability || "");
    formDataToSend.append("setLength", formData.set_length || "");
    formDataToSend.append("openForBookings", formData.open_for_bookings);
    formDataToSend.append("openToCollabs", formData.open_to_collabs);
    
    // Append JSON fields
    formDataToSend.append("genres", JSON.stringify(formData.genres));
    formDataToSend.append("bandMembers", JSON.stringify(formData.band_members));
    formDataToSend.append("socialLinks", JSON.stringify(formData.social_links));
    
    // Append profile picture if changed
    if (profilePictureFile) {
      formDataToSend.append("profile_picture", profilePictureFile);
    }

    const response = await fetch("http://localhost:8000/profile/artist/edit/basics", {
      method: "PUT",
      credentials: "include",
      body: formDataToSend,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to save basics");
    }
    
    // Refresh local data
    await refreshArtistData();
    
    // Check response structure and pass appropriate data to parent
    if (data.artist) {
      // If response has artist property
      onSave(data.artist);
    } else if (data.id || data.stage_name) {
      // If response IS the artist object itself
      onSave(data as Artist);
    } else {
      // If no artist data in response, use the refreshed formData
      onSave(formData);
    }
    
    toast.success("Basics updated successfully!");
    
    // Clear the profile picture file state after successful upload
    setProfilePictureFile(null);
    
  } catch (error: any) {
    console.error("Error saving basics:", error);
    toast.error(error.message || "Failed to save basics. Please try again.");
  } finally {
    setIsSavingBasics(false);
  }
};

  // Handle create new upcoming event
const handleCreateUpcomingEvent = async () => {
  if (!newEventData) {
    toast.error("Please fill in the event details");
    return;
  }

  // Frontend validation
  const validationErrors = validateNewEvent(newEventData);
  
  if (validationErrors.length > 0) {
    validationErrors.forEach(error => toast.error(error));
    return;
  }

  setIsCreatingEvent(true);
  
  try {
    const formDataToSend = new FormData();
    
    // Append all event fields
    formDataToSend.append("eventTitle", newEventData.event_title);
    formDataToSend.append("artistName", newEventData.artist_name);
    formDataToSend.append("city", newEventData.city);
    formDataToSend.append("venue", newEventData.venue);
    formDataToSend.append("genre", newEventData.genre);
    formDataToSend.append("eventDate", newEventData.event_date);
    formDataToSend.append("ticketPrice", newEventData.ticket_price || "");
    
    // Append poster if exists
    if (newEventData.poster_url instanceof File) {
      formDataToSend.append("poster", newEventData.poster_url);
    }

    const response = await fetch("http://localhost:8000/profile/artist/upcoming-event", {
      method: "POST",
      credentials: "include",
      body: formDataToSend,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to create event");
    }

    // Add the new event to the local state with the returned ID
    const newEvent = {
      ...newEventData,
      id: data.eventId,
    };

    setFormData(prev => ({
      ...prev,
      artist_upcoming_events: [...(prev.artist_upcoming_events || []), newEvent]
    }));

    toast.success("Event created successfully!");
    await refreshArtistData();
    setShowEventModal(false);
    setNewEventData(null);
    
  } catch (error: any) {
    console.error("Error creating event:", error);
    toast.error(error.message || "Failed to create event. Please try again.");
  } finally {
    setIsCreatingEvent(false);
  }
};

  // Handle move event to past performances
  const handleMoveToPast = async (eventId: string) => {
    setIsMovingEvent(prev => ({ ...prev, [eventId]: true }));
    
    try {
      const response = await fetch("http://localhost:8000/profile/artist/move-to-past", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ eventId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to move event");
      }

      // Remove the event from upcoming events
      setFormData(prev => ({
        ...prev,
        artist_upcoming_events: prev.artist_upcoming_events?.filter(e => e.id !== eventId) || []
      }));

      toast.success("Event moved to past performances!");
      await refreshArtistData();
      
    } catch (error: any) {
      console.error("Error moving event:", error);
      toast.error(error.message || "Failed to move event. Please try again.");
    } finally {
      setIsMovingEvent(prev => ({ ...prev, [eventId]: false }));
    }
  };
const handleAddGalleryImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const files = e.target.files;
  if (!files || files.length === 0) return;

  setIsUploadingGallery(true);
  const formData = new FormData();
  
  for (let i = 0; i < files.length; i++) {
    formData.append("images", files[i]);
  }

  try {
    const response = await fetch("http://localhost:8000/profile/artist/gallery/add", {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to upload images");
    }

    await refreshArtistData();
    toast.success("Gallery images added successfully!");
    
  } catch (error: any) {
    console.error("Error uploading gallery images:", error);
    toast.error(error.message || "Failed to upload images");
  } finally {
    setIsUploadingGallery(false);
  }
};

const handleDeleteGalleryImage = async (imageUrl: string, e: React.MouseEvent) => {
  e.stopPropagation(); // Prevent the click from triggering the parent's onClick
  
  // Show confirmation toast
  toast((t) => (
    <div className="bg-white rounded-lg p-4 shadow-xl">
      <p className="text-gray-900 font-medium mb-3">Delete Image</p>
      <p className="text-gray-600 text-sm mb-4">Are you sure you want to delete this image? This action cannot be undone.</p>
      <div className="flex gap-2 justify-end">
        <button
          onClick={() => {
            toast.dismiss(t.id);
          }}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={async () => {
            toast.dismiss(t.id);
            
            // Show loading toast
            const loadingToast = toast.loading("Deleting image...");
            
            try {
              const response = await fetch("http://localhost:8000/profile/artist/gallery/delete", {
                method: "DELETE",
                credentials: "include",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ imageUrl }),
              });

              const data = await response.json();

              if (!response.ok) {
                throw new Error(data.error || "Failed to delete image");
              }

              await refreshArtistData();
              
              toast.success("Image deleted successfully!", { id: loadingToast });
              
            } catch (error: any) {
              console.error("Error deleting image:", error);
              toast.error(error.message || "Failed to delete image", { id: loadingToast });
            }
          }}
          className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  ), {
    duration: 10000,
    position: 'top-center',
  });
};

// Handle add catalog item
const handleAddCatalogItem = async () => {
  if (!newCatalogData) {
    toast.error("Please fill in the project details");
    return;
  }

  // Frontend validation
  const validationErrors = validateCatalogItem(newCatalogData);
  
  if (validationErrors.length > 0) {
    validationErrors.forEach(error => toast.error(error));
    return;
  }

  setIsAddingCatalog(true);
  
  try {
    const formDataToSend = new FormData();
    
    // Append all catalog fields
    formDataToSend.append("projectName", newCatalogData.projectName);
    formDataToSend.append("projectType", newCatalogData.projectType);
    formDataToSend.append("releaseYear", newCatalogData.releaseYear);
    formDataToSend.append("youtubeLink", newCatalogData.youtubeLink || "");
    
    // Append cover art if exists
    if (newCatalogData.coverArt instanceof File) {
      formDataToSend.append("coverArt", newCatalogData.coverArt);
    }

    const response = await fetch("http://localhost:8000/profile/artist/catalog/add", {
      method: "POST",
      credentials: "include",
      body: formDataToSend,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to add catalog item");
    }

    toast.success("Catalog item added successfully!");
    await refreshArtistData();
    setShowCatalogModal(false);
    setNewCatalogData(null);
    
  } catch (error: any) {
    console.error("Error adding catalog item:", error);
    toast.error(error.message || "Failed to add catalog item");
  } finally {
    setIsAddingCatalog(false);
  }
};

// Handle delete catalog item
const handleDeleteCatalogItem = async (projectName: string, releaseYear: string, e: React.MouseEvent, coverArt?: string) => {
  e.stopPropagation(); // Prevent click from triggering parent
  
  // Create a unique key for this item
  const itemKey = `${projectName}-${releaseYear}`;
  
  // Show confirmation toast
  toast((t) => (
    <div className="bg-white rounded-lg p-4 shadow-xl">
      <p className="text-gray-900 font-medium mb-3">Delete Catalog Item</p>
      <p className="text-gray-600 text-sm mb-4">Are you sure you want to delete "{projectName}"? This action cannot be undone.</p>
      <div className="flex gap-2 justify-end">
        <button
          onClick={() => {
            toast.dismiss(t.id);
          }}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={async () => {
            toast.dismiss(t.id);
            
            // Set loading state for this specific item
            setIsDeletingCatalog(prev => ({ ...prev, [itemKey]: true }));
            
            // Show loading toast
            const loadingToast = toast.loading("Deleting catalog item...");
            
            try {
              const response = await fetch("http://localhost:8000/profile/artist/catalog/delete", {
                method: "DELETE",
                credentials: "include",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ 
                  projectName, 
                  releaseYear 
                }),
              });

              const data = await response.json();

              if (!response.ok) {
                throw new Error(data.error || "Failed to delete catalog item");
              }

              await refreshArtistData();
              
              toast.success("Catalog item deleted successfully!", { id: loadingToast });
              
            } catch (error: any) {
              console.error("Error deleting catalog item:", error);
              toast.error(error.message || "Failed to delete catalog item", { id: loadingToast });
            } finally {
              setIsDeletingCatalog(prev => ({ ...prev, [itemKey]: false }));
            }
          }}
          className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  ), {
    duration: 10000,
    position: 'top-center',
  });
};

  // Helper function for theme color
  const glowStyle = {
    boxShadow: `0 0 30px ${formData.theme_color}55`,
  };

  const themeBgStyle = (opacity: number = 0.1) => {
    return { backgroundColor: formData?.theme_color ? `${formData.theme_color}${Math.round(opacity * 100).toString(16).padStart(2, '0')}` : '#F973161A' };
  };

  // Back button component
  const BackButton = () => (
    <div className="mb-8 flex justify-between items-center">
      <button
        onClick={onCancel}
        className="flex items-center gap-2 text-gray-400 hover:text-orange-600 transition-colors group font-abhaya"
      >
        <i className="fas fa-arrow-left group-hover:-translate-x-1 transition-transform"></i>
        <span>Back to Profile</span>
      </button>
    </div>
  );

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  // Theme color style for display
  const themeStyle = (opacity: number = 1) => {
    return { color: formData?.theme_color ? `${formData.theme_color}` : '#F97316' };
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <Header />

      <main className="px-4 md:px-10 py-10 max-w-4xl mx-auto">
        <BackButton />
        
        {/* ========== SECTION 1: ARTIST IDENTITY ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5 mb-8">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: formData.theme_color }}></span>
            Artist Identity
          </h2>
          
          {/* Artist Type */}
          <div>
            <label className="block mb-3 text-gray-300 font-medium">Artist / Band Type *</label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, artist_type: "solo" }))}
                className={`flex-1 py-3 rounded-xl border-2 transition-all ${
                  formData.artist_type === "solo" ? "border-white bg-white/10" : "border-gray-700 hover:border-gray-500"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <div
                    className={`w-5 h-5 rounded-full border-2 ${
                      formData.artist_type === "solo" ? "border-white bg-white" : "border-gray-500"
                    }`}
                  />
                  Solo Artist
                </div>
              </button>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, artist_type: "band" }))}
                className={`flex-1 py-3 rounded-xl border-2 transition-all ${
                  formData.artist_type === "band" ? "border-white bg-white/10" : "border-gray-700 hover:border-gray-500"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <div
                    className={`w-5 h-5 rounded-full border-2 ${
                      formData.artist_type === "band" ? "border-white bg-white" : "border-gray-500"
                    }`}
                  />
                  Band / Group
                </div>
              </button>
            </div>
          </div>

          {/* Stage Name */}
          <div>
            <label className="block mb-2 text-gray-300 font-medium">
              {formData.artist_type === "solo" ? "Stage Name" : "Band Name"} *
            </label>
            <input
              type="text"
              name="stage_name"
              value={formData.stage_name}
              onChange={handleInputChange}
              className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10 focus:outline-none focus:border-orange-600 transition-colors"
              style={glowStyle}
              placeholder={formData.artist_type === "solo" ? "Enter your stage name" : "Enter your band name"}
            />
          </div>

          {/* Band Members (conditional) */}
          {formData.artist_type === "band" && (
            <div className="space-y-4">
              <label className="block text-gray-300 font-medium">Band Members *</label>
              {formData.band_members?.map((member, index) => (
                <div key={index} className="flex gap-3">
                  <input
                    type="text"
                    value={member.name}
                    onChange={(e) => handleBandMemberChange(index, 'name', e.target.value)}
                    placeholder="Name"
                    className="flex-1 p-4 rounded-xl bg-[#10121d] border border-white/10 focus:outline-none focus:border-orange-600"
                    style={glowStyle}
                  />
                  <select
                    value={member.role}
                    onChange={(e) => handleBandMemberChange(index, 'role', e.target.value)}
                    className="flex-1 p-4 rounded-xl bg-[#10121d] border border-white/10 focus:outline-none focus:border-orange-600"
                    style={glowStyle}
                  >
                    <option value="">Select Role</option>
                    {BAND_ROLES.map((role) => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                  {formData.band_members.length > 1 && (
                    <button
                      onClick={() => removeBandMember(index)}
                      className="p-4 bg-red-600 hover:bg-red-700 rounded-xl"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addBandMember}
                className="flex items-center justify-center gap-2 py-3 bg-green-600 hover:bg-green-700 rounded-xl w-full"
              >
                <Plus size={18} />
                Add Band Member
              </button>
            </div>
          )}
        </div>

        {/* ========== SECTION 2: ACCOUNT INFORMATION ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5 mb-8">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: formData.theme_color }}></span>
            Account Information
          </h2>
          
          {/* Email - Non-editable display */}
          <div>
            <label className="block mb-2 text-gray-300 font-medium">Email Address *</label>
            <div className="w-full p-4 rounded-xl bg-[#10121d]/50 border border-white/10 text-gray-400 cursor-not-allowed">
              {formData.email}
            </div>
            <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
          </div>
        </div>

        {/* ========== SECTION 3: ARTIST PROFILE ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5 mb-8">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: formData.theme_color }}></span>
            Artist Profile
          </h2>
          
          {/* Profile Picture */}
          <div>
            <label className="block mb-3 text-gray-300 font-medium">Profile Picture *</label>
            {formData.profile_picture_url ? (
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-white/20">
                    <img
                      src={formData.profile_picture_url}
                      alt={formData.stage_name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png";
                      }}
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-green-400">Profile picture set</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <label className="flex-1 p-3 bg-[#10121d] rounded-xl border border-white/10 cursor-pointer flex items-center justify-center gap-2 hover:border-white/30 transition-colors">
                    <AiOutlineUpload size={18} />
                    <span>Change Picture</span>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleProfilePictureUpload}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={removeProfilePicture}
                    className="px-4 py-3 bg-red-600 hover:bg-red-700 rounded-xl transition-colors flex items-center justify-center gap-2"
                  >
                    <X size={16} />
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <>
                <label className="w-full p-4 bg-[#10121d] rounded-xl border border-white/10 cursor-pointer flex items-center justify-center gap-2 hover:border-white/30 transition-colors">
                  <AiOutlineUpload size={20} />
                  <span>Upload Profile Picture</span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleProfilePictureUpload}
                  />
                </label>
              </>
            )}
          </div>

          {/* City */}
          <div>
            <label className="block mb-2 text-gray-300 font-medium">City *</label>
            <select
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10 focus:outline-none focus:border-orange-600 transition-colors"
              style={glowStyle}
            >
              <option value="">Select your city</option>
              {NEPALI_CITIES.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block mb-2 text-gray-300 font-medium">Artist Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10 focus:outline-none focus:border-orange-600 transition-colors"
              style={glowStyle}
              placeholder="Tell us about yourself, your music style, influences, journey, and what makes your art unique..."
            />
          </div>
        </div>

        {/* ========== SECTION 4: MUSIC & PERFORMANCE ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5 mb-8">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: formData.theme_color }}></span>
            Music & Performance
          </h2>
          
          {/* Primary Genre */}
          <div>
            <label className="block mb-3 text-gray-300 font-medium">Primary Genre (Select multiple) *</label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((genre) => (
                <button
                  type="button"
                  key={genre}
                  onClick={() => toggleGenre(genre)}
                  className={`px-4 py-2 rounded-lg border transition-all ${
                    formData.genres?.includes(genre) 
                      ? 'border-white bg-white/20' 
                      : 'border-gray-700 hover:border-gray-500'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* Theme Color */}
          <div>
            <label className="block mb-3 text-gray-300 font-medium">Theme Color</label>
            <select
              value={formData.theme_color}
              onChange={(e) => setFormData(prev => ({ ...prev, theme_color: e.target.value }))}
              className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10 focus:outline-none focus:border-orange-600 transition-colors"
              style={glowStyle}
            >
              {Object.entries(THEME_GROUPS).map(([group, colors]) => (
                <optgroup key={group} label={group}>
                  {colors.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* Availability Type */}
          <div>
            <label className="block mb-3 text-gray-300 font-medium">Availability Type (Optional)</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {AVAILABILITY_TYPES.map((type) => (
                <button
                  type="button"
                  key={type.value}
                  onClick={() => setFormData(prev => ({ ...prev, availability: type.value }))}
                  className={`py-3 rounded-xl border-2 transition-all ${
                    formData.availability === type.value ? "border-white bg-white/10" : "border-gray-700 hover:border-gray-500"
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <div
                      className={`w-4 h-4 rounded-full border-2 ${
                        formData.availability === type.value ? "border-white bg-white" : "border-gray-500"
                      }`}
                    />
                    {type.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Typical Set Length */}
          <div>
            <label className="block mb-3 text-gray-300 font-medium">Typical Set Length (Optional)</label>
            <select
              name="set_length"
              value={formData.set_length || ''}
              onChange={handleInputChange}
              className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10 focus:outline-none focus:border-orange-600 transition-colors"
              style={glowStyle}
            >
              <option value="">Select set length</option>
              {SET_LENGTHS.map((length) => (
                <option key={length} value={length}>{length}</option>
              ))}
            </select>
          </div>
        </div>

       {/* ========== SECTION 5: SOCIAL LINKS ========== */}
<div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5 mb-8">
  <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
    <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: formData.theme_color }}></span>
    Social Links
  </h2>
  
  <div className="space-y-3">
    {formData.social_links?.map((link, index) => (
      <div key={index} className="flex gap-3 items-start">
        <select
          value={link.platform}
          onChange={(e) => handleSocialLinkChange(index, 'platform', e.target.value)}
          className="w-1/3 p-4 rounded-xl bg-[#10121d] border border-white/10 focus:outline-none focus:border-orange-600 h-[60px]"
          style={glowStyle}
        >
          <option value="">Select Platform</option>
          {SOCIAL_PLATFORMS.map((platform) => (
            <option key={platform} value={platform}>{platform}</option>
          ))}
        </select>
        <input
          type="text"
          value={link.url}
          onChange={(e) => handleSocialLinkChange(index, 'url', e.target.value)}
          placeholder="https://..."
          className="flex-1 p-4 rounded-xl bg-[#10121d] border border-white/10 focus:outline-none focus:border-orange-600 h-[60px]"
          style={glowStyle}
        />
        {formData.social_links.length > 1 && (
          <button
            onClick={() => removeSocialLink(index)}
            className="p-4 bg-red-600 hover:bg-red-700 rounded-xl h-[60px] w-[60px] flex items-center justify-center"
          >
            <X size={18} />
          </button>
        )}
      </div>
    ))}
    <button
      type="button"
      onClick={addSocialLink}
      className="flex items-center justify-center gap-2 py-4 bg-green-600 hover:bg-green-700 rounded-xl w-full h-[60px]"
    >
      <Plus size={18} />
      Add Social Link
    </button>
  </div>
</div>

        {/* ========== SECTION 6: BOOKINGS & COLLABORATIONS ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5 mb-8">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: formData.theme_color }}></span>
            Bookings & Collaborations
          </h2>
          
          <div className="space-y-4">
            {/* Open for Bookings */}
            <div className="flex items-center justify-between">
              <span className="text-gray-300 font-medium">Open for Bookings? *</span>
              <div className="flex gap-4">
                {["yes", "no"].map((option) => (
                  <button
                    type="button"
                    key={option}
                    onClick={() => setFormData(prev => ({ ...prev, open_for_bookings: option }))}
                    className={`px-6 py-2 rounded-lg border-2 ${
                      formData.open_for_bookings === option ? "border-white bg-white/10" : "border-gray-700"
                    }`}
                  >
                    {option === "yes" ? "Yes" : "No"}
                  </button>
                ))}
              </div>
            </div>

            {/* Open to Collaborations */}
            <div className="flex items-center justify-between">
              <span className="text-gray-300 font-medium">Open to Collaborations? *</span>
              <div className="flex gap-4">
                {["yes", "maybe", "no"].map((option) => (
                  <button
                    type="button"
                    key={option}
                    onClick={() => setFormData(prev => ({ ...prev, open_to_collabs: option }))}
                    className={`px-6 py-2 rounded-lg border-2 ${
                      formData.open_to_collabs === option ? "border-white bg-white/10" : "border-gray-700"
                    }`}
                  >
                    {option === "yes" ? "Yes" : option === "maybe" ? "Maybe" : "No"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SAVE BASICS BUTTONS */}
<div className="flex justify-end gap-4 mb-12">
  <button
    type="button"
    onClick={resetForm}
    className="px-8 py-4 bg-gray-700 hover:bg-gray-600 rounded-xl text-lg font-medium transition-colors flex items-center gap-2"
  >
    <RotateCcw size={20} />
    Reset Form
  </button>
  <button
    onClick={handleSaveBasics}
    disabled={isSavingBasics}
    className="px-8 py-4 bg-orange-600 hover:bg-orange-700 rounded-xl text-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
  >
    {isSavingBasics ? (
      <>
        <i className="fas fa-spinner fa-spin"></i>
        Saving Basics...
      </>
    ) : (
      <>
        <i className="fas fa-save"></i>
        Save Basics
      </>
    )}
  </button>
</div>

        {/* SECTION TABS */}
        <div className="mb-8 border-b border-gray-800">
          <div className="flex gap-8">
            {[
              { id: 'catalog', label: 'Artist Catalog', count: formData.artist_catalog?.length || 0 },
              { id: 'events', label: 'Upcoming Events', count: formData.artist_upcoming_events?.length || 0 },
              { id: 'past', label: 'Past Performances', count: formData.past_performances?.length || 0 },
              { id: 'gallery', label: 'Gallery', count: formData.gallery_images?.length || 0 },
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
                  <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: formData.theme_color || '#F97316' }}></div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* TAB CONTENT */}

        {/* CATALOG TAB */}
{activeTab === 'catalog' && (
  <div className="space-y-8">
    {/* Header with Add New button */}
    <div className="flex justify-between items-center">
      <h3 className="text-xl font-semibold text-white">Artist Catalog</h3>
      <button
        onClick={() => setShowCatalogModal(true)}
        className="px-4 py-2 bg-orange-600 hover:bg-orange-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
      >
        <Plus size={16} />
        Add New Project
      </button>
    </div>
    
    {/* Display catalog items */}
    {formData.artist_catalog && formData.artist_catalog.length > 0 ? (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 md:gap-8 text-center">
        {formData.artist_catalog.map((project, index) => {
          const hasValidLink = project.youtubeLink && (project.youtubeLink.startsWith('http://') || project.youtubeLink.startsWith('https://'));
          const itemKey = `${project.projectName}-${project.releaseYear}`;
          const isDeleting = isDeletingCatalog[itemKey];
          
          return (
            <div key={index} className="group relative">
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
                
                {/* Delete button overlay on hover */}
                <button
                onClick={(e) => handleDeleteCatalogItem(project.projectName || '', project.releaseYear || '', e, project.coverArt)}
                disabled={isDeleting}
                className="absolute top-2 left-2 w-8 h-8 bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center hover:bg-red-700 disabled:opacity-50"
                >
                {isDeleting ? (
                    <i className="fas fa-spinner fa-spin text-xs"></i>
                ) : (
                    <X size={16} />
                )}
                </button>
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
      <div className="text-center py-12 border border-dashed border-gray-800 rounded-lg">
        <p className="text-gray-500">No catalog items available</p>
        <p className="text-sm text-gray-600 mt-2">Click "Add New Project" to add your first project</p>
      </div>
    )}

    {/* Modal for adding new catalog item */}
    {showCatalogModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <div className="bg-[#0a0a0a] rounded-2xl border border-gray-800 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">Add New Project</h3>
              <button
                onClick={() => {
                  setShowCatalogModal(false);
                  setNewCatalogData(null);
                }}
                className="text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            
            {/* Form for creating new catalog item */}
            <Form
              mode="catalog"
              items={[{
                coverArt: '',
                projectName: '',
                projectType: '',
                releaseYear: '',
                youtubeLink: ''
              }]}
              onChange={(items) => {
                setNewCatalogData(items[0]);
              }}
              themeColor={formData.theme_color}
              disabled={isAddingCatalog}
            />

            {/* Save button */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowCatalogModal(false);
                  setNewCatalogData(null);
                }}
                className="px-6 py-2 border border-gray-700 hover:border-gray-600 rounded-lg text-sm font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCatalogItem}
                disabled={isAddingCatalog || !newCatalogData}
                className="px-6 py-2 bg-orange-600 hover:bg-orange-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isAddingCatalog ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    Add Project
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
)}

       {/* UPCOMING EVENTS TAB */}
{activeTab === 'events' && (
  <div className="space-y-8">
    {/* Header with Add New button and disclaimer */}
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold text-white">Upcoming Events</h3>
        <button
          onClick={() => setShowEventModal(true)}
          className="px-4 py-2 bg-orange-600 hover:bg-orange-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
        >
          <Plus size={16} />
          Add New Event
        </button>
      </div>
      
      {/* Disclaimer Message */}
      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="text-yellow-500 mt-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1 text-sm text-gray-300">
            <p className="font-medium text-yellow-500 mb-1">Important: Events are final once created</p>
            <p className="mb-2">Once an event is published, it will be visible to the public and tickets can be purchased. Events cannot be edited or deleted after creation.</p>
            <p className="flex items-center gap-2">
              <span>If you need to cancel or modify an event, please</span>
              <a 
                href="mailto:admin@himalayanharmonics.com?subject=Event%20Modification%20Request&body=Event%20ID:%20[Please%20provide%20the%20event%20ID]%0D%0A%0D%0AReason%20for%20modification/cancellation:"
                className="text-orange-500 hover:text-orange-400 underline inline-flex items-center gap-1"
              >
                contact the admin
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
    
    {/* Display existing events (view-only) */}
    {formData.artist_upcoming_events && formData.artist_upcoming_events.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-center">
        {formData.artist_upcoming_events.map((event) => {
          const isPast = new Date(event.event_date) < new Date();
          
          return (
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
                
                {/* Move to Past Button for events that have passed */}
                {isPast && (
                  <button
                    onClick={() => handleMoveToPast(event.id)}
                    disabled={isMovingEvent[event.id]}
                    className="mt-4 w-full px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isMovingEvent[event.id] ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        Moving...
                      </>
                    ) : (
                      <>
                        <ArrowRight size={16} />
                        Move to Past Performances
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    ) : (
      <p className="text-center text-gray-500 text-lg py-12">No upcoming events</p>
    )}

    {/* Modal for adding new event */}
    {showEventModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <div className="bg-[#0a0a0a] rounded-2xl border border-gray-800 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">Add New Event</h3>
              <button
                onClick={() => {
                  setShowEventModal(false);
                  setNewEventData(null);
                }}
                className="text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            
            {/* Form for creating new event */}
            <Form
              mode="upcoming"
              items={[{
                id: 'new',
                event_title: '',
                artist_name: formData.stage_name,
                city: '',
                venue: '',
                genre: '',
                event_date: '',
                ticket_price: '',
                poster_url: ''
              }]}
              onChange={(items) => {
                setNewEventData(items[0]);
              }}
              themeColor={formData.theme_color}
              disabled={isCreatingEvent}
            />

            {/* Save button */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowEventModal(false);
                  setNewEventData(null);
                }}
                className="px-6 py-2 border border-gray-700 hover:border-gray-600 rounded-lg text-sm font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateUpcomingEvent}
                disabled={isCreatingEvent || !newEventData}
                className="px-6 py-2 bg-orange-600 hover:bg-orange-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isCreatingEvent ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    Create Event
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
)}

        {/* PAST PERFORMANCES TAB */}
{activeTab === 'past' && (
  <div className="space-y-8">
    {/* Disclaimer Message */}
    <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <div className="text-blue-500 mt-0.5">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="flex-1 text-sm text-gray-300">
          <p className="font-medium text-blue-500 mb-1">About Past Performances</p>
          <p className="mb-2">You cannot create, update, or delete past performances here. Your past performances will automatically appear when:</p>
          <ul className="list-disc list-inside space-y-1 text-gray-400">
            <li>You mark an upcoming event as completed (using the "Move to Past" button)</li>
            <li>You perform at an event organized through our platform</li>
          </ul>
          <p className="mt-2 text-gray-400">This ensures your performance history remains accurate and verifiable.</p>
        </div>
      </div>
    </div>

    {/* Display past performances */}
    <section className="mb-16">
      {formData.past_performances && formData.past_performances.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 md:gap-8 text-center">
          {formData.past_performances.map((perf, index) => (
            <div key={index} className="group cursor-pointer">
              <div className="aspect-square rounded-xl overflow-hidden mb-3 bg-gray-900 border border-gray-800 group-hover:scale-[1.02] transition-all duration-300">
                {perf.photo ? (
                  <img
                    src={perf.photo}
                    alt={perf.artistName || formData.stage_name}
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
                {perf.artistName || formData.stage_name}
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
        <div className="text-center py-12 border border-dashed border-gray-800 rounded-lg">
          <p className="text-gray-500">No past performances yet</p>
          <p className="text-sm text-gray-600 mt-2">Past performances will appear here when you mark events as completed</p>
        </div>
      )}
    </section>
  </div>
)}

        {/* GALLERY TAB */}
{activeTab === 'gallery' && (
  <div className="space-y-8">
    {/* Header with Add button */}
    <div className="flex justify-between items-center">
      <h3 className="text-xl font-semibold text-white">Gallery</h3>
      <div className="relative">
        <input
          type="file"
          id="gallery-upload"
          multiple
          accept="image/*"
          onChange={handleAddGalleryImages}
          className="hidden"
          disabled={isUploadingGallery}
        />
        <label
          htmlFor="gallery-upload"
          className={`px-4 py-2 bg-orange-600 hover:bg-orange-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer ${
            isUploadingGallery ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {isUploadingGallery ? (
            <>
              <i className="fas fa-spinner fa-spin"></i>
              Uploading...
            </>
          ) : (
            <>
              <Plus size={16} />
              Add Images
            </>
          )}
        </label>
      </div>
    </div>

    {/* Display gallery images */}
    {formData.gallery_images && formData.gallery_images.length > 0 ? (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {formData.gallery_images.map((image, index) => (
          <div 
            key={index} 
            className="group relative cursor-pointer"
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
            
            {/* Delete button overlay on hover */}
            <button
              onClick={(e) => handleDeleteGalleryImage(image.url, e)}
              className="absolute top-2 right-2 w-8 h-8 bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center hover:bg-red-700"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    ) : (
      <div className="text-center py-12 border border-dashed border-gray-800 rounded-lg">
        <p className="text-gray-500">No gallery images</p>
        <p className="text-sm text-gray-600 mt-2">Click "Add Images" to upload your first gallery image</p>
      </div>
    )}

    {/* Image Preview Modal */}
    {selectedImage && (
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl"
        onClick={() => setSelectedImage(null)}
      >
        <div className="relative max-w-5xl max-h-[90vh] w-full h-full flex items-center justify-center">
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <X size={20} />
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
)}

      </main>

      <Footer />
    </div>
  );
}