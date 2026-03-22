"use client";

import React, { useState, useRef, useEffect } from "react";
import { AiOutlineUpload, AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { Plus, X } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

/* ---------- SHARED CONSTANTS ---------- */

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

const SOCIAL_PLATFORMS = [
  "Instagram",
  "Facebook",
  "Website",
  "YouTube",
  "Ticketing Link",
  "Twitter",
  "TikTok",
];

const THEME_GROUPS = {
  "🎤 Live Music Venue": [
    { name: "Neon Purple", value: "#9333EA" },
    { name: "Electric Blue", value: "#2563EB" },
    { name: "Ruby Red", value: "#DC2626" },
  ],
  "🎪 Festival Organizer": [
    { name: "Sunset Orange", value: "#F97316" },
    { name: "Forest Green", value: "#16A34A" },
    { name: "Amber Gold", value: "#D97706" },
  ],
  "🏛️ Cultural Center": [
    { name: "Royal Purple", value: "#7C3AED" },
    { name: "Crimson", value: "#B91C1C" },
    { name: "Slate Gray", value: "#475569" },
  ],
  "🎫 General Events": [
    { name: "Pure White", value: "#FFFFFF" },
    { name: "Soft Slate", value: "#CBD5E1" },
    { name: "Charcoal", value: "#1F2937" },
  ],
};

/* ---------- TYPES ---------- */

interface PastEvent {
  photo: File | string;
  eventTitle: string;
  artistName: string;
  city: string;
  venue: string;
  genre: string;
  month: string;
  year: string;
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

interface FormErrors {
  organizerName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  city?: string;
  logo?: string;
  description?: string;
  pastEvents?: string;
  socialLinks?: string;
  agreeToTerms?: string;
  isVenueOwner?: string;
  venueName?: string;        // Add this
  venueLogistics?: string;   // Add this
  venueLocation?: string;  
  [key: string]: string | undefined;
}

/* ---------- COMPONENT ---------- */

export default function OrganizerSignup() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  /* ---------- CORE STATE ---------- */
  const [organizerName, setOrganizerName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");
  const [themeColor, setThemeColor] = useState("#F97316");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [logo, setLogo] = useState<File | null>(null);
  const [galleryImages, setGalleryImages] = useState<File[]>([]);

  const [isVenueOwner, setIsVenueOwner] = useState<"yes" | "no" | "">("");
  const [venueName, setVenueName] = useState("");
  const [venueLogistics, setVenueLogistics] = useState("");
  const [venueLocation, setVenueLocation] = useState("");

  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  // Social links state
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([
    { platform: "", url: "" }
  ]);

  // PAST EVENTS 
  const [pastEvents, setPastEvents] = useState<PastEvent[]>([
    {
      photo: "",
      eventTitle: "",
      artistName: "",
      city: "",
      venue: "",
      genre: "",
      month: "",
      year: ""
    }
  ]);

  // UPCOMING EVENTS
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


  /* ---------- HANDLERS ---------- */

  // Social Links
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

  // Gallery
  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setGalleryImages(prev => [...prev, ...files]);
  };
  const removeGalleryImage = (idx: number) => {
    setGalleryImages(galleryImages.filter((_, i) => i !== idx));
  };

  // PAST EVENTS
  const addPastEvent = () => {
    setPastEvents([...pastEvents, {
      photo: "",
      eventTitle: "",
      artistName: "",
      city: "",
      venue: "",
      genre: "",
      month: "",
      year: ""
    }]);
  };
  const removePastEvent = (index: number) => {
    if (pastEvents.length > 1) {
      setPastEvents(pastEvents.filter((_, i) => i !== index));
    }
  };
  const updatePastEvent = (index: number, field: keyof PastEvent, value: File | string) => {
    const updated = [...pastEvents];
    updated[index] = { ...updated[index], [field]: value };
    setPastEvents(updated);
  };

  // UPCOMING EVENTS
  const addUpcomingEvent = () => {
    setUpcomingEvents([...upcomingEvents, {
      photo: "",
      eventTitle: "",
      artistName: "",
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

  /* ---------- VALIDATION ---------- */
  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePassword = (password: string) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d\W_]{8,}$/.test(password);

// Validation for past events
const validatePastEvent = (event: PastEvent): string[] => {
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

  if (!event.month?.trim()) {
    errors.push("Month is required");
  }

  if (!event.year?.trim()) {
    errors.push("Year is required");
  } else {
    const year = parseInt(event.year);
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1900 || year > currentYear) {
      errors.push(`Year must be between 1900 and ${currentYear}`);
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

// Update the validateForm function with comprehensive validation
const validateForm = () => {
  const newErrors: FormErrors = {};

  // Organizer name validation
  if (!organizerName.trim()) {
    newErrors.organizerName = "Organizer name is required";
  } else if (organizerName.length < 2) {
    newErrors.organizerName = "Organizer name must be at least 2 characters";
  } else if (organizerName.length > 100) {
    newErrors.organizerName = "Organizer name must be less than 100 characters";
  }

  // Email validation
  if (!email.trim()) {
    newErrors.email = "Email is required";
  } else if (!validateEmail(email)) {
    newErrors.email = "Please enter a valid email address";
  }

  // Password validation
  if (!password.trim()) {
    newErrors.password = "Password is required";
  } else if (!validatePassword(password)) {
    newErrors.password = "Password must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 number";
  }

  // Confirm password validation
  if (!confirmPassword.trim()) {
    newErrors.confirmPassword = "Please confirm your password";
  } else if (password !== confirmPassword) {
    newErrors.confirmPassword = "Passwords do not match";
  }

  // City validation
  if (!city.trim()) {
    newErrors.city = "City is required";
  } else if (!NEPALI_CITIES.includes(city)) {
    newErrors.city = "Please select a valid city from the list";
  }

  // Logo validation
  if (!logo) {
    newErrors.logo = "Organizer logo is required";
  }

  // Description validation
  if (!description.trim()) {
    newErrors.description = "Organizer description is required";
  } else if (description.length < 50) {
    newErrors.description = "Description should be at least 50 characters";
  } else if (description.length > 2000) {
    newErrors.description = "Description must be less than 2000 characters";
  }

  // Venue owner validation
  if (!isVenueOwner) {
    newErrors.isVenueOwner = "Please select whether you are a venue owner";
  } else if (isVenueOwner === 'yes') {
    if (!venueName.trim()) {
      newErrors.venueName = "Venue name is required";
    }
    if (!venueLocation.trim()) {
      newErrors.venueLocation = "Venue location is required";
    }
    if (!venueLogistics.trim()) {
      newErrors.venueLogistics = "Venue logistics are required";
    }
  }

  // Validate past events - AT LEAST ONE COMPLETE EVENT REQUIRED
  const hasCompletePastEvent = pastEvents.some(event => 
    event.eventTitle?.trim() && 
    event.artistName?.trim() && 
    event.city?.trim() && 
    event.venue?.trim() && 
    event.genre?.trim() && 
    event.month?.trim() && 
    event.year?.trim()
  );

  if (!hasCompletePastEvent) {
    newErrors.pastEvents = "At least one complete past event is required (all fields must be filled)";
  } else {
    // Validate all past events that have any content
    const pastEventErrors: string[] = [];
    pastEvents.forEach((event, index) => {
      // Only validate if the event has any content
      if (event.eventTitle?.trim() || event.artistName?.trim() || event.city?.trim() || 
          event.venue?.trim() || event.genre?.trim() || event.month?.trim() || event.year?.trim()) {
        const errors = validatePastEvent(event);
        if (errors.length > 0) {
          pastEventErrors.push(`Past event #${index + 1}: ${errors.join(', ')}`);
        }
      }
    });
    if (pastEventErrors.length > 0) {
      newErrors.pastEvents = pastEventErrors.join('; ');
    }
  }

  // Validate upcoming events (if any are filled out)
  const hasAnyUpcomingEvent = upcomingEvents.some(e => 
    e.eventTitle?.trim() || e.artistName?.trim() || e.city?.trim() || 
    e.venue?.trim() || e.genre?.trim() || e.eventDate?.trim()
  );
  
  if (hasAnyUpcomingEvent) {
    const upcomingEventErrors: string[] = [];
    upcomingEvents.forEach((event, index) => {
      // Only validate if the event has any content
      if (event.eventTitle?.trim() || event.artistName?.trim() || event.city?.trim() || 
          event.venue?.trim() || event.genre?.trim() || event.eventDate?.trim()) {
        const errors = validateUpcomingEvent(event);
        if (errors.length > 0) {
          upcomingEventErrors.push(`Upcoming event #${index + 1}: ${errors.join(', ')}`);
        }
      }
    });
    if (upcomingEventErrors.length > 0) {
      newErrors.upcomingEvents = upcomingEventErrors.join('; ');
    }
  }

  // ========== FIXED SOCIAL LINKS VALIDATION ==========
  // Check if there's at least ONE complete social link (platform selected AND URL provided that starts with http)
  const hasCompleteSocial = socialLinks.some(s => 
    s.platform?.trim() && s.url?.trim() && s.url.trim().startsWith('http')
  );

  if (!hasCompleteSocial) {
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

  if (!agreeToTerms) {
    newErrors.agreeToTerms = "You must agree to the terms and conditions";
  }

  return newErrors;
};

  /* ---------- SUBMIT ---------- */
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
      'organizerName': 'organizerName',
      'email': 'email',
      'password': 'password',
      'confirmPassword': 'confirmPassword',
      'city': 'city',
      'logo': 'logo',
      'description': 'description',
      'isVenueOwner': 'isVenueOwner',
      'venueName': 'venueName',
      'venueLogistics': 'venueLogistics',
      'venueLocation': 'venueLocation',
      'pastEvents': 'past-events-section',
      'upcomingEvents': 'upcoming-events-section',
      'socialLinks': 'socialLinks',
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
    formData.append("organizerName", organizerName);
    formData.append("city", city);
    formData.append("description", description);
    formData.append("themeColor", themeColor);

    // Venue owner info
    formData.append("isVenueOwner", isVenueOwner);
    if (isVenueOwner === "yes") {
      formData.append("venueName", venueName);
      formData.append("venueLogistics", venueLogistics);
      formData.append("venueLocation", venueLocation);
    }

    // JSON fields
    formData.append("socialLinks", JSON.stringify(socialLinks));
    
    // Past events - remove File objects
    const pastEventsForJSON = pastEvents.map(e => ({
      ...e,
      photo: typeof e.photo === 'string' ? e.photo : ''
    }));
    formData.append("pastEvents", JSON.stringify(pastEventsForJSON));
    
    // Upcoming events - remove File objects
    const upcomingEventsForJSON = upcomingEvents.map(e => ({
      ...e,
      photo: typeof e.photo === 'string' ? e.photo : ''
    }));
    formData.append("upcomingEvents", JSON.stringify(upcomingEventsForJSON));

    // Files
    if (logo) formData.append("photos", logo);
    galleryImages.forEach((file) => formData.append("photos", file));
    
    // Past event photos
    pastEvents.forEach((event) => {
      if (event.photo && typeof event.photo !== 'string') {
        formData.append('past_event_photo', event.photo);
      }
    });

    // Upcoming event posters
    upcomingEvents.forEach((event) => {
      if (event.photo && typeof event.photo !== 'string') {
        formData.append('event_poster', event.photo);
      }
    });

    const res = await fetch("http://localhost:8000/api/organizer/signup", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Signup failed");

    toast.success("🎉 Organizer signup successful! Await admin approval.");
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
    setOrganizerName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setCity("");
    setThemeColor("#F97316");
    setDescription("");
    setIsVenueOwner("");
    setVenueName("");
    setVenueLogistics("");
    setVenueLocation("");
    setLogo(null);
    setGalleryImages([]);
    setSocialLinks([{ platform: "", url: "" }]);
    setPastEvents([{ photo: "", eventTitle: "", artistName: "", city: "", venue: "", genre: "", month: "", year: "" }]);
    setUpcomingEvents([{ photo: "", eventTitle: "", artistName: "", city: "", venue: "", genre: "", eventDate: "", ticketPrice: "" }]);
    setAgreeToTerms(false);
    setShowPassword(false);
    setShowConfirm(false);
    setErrors({});
    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const YEARS = [
    "2010", "2011", "2012", "2013", "2014", "2015", "2016", "2017", "2018", "2019",
    "2020", "2021", "2022", "2023", "2024", "2025", "2026"
  ];

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="w-full flex flex-col gap-8 text-white"
      >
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
            <p className="text-gray-400 mt-1">Event Organizer Signup</p>
          </div>
        </div>

        {/* ========== SECTION 1: ORGANIZER IDENTITY ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: themeColor }}></span>
            Organizer Identity
          </h2>

          {/* ORGANIZER NAME */}
          <div id="organizerName">
            <label className="block mb-2 text-gray-300 font-medium">
              Organization / Promoter Name *
            </label>
            <input
              placeholder="Enter your organization or promoter name"
              value={organizerName}
              onChange={(e) => setOrganizerName(e.target.value)}
              className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10 focus:outline-none"
              style={glowStyle}
            />
            {errors.organizerName && (
              <p className="text-red-400 text-sm mt-1">{errors.organizerName}</p>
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

        {/* ========== SECTION 3: ORGANIZER PROFILE ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: themeColor }}></span>
            Organizer Profile
          </h2>

          {/* LOGO UPLOAD */}
          <div className="w-full" id="logo">
            <label className="block mb-3 text-gray-300 font-medium">Organizer Logo *</label>
            {logo ? (
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-white/20">
                    <img
                      src={URL.createObjectURL(logo)}
                      alt="Logo Preview"
                      className="w-full h-full object-cover"
                      onLoad={(e) => {
                        URL.revokeObjectURL(e.currentTarget.src);
                      }}
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-green-400">Selected: {logo.name}</p>
                    <p className="text-xs text-gray-400">{(logo.size / 1024).toFixed(2)} KB</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <label className="flex-1 p-3 bg-[#10121d] rounded-xl border border-white/10 cursor-pointer flex items-center justify-center gap-2 hover:border-white/30 transition-colors">
                    <AiOutlineUpload size={18} />
                    <span>Change Logo</span>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => setLogo(e.target.files?.[0] || null)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setLogo(null)}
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
                  <span>Upload Organizer Logo</span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => setLogo(e.target.files?.[0] || null)}
                  />
                </label>
                {errors.logo && (
                  <p className="text-red-400 text-sm mt-2">{errors.logo}</p>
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

          {/* DESCRIPTION */}
          <div className="w-full" id="description">
            <label className="block mb-3 text-gray-300 font-medium">Organizer Description *</label>
            <textarea
              placeholder="Tell us about your organization, the events you've produced, your mission, and what makes your events unique..."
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

        {/* ========== SECTION 4: VENUE OWNERSHIP ========== */}
        <div className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: themeColor }}></span>
            Venue Information
          </h2>

          <div id="isVenueOwner">
            <label className="block mb-3 text-gray-300 font-medium">Are you a venue owner? *</label>
            <div className="flex gap-4">
              {["yes", "no"].map((option) => (
                <button
                  type="button"
                  key={option}
                  onClick={() => setIsVenueOwner(option as "yes" | "no")}
                  className={`flex-1 py-3 rounded-xl border-2 transition-all ${
                    isVenueOwner === option ? "border-white bg-white/10" : "border-gray-700 hover:border-gray-500"
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <div
                      className={`w-5 h-5 rounded-full border-2 ${
                        isVenueOwner === option ? "border-white bg-white" : "border-gray-500"
                      }`}
                    />
                    {option === "yes" ? "Yes" : "No"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {isVenueOwner === "yes" && (
  <div className="space-y-4 p-4 border border-white/10 rounded-xl">
    <h3 className="text-lg font-semibold text-white">Venue Details</h3>
    
    {/* Venue Name */}
    <div>
      <input
        placeholder="Venue Name *"
        value={venueName}
        onChange={(e) => setVenueName(e.target.value)}
        className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10"
        style={glowStyle}
      />
      {errors.venueName && (
        <p className="text-red-400 text-sm mt-1">{errors.venueName}</p>
      )}
    </div>
    
    {/* Venue Logistics */}
    <div>
      <textarea
        placeholder="Venue Logistics (capacity, equipment, facilities, parking, etc.)"
        value={venueLogistics}
        onChange={(e) => setVenueLogistics(e.target.value)}
        rows={3}
        className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10"
        style={glowStyle}
      />
      {errors.venueLogistics && (
        <p className="text-red-400 text-sm mt-1">{errors.venueLogistics}</p>
      )}
    </div>
    
    {/* Venue Location */}
    <div>
      <input
        placeholder="Venue Location (full address) *"
        value={venueLocation}
        onChange={(e) => setVenueLocation(e.target.value)}
        className="w-full p-4 rounded-xl bg-[#10121d] border border-white/10"
        style={glowStyle}
      />
      {errors.venueLocation && (
        <p className="text-red-400 text-sm mt-1">{errors.venueLocation}</p>
      )}
    </div>
  </div>
)}
        </div>

        {/* ========== SECTION 5: PAST EVENTS ========== */}
        <div id="past-events-section" className="space-y-6 p-6 bg-black/20 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <span className="w-1.5 h-6 bg-white rounded-full" style={{ backgroundColor: themeColor }}></span>
              Past Events
            </h2>
            <span className="text-sm text-gray-400 bg-gray-800/50 px-3 py-1 rounded-full">At least one required</span>
          </div>

          {errors.pastEvents && (
            <p className="text-red-400 text-sm">{errors.pastEvents}</p>
          )}

          {pastEvents.map((event, index) => (
            <div key={index} className="p-4 border border-gray-800 rounded-xl space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-gray-300 font-medium">Event #{index + 1}</h3>
                {pastEvents.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePastEvent(index)}
                    className="p-2 bg-red-600 hover:bg-red-700 rounded-lg"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Poster Upload */}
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
                            onChange={e => updatePastEvent(index, "photo", e.target.files?.[0] || "")}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => updatePastEvent(index, "photo", "")}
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
                        onChange={e => updatePastEvent(index, "photo", e.target.files?.[0] || "")}
                      />
                    </label>
                  )}
                </div>

                <div className="space-y-3">
                  <input
                    placeholder="Event Title *"
                    value={event.eventTitle}
                    onChange={e => updatePastEvent(index, "eventTitle", e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
                  />
                  <input
                    placeholder="Artist/Band Name *"
                    value={event.artistName}
                    onChange={e => updatePastEvent(index, "artistName", e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
                  />
                  <select
                    value={event.city}
                    onChange={e => updatePastEvent(index, "city", e.target.value)}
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
                    onChange={e => updatePastEvent(index, "venue", e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
                  />
                  <select
                    value={event.genre}
                    onChange={e => updatePastEvent(index, "genre", e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
                  >
                    <option value="">Select Genre *</option>
                    {GENRES.map(genre => (
                      <option key={genre} value={genre}>{genre}</option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={event.month}
                      onChange={e => updatePastEvent(index, "month", e.target.value)}
                      className="p-3 rounded-lg bg-[#10121d] border border-gray-700"
                    >
                      <option value="">Month *</option>
                      {MONTHS.map(month => (
                        <option key={month} value={month}>{month}</option>
                      ))}
                    </select>
                    <select
                      value={event.year}
                      onChange={e => updatePastEvent(index, "year", e.target.value)}
                      className="p-3 rounded-lg bg-[#10121d] border border-gray-700"
                    >
                      <option value="">Year *</option>
                      {YEARS.map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addPastEvent}
            className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-xl flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            Add Past Event
          </button>
        </div>

        {/* ========== SECTION 6: UPCOMING EVENTS ========== */}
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
            placeholder="Artist/Band Name *"
            value={event.artistName}
            onChange={e => updateUpcomingEvent(index, "artistName", e.target.value)}
            className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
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
          <input
            type="date"
            value={event.eventDate}
            onChange={e => updateUpcomingEvent(index, "eventDate", e.target.value)}
            className="w-full p-3 rounded-lg bg-[#10121d] border border-gray-700"
          />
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
        {/* ========== SECTION 7: SOCIAL & GALLERY ========== */}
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
            <p className="text-sm text-gray-400 mb-2">Upload images from past events</p>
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

        {/* ========== SECTION 8: TERMS & SUBMIT ========== */}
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

          <p className="text-center text-sm text-gray-300">
            Already have an account?{" "}
            <a href="/auth/login" className="text-orange-400 hover:underline">
              Login
            </a>
          </p>
        </div>
      </form>
    </div>
  );
}