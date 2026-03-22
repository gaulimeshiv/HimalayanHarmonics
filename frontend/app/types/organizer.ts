// frontend/types/organizer.ts

// ====== TYPES ======

export interface OrganizerPastEvent {
  photo_url?: string;
  event_title?: string;
  artist_name?: string;
  city?: string;
  venue?: string;
  genre?: string;
  month?: string;
  year?: string;
  // Keep backward compatibility with existing code
  photo?: string;
  eventName?: string;
  artistName?: string;
}

export interface OrganizerSocialLink {
  platform: string;
  url: string;
}

export interface OrganizerGalleryImage {
  url: string;
  order?: number;
}

export interface OrganizerUpcomingEvent {
  id: string;
  event_title: string;
  event_date: string;
  venue: string;
  city: string;
  poster_url?: string;
  ticket_price?: string;
  genre?: string;
  artist_name?: string;
}

export interface Organizer {
  id: string;
  email: string;
  organizer_name: string;
  logo_url: string;
  city: string;
  description: string;
  theme_color: string;
  is_venue_owner: string; // "yes" or "no"
  venue_name: string | null;
  venue_logistics: string | null;
  venue_location: string | null;
  past_events: OrganizerPastEvent[];
  social_links: OrganizerSocialLink[];
  gallery_images: OrganizerGalleryImage[];
  organizer_upcoming_events?: OrganizerUpcomingEvent[];
  
  // System fields (optional in frontend)
  status?: string;
  status_reason?: string;
  active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface OrganizerProfileViewProps {
  organizer: Organizer;
  onEdit: () => void;  // Added this line
}

export interface OrganizerProfileEditorProps {
  organizer: Organizer;
  onCancel: () => void;
  onSave: (updatedOrganizer: Organizer) => void;
}

export type OrganizerActiveTab = 'past' | 'events' | 'gallery';

// ====== CONSTANTS ======

export const ORGANIZER_GENRES = [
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

export const ORGANIZER_CITIES = [
  "Kathmandu",
  "Pokhara",
  "Chitwan",
  "Butwal",
  "Dharan",
  "Itahari",
  "Biratchowk",
  "Damak",
  "Lalitpur",
  "Bhaktapur",
  "Biratnagar",
  "Birgunj",
  "Nepalgunj",
  "Janakpur",
  "Bharatpur",
  "Hetauda",
  "Dhangadhi",
  "Mahendranagar",
  "Other",
];

export const ORGANIZER_SOCIAL_PLATFORMS = [
  "Instagram",
  "Facebook",
  "Website",
  "YouTube",
  "Ticketing Link",
  "Twitter",
  "TikTok",
  "Email",
];

export const ORGANIZER_THEME_GROUPS = {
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

// Helper function to map backend past event to frontend format
export const mapOrganizerPastEvent = (event: any): OrganizerPastEvent => {
  return {
    // Backend format
    photo_url: event.photo_url,
    event_title: event.event_title,
    artist_name: event.artist_name,
    city: event.city,
    venue: event.venue,
    genre: event.genre,
    month: event.month,
    year: event.year,
    
    // Frontend compatibility format
    photo: event.photo_url || event.photo,
    eventName: event.event_title || event.eventName,
    artistName: event.artist_name || event.artistName,
  };
};

// Helper function to check if organizer is venue owner
export const isVenueOwner = (organizer: Organizer): boolean => {
  return organizer.is_venue_owner === "yes";
};

// Helper function to get venue display name
export const getVenueDisplayName = (organizer: Organizer): string => {
  if (isVenueOwner(organizer) && organizer.venue_name) {
    return organizer.venue_name;
  }
  return organizer.organizer_name;
};