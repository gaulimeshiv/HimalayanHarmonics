import { Request, Response } from "express";
import { v2 as cloudinary } from "cloudinary";
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import bcrypt from "bcrypt";
import { supabase } from "../../db";
import { setTokenCookie } from "../utils/jwt";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure multer for multiple field names
const storage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => ({
    folder: `organizer_photos/${file.fieldname}`,
    format: "png",
    resource_type: "image",
  }),
});

const upload = multer({ storage });

// =====================================================
// ORGANIZER SIGNUP
// =====================================================
export const organizerSignup = [
  upload.fields([
    { name: 'photos', maxCount: 10 },
    { name: 'past_event_photo', maxCount: 20 },
    { name: 'event_poster', maxCount: 20 },
  ]),

  async (req: Request, res: Response) => {
    try {
      const {
        email,
        password,
        organizerName,
        city,
        description,
        themeColor,
        isVenueOwner,
        venueName,
        venueLogistics,
        venueLocation,
        socialLinks,
        pastEvents,
        upcomingEvents,
      } = req.body;

      // Validate required fields
      if (
        !email ||
        !password ||
        !organizerName ||
        !city ||
        !description ||
        !isVenueOwner ||
        !pastEvents ||
        !socialLinks
      ) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Check for existing email
      const { data: existing } = await supabase
        .from("organizers")
        .select("id")
        .eq("email", email)
        .maybeSingle();

      if (existing) {
        return res.status(409).json({ error: "Email already registered" });
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, 10);

      // Handle uploaded files
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };

      // Get logo (first photo from 'photos' field)
      const photos = files['photos'] || [];
      if (photos.length === 0) {
        return res.status(400).json({ error: "Organizer logo is required" });
      }

      const logoUrl = photos[0].path;

      // Gallery images = remaining photos from 'photos' field
      const galleryImages = photos.slice(1).map(f => ({ url: f.path }));

      // ============= PARSE JSON INPUTS =============
      let parsedSocialLinks: any[] = [];
      let parsedPastEvents: any[] = [];
      let parsedUpcomingEvents: any[] = [];

      // Parse social links
      try {
        parsedSocialLinks = JSON.parse(socialLinks);
        if (!Array.isArray(parsedSocialLinks)) throw new Error();
      } catch {
        return res.status(400).json({ error: "Invalid socialLinks format" });
      }

      // Parse past events
      try {
        parsedPastEvents = JSON.parse(pastEvents);
        if (!Array.isArray(parsedPastEvents)) throw new Error();
      } catch {
        return res.status(400).json({ error: "Invalid pastEvents format" });
      }

      // Parse upcoming events if provided
      if (upcomingEvents) {
        try {
          parsedUpcomingEvents = JSON.parse(upcomingEvents);
          if (!Array.isArray(parsedUpcomingEvents)) throw new Error();
        } catch {
          return res.status(400).json({ error: "Invalid upcomingEvents format" });
        }
      }

      // ============= MAP FILES TO ENTRIES =============

      // Map past event photos to their entries
      const pastEventPhotos = files['past_event_photo'] || [];
      
      // Transform past events to use snake_case for database storage
      parsedPastEvents = parsedPastEvents.map((event, index) => ({
        event_title: event.eventTitle || event.event_title,  // Accept either format, prefer eventTitle from frontend
        artist_name: event.artistName || event.artist_name,
        city: event.city,
        venue: event.venue,
        genre: event.genre,
        month: event.month,
        year: event.year,
        photo_url: pastEventPhotos[index]?.path || event.photo_url || event.photo || null,
        // Keep camelCase for backward compatibility in the stored object
        eventTitle: event.eventTitle || event.event_title,
        artistName: event.artistName || event.artist_name,
        photo: pastEventPhotos[index]?.path || event.photo_url || event.photo || null,
      }));

      // ============= INSERT ORGANIZER =============
      const { data: organizerData, error: organizerError } = await supabase
        .from("organizers")
        .insert([
          {
            email,
            password_hash: passwordHash,
            organizer_name: organizerName,
            city,
            description,
            theme_color: themeColor || "#F97316",
            logo_url: logoUrl,
            is_venue_owner: isVenueOwner,
            venue_name: venueName || null,
            venue_logistics: venueLogistics || null,
            venue_location: venueLocation || null,
            past_events: parsedPastEvents,
            social_links: parsedSocialLinks,
            gallery_images: galleryImages,
            status: "pending",
            status_reason: "new entry",
          },
        ])
        .select("id")
        .single();

      if (organizerError) {
        console.error("Organizer insert error:", organizerError);
        return res.status(500).json({ error: organizerError.message });
      }

      // ============= HANDLE UPCOMING EVENTS =============
      if (parsedUpcomingEvents.length > 0) {
        console.log(`Processing ${parsedUpcomingEvents.length} upcoming events`);

        const eventPosters = files['event_poster'] || [];
        const eventsToInsert = [];
        const currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        for (let i = 0; i < parsedUpcomingEvents.length; i++) {
          const event = parsedUpcomingEvents[i];

          // Skip if missing required fields
          if (!event.eventTitle || !event.city || !event.venue || !event.genre || !event.eventDate) {
            console.error("Skipping event - missing required fields:", event);
            continue;
          }

          // Format date if needed
          let formattedDate = event.eventDate;
          if (event.eventDate && event.eventDate.includes('/')) {
            const [day, month, year] = event.eventDate.split('/');
            formattedDate = `${year}-${month}-${day}`;
          }

          // Check if event date is in the past
          const eventDateObj = new Date(formattedDate);
          eventDateObj.setHours(0, 0, 0, 0);
          const isPast = eventDateObj < currentDate;

          eventsToInsert.push({
            organizer_id: organizerData.id,
            poster_url: eventPosters[i]?.path || event.photo || null,
            event_title: event.eventTitle,
            artist_name: event.artistName,
            city: event.city,
            venue: event.venue,
            genre: event.genre,
            event_date: formattedDate,
            ticket_price: event.ticketPrice || null,
            is_past: isPast,
          });
        }

        // Batch insert all events
        if (eventsToInsert.length > 0) {
          const { error: eventsError } = await supabase
            .from("organizer_upcoming_events")
            .insert(eventsToInsert);

          if (eventsError) {
            console.error("Events batch insert error:", eventsError);
          } else {
            console.log(`Successfully inserted ${eventsToInsert.length} events`);
          }
        }
      }

      return res.status(201).json({
        message: "Organizer signup successful",
        organizerId: organizerData.id,
      });

    } catch (err) {
      console.error("Signup error:", err);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  },
];

// =====================================================
// ORGANIZER LOGIN
// =====================================================
export const organizerLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password required",
      });
    }

    const { data: organizer, error } = await supabase
      .from("organizers")
      .select(
        "id, email, organizer_name, password_hash, active, status, status_reason"
      )
      .eq("email", email.trim().toLowerCase())
      .maybeSingle();

    if (error) {
      console.error("Database error:", error);
      return res.status(500).json({ error: "Database error" });
    }

    // Generic response (prevents user enumeration)
    if (!organizer) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Validate password FIRST
    const valid = await bcrypt.compare(password, organizer.password_hash);

    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Account checks AFTER auth
    if (!organizer.active) {
      return res.status(403).json({ error: "Account disabled" });
    }

    if (organizer.status === "pending") {
      return res.status(403).json({
        error: "Your account is pending approval.",
      });
    }

    if (organizer.status === "rejected") {
      return res.status(403).json({
        error: `Your account was rejected. Reason: ${
          organizer.status_reason ?? "No reason provided"
        }`,
      });
    }

    setTokenCookie(res, {
      userId: organizer.id,
      role: "organizer",
    });

    return res.status(200).json({
      message: "Login successful",
      organizerId: organizer.id,
      organizerName: organizer.organizer_name,
      email: organizer.email,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};


