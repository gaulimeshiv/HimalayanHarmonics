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
/* MULTER STORAGE (PROFILE IMAGE)                     */
/* -------------------------------------------------- */

const profileStorage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => ({
    folder: `artist_photos/profile`,
    format: "png",
    resource_type: "image",
  }),
});

export const uploadBasics = multer({ storage: profileStorage });

/* -------------------------------------------------- */
/* MULTER STORAGE (EVENT POSTERS)                     */
/* -------------------------------------------------- */

const eventStorage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => ({
    folder: `artist_photos/events`,
    format: "png",
    resource_type: "image",
  }),
});

export const uploadEvent = multer({ storage: eventStorage });
/* -------------------------------------------------- */
/* MULTER STORAGE (GALLERY IMAGES)                     */
/* -------------------------------------------------- */

const galleryStorage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => ({
    folder: `artist_photos/gallery`,
    format: "png",
    resource_type: "image",
  }),
});

export const uploadGallery = multer({ storage: galleryStorage });

/* -------------------------------------------------- */
/* MULTER STORAGE (CATALOG COVERS)                     */
/* -------------------------------------------------- */

const catalogStorage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => ({
    folder: `artist_photos/catalog`,
    format: "png",
    resource_type: "image",
  }),
});

export const uploadCatalog = multer({ storage: catalogStorage });
/* -------------------------------------------------- */
/* HELPER                                             */
/* -------------------------------------------------- */

const getArtistId = (req: Request & { user?: any }) =>
  req.user?.userId;

/* -------------------------------------------------- */
/* GET ARTIST FOR USER PROFILE                        */
/* -------------------------------------------------- */

export const getArtistForUserProfile = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Fetch the artist
    const { data: artist, error } = await supabase
      .from("artists")
      .select(`
        id,
        stage_name,
        email,
        profile_picture_url,
        city,
        genres,
        artist_type,
        description,
        theme_color,
        availability,
        set_length,
        open_for_bookings,
        open_to_collabs,
        band_members,
        past_performances,
        artist_catalog,
        social_links,
        gallery_images
      `)
      .eq("id", id)
      .eq("status", "approved")
      .eq("active", true)
      .single();

    if (error || !artist) {
      return res.status(404).json({
        success: false,
        error: "Artist not found",
      });
    }

    // Fetch all events, including past
    const { data: allEvents, error: eventsError } = await supabase
      .from("artist_upcoming_events")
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
      .eq("artist_id", id)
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
            .from("artist_upcoming_events")
            .update({ is_past: true })
            .eq("id", event.id);
          event.is_past = true; // update locally so the response is consistent
        }
      }
    }

    return res.status(200).json({
      success: true,
      artist: {
        ...artist,
        artist_upcoming_events: allEvents || [],
      },
    });
  } catch (err) {
    console.error("getArtistForUserProfile error:", err);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch artist",
    });
  }
};

/* -------------------------------------------------- */
/* EDIT BASICS                                         */
/* -------------------------------------------------- */

export const artistEditBasics = async (
  req: Request & { user?: any },
  res: Response
) => {
  try {
    const artistId = getArtistId(req);

    if (!artistId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const {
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
      socialLinks,
    } = req.body;

    // ----- REQUIRED FIELD VALIDATION -----
    const errors = [];

    if (!stageName || stageName.trim() === '') {
      errors.push("Stage name is required");
    }

    if (!city || city.trim() === '') {
      errors.push("City is required");
    }

    if (!description || description.trim() === '') {
      errors.push("Description is required");
    }

    if (!openForBookings) {
      errors.push("Open for bookings selection is required");
    }

    if (!openToCollabs) {
      errors.push("Open to collaborations selection is required");
    }

    // Check if genres exists and has at least one genre
    if (!genres || genres === '[]') {
      errors.push("At least one genre is required");
    }

    // Check band members if artist type is band (we need to parse to check)
    if (bandMembers) {
      try {
        const parsedBandMembers = JSON.parse(bandMembers);
        // We can't check if it's empty here without knowing artist type
        // This will be handled by the frontend
      } catch {
        errors.push("Invalid band members format");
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

    let parsedGenres;
    let parsedBandMembers;
    let parsedSocialLinks;

    try {
      if (genres) parsedGenres = JSON.parse(genres);
      if (bandMembers) parsedBandMembers = JSON.parse(bandMembers);
      if (socialLinks) parsedSocialLinks = JSON.parse(socialLinks);
    } catch {
      return res.status(400).json({
        error: "Invalid JSON format in request body",
      });
    }

    /* ---------- Optional Profile Picture ---------- */

    let profilePictureUrl: string | undefined;

    if (req.file) {
      profilePictureUrl = (req.file as any).path;
    }

    /* ---------- Build Update Payload ---------- */

    const updatePayload: any = {
      stage_name: stageName,
      city,
      description,
      theme_color: themeColor,
      availability,
      set_length: setLength,
      open_for_bookings: openForBookings,
      open_to_collabs: openToCollabs,
    };

    if (parsedGenres) updatePayload.genres = parsedGenres;
    if (parsedBandMembers)
      updatePayload.band_members = parsedBandMembers;
    if (parsedSocialLinks)
      updatePayload.social_links = parsedSocialLinks;
    if (profilePictureUrl)
      updatePayload.profile_picture_url = profilePictureUrl;

    /* ---------- DB UPDATE ---------- */

    const { error } = await supabase
      .from("artists")
      .update(updatePayload)
      .eq("id", artistId);

    if (error) {
      console.error(error);
      return res.status(500).json({ error: error.message });
    }

    return res.json({
      message: "Artist basics updated successfully",
    });
  } catch (err) {
    console.error("artistEditBasics error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};
/* -------------------------------------------------- */
/* CREATE UPCOMING EVENT                               */
/* -------------------------------------------------- */

export const createUpcomingEvent = async (req: Request & { user?: any }, res: Response) => {
  try {
    const artistId = req.user?.userId;
    if (!artistId) return res.status(401).json({ error: "Unauthorized" });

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

    if (!artistName || artistName.trim() === '') {
      errors.push("Artist name is required");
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
      .from("artist_upcoming_events")
      .insert([{
        artist_id: artistId,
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
/* MOVE EVENT TO PAST PERFORMANCES                     */
/* -------------------------------------------------- */

export const moveEventToPastPerformances = async (req: Request & { user?: any }, res: Response) => {
  try {
    const artistId = req.user?.userId;
    if (!artistId) return res.status(401).json({ error: "Unauthorized" });

    const { eventId } = req.body;
    if (!eventId) return res.status(400).json({ error: "eventId is required" });

    // Fetch the event
    const { data: event, error: eventError } = await supabase
      .from("artist_upcoming_events")
      .select("*")
      .eq("id", eventId)
      .eq("artist_id", artistId)
      .single();

    if (eventError || !event) return res.status(404).json({ error: "Event not found" });

    if (!event.is_past) {
      return res.status(400).json({ error: "Event is not outdated yet" });
    }

    // Fetch artist's current past performances
    const { data: artist, error: artistError } = await supabase
      .from("artists")
      .select("past_performances")
      .eq("id", artistId)
      .single();

    if (artistError || !artist) return res.status(404).json({ error: "Artist not found" });

    const pastPerformances = artist.past_performances || [];

    // Append the event to past performances
    pastPerformances.push({
      photo: event.poster_url || null,
      artistName: event.artist_name,
      city: event.city,
      month: new Date(event.event_date).toLocaleString('default', { month: 'long' }),
      year: new Date(event.event_date).getFullYear().toString(),
      genre: event.genre,
      venue: event.venue,
      ticketPrice: event.ticket_price || null
    });

    // Update artist past performances
    const { error: updateError } = await supabase
      .from("artists")
      .update({ past_performances: pastPerformances })
      .eq("id", artistId);

    if (updateError) return res.status(500).json({ error: updateError.message });

    // Delete the event from upcoming events
    const { error: deleteError } = await supabase
      .from("artist_upcoming_events")
      .delete()
      .eq("id", eventId);

    if (deleteError) console.error("Failed to delete event after moving:", deleteError);

    return res.status(200).json({
      success: true,
      message: "Event moved to past performances successfully",
      pastPerformances
    });

  } catch (err) {
    console.error("moveEventToPastPerformances error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/* -------------------------------------------------- */
/* ADD GALLERY IMAGES                                   */
/* -------------------------------------------------- */

export const addGalleryImages = async (req: Request & { user?: any }, res: Response) => {
  try {
    const artistId = req.user?.userId;
    if (!artistId) return res.status(401).json({ error: "Unauthorized" });

    const files = req.files as Express.Multer.File[];
    
    if (!files || files.length === 0) {
      return res.status(400).json({ error: "No images uploaded" });
    }

    const newImages = files.map(file => ({
      url: (file as any).path,
      order: Date.now() + Math.random()
    }));

    const { data: artist, error: fetchError } = await supabase
      .from("artists")
      .select("gallery_images")
      .eq("id", artistId)
      .single();

    if (fetchError) {
      console.error("Error fetching gallery:", fetchError);
      return res.status(500).json({ error: fetchError.message });
    }

    const currentImages = artist?.gallery_images || [];
    const updatedGallery = [...currentImages, ...newImages];

    const { error: updateError } = await supabase
      .from("artists")
      .update({ gallery_images: updatedGallery })
      .eq("id", artistId);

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
    const artistId = req.user?.userId;
    if (!artistId) return res.status(401).json({ error: "Unauthorized" });

    const { imageUrl } = req.body;
    
    if (!imageUrl) {
      return res.status(400).json({ error: "Image URL is required" });
    }

    const { data: artist, error: fetchError } = await supabase
      .from("artists")
      .select("gallery_images")
      .eq("id", artistId)
      .single();

    if (fetchError) {
      console.error("Error fetching gallery:", fetchError);
      return res.status(500).json({ error: fetchError.message });
    }

    const currentImages = artist?.gallery_images || [];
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
      .from("artists")
      .update({ gallery_images: updatedGallery })
      .eq("id", artistId);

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
/* -------------------------------------------------- */
/* ADD CATALOG ITEM                                     */
/* -------------------------------------------------- */

export const addCatalogItem = async (req: Request & { user?: any }, res: Response) => {
  try {
    const artistId = req.user?.userId;
    if (!artistId) return res.status(401).json({ error: "Unauthorized" });

    const { projectName, projectType, releaseYear, youtubeLink } = req.body;
    
    // ----- REQUIRED FIELD VALIDATION -----
    const errors = [];

    if (!projectName || projectName.trim() === '') {
      errors.push("Project name is required");
    }

    if (!projectType || projectType.trim() === '') {
      errors.push("Project type is required");
    }

    if (!releaseYear || releaseYear.trim() === '') {
      errors.push("Release year is required");
    }

    if (errors.length > 0) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: errors 
      });
    }
    // ----- END VALIDATION -----
    
    // Handle file upload - get Cloudinary URL from multer
    let coverArt = null;
    if (req.file) {
      coverArt = (req.file as any).path; // Cloudinary URL
    }

    // Fetch current catalog
    const { data: artist, error: fetchError } = await supabase
      .from("artists")
      .select("artist_catalog")
      .eq("id", artistId)
      .single();

    if (fetchError) {
      console.error("Error fetching catalog:", fetchError);
      return res.status(500).json({ error: fetchError.message });
    }

    const currentCatalog = artist?.artist_catalog || [];
    
    // Create new catalog item
    const newItem = {
      coverArt,
      projectName,
      projectType,
      releaseYear,
      youtubeLink: youtubeLink || null
    };

    const updatedCatalog = [...currentCatalog, newItem];

    // Update the artist record
    const { error: updateError } = await supabase
      .from("artists")
      .update({ artist_catalog: updatedCatalog })
      .eq("id", artistId);

    if (updateError) {
      console.error("Error updating catalog:", updateError);
      return res.status(500).json({ error: updateError.message });
    }

    return res.status(201).json({
      success: true,
      message: "Catalog item added successfully",
      catalog_item: newItem
    });

  } catch (err) {
    console.error("addCatalogItem error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};
/* -------------------------------------------------- */
/* DELETE CATALOG ITEM                                  */
/* -------------------------------------------------- */

export const deleteCatalogItem = async (req: Request & { user?: any }, res: Response) => {
  try {
    const artistId = req.user?.userId;
    if (!artistId) return res.status(401).json({ error: "Unauthorized" });

    const { projectName, releaseYear } = req.body; // Use combination to identify unique item
    
    if (!projectName || !releaseYear) {
      return res.status(400).json({ error: "projectName and releaseYear are required" });
    }

    // Fetch current catalog
    const { data: artist, error: fetchError } = await supabase
      .from("artists")
      .select("artist_catalog")
      .eq("id", artistId)
      .single();

    if (fetchError) {
      console.error("Error fetching catalog:", fetchError);
      return res.status(500).json({ error: fetchError.message });
    }

    const currentCatalog = artist?.artist_catalog || [];
    
    // Find the item to delete
    const itemToDelete = currentCatalog.find(
      (item: any) => item.projectName === projectName && item.releaseYear === releaseYear
    );

    // Filter out the item to delete
    const updatedCatalog = currentCatalog.filter(
      (item: any) => !(item.projectName === projectName && item.releaseYear === releaseYear)
    );

    // Delete cover art from Cloudinary if it exists
    if (itemToDelete?.coverArt) {
      try {
        const urlParts: string[] = itemToDelete.coverArt.split('/');
        const uploadIndex: number = urlParts.findIndex((part: string) => part === 'upload');
        
        if (uploadIndex !== -1 && urlParts.length > uploadIndex + 2) {
          const pathParts: string[] = urlParts.slice(uploadIndex + 2);
          const fullPath: string = pathParts.join('/');
          const publicId: string = fullPath.replace(/\.[^/.]+$/, "");
          
          await cloudinary.uploader.destroy(publicId);
        }
      } catch (cloudinaryError) {
        console.error("Error deleting cover art from Cloudinary:", cloudinaryError);
      }
    }

    // Update the artist record
    const { error: updateError } = await supabase
      .from("artists")
      .update({ artist_catalog: updatedCatalog })
      .eq("id", artistId);

    if (updateError) {
      console.error("Error updating catalog:", updateError);
      return res.status(500).json({ error: updateError.message });
    }

    return res.status(200).json({
      success: true,
      message: "Catalog item deleted successfully",
      artist_catalog: updatedCatalog
    });

  } catch (err) {
    console.error("deleteCatalogItem error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};
