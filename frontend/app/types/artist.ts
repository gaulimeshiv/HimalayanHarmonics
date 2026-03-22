// frontend/types/artist.ts

// ====== TYPES ======
export interface BandMember {
  name: string;
  role: string;
}

export interface PastPerformance {
  photo?: string;
  artistName?: string;
  city?: string;
  month?: string;
  year?: string;
  genre?: string;
}

export interface ArtistCatalogItem {
  coverArt?: string;
  projectName?: string;
  projectType?: string;
  releaseYear?: string;
  youtubeLink?: string;
}

export interface SocialLink {
  platform: string;
  url: string;
}

export interface GalleryImage {
  url: string;
  order?: number;
}

export interface UpcomingEvent {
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

export interface Artist {
  id: string;
  stage_name: string;
  profile_picture_url: string;
  description: string;
  city: string;
  genres: string[];
  artist_type: string;
  email: string;
  availability: string | null;
  set_length: string | null;
  open_for_bookings: string;
  open_to_collabs: string;
  band_members: BandMember[];
  past_performances: PastPerformance[];
  artist_catalog: ArtistCatalogItem[];
  social_links: SocialLink[];
  theme_color: string;
  gallery_images: GalleryImage[];
  artist_upcoming_events?: UpcomingEvent[];
}

export interface ArtistProfileEditorProps {
  artist: Artist;
  onCancel: () => void;
  onSave: (updatedArtist: Artist) => void;
}

export type ActiveTab = 'catalog' | 'events' | 'past' | 'gallery';

export interface ArtistProfileViewProps {
  artist: Artist;
  onEdit: () => void;
}

// ====== CONSTANTS ======
export const GENRES = [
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

export const NEPALI_CITIES = [
  "Kathmandu",
  "Pokhara",
  "Chitwan",
  "Butwal",
  "Dharan",
  "Itahari",
  "Biratchowk",
  "Damak",
];

export const AVAILABILITY_TYPES = [
  { label: "Weekends", value: "weekends" },
  { label: "Weekdays", value: "weekdays" },
  { label: "On-demand", value: "on-demand" },
  { label: "Seasonal", value: "seasonal" },
];

export const SET_LENGTHS = [
  "15–30 min",
  "30–60 min",
  "60–90 min",
  "90–120 min",
  "120+ min",
];

export const BAND_ROLES = [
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

export const SOCIAL_PLATFORMS = [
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

export const THEME_GROUPS = {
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
