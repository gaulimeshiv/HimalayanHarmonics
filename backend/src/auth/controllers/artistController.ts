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
    folder: `artist_photos/${file.fieldname}`,
    format: "png",
    resource_type: "image",
  }),
});

// Create multer instance
const upload = multer({ storage });

// Configure multer to handle multiple fields
export const artistSignup = [
  upload.fields([
    { name: 'photos', maxCount: 10 },
    { name: 'past_performance_photo', maxCount: 20 },
    { name: 'catalog_cover', maxCount: 20 },
    { name: 'event_poster', maxCount: 20 },
  ]),
  
  async (req: Request, res: Response) => {
    try {
      const {
        email,
        password,
        artistType,
        stageName,
        city,
        description,
        themeColor,
        genres,
        availability,
        setLength,
        openForBookings,
        openToCollabs,
        bandMembers,
        pastPerformances,
        artistCatalog,
        socialLinks,
        upcomingEvents,
      } = req.body;

      // Validate required fields
      if (
        !email ||
        !password ||
        !artistType ||
        !stageName ||
        !city ||
        !description ||
        !genres ||
        !openForBookings ||
        !openToCollabs ||
        !pastPerformances ||
        !socialLinks
      ) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Check for existing email
      const { data: existing } = await supabase
        .from("artists")
        .select("id")
        .eq("email", email)
        .maybeSingle();
      if (existing) return res.status(409).json({ error: "Email already registered" });

      // Hash password
      const passwordHash = await bcrypt.hash(password, 10);

      // Handle uploaded files
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      // Get profile picture 
      const photos = files['photos'] || [];
      if (photos.length === 0) {
        return res.status(400).json({ error: "At least one profile picture is required" });
      }
      
      const profilePictureUrl = photos[0].path;
      
      const galleryImages = photos.slice(1).map(f => ({ url: f.path }));

      let parsedGenres: string[] = [];
      let parsedBandMembers: any[] = [];
      let parsedSocialLinks: any[] = [];
      let parsedPastPerformances: any[] = [];
      let parsedArtistCatalog: any[] = [];
      let parsedUpcomingEvents: any[] = [];

      // Parse genres
      try { 
        parsedGenres = JSON.parse(genres); 
        if (!Array.isArray(parsedGenres)) throw new Error();
      } catch { 
        return res.status(400).json({ error: "Invalid genres format" }); 
      }

      // Parse band members if provided
      if (bandMembers) { 
        try { 
          parsedBandMembers = JSON.parse(bandMembers);
          if (!Array.isArray(parsedBandMembers)) throw new Error();
        } catch { 
          return res.status(400).json({ error: "Invalid bandMembers format" }); 
        } 
      }

      // Parse social links
      try { 
        parsedSocialLinks = JSON.parse(socialLinks);
        if (!Array.isArray(parsedSocialLinks)) throw new Error();
      } catch { 
        return res.status(400).json({ error: "Invalid socialLinks format" }); 
      }

      // Parse past performances
      try { 
        parsedPastPerformances = JSON.parse(pastPerformances);
        if (!Array.isArray(parsedPastPerformances)) throw new Error();
      } catch { 
        return res.status(400).json({ error: "Invalid pastPerformances format" }); 
      }

      // Parse artistCatalog if provided
      if (artistCatalog) { 
        try { 
          parsedArtistCatalog = JSON.parse(artistCatalog);
          if (!Array.isArray(parsedArtistCatalog)) throw new Error();
        } catch { 
          return res.status(400).json({ error: "Invalid artistCatalog format" }); 
        }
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

      // Map past performance photos to their entries
      const pastPerformancePhotos = files['past_performance_photo'] || [];
      parsedPastPerformances = parsedPastPerformances.map((perf, index) => ({
        artistName: perf.artistName,
        city: perf.city,
        month: perf.month,
        year: perf.year,
        genre: perf.genre,
        photo: pastPerformancePhotos[index]?.path || perf.photo || null
      }));

      // Map catalog cover arts to their entries
      const catalogCovers = files['catalog_cover'] || [];
      parsedArtistCatalog = parsedArtistCatalog.map((item, index) => ({
        projectName: item.projectName,
        projectType: item.projectType,
        releaseYear: item.releaseYear,
        youtubeLink: item.youtubeLink,
        coverArt: catalogCovers[index]?.path || item.coverArt || null
      }));

      // Map event posters to their entries
      const eventPosters = files['event_poster'] || [];
      parsedUpcomingEvents = parsedUpcomingEvents.map((event, index) => ({
        eventTitle: event.eventTitle,
        artistName: event.artistName,
        city: event.city,
        venue: event.venue,
        genre: event.genre,
        eventDate: event.eventDate,
        ticketPrice: event.ticketPrice,
        photo: eventPosters[index]?.path || event.photo || null
      }));

      const { data: artistData, error: artistError } = await supabase
        .from("artists")
        .insert([
          {
            email,
            password_hash: passwordHash,
            artist_type: artistType,
            stage_name: stageName,
            city,
            description,
            theme_color: themeColor || "#F97316",
            profile_picture_url: profilePictureUrl,
            genres: parsedGenres,
            availability: availability || null,
            set_length: setLength || null,
            open_for_bookings: openForBookings,
            open_to_collabs: openToCollabs,
            band_members: parsedBandMembers,
            past_performances: parsedPastPerformances,
            artist_catalog: parsedArtistCatalog,
            social_links: parsedSocialLinks,
            gallery_images: galleryImages,
            status: "pending",
            status_reason: "new entry",
          },
        ])
        .select("id")
        .single();

      if (artistError) {
        console.error("Artist insert error:", artistError);
        return res.status(500).json({ error: artistError.message });
      }

      if (parsedUpcomingEvents.length > 0) {
        console.log(`Processing ${parsedUpcomingEvents.length} upcoming events`);
        
        const eventsToInsert = [];
        const currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0); 
        
        for (const event of parsedUpcomingEvents) {
          if (!event.eventTitle || !event.city || !event.venue || !event.genre || !event.eventDate) {
            console.error("Skipping event - missing required fields:", event);
            continue;
          }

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
            artist_id: artistData.id,
            poster_url: event.photo || null,
            event_title: event.eventTitle,
            artist_name: stageName,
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
            .from("artist_upcoming_events")
            .insert(eventsToInsert);

          if (eventsError) {
            console.error("Events batch insert error:", eventsError);
          } else {
            console.log(`Successfully inserted ${eventsToInsert.length} events`);
            const pastCount = eventsToInsert.filter(e => e.is_past).length;
            const futureCount = eventsToInsert.filter(e => !e.is_past).length;
            console.log(`Events: ${futureCount} upcoming, ${pastCount} past`);
          }
        }
      }

      return res.status(201).json({
        message: "Artist signup successful",
        artistId: artistData.id,
      });

    } catch (err) {
      console.error("Signup error:", err);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  },
];

export const artistLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password required",
      });
    }

    const { data: artist, error } = await supabase
      .from("artists")
      .select(
        "id, email, stage_name, password_hash, active, status, status_reason"
      )
      .eq("email", email.toLowerCase())
      .maybeSingle();

    if (error) {
      console.error(error);
      return res.status(500).json({ error: "Database error" });
    }

    if (!artist) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Account disabled
    if (!artist.active) {
      return res.status(403).json({ error: "Account disabled" });
    }

    // Moderation checks
    if (artist.status === "pending") {
      return res
        .status(403)
        .json({ error: "Your account is pending approval." });
    }

    if (artist.status === "rejected") {
      return res.status(403).json({
        error: `Your account was rejected. Reason: ${
          artist.status_reason ?? "Not provided"
        }`,
      });
    }

    // Password validation
    const valid = await bcrypt.compare(password, artist.password_hash);

    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Create auth cookie
    setTokenCookie(res, {
      userId: artist.id,
      role: "artist",
    });

    return res.status(200).json({
      message: "Login successful",
      artistId: artist.id,
      stageName: artist.stage_name,
      email: artist.email,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

