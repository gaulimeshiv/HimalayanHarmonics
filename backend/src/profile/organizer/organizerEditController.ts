import { Request, Response } from "express";
import { supabase } from "../../db";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";

/* -------------------------------------------------- */
/* CLOUDINARY CONFIG                                  */
/* -------------------------------------------------- */

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

/* -------------------------------------------------- */
/* MULTER STORAGE (LOGO IMAGE)                        */
/* -------------------------------------------------- */

const logoStorage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => ({
    folder: `organizer_photos/logo`,
    format: "png",
    resource_type: "image",
  }),
});

export const uploadLogo = multer({ storage: logoStorage });

/* -------------------------------------------------- */
/* MULTER STORAGE (EVENT POSTERS)                     */
/* -------------------------------------------------- */

const eventStorage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => ({
    folder: `organizer_photos/events`,
    format: "png",
    resource_type: "image",
  }),
});

export const uploadEvent = multer({ storage: eventStorage });

/* -------------------------------------------------- */
/* MULTER STORAGE (GALLERY IMAGES)                    */
/* -------------------------------------------------- */

const galleryStorage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => ({
    folder: `organizer_photos/gallery`,
    format: "png",
    resource_type: "image",
  }),
});

export const uploadGallery = multer({ storage: galleryStorage });

/* -------------------------------------------------- */
/* HELPER                                             */
/* -------------------------------------------------- */

const getOrganizerId = (req: Request & { user?: any }) =>
  req.user?.userId;

/* -------------------------------------------------- */
/* GET ORGANIZER FOR USER PROFILE                     */
/* -------------------------------------------------- */

export const getOrganizerForUserProfile = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Fetch the organizer
    const { data: organizer, error } = await supabase
      .from("organizers")
      .select(`
        id,
        email,
        organizer_name,
        logo_url,
        city,
        description,
        theme_color,
        is_venue_owner,
        venue_name,
        venue_logistics,
        venue_location,
        past_events,
        social_links,
        gallery_images
      `)
      .eq("id", id)
      .eq("status", "approved")
      .eq("active", true)
      .single();

    if (error || !organizer) {
      return res.status(404).json({
        success: false,
        error: "Organizer not found",
      });
    }

    // Fetch all events, including past
    const { data: allEvents, error: eventsError } = await supabase
      .from("organizer_upcoming_events")
      .select(`
        id,
        event_title,
        event_date,
        venue,
        city,
        poster_url,
        ticket_price,
        genre,
        artist_name,
        is_past
      `)
      .eq("organizer_id", id)
      .order("event_date", { ascending: true });

    if (eventsError) {
      console.error("Error fetching events:", eventsError);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch events",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Update is_past to true if event_date is in the past
    if (allEvents?.length) {
      for (const event of allEvents) {
        const eventDate = new Date(event.event_date);
        eventDate.setHours(0, 0, 0, 0);

        if (eventDate < today && !event.is_past) {
          await supabase
            .from("organizer_upcoming_events")
            .update({ is_past: true })
            .eq("id", event.id);
          event.is_past = true; // update locally so the response is consistent
        }
      }
    }

    return res.status(200).json({
      success: true,
      organizer: {
        ...organizer,
        organizer_upcoming_events: allEvents || [],
      },
    });
  } catch (err) {
    console.error("getOrganizerForUserProfile error:", err);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch organizer",
    });
  }
};

/* -------------------------------------------------- */
/* EDIT BASICS                                         */
/* -------------------------------------------------- */

export const organizerEditBasics = async (
  req: Request & { user?: any },
  res: Response
) => {
  try {
    const organizerId = getOrganizerId(req);

    if (!organizerId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const {
      organizerName,
      city,
      description,
      themeColor,
      isVenueOwner,
      venueName,
      venueLogistics,
      venueLocation,
      socialLinks,
    } = req.body;

    // ----- REQUIRED FIELD VALIDATION -----
    const errors = [];

    if (!organizerName || organizerName.trim() === '') {
      errors.push("Organizer name is required");
    }

    if (!city || city.trim() === '') {
      errors.push("City is required");
    }

    if (!description || description.trim() === '') {
      errors.push("Description is required");
    }

    if (!isVenueOwner || !['yes', 'no'].includes(isVenueOwner)) {
      errors.push("Venue owner selection is required");
    }

    // If venue owner, validate venue fields
    if (isVenueOwner === 'yes') {
      if (!venueName || venueName.trim() === '') {
        errors.push("Venue name is required when you are a venue owner");
      }
      if (!venueLocation || venueLocation.trim() === '') {
        errors.push("Venue location is required when you are a venue owner");
      }
      if (!venueLogistics || venueLogistics.trim() === '') {
        errors.push("Venue logistics are required when you are a venue owner");
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: errors 
      });
    }
    // ----- END VALIDATION -----

    /* ---------- JSON Parsing ---------- */

    let parsedSocialLinks;

    try {
      if (socialLinks) parsedSocialLinks = JSON.parse(socialLinks);
    } catch {
      return res.status(400).json({
        error: "Invalid JSON format in social links",
      });
    }

    /* ---------- Optional Logo Upload ---------- */

    let logoUrl: string | undefined;

    if (req.file) {
      logoUrl = (req.file as any).path;
    }

    /* ---------- Build Update Payload ---------- */

    const updatePayload: any = {
      organizer_name: organizerName,
      city,
      description,
      theme_color: themeColor,
      is_venue_owner: isVenueOwner,
    };

    // Only update venue fields if venue owner
    if (isVenueOwner === 'yes') {
      updatePayload.venue_name = venueName || null;
      updatePayload.venue_logistics = venueLogistics || null;
      updatePayload.venue_location = venueLocation || null;
    } else {
      // Clear venue fields if not venue owner
      updatePayload.venue_name = null;
      updatePayload.venue_logistics = null;
      updatePayload.venue_location = null;
    }

    if (parsedSocialLinks) {
      updatePayload.social_links = parsedSocialLinks;
    }

    if (logoUrl) {
      updatePayload.logo_url = logoUrl;
    }

    /* ---------- DB UPDATE ---------- */

    const { error } = await supabase
      .from("organizers")
      .update(updatePayload)
      .eq("id", organizerId);

    if (error) {
      console.error(error);
      return res.status(500).json({ error: error.message });
    }

    return res.json({
      message: "Organizer basics updated successfully",
    });
  } catch (err) {
    console.error("organizerEditBasics error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/* -------------------------------------------------- */
/* CREATE UPCOMING EVENT                               */
/* -------------------------------------------------- */

export const createUpcomingEvent = async (req: Request & { user?: any }, res: Response) => {
  try {
    const organizerId = req.user?.userId;
    if (!organizerId) return res.status(401).json({ error: "Unauthorized" });

    // Get values from FormData
    const eventTitle = req.body.eventTitle;
    const artistName = req.body.artistName;
    const city = req.body.city;
    const venue = req.body.venue;
    const genre = req.body.genre;
    const eventDate = req.body.eventDate;
    const ticketPrice = req.body.ticketPrice;
    
    // ----- REQUIRED FIELD VALIDATION -----
    const errors = [];

    if (!eventTitle || eventTitle.trim() === '') {
      errors.push("Event title is required");
    }

    if (!artistName || artistName.trim() === '') {
      errors.push("Artist name is required");
    }

    if (!city || city.trim() === '') {
      errors.push("City is required");
    }

    if (!venue || venue.trim() === '') {
      errors.push("Venue is required");
    }

    if (!genre || genre.trim() === '') {
      errors.push("Genre is required");
    }

    if (!eventDate) {
      errors.push("Event date is required");
    }

    if (errors.length > 0) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: errors 
      });
    }
    // ----- END VALIDATION -----

    // Handle file upload - get Cloudinary URL from multer
    let posterUrl = null;
    if (req.file) {
      posterUrl = (req.file as any).path; // Cloudinary URL
    }

    const eventDateObj = new Date(eventDate);
    eventDateObj.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isPast = eventDateObj < today;

    const { data: newEvent, error } = await supabase
      .from("organizer_upcoming_events")
      .insert([{
        organizer_id: organizerId,
        event_title: eventTitle,
        artist_name: artistName,
        city,
        venue,
        genre,
        event_date: eventDate,
        ticket_price: ticketPrice || null,
        poster_url: posterUrl,
        is_past: isPast
      }])
      .select()
      .single();

    if (error) {
      console.error("Error creating event:", error);
      return res.status(500).json({ error: error.message });
    }

    return res.status(201).json({
      success: true,
      message: "Upcoming event created successfully",
      eventId: newEvent.id
    });

  } catch (err) {
    console.error("createUpcomingEvent error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/* -------------------------------------------------- */
/* MOVE EVENT TO PAST EVENTS                           */
/* -------------------------------------------------- */

export const moveEventToPastEvents = async (req: Request & { user?: any }, res: Response) => {
  try {
    const organizerId = req.user?.userId;
    if (!organizerId) return res.status(401).json({ error: "Unauthorized" });

    const { eventId } = req.body;
    if (!eventId) return res.status(400).json({ error: "eventId is required" });

    // Fetch the event
    const { data: event, error: eventError } = await supabase
      .from("organizer_upcoming_events")
      .select("*")
      .eq("id", eventId)
      .eq("organizer_id", organizerId)
      .single();

    if (eventError || !event) return res.status(404).json({ error: "Event not found" });

    if (!event.is_past) {
      return res.status(400).json({ error: "Event is not outdated yet" });
    }

    // Fetch organizer's current past events
    const { data: organizer, error: organizerError } = await supabase
      .from("organizers")
      .select("past_events")
      .eq("id", organizerId)
      .single();

    if (organizerError || !organizer) return res.status(404).json({ error: "Organizer not found" });

    const pastEvents = organizer.past_events || [];

    // Append the event to past events
    pastEvents.push({
      photo_url: event.poster_url || null,
      event_title: event.event_title,
      artist_name: event.artist_name,
      city: event.city,
      venue: event.venue,
      genre: event.genre,
      month: new Date(event.event_date).toLocaleString('default', { month: 'long' }),
      year: new Date(event.event_date).getFullYear().toString(),
    });

    // Update organizer past events
    const { error: updateError } = await supabase
      .from("organizers")
      .update({ past_events: pastEvents })
      .eq("id", organizerId);

    if (updateError) return res.status(500).json({ error: updateError.message });

    // Delete the event from upcoming events
    const { error: deleteError } = await supabase
      .from("organizer_upcoming_events")
      .delete()
      .eq("id", eventId);

    if (deleteError) console.error("Failed to delete event after moving:", deleteError);

    return res.status(200).json({
      success: true,
      message: "Event moved to past events successfully",
      pastEvents
    });

  } catch (err) {
    console.error("moveEventToPastEvents error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/* -------------------------------------------------- */
/* ADD GALLERY IMAGES                                   */
/* -------------------------------------------------- */

export const addGalleryImages = async (req: Request & { user?: any }, res: Response) => {
  try {
    const organizerId = req.user?.userId;
    if (!organizerId) return res.status(401).json({ error: "Unauthorized" });

    const files = req.files as Express.Multer.File[];
    
    if (!files || files.length === 0) {
      return res.status(400).json({ error: "No images uploaded" });
    }

    const newImages = files.map(file => ({
      url: (file as any).path,
      order: Date.now() + Math.random()
    }));

    const { data: organizer, error: fetchError } = await supabase
      .from("organizers")
      .select("gallery_images")
      .eq("id", organizerId)
      .single();

    if (fetchError) {
      console.error("Error fetching gallery:", fetchError);
      return res.status(500).json({ error: fetchError.message });
    }

    const currentImages = organizer?.gallery_images || [];
    const updatedGallery = [...currentImages, ...newImages];

    const { error: updateError } = await supabase
      .from("organizers")
      .update({ gallery_images: updatedGallery })
      .eq("id", organizerId);

    if (updateError) {
      console.error("Error updating gallery:", updateError);
      return res.status(500).json({ error: updateError.message });
    }

    return res.status(200).json({
      success: true,
      message: "Gallery images added successfully",
      gallery_images: updatedGallery
    });

  } catch (err) {
    console.error("addGalleryImages error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/* -------------------------------------------------- */
/* DELETE GALLERY IMAGE                                 */
/* -------------------------------------------------- */

export const deleteGalleryImage = async (req: Request & { user?: any }, res: Response) => {
  try {
    const organizerId = req.user?.userId;
    if (!organizerId) return res.status(401).json({ error: "Unauthorized" });

    const { imageUrl } = req.body;
    
    if (!imageUrl) {
      return res.status(400).json({ error: "Image URL is required" });
    }

    const { data: organizer, error: fetchError } = await supabase
      .from("organizers")
      .select("gallery_images")
      .eq("id", organizerId)
      .single();

    if (fetchError) {
      console.error("Error fetching gallery:", fetchError);
      return res.status(500).json({ error: fetchError.message });
    }

    const currentImages = organizer?.gallery_images || [];
    const updatedGallery = currentImages.filter((img: any) => img.url !== imageUrl);

    // Delete from Cloudinary
    try {
      const urlParts: string[] = imageUrl.split('/');
      const uploadIndex: number = urlParts.findIndex((part: string) => part === 'upload');
      
      if (uploadIndex !== -1 && urlParts.length > uploadIndex + 2) {
        const pathParts: string[] = urlParts.slice(uploadIndex + 2);
        const fullPath: string = pathParts.join('/');
        const publicId: string = fullPath.replace(/\.[^/.]+$/, "");
        
        await cloudinary.uploader.destroy(publicId);
      }
    } catch (cloudinaryError) {
      console.error("Error deleting from Cloudinary:", cloudinaryError);
    }

    const { error: updateError } = await supabase
      .from("organizers")
      .update({ gallery_images: updatedGallery })
      .eq("id", organizerId);

    if (updateError) {
      console.error("Error updating gallery:", updateError);
      return res.status(500).json({ error: updateError.message });
    }

    return res.status(200).json({
      success: true,
      message: "Image deleted successfully",
      gallery_images: updatedGallery
    });

  } catch (err) {
    console.error("deleteGalleryImage error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};