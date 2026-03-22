"use client";

import React, { useState, useRef, useEffect } from "react"; 
import { AiOutlineUpload, AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { Plus, X } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

const GENRES = [
  "Hip-Hop / Rap",
  "Rock & Roll",
  "Alternative Rock",
  "Metal / Punk / Ska",
  "R&B / Pop",
  "Electronic/Dance",
  "Jazz",
  "Blues",
  "Classical",
  "Folk/Acoustic",
  "Country",
  "Reggae",
  "World Music",
];

const NEPALI_CITIES = [
  "Kathmandu",
  "Pokhara",
  "Chitwan",
  "Butwal",
  "Dharan",
  "Itahari",
  "Biratchowk",
  "Damak",
];

const PROJECT_TYPES = [
  "Single",
  "EP",
  "Album",
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const YEARS = [
  "2010", "2011", "2012", "2013", "2014", "2015", "2016", "2017", "2018", "2019",
  "2020", "2021", "2022", "2023", "2024", "2025", "2026"
];

const SET_LENGTHS = [
  "15–30 min",
  "30–60 min",
  "60–90 min",
  "90–120 min",
  "120+ min",
];

const AVAILABILITY_TYPES = [
  { label: "Weekends", value: "weekends" },
  { label: "Weekdays", value: "weekdays" },
  { label: "On-demand", value: "on-demand" },
  { label: "Seasonal", value: "seasonal" },
];

const BAND_ROLES = [
  "Vocalist",
  "Guitarist",
  "Bassist",
  "Drummer",
  "Keyboardist",
  "DJ",
  "Violinist",
  "Saxophonist",
  "Backup Vocalist",
  "Producer",
  "Other",
];

const SOCIAL_PLATFORMS = [
  "Instagram",
  "YouTube",
  "Spotify",
  "SoundCloud",
  "TikTok",
  "Facebook",
  "Twitter",
  "Website",
  "Bandcamp",
  "Apple Music",
];

const THEME_GROUPS = {
  "🎤 Hip-Hop / Rap": [
    { name: "Frost White", value: "#F5F5F5" },
    { name: "Street Gold", value: "#FFD700" },
    { name: "Himalayan Orange", value: "#F97316" },
    { name: "Gunmetal Grey", value: "#2B2B2B" },
  ],
  "🎸 Rock & Roll": [
    { name: "Rosso Corsa Red", value: "#D40000" },
    { name: "Royal Blue", value: "#002366" },
    { name: "Vintage Parchment", value: "#D6C7A1" },
  ],
  "🔥 Metal / Punk": [
    { name: "Toxic Neon Green", value: "#39FF14" },
    { name: "Neon Pink", value: "#FF1F8F" },
    { name: "Neon Sky Blue", value: "#00E5FF" },
  ],
  "🎶 General / Pop": [
    { name: "Pure White", value: "#FFFFFF" },
    { name: "Soft Slate", value: "#CBD5E1" },
  ],
};

interface PastPerformance {
  photo: File | string;
  artistName: string;
  city: string;
  month: string;
  year: string;
  genre: string;
}

interface ArtistCatalogItem {
  coverArt: File | string;
  projectName: string;
  projectType: "Single" | "EP" | "Album" | "";
  releaseYear: string;
  youtubeLink: string;
}

interface UpcomingEvent {
  photo: File | string;
  eventTitle: string;
  artistName: string;
  city: string;
  venue: string;
  genre: string;
  eventDate: string;
  ticketPrice: string;
}

interface SocialLink {
  platform: string;
  url: string;
}

interface BandMember {
  name: string;
  role: string;
}

interface FormErrors {
  artistType?: string;
  stageName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  city?: string;
  profilePicture?: string;
  selectedGenres?: string;
  description?: string;
  pastPerformances?: string;
  artistCatalog?: string;
  upcomingEvents?: string;
  openForBookings?: string;
  openToCollabs?: string;
  socialLinks?: string;
  bandMembers?: string;
  agreeToTerms?: string;
  [key: string]: string | undefined;
}

export default function ArtistSignup() {
  const router = useRouter();

  const [stageName, setStageName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [themeColor, setThemeColor] = useState("#F97316");
  const [description, setDescription] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [artistType, setArtistType] = useState<"solo" | "band" | "">("");
  const [availability, setAvailability] = useState("");
  const [setLength, setSetLength] = useState("");
  const [openForBookings, setOpenForBookings] = useState<"yes" | "no" | "">("");
  const [openToCollabs, setOpenToCollabs] = useState<"yes" | "maybe" | "no" | "">("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [galleryImages, setGalleryImages] = useState<File[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

const formRef = useRef<HTMLFormElement>(null);
  // Band members state
  const [bandMembers, setBandMembers] = useState<BandMember[]>([
    { name: "", role: "" }
  ]);

  // Social links state
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([
    { platform: "", url: "" }
  ]);

  // PAST PERFORMANCES 
  const [pastPerformances, setPastPerformances] = useState<PastPerformance[]>([
    { 
      photo: "", 
      artistName: "", 
      city: "", 
      month: "", 
      year: "", 
      genre: "" 
    }
  ]);

  // ARTIST CATALOG - Projects/Releases
  const [artistCatalog, setArtistCatalog] = useState<ArtistCatalogItem[]>([
    {
      coverArt: "",
      projectName: "",
      projectType: "",
      releaseYear: "",
      youtubeLink: ""
    }
  ]);

  // UPCOMING EVENTS - Adapted from Organizer
  const [upcomingEvents, setUpcomingEvents] = useState<UpcomingEvent[]>([
    {
      photo: "",
      eventTitle: "",
      artistName: "",
      city: "",
      venue: "",
      genre: "",
     eventDate: "",
      ticketPrice: ""
    }
  ]);

  const glowStyle = {
    boxShadow: `0 0 30px ${themeColor}55`,
  };


  const addBandMember = () => {
    setBandMembers([...bandMembers, { name: "", role: "" }]);
  };
  const removeBandMember = (idx: number) => {
    if (bandMembers.length > 1) {
      setBandMembers(bandMembers.filter((_, i) => i !== idx));
    }
  };
  const updateBandMember = (idx: number, field: string, value: string) => {
    const updated = [...bandMembers];
    updated[idx][field as keyof typeof updated[0]] = value;
    setBandMembers(updated);
  };

  const addSocialLink = () => {
    setSocialLinks([...socialLinks, { platform: "", url: "" }]);
  };
  const removeSocialLink = (idx: number) => {
    if (socialLinks.length > 1) {
      setSocialLinks(socialLinks.filter((_, i) => i !== idx));
    }
  };
  const updateSocialLink = (idx: number, field: string, value: string) => {
    const updated = [...socialLinks];
    updated[idx][field as keyof typeof updated[0]] = value;
    setSocialLinks(updated);
  };

  const toggleGenre = (genre: string) => {
    setSelectedGenres(prev =>
      prev.includes(genre)
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setGalleryImages(prev => [...prev, ...files]);
  };
  const removeGalleryImage = (idx: number) => {
    setGalleryImages(galleryImages.filter((_, i) => i !== idx));
  };
  useEffect(() => {
    // Auto-fill past performances when stageName changes
    setPastPerformances(prev => 
      prev.map(perf => ({
        ...perf,
        artistName: stageName || perf.artistName // Only update if stageName exists
      }))
    );
  }, [stageName]);

  useEffect(() => {
    // Auto-fill upcoming events when stageName changes
    setUpcomingEvents(prev => 
      prev.map(event => ({
        ...event,
        artistName: stageName || event.artistName // Only update if stageName exists
      }))
    );
  }, [stageName]);

  // PAST PERFORMANCES HANDLERS
  const addPastPerformance = () => {
    setPastPerformances([...pastPerformances, { 
      photo: "", 
      artistName: stageName, 
      city: "", 
      month: "", 
      year: "", 
      genre: "" 
    }]);
  };

  const removePastPerformance = (index: number) => {
    if (pastPerformances.length > 1) {
      setPastPerformances(pastPerformances.filter((_, i) => i !== index));
    }
  };

  const updatePastPerformance = (index: number, field: keyof PastPerformance, value: File | string) => {
    const updated = [...pastPerformances];
    updated[index] = { ...updated[index], [field]: value };
    setPastPerformances(updated);
  };

  const addArtistCatalogItem = () => {
    setArtistCatalog([...artistCatalog, {
      coverArt: "",
      projectName: "",
      projectType: "",
      releaseYear: "",
      youtubeLink: ""
    }]);
  };

  const removeArtistCatalogItem = (index: number) => {
    if (artistCatalog.length > 1) {
      setArtistCatalog(artistCatalog.filter((_, i) => i !== index));
    }
  };

  const updateArtistCatalogItem = (index: number, field: keyof ArtistCatalogItem, value: File | string) => {
    const updated = [...artistCatalog];
    updated[index] = { ...updated[index], [field]: value };
    setArtistCatalog(updated);
  };

  const addUpcomingEvent = () => {
    setUpcomingEvents([...upcomingEvents, {
      photo: "",
      eventTitle: "",
      artistName:stageName,
      city: "",
      venue: "",
      genre: "",
      eventDate: "",
      ticketPrice: ""
    }]);
  };

  const removeUpcomingEvent = (index: number) => {
    if (upcomingEvents.length > 1) {
      setUpcomingEvents(upcomingEvents.filter((_, i) => i !== index));
    }
  };

  const updateUpcomingEvent = (index: number, field: keyof UpcomingEvent, value: File | string) => {
    const updated = [...upcomingEvents];
    updated[index] = { ...updated[index], [field]: value };
    setUpcomingEvents(updated);
  };

  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePassword = (password: string) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d\W_]{8,}$/.test(password);
// ========== ADD VALIDATION FUNCTIONS HERE ==========

// Validation for past performances
const validatePastPerformance = (performance: PastPerformance): string[] => {
  const errors: string[] = [];

  if (!performance.artistName?.trim()) {
    errors.push("Artist name is required for past performance");
  }

  if (!performance.city?.trim()) {
    errors.push("City is required for past performance");
  } else if (!NEPALI_CITIES.includes(performance.city)) {
    errors.push("Please select a valid city for past performance");
  }

  if (!performance.month?.trim()) {
    errors.push("Month is required for past performance");
  }

  if (!performance.year?.trim()) {
    errors.push("Year is required for past performance");
  } else {
    const year = parseInt(performance.year);
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1900 || year > currentYear) {
      errors.push(`Release year must be between 1900 and ${currentYear}`);
    }
  }

  if (!performance.genre?.trim()) {
    errors.push("Genre is required for past performance");
  }

  return errors;
};

// Validation for catalog items
const validateCatalogItem = (item: ArtistCatalogItem): string[] => {
  const errors: string[] = [];

  if (!item.projectName?.trim()) {
    errors.push("Project name is required");
  }

  if (!item.projectType?.trim()) {
    errors.push("Project type is required");
  }

  if (!item.releaseYear?.trim()) {
    errors.push("Release year is required");
  } else {
    const year = parseInt(item.releaseYear);
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1900 || year > currentYear) {
      errors.push(`Release year must be between 1900 and ${currentYear}`);
    }
  }

  if (item.youtubeLink && item.youtubeLink.trim() !== '') {
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;
    if (!youtubeRegex.test(item.youtubeLink)) {
      errors.push("Invalid YouTube URL");
    }
  }

  return errors;
};

// Validation for upcoming events
const validateUpcomingEvent = (event: UpcomingEvent): string[] => {
  const errors: string[] = [];

  if (!event.eventTitle?.trim()) {
    errors.push("Event title is required");
  }

  if (!event.artistName?.trim()) {
    errors.push("Artist name is required");
  }

  if (!event.city?.trim()) {
    errors.push("City is required");
  } else if (!NEPALI_CITIES.includes(event.city)) {
    errors.push("Please select a valid city");
  }

  if (!event.venue?.trim()) {
    errors.push("Venue is required");
  }

  if (!event.genre?.trim()) {
    errors.push("Genre is required");
  }

  if (!event.eventDate) {
    errors.push("Event date is required");
  } else {
    const eventDate = new Date(event.eventDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (eventDate < today) {
      errors.push("Event date cannot be in the past");
    }
  }

  if (event.ticketPrice && event.ticketPrice.trim() !== '') {
    const priceRegex = /^(Rs\.?\s?\d+|NRs\.?\s?\d+|\$\s?\d+|Free)$/i;
    if (!priceRegex.test(event.ticketPrice.trim())) {
      errors.push("Invalid ticket price format. Use formats like: 'Rs. 500', 'NRs. 500', '$10', or 'Free'");
    }
  }

  return errors;
};

// Validation for social links
const validateSocialLink = (link: SocialLink): string[] => {
  const errors: string[] = [];

  if (!link.platform?.trim()) {
    errors.push("Platform must be selected");
    return errors;
  }

  if (!link.url?.trim()) {
    errors.push(`URL is required for ${link.platform}`);
  } else {
    const url = link.url.trim().toLowerCase();
    
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      errors.push(`${link.platform} URL must start with http:// or https://`);
    }
    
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

  return errors;
};

// Validation for band members
const validateBandMember = (member: BandMember): string[] => {
  const errors: string[] = [];

  if (!member.name?.trim()) {
    errors.push("Band member name is required");
  }

  if (!member.role?.trim()) {
    errors.push("Band member role is required");
  }

  return errors;
};

// Main form validation (update your existing validateForm function)
// Main form validation (update your existing validateForm function)
const validateForm = () => {
  const newErrors: FormErrors = {};

  if (!artistType) newErrors.artistType = "Artist/Band type is required";
  
  if (!stageName.trim()) {
    newErrors.stageName = "Stage/Band name is required";
  } else if (stageName.length < 2) {
    newErrors.stageName = "Stage/Band name must be at least 2 characters";
  } else if (stageName.length > 100) {
    newErrors.stageName = "Stage/Band name must be less than 100 characters";
  }

  if (!email.trim()) {
    newErrors.email = "Email is required";
  } else if (!validateEmail(email)) {
    newErrors.email = "Please enter a valid email address";
  }

  if (!password.trim()) {
    newErrors.password = "Password is required";
  } else if (!validatePassword(password)) {
    newErrors.password = "Password must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 number";
  }

  if (!confirmPassword.trim()) {
    newErrors.confirmPassword = "Please confirm your password";
  } else if (password !== confirmPassword) {
    newErrors.confirmPassword = "Passwords do not match";
  }

  if (!city.trim()) {
    newErrors.city = "City is required";
  } else if (!NEPALI_CITIES.includes(city)) {
    newErrors.city = "Please select a valid city from the list";
  }

  if (!profilePicture) {
    newErrors.profilePicture = "Profile picture is required";
  }

  if (selectedGenres.length === 0) {
    newErrors.selectedGenres = "At least one genre must be selected";
  }

  if (!description.trim()) {
    newErrors.description = "Artist description is required";
  } else if (description.length < 50) {
    newErrors.description = "Description should be at least 50 characters";
  } else if (description.length > 2000) {
    newErrors.description = "Description must be less than 2000 characters";
  }

  // Validate past performances
  const pastPerformanceErrors: string[] = [];
  pastPerformances.forEach((perf, index) => {
    const errors = validatePastPerformance(perf);
    if (errors.length > 0) {
      pastPerformanceErrors.push(`Past performance #${index + 1}: ${errors.join(', ')}`);
    }
  });
  if (pastPerformanceErrors.length > 0) {
    newErrors.pastPerformances = pastPerformanceErrors.join('; ');
  }

  // Validate catalog items
  const catalogErrors: string[] = [];
  artistCatalog.forEach((item, index) => {
    const errors = validateCatalogItem(item);
    if (errors.length > 0) {
      catalogErrors.push(`Project #${index + 1}: ${errors.join(', ')}`);
    }
  });
  if (catalogErrors.length > 0) {
    newErrors.artistCatalog = catalogErrors.join('; ');
  }

  // Validate upcoming events (if any are filled out)
  // Validate upcoming events - check each event that has any content
const eventErrors: string[] = [];
upcomingEvents.forEach((event, index) => {
  // Check if this event has any fields filled
  const hasAnyField = event.eventTitle?.trim() || 
                      event.city?.trim() || 
                      event.venue?.trim() || 
                      event.genre?.trim() || 
                      event.eventDate?.trim() ||
                      event.ticketPrice?.trim();
  
  // If any field is filled, validate the entire event
  if (hasAnyField) {
    const errors = validateUpcomingEvent(event);
    if (errors.length > 0) {
      eventErrors.push(`Event #${index + 1}: ${errors.join(', ')}`);
    }
  }
});

// If there are any errors in upcoming events, add them to newErrors
if (eventErrors.length > 0) {
  newErrors.upcomingEvents = eventErrors.join('; ');
}

  // ========== FIXED SOCIAL LINKS VALIDATION ==========
  // Check if there's at least ONE complete social link (platform selected AND URL provided)
  const hasCompleteSocial = socialLinks.some(s => 
    s.platform?.trim() && s.url?.trim() && s.url.trim().startsWith('http')
  );

  if (!hasCompleteSocial) {
    // If no complete social link is found, show this error
    newErrors.socialLinks = "At least one complete social platform link is required (select platform and enter valid URL starting with http:// or https://)";
  } else {
    // If there is at least one complete link, validate all links that have any content
    const socialErrors: string[] = [];
    socialLinks.forEach((link, index) => {
      // Only validate if the link has either platform or url filled
      if (link.platform?.trim() || link.url?.trim()) {
        const errors = validateSocialLink(link);
        if (errors.length > 0) {
          socialErrors.push(`Social link #${index + 1}: ${errors.join(', ')}`);
        }
      }
    });
    if (socialErrors.length > 0) {
      newErrors.socialLinks = socialErrors.join('; ');
    }
  }

  // Validate band members if artist type is band
  if (artistType === 'band') {
    const memberErrors: string[] = [];
    bandMembers.forEach((member, index) => {
      const errors = validateBandMember(member);
      if (errors.length > 0) {
        memberErrors.push(`Band member #${index + 1}: ${errors.join(', ')}`);
      }
    });
    if (memberErrors.length > 0) {
      newErrors.bandMembers = memberErrors.join('; ');
    }
  }

  if (!openForBookings) newErrors.openForBookings = "Please select if you're open for bookings";
  if (!openToCollabs) newErrors.openToCollabs = "Please select if you're open to collaborations";
  if (!agreeToTerms) newErrors.agreeToTerms = "You must agree to the terms and conditions";

  return newErrors;
};
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setErrors({});

  const validationErrors = validateForm();
  if (Object.keys(validationErrors).length > 0) {
    setErrors(validationErrors);
    
    // Log errors to console for debugging
    console.log("Validation errors:", validationErrors);
    
    // Show toast with error count
    const errorCount = Object.keys(validationErrors).length;
    toast.error(`Please fix ${errorCount} error(s). Check the highlighted fields below.`);
    
    // Get the first error field
    const firstErrorField = Object.keys(validationErrors)[0];
    
    // Map error keys to actual element IDs
    const elementIdMap: Record<string, string> = {
      'artistType': 'artistType',
      'stageName': 'stageName',
      'email': 'email',
      'password': 'password',
      'confirmPassword': 'confirmPassword',
      'city': 'city',
      'profilePicture': 'profilePicture',
      'selectedGenres': 'selectedGenres',
      'description': 'description',
      'pastPerformances': 'past-performances-section',
      'artistCatalog': 'artist-catalog-section',
      'upcomingEvents': 'upcoming-events-section',
      'socialLinks': 'socialLinks',
      'bandMembers': 'bandMembers',
      'openForBookings': 'openForBookings',
      'openToCollabs': 'openToCollabs',
      'agreeToTerms': 'agreeToTerms'
    };

    const elementId = elementIdMap[firstErrorField] || firstErrorField;
    
    // Small delay to ensure DOM is updated with error messages
    setTimeout(() => {
      const element = document.getElementById(elementId);
      
      if (element) {
        // Scroll to the element
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        // If element not found, scroll to form
        console.warn(`Element with id "${elementId}" not found`);
        if (formRef.current) {
          formRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    }, 100);
    
    return;
  }

  setLoading(true);
  try {
    const formData = new FormData();
    // Basic info
    formData.append("email", email);
    formData.append("password", password);
    formData.append("artistType", artistType);
    formData.append("stageName", stageName);
    formData.append("city", city);
    formData.append("description", description);
    formData.append("themeColor", themeColor);
    formData.append("availability", availability);
    formData.append("setLength", setLength);
    formData.append("openForBookings", openForBookings);
    formData.append("openToCollabs", openToCollabs);
    // JSON fields - remove File objects before stringifying
    formData.append("genres", JSON.stringify(selectedGenres));
    formData.append("bandMembers", JSON.stringify(bandMembers));
    // Past performances - remove File objects
    const pastPerformancesForJSON = pastPerformances.map(p => ({
      ...p,
      photo: typeof p.photo === 'string' ? p.photo : '' 
    }));
    formData.append("pastPerformances", JSON.stringify(pastPerformancesForJSON));
    
    // Artist catalog 
    const artistCatalogForJSON = artistCatalog.map(item => ({
      ...item,
      coverArt: typeof item.coverArt === 'string' ? item.coverArt : '' 
    }));
    formData.append("artistCatalog", JSON.stringify(artistCatalogForJSON));
    
    formData.append("socialLinks", JSON.stringify(socialLinks));
    
    // Upcoming events 
    const upcomingEventsForJSON = upcomingEvents.map(e => ({
      eventTitle: e.eventTitle,
      artistName: e.artistName,
      city: e.city,
      venue: e.venue,
      genre: e.genre,
      eventDate: e.eventDate, 
      ticketPrice: e.ticketPrice,
      photo: typeof e.photo === 'string' ? e.photo : '' 
    }));
    formData.append("upcomingEvents", JSON.stringify(upcomingEventsForJSON));

    // Files
    if (profilePicture) formData.append("photos", profilePicture);
    galleryImages.forEach((file) => formData.append("photos", file));
    
    // Past performance photos
    pastPerformances.forEach((performance) => {
      if (performance.photo && typeof performance.photo !== 'string') {
        formData.append('past_performance_photo', performance.photo);
      }
    });

    // Artist catalog cover art
    artistCatalog.forEach((item) => {
      if (item.coverArt && typeof item.coverArt !== 'string') {
        formData.append('catalog_cover', item.coverArt);
      }
    });

    // Upcoming event posters
    upcomingEvents.forEach((event) => {
      if (event.photo && typeof event.photo !== 'string') {
        formData.append('event_poster', event.photo);
      }
    });

    const res = await fetch("http://localhost:8000/api/artist/signup", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Signup failed");

    toast.success("🎉 Signup successful! Await admin approval.");
    resetForm();
    setTimeout(() => {
      router.push("/auth/login");
    }, 2000);
  } catch (err: any) {
    toast.error(err.message);
  } finally {
    setLoading(false);
  }
};

  const resetForm = () => {
    setArtistType("");
    setStageName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setCity("");
    setThemeColor("#F97316");
    setDescription("");
    setAvailability("");
    setSetLength("");
    setOpenForBookings("");
    setOpenToCollabs("");
    setAgreeToTerms(false);
    setProfilePicture(null);
    setGalleryImages([]);
    setBandMembers([{ name: "", role: "" }]);
    setSocialLinks([{ platform: "", url: "" }]);
    setSelectedGenres([]);
    setPastPerformances([{ photo: "", artistName: "", city: "", month: "", year: "", genre: "" }]);
    setArtistCatalog([{ coverArt: "", projectName: "", projectType: "", releaseYear: "", youtubeLink: "" }]);
    setUpcomingEvents([{ photo: "", eventTitle: "", artistName: "", city: "", venue: "", genre: "", eventDate: "", ticketPrice: "" }]);
    setShowPassword(false);
    setShowConfirm(false);
    setErrors({});
    formRef.current?.scrollIntoView({
  behavior: "smooth",
  block: "start",
});
  };

return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8">
      <form 
      ref={formRef}
      onSubmit={handleSubmit} className="w-full flex flex-col gap-8 text-white">
        {/* TITLE with Logo */}
        <div className="text-center mb-2 relative">
          <div className="flex flex-col items-center justify-center">
            <img
              src="https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png"
              className="w-24 md:w-28 mb-2 cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => window.history.back()}
              alt="Logo"
            />
            <h1
              className="text-3xl md:text-4xl font-extrabold transition-all"
              style={{ color: themeColor, textShadow: `0 0 25px ${themeColor}88` }}
            >
              Himalayan Harmonics
            </h1>
            <p className="text-gray-400 mt-1">Artist / Band Signup</p>
          </div>
        </div>

        {/* ========== SECTION 1: ARTIST IDENTITY ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: themeColor }}></span>
            Artist Identity
          </h2>
          
          {/* ARTIST TYPE TOGGLE */}
          <div className="w-full" id="artistType">
            <label className="block mb-3 text-gray-300 font-medium">Artist / Band Type *</label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setArtistType("solo")}
                className={`flex-1 py-3 rounded-xl border-2 transition-all ${
                  artistType === "solo" ? "border-white bg-white/10" : "border-gray-700 hover:border-gray-500"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <div
                    className={`w-5 h-5 rounded-full border-2 ${
                      artistType === "solo" ? "border-white bg-white" : "border-gray-500"
                    }`}
                  />
                  Solo Artist
                </div>
              </button>
              <button
                type="button"
                onClick={() => setArtistType("band")}
                className={`flex-1 py-3 rounded-xl border-2 transition-all ${
                  artistType === "band" ? "border-white bg-white/10" : "border-gray-700 hover:border-gray-500"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <div
                    className={`w-5 h-5 rounded-full border-2 ${
                      artistType === "band" ? "border-white bg-white" : "border-gray-500"
                    }`}
                  />
                  Band / Group
                </div>
              </button>
            </div>
            {errors.artistType && (
              <p className="text-red-400 text-sm mt-1">{errors.artistType}</p>
            )}
          </div>

          {/* BAND MEMBERS SECTION */}
          {artistType === "band" && (
            <div className="w-full space-y-4" id="bandMembers">
              <label className="block text-gray-300 font-medium">Band Members *</label>
              {bandMembers.map((member, idx) => (
                <div key={idx} className="flex gap-3">
                  <input
                    placeholder="Name"
                    value={member.name}
                    onChange={(e) => updateBandMember(idx, "name", e.target.value)}
                    className="flex-1 p-4 rounded-xl bg-[#10121d] border border-white/10"
                    style={glowStyle}
                  />
                  <select
                    value={member.role}
                    onChange={(e) => updateBandMember(idx, "role", e.target.value)}
                    className="flex-1 p-4 rounded-xl bg-[#10121d] border border-white/10"
                    style={glowStyle}
                  >
                    <option value="">Select Role</option>
                    {BAND_ROLES.map((role) => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                  {bandMembers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeBandMember(idx)}
                      className="p-4 bg-red-600 rounded-xl hover:bg-red-700"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
              {errors.bandMembers && (
                <p className="text-red-400 text-sm">{errors.bandMembers}</p>
              )}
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

          {/* STAGE/BAND NAME */}
          <div id="stageName">
            <label className="block mb-2 text-gray-300 font-medium">
              {artistType === "solo" ? "Stage Name" : "Band Name"} *
            </label>
            <input
              placeholder={artistType === "solo" ? "Enter your stage name" : "Enter your band name"}
              value={stageName}
              onChange={(e) => setStageName(e.target.value)}
              className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10 focus:outline-none"
              style={glowStyle}
            />
            {errors.stageName && (
              <p className="text-red-400 text-sm mt-1">{errors.stageName}</p>
            )}
          </div>
        </div>

        {/* ========== SECTION 2: ACCOUNT INFORMATION ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: themeColor }}></span>
            Account Information
          </h2>
          
          {/* EMAIL */}
          <div id="email">
            <label className="block mb-2 text-gray-300 font-medium">Email Address *</label>
            <input
              placeholder="your.email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10"
              style={glowStyle}
            />
            {errors.email && (
              <p className="text-red-400 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          {/* PASSWORD */}
          <div id="password">
            <label className="block mb-2 text-gray-300 font-medium">Password *</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10 pr-12"
                style={glowStyle}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showPassword ? <AiOutlineEyeInvisible size={20} /> : <AiOutlineEye size={20} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-400 text-sm mt-1">{errors.password}</p>
            )}
            <p className="text-xs text-gray-400 mt-1">
              Password must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 number
            </p>
          </div>

          {/* CONFIRM PASSWORD */}
          <div id="confirmPassword">
            <label className="block mb-2 text-gray-300 font-medium">Confirm Password *</label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10 pr-12"
                style={glowStyle}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showConfirm ? <AiOutlineEyeInvisible size={20} /> : <AiOutlineEye size={20} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-400 text-sm mt-1">{errors.confirmPassword}</p>
            )}
          </div>
        </div>

        {/* ========== SECTION 3: ARTIST PROFILE ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: themeColor }}></span>
            Artist Profile
          </h2>
          
          {/* PROFILE PICTURE UPLOAD */}
          <div className="w-full" id="profilePicture">
            <label className="block mb-3 text-gray-300 font-medium">Profile Picture *</label>
            {profilePicture ? (
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-white/20">
                    <img
                      src={URL.createObjectURL(profilePicture)}
                      alt="Profile Preview"
                      className="w-full h-full object-cover"
                      onLoad={(e) => {
                        URL.revokeObjectURL(e.currentTarget.src);
                      }}
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-green-400">Selected: {profilePicture.name}</p>
                    <p className="text-xs text-gray-400">{(profilePicture.size / 1024).toFixed(2)} KB</p>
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
                      onChange={(e) => setProfilePicture(e.target.files?.[0] || null)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setProfilePicture(null)}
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
                    onChange={(e) => setProfilePicture(e.target.files?.[0] || null)}
                  />
                </label>
                {errors.profilePicture && (
                  <p className="text-red-400 text-sm mt-2">{errors.profilePicture}</p>
                )}
              </>
            )}
          </div>

          {/* CITY - DROPDOWN */}
          <div id="city">
            <label className="block mb-2 text-gray-300 font-medium">City *</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10"
              style={glowStyle}
            >
              <option value="">Select your city</option>
              {NEPALI_CITIES.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            {errors.city && (
              <p className="text-red-400 text-sm mt-1">{errors.city}</p>
            )}
          </div>

          {/* DESCRIPTION */}
          <div className="w-full" id="description">
            <label className="block mb-3 text-gray-300 font-medium">Artist Description *</label>
            <textarea
              placeholder="Tell us about yourself, your music style, influences, journey, and what makes your art unique..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10"
              style={glowStyle}
            />
            {errors.description && (
              <p className="text-red-400 text-sm mt-1">{errors.description}</p>
            )}
          </div>
        </div>

        {/* ========== SECTION 4: MUSIC & PERFORMANCE ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: themeColor }}></span>
            Music & Performance
          </h2>
          
          {/* PRIMARY GENRE (MULTI-SELECT) */}
          <div className="w-full" id="selectedGenres">
            <label className="block mb-3 text-gray-300 font-medium">Primary Genre (Select multiple) *</label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((g) => (
                <button
                  type="button"
                  key={g}
                  onClick={() => toggleGenre(g)}
                  className={`px-4 py-2 rounded-lg border transition-all ${
                    selectedGenres.includes(g) ? 'border-white bg-white/20' : 'border-gray-700 hover:border-gray-500'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            {errors.selectedGenres && (
              <p className="text-red-400 text-sm mt-1">{errors.selectedGenres}</p>
            )}
          </div>

          {/* THEME COLOR */}
          <div className="w-full">
            <label className="block mb-3 text-gray-300 font-medium">Theme Color</label>
            <select
              value={themeColor}
              onChange={(e) => setThemeColor(e.target.value)}
              className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10"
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

          {/* AVAILABILITY TYPE */}
          <div className="w-full">
            <label className="block mb-3 text-gray-300 font-medium">Availability Type (Optional)</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {AVAILABILITY_TYPES.map((type) => (
                <button
                  type="button"
                  key={type.value}
                  onClick={() => setAvailability(type.value)}
                  className={`py-3 rounded-xl border-2 transition-all ${
                    availability === type.value ? "border-white bg-white/10" : "border-gray-700 hover:border-gray-500"
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <div
                      className={`w-4 h-4 rounded-full border-2 ${
                        availability === type.value ? "border-white bg-white" : "border-gray-500"
                      }`}
                    />
                    {type.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* TYPICAL SET LENGTH */}
          <div className="w-full">
            <label className="block mb-3 text-gray-300 font-medium">Typical Set Length (Optional)</label>
            <select
              value={setLength}
              onChange={(e) => setSetLength(e.target.value)}
              className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10"
              style={glowStyle}
            >
              <option value="">Select set length</option>
              {SET_LENGTHS.map((length) => (
                <option key={length} value={length}>{length}</option>
              ))}
            </select>
          </div>
        </div>

        {/* ========== SECTION 5: PAST PERFORMANCES ========== */}
        <div id="past-performances-section" className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: themeColor }}></span>
              Past Performances
            </h2>
            <span className="text-sm text-gray-400 bg-gray-800/50 px-3 py-1 rounded-full">At least one required</span>
          </div>
          
          {errors.pastPerformances && (
            <p className="text-red-400 text-sm">{errors.pastPerformances}</p>
          )}

          {pastPerformances.map((performance, index) => (
            <div key={index} className="p-4 border border-gray-800 rounded-xl space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-gray-300 font-medium">Performance #{index + 1}</h3>
                {pastPerformances.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePastPerformance(index)}
                    className="p-2 bg-red-600 hover:bg-red-700 rounded-lg"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Poster Upload */}
                <div>
                  <label className="block mb-2 text-sm text-gray-300">Performance Poster</label>
                  {performance.photo ? (
                    <div className="space-y-2">
                      <div className="relative aspect-[3/4] max-w-40 rounded-lg overflow-hidden border border-gray-700">
                        {typeof performance.photo !== 'string' && (
                          <img
                            src={URL.createObjectURL(performance.photo)}
                            alt="Poster Preview"
                            className="w-full h-full object-cover"
                            onLoad={(e) => {
                              URL.revokeObjectURL(e.currentTarget.src);
                            }}
                          />
                        )}
                      </div>
                      <div className="flex gap-2">
                        <label className="flex-1 p-2 bg-[#10121d] rounded-lg border border-gray-700 cursor-pointer flex items-center justify-center gap-2 text-sm hover:border-white/30">
                          <AiOutlineUpload size={14} />
                          Change
                          <input
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={e => updatePastPerformance(index, "photo", e.target.files?.[0] || "")}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => updatePastPerformance(index, "photo", "")}
                          className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="w-full p-3 bg-[#10121d] rounded-lg border border-gray-700 cursor-pointer flex items-center justify-center gap-2 hover:border-white/30">
                      <AiOutlineUpload size={16} />
                      <span>Upload Poster</span>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={e => updatePastPerformance(index, "photo", e.target.files?.[0] || "")}
                      />
                    </label>
                  )}
                </div>

                <div className="space-y-3">
                  <input
                    placeholder="Artist Name *"
                    value={performance.artistName || stageName || ""}
                    disabled
                    className="w-full p-3 rounded-lg bg-[#10121d]/50 border border-gray-700 text-gray-400 cursor-not-allowed"
                  />
                  <select
                    value={performance.city}
                    onChange={e => updatePastPerformance(index, "city", e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
                  >
                    <option value="">Select City *</option>
                    {NEPALI_CITIES.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={performance.month}
                      onChange={e => updatePastPerformance(index, "month", e.target.value)}
                      className="p-3 rounded-lg bg-[#10121d] border border-gray-700"
                    >
                      <option value="">Month *</option>
                      {MONTHS.map(month => (
                        <option key={month} value={month}>{month}</option>
                      ))}
                    </select>
                    <select
                      value={performance.year}
                      onChange={e => updatePastPerformance(index, "year", e.target.value)}
                      className="p-3 rounded-lg bg-[#10121d] border border-gray-700"
                    >
                      <option value="">Year *</option>
                      {YEARS.map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                  <select
                    value={performance.genre}
                    onChange={e => updatePastPerformance(index, "genre", e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
                  >
                    <option value="">Select Genre *</option>
                    {GENRES.map(genre => (
                      <option key={genre} value={genre}>{genre}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addPastPerformance}
            className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-xl flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            Add Past Performance
          </button>
        </div>

        {/* ========== SECTION 6: ARTIST CATALOG ========== */}
        <div id="artist-catalog-section" className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: themeColor }}></span>
              Artist Catalog
            </h2>
            <span className="text-sm text-gray-400 bg-gray-800/50 px-3 py-1 rounded-full">At least one project required</span>
          </div>
          
          {errors.artistCatalog && (
            <p className="text-red-400 text-sm">{errors.artistCatalog}</p>
          )}

          {artistCatalog.map((item, index) => (
            <div key={index} className="p-4 border border-gray-800 rounded-xl space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-gray-300 font-medium">Project #{index + 1}</h3>
                {artistCatalog.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeArtistCatalogItem(index)}
                    className="p-2 bg-red-600 hover:bg-red-700 rounded-lg"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Cover Art Upload */}
                <div>
                  <label className="block mb-2 text-sm text-gray-300">Cover Art *</label>
                  {item.coverArt ? (
                    <div className="space-y-2">
                      <div className="relative aspect-square max-w-40 rounded-lg overflow-hidden border border-gray-700">
                        {typeof item.coverArt !== 'string' && (
                          <img
                            src={URL.createObjectURL(item.coverArt)}
                            alt="Cover Preview"
                            className="w-full h-full object-cover"
                            onLoad={(e) => {
                              URL.revokeObjectURL(e.currentTarget.src);
                            }}
                          />
                        )}
                      </div>
                      <div className="flex gap-2">
                        <label className="flex-1 p-2 bg-[#10121d] rounded-lg border border-gray-700 cursor-pointer flex items-center justify-center gap-2 text-sm hover:border-white/30">
                          <AiOutlineUpload size={14} />
                          Change
                          <input
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={e => updateArtistCatalogItem(index, "coverArt", e.target.files?.[0] || "")}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => updateArtistCatalogItem(index, "coverArt", "")}
                          className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="w-full p-3 bg-[#10121d] rounded-lg border border-gray-700 cursor-pointer flex items-center justify-center gap-2 hover:border-white/30">
                      <AiOutlineUpload size={16} />
                      <span>Upload Cover Art</span>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={e => updateArtistCatalogItem(index, "coverArt", e.target.files?.[0] || "")}
                      />
                    </label>
                  )}
                </div>

                <div className="space-y-3">
                  <input
                    placeholder="Project Name *"
                    value={item.projectName}
                    onChange={e => updateArtistCatalogItem(index, "projectName", e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
                  />
                  <select
                    value={item.projectType}
                    onChange={e => updateArtistCatalogItem(index, "projectType", e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
                  >
                    <option value="">Select Project Type *</option>
                    {PROJECT_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <select
                    value={item.releaseYear}
                    onChange={e => updateArtistCatalogItem(index, "releaseYear", e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
                  >
                    <option value="">Select Release Year *</option>
                    {YEARS.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                  <input
                    placeholder="YouTube Link (Optional)"
                    value={item.youtubeLink}
                    onChange={e => updateArtistCatalogItem(index, "youtubeLink", e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addArtistCatalogItem}
            className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-xl flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            Add Project
          </button>
        </div>
        {/* ========== SECTION 7: UPCOMING EVENTS ========== */}
<div id="upcoming-events-section" className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5">
  <div className="flex items-center justify-between border-b border-white/10 pb-3">
    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
      <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: themeColor }}></span>
      Upcoming Events
    </h2>
    <span className="text-sm text-gray-400 bg-gray-800/50 px-3 py-1 rounded-full">Optional</span>
  </div>
  
  {errors.upcomingEvents && (
    <p className="text-red-400 text-sm">{errors.upcomingEvents}</p>
  )}

  {upcomingEvents.map((event, index) => (
    <div key={index} className="p-4 border border-gray-800 rounded-xl space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-gray-300 font-medium">Event #{index + 1}</h3>
        {upcomingEvents.length > 1 && (
          <button
            type="button"
            onClick={() => removeUpcomingEvent(index)}
            className="p-2 bg-red-600 hover:bg-red-700 rounded-lg"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Event Poster Upload */}
        <div>
          <label className="block mb-2 text-sm text-gray-300">Event Poster</label>
          {event.photo ? (
            <div className="space-y-2">
              <div className="relative aspect-[3/4] max-w-40 rounded-lg overflow-hidden border border-gray-700">
                {typeof event.photo !== 'string' && (
                  <img
                    src={URL.createObjectURL(event.photo)}
                    alt="Poster Preview"
                    className="w-full h-full object-cover"
                    onLoad={(e) => {
                      URL.revokeObjectURL(e.currentTarget.src);
                    }}
                  />
                )}
              </div>
              <div className="flex gap-2">
                <label className="flex-1 p-2 bg-[#10121d] rounded-lg border border-gray-700 cursor-pointer flex items-center justify-center gap-2 text-sm hover:border-white/30">
                  <AiOutlineUpload size={14} />
                  Change
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={e => updateUpcomingEvent(index, "photo", e.target.files?.[0] || "")}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => updateUpcomingEvent(index, "photo", "")}
                  className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ) : (
            <label className="w-full p-3 bg-[#10121d] rounded-lg border border-gray-700 cursor-pointer flex items-center justify-center gap-2 hover:border-white/30">
              <AiOutlineUpload size={16} />
              <span>Upload Poster</span>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={e => updateUpcomingEvent(index, "photo", e.target.files?.[0] || "")}
              />
            </label>
          )}
        </div>

        <div className="space-y-3">
          <input
            placeholder="Event Title *"
            value={event.eventTitle}
            onChange={e => updateUpcomingEvent(index, "eventTitle", e.target.value)}
            className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
          />
          <input
            placeholder="Artist Name *"
            value={event.artistName || stageName || ""}
            disabled
            className="w-full p-3 rounded-lg bg-[#10121d]/50 border border-gray-700 text-gray-400 cursor-not-allowed"
          />
          <select
            value={event.city}
            onChange={e => updateUpcomingEvent(index, "city", e.target.value)}
            className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
          >
            <option value="">Select City *</option>
            {NEPALI_CITIES.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
          <input
            placeholder="Venue / Location *"
            value={event.venue}
            onChange={e => updateUpcomingEvent(index, "venue", e.target.value)}
            className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
          />
          <select
            value={event.genre}
            onChange={e => updateUpcomingEvent(index, "genre", e.target.value)}
            className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
          >
            <option value="">Select Genre *</option>
            {GENRES.map(genre => (
              <option key={genre} value={genre}>{genre}</option>
            ))}
          </select>
          
          {/* Event Date */}
          <div className="w-full">
            <label className="block mb-2 text-sm text-gray-300">Event Date *</label>
            <input
              type="date"
              value={event.eventDate}
              onChange={e => updateUpcomingEvent(index, "eventDate", e.target.value)}
              className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
              style={glowStyle}
            />
          </div>
          
          <input
            placeholder="Ticket Price (e.g., 'Free', 'Rs. 500')"
            value={event.ticketPrice}
            onChange={e => updateUpcomingEvent(index, "ticketPrice", e.target.value)}
            className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
          />
        </div>
      </div>
    </div>
  ))}

  <button
    type="button"
    onClick={addUpcomingEvent}
    className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-xl flex items-center justify-center gap-2"
  >
    <Plus size={18} />
    Add Upcoming Event
  </button>
</div>
        
        {/* ========== SECTION 8: SOCIAL & GALLERY ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: themeColor }}></span>
            Social & Media
          </h2>
          
          {/* SOCIAL PLATFORMS */}
          <div className="w-full space-y-3" id="socialLinks">
            <label className="block text-gray-300 font-medium">Social Platforms *</label>
            <p className="text-sm text-gray-400 mb-2">Add links to your social media profiles</p>
            {socialLinks.map((link, idx) => (
              <div key={idx} className="flex gap-3">
                <select
                  value={link.platform}
                  onChange={(e) => updateSocialLink(idx, "platform", e.target.value)}
                  className="flex-1 p-4 rounded-xl bg-[#10121d] border border-white/10"
                  style={glowStyle}
                >
                  <option value="">Select Platform</option>
                  {SOCIAL_PLATFORMS.map((platform) => (
                    <option key={platform} value={platform}>{platform}</option>
                  ))}
                </select>
                <input
                  placeholder="https://..."
                  value={link.url}
                  onChange={(e) => updateSocialLink(idx, "url", e.target.value)}
                  className="flex-1 p-4 rounded-xl bg-[#10121d] border border-white/10"
                  style={glowStyle}
                />
                {socialLinks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSocialLink(idx)}
                    className="p-4 bg-red-600 hover:bg-red-700 rounded-xl"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            ))}
            {errors.socialLinks && (
              <p className="text-red-400 text-sm">{errors.socialLinks}</p>
            )}
            <button
              type="button"
              onClick={addSocialLink}
              className="flex items-center justify-center gap-2 py-3 bg-green-600 hover:bg-green-700 rounded-xl w-full"
            >
              <Plus size={18} />
              Add Social Link
            </button>
          </div>

          {/* GALLERY SECTION */}
          <div className="w-full space-y-3">
            <label className="block text-gray-300 font-medium">Gallery (Optional)</label>
            <p className="text-sm text-gray-400 mb-2">Upload multiple images for your gallery</p>
            <label className="w-full p-4 bg-[#10121d] rounded-xl border border-white/10 cursor-pointer flex items-center justify-center gap-2 hover:border-white/30 transition-colors">
              <AiOutlineUpload size={20} />
              <span>Upload Gallery Images</span>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                multiple
                onChange={handleGalleryUpload}
              />
            </label>
            {galleryImages.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
                {galleryImages.map((image, idx) => (
                  <div key={idx} className="relative group">
                    <div className="aspect-square bg-gray-800 rounded-lg overflow-hidden">
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`Gallery image ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onLoad={(e) => {
                          URL.revokeObjectURL(e.currentTarget.src);
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      className="absolute -top-2 -right-2 bg-red-600 rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
                    >
                      <X size={14} />
                    </button>
                    <p className="text-xs text-gray-400 truncate mt-1 px-1">
                      {image.name}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ========== SECTION 9: BOOKINGS & COLLABORATIONS ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: themeColor }}></span>
            Bookings & Collaborations
          </h2>
          
          <div className="w-full space-y-4">
            <div className="flex items-center justify-between" id="openForBookings">
              <span className="text-gray-300 font-medium">Open for Bookings? *</span>
              <div className="flex gap-4">
                {["yes", "no"].map((option) => (
                  <button
                    type="button"
                    key={option}
                    onClick={() => setOpenForBookings(option as "yes" | "no")}
                    className={`px-4 py-2 rounded-lg border-2 ${
                      openForBookings === option ? "border-white bg-white/10" : "border-gray-700"
                    }`}
                  >
                    {option === "yes" ? "Yes" : "No"}
                  </button>
                ))}
              </div>
            </div>
            {errors.openForBookings && (
              <p className="text-red-400 text-sm">{errors.openForBookings}</p>
            )}

            <div className="flex items-center justify-between" id="openToCollabs">
              <span className="text-gray-300 font-medium">Open to Collaborations? *</span>
              <div className="flex gap-4">
                {["yes", "maybe", "no"].map((option) => (
                  <button
                    type="button"
                    key={option}
                    onClick={() => setOpenToCollabs(option as "yes" | "maybe" | "no")}
                    className={`px-4 py-2 rounded-lg border-2 ${
                      openToCollabs === option ? "border-white bg-white/10" : "border-gray-700"
                    }`}
                  >
                    {option === "yes" ? "Yes" : option === "maybe" ? "Maybe" : "No"}
                  </button>
                ))}
              </div>
            </div>
            {errors.openToCollabs && (
              <p className="text-red-400 text-sm">{errors.openToCollabs}</p>
            )}
          </div>
        </div>

        {/* ========== SECTION 10: TERMS & SUBMIT ========== */}
        <div className="space-y-6 text-center">

          {/* TERMS AGREEMENT */}
          <div className="flex items-start gap-3 p-4 bg-white/5 rounded-xl" id="agreeToTerms">
            <input
              type="checkbox"
              id="terms"
              checked={agreeToTerms}
              onChange={(e) => setAgreeToTerms(e.target.checked)}
              className="w-5 h-5 mt-1 cursor-pointer accent-white"
            />
            <div className="flex flex-col gap-1">
              <label htmlFor="terms" className="text-gray-300 cursor-pointer font-medium">
                I agree to the{' '}
                <button
                  type="button"
                  onClick={() => window.open('/terms', '_blank')}
                  className="text-orange-400 hover:underline hover:text-orange-300 transition-colors"
                >
                  terms and conditions
                </button>
              </label>
              <p className="text-sm text-gray-400">
                By checking this box, you acknowledge that you have read and agree to our terms of service.
              </p>
              {errors.agreeToTerms && (
                <p className="text-red-400 text-sm mt-1">{errors.agreeToTerms}</p>
              )}
            </div>
          </div>

          {/* RESET BUTTON */}
          <button
        type="button"
        onClick={resetForm}
        className="rounded-xl font-bold text-lg text-white hover:text-orange-500 hover:underline"
      >
        Reset Form
      </button>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            className="w-full py-4 rounded-xl font-bold text-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
            style={{
              backgroundColor: themeColor,
              boxShadow: `0 0 40px ${themeColor}88`
            }}
            disabled={loading}
          >
            {loading ? "Signing Up..." : "Sign Up"}
          </button>
        </div>
      </form>
    </div>
  );
}