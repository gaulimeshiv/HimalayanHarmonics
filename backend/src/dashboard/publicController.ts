import { Request, Response } from "express";
import { supabase } from "../db";

export class PublicController {
  // Get all approved artists with their upcoming events
  async getApprovedArtists(req: Request, res: Response) {
    try {
      // First get all approved artists
      const { data: artists, error: artistsError } = await supabase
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
        .eq("status", "approved")
        .eq("active", true)
        .order("created_at", { ascending: false });

      if (artistsError) throw artistsError;

      // Then for each artist, fetch their upcoming events separately
      const artistsWithEvents = await Promise.all(
        (artists || []).map(async (artist) => {
          const { data: events, error: eventsError } = await supabase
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
              artist_name
            `)
            .eq("artist_id", artist.id)
            .eq("is_past", false);

          if (eventsError) throw eventsError;

          return {
            ...artist,
            artist_upcoming_events: events || []
          };
        })
      );

      return res.status(200).json({
        success: true,
        artists: artistsWithEvents
      });
    } catch (error) {
      console.error("Error fetching approved artists:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch artists"
      });
    }
  }

  // Get single approved artist by ID with their upcoming events
  async getApprovedArtistById(req: Request, res: Response) {
    try {
      const { id } = req.params;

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
          error: "Artist not found"
        });
      }

      // Fetch upcoming events separately
      const { data: upcomingEvents, error: eventsError } = await supabase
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
          artist_name
        `)
        .eq("artist_id", id)
        .eq("is_past", false)
        .order("event_date", { ascending: true });

      if (eventsError) throw eventsError;

      return res.status(200).json({
        success: true,
        artist: {
          ...artist,
          artist_upcoming_events: upcomingEvents || []
        }
      });
    } catch (error) {
      console.error("Error fetching artist:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch artist"
      });
    }
  }

  // Get all approved organizers with their upcoming events
  async getApprovedOrganizers(req: Request, res: Response) {
    try {
      // First get all approved organizers
      const { data: organizers, error: organizersError } = await supabase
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
        .eq("status", "approved")
        .eq("active", true)
        .order("created_at", { ascending: false });

      if (organizersError) throw organizersError;

      // Then for each organizer, fetch their upcoming events separately
      const organizersWithEvents = await Promise.all(
        (organizers || []).map(async (organizer) => {
          const { data: events, error: eventsError } = await supabase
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
              artist_name
            `)
            .eq("organizer_id", organizer.id)
            .eq("is_past", false);

          if (eventsError) throw eventsError;

          return {
            ...organizer,
            organizer_upcoming_events: events || []
          };
        })
      );

      return res.status(200).json({
        success: true,
        organizers: organizersWithEvents
      });
    } catch (error) {
      console.error("Error fetching approved organizers:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch organizers"
      });
    }
  }

  // Get single approved organizer by ID with their upcoming events
  async getApprovedOrganizerById(req: Request, res: Response) {
    try {
      const { id } = req.params;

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
          error: "Organizer not found"
        });
      }

      // Fetch upcoming events separately
      const { data: upcomingEvents, error: eventsError } = await supabase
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
          artist_name
        `)
        .eq("organizer_id", id)
        .eq("is_past", false)
        .order("event_date", { ascending: true });

      if (eventsError) throw eventsError;

      return res.status(200).json({
        success: true,
        organizer: {
          ...organizer,
          organizer_upcoming_events: upcomingEvents || []
        }
      });
    } catch (error) {
      console.error("Error fetching organizer:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch organizer"
      });
    }
  }

  async getAllUpcomingEvents(req: Request, res: Response) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Fetch artist upcoming events
    const { data: artistEvents, error: artistError } = await supabase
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
        artist:artist_id (
          id,
          stage_name,
          profile_picture_url,
          city
        )
      `)
      .eq("is_past", false)
      .order("event_date", { ascending: true });

    if (artistError) throw artistError;

    // Check if any events are past and update is_past
    if (artistEvents?.length > 0) {
      const pastEventUpdates = artistEvents.filter(e => new Date(e.event_date) < today);
      for (const e of pastEventUpdates) {
        await supabase
          .from("artist_upcoming_events")
          .update({ is_past: true })
          .eq("id", e.id);
      }
    }

    // Filter out past events after update
    const upcomingArtistEvents = artistEvents?.filter(e => new Date(e.event_date) >= today) || [];

    // Repeat same logic for organizers
    const { data: organizerEvents, error: organizerError } = await supabase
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
        organizer:organizer_id (
          id,
          organizer_name,
          logo_url,
          city
        )
      `)
      .eq("is_past", false)
      .order("event_date", { ascending: true });

    if (organizerError) throw organizerError;

    if (organizerEvents?.length > 0) {
      const pastOrganizerEvents = organizerEvents.filter(e => new Date(e.event_date) < today);
      for (const e of pastOrganizerEvents) {
        await supabase
          .from("organizer_upcoming_events")
          .update({ is_past: true })
          .eq("id", e.id);
      }
    }

    const upcomingOrganizerEvents = organizerEvents?.filter(e => new Date(e.event_date) >= today) || [];

    // Combine and sort
    const allEvents = [
      ...upcomingArtistEvents.map(event => ({ ...event, event_type: "artist" })),
      ...upcomingOrganizerEvents.map(event => ({ ...event, event_type: "organizer" })),
    ].sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime());

    return res.status(200).json({
      success: true,
      events: allEvents,
      total: allEvents.length,
    });
  } catch (error) {
    console.error("Error fetching upcoming events:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch upcoming events",
    });
  }
}


  // Get upcoming events by city (filtered)
  async getUpcomingEventsByCity(req: Request, res: Response) {
    try {
      const { city } = req.params;

      if (!city) {
        return res.status(400).json({
          success: false,
          error: "City parameter is required"
        });
      }

      // Fetch artist upcoming events for the city
      const { data: artistEvents, error: artistError } = await supabase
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
          artist:artist_id (
            id,
            stage_name,
            profile_picture_url,
            city
          )
        `)
        .eq("is_past", false)
        .ilike("city", `%${city}%`)
        .order("event_date", { ascending: true });

      if (artistError) throw artistError;

      // Fetch organizer upcoming events for the city
      const { data: organizerEvents, error: organizerError } = await supabase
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
          organizer:organizer_id (
            id,
            organizer_name,
            logo_url,
            city
          )
        `)
        .eq("is_past", false)
        .ilike("city", `%${city}%`)
        .order("event_date", { ascending: true });

      if (organizerError) throw organizerError;

      // Combine events
      const allEvents = [
        ...(artistEvents?.map(event => ({
          ...event,
          event_type: "artist"
        })) || []),
        ...(organizerEvents?.map(event => ({
          ...event,
          event_type: "organizer"
        })) || [])
      ];

      return res.status(200).json({
        success: true,
        city,
        events: allEvents,
        total: allEvents.length
      });
    } catch (error) {
      console.error("Error fetching events by city:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch events by city"
      });
    }
  }
// Get single upcoming event by ID (from either artist or organizer events)
async getUpcomingEventById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    console.log("Searching for event with ID:", id);

    // Try to find in artist_upcoming_events first
    console.log("Checking artist_upcoming_events...");
    const { data: artistEvent, error: artistError } = await supabase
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
        artist:artist_id (
          id,
          stage_name,
          profile_picture_url,
          email,
          city
        )
      `)
      .eq("id", id)
      .maybeSingle();

    if (artistError) {
      console.error("Error querying artist events:", artistError);
    }
    
    if (artistEvent) {
      console.log("Found in artist_upcoming_events:", artistEvent);
      return res.status(200).json({
        success: true,
        event: {
          ...artistEvent,
          event_type: "artist",
          organizer: null
        }
      });
    } else {
      console.log("Not found in artist_upcoming_events");
    }

    // If not found in artist events, try organizer_upcoming_events
    console.log("Checking organizer_upcoming_events...");
    const { data: organizerEvent, error: organizerError } = await supabase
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
        organizer:organizer_id (
          id,
          organizer_name,
          logo_url,
          email,
          city,
          is_venue_owner,
          venue_name
        )
      `)
      .eq("id", id)
      .maybeSingle();

    if (organizerError) {
      console.error("Error querying organizer events:", organizerError);
    }

    if (organizerEvent) {
      console.log("Found in organizer_upcoming_events:", organizerEvent);
      return res.status(200).json({
        success: true,
        event: {
          ...organizerEvent,
          event_type: "organizer",
          artist: null
        }
      });
    } else {
      console.log("Not found in organizer_upcoming_events");
    }

    // If not found in either table
    console.log("Event not found in any table");
    return res.status(404).json({
      success: false,
      error: "Event not found"
    });

  } catch (error) {
    console.error("Error fetching event by ID:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch event"
    });
  }
}
  // Get featured content for dashboard (limited items)
  // Get featured content for dashboard (limited items)
async getFeaturedContent(req: Request, res: Response) {
  try {
    // Fetch featured artists (latest 3 approved artists)
    const { data: featuredArtists, error: artistsError } = await supabase
      .from("artists")
      .select(`
        id,
        stage_name,
        profile_picture_url,
        city,
        genres,
        artist_type
      `)
      .eq("status", "approved")
      .eq("active", true)
      .order("created_at", { ascending: false })
      .limit(3);

    if (artistsError) throw artistsError;

    // Fetch featured organizers (latest 3 approved organizers)
    const { data: featuredOrganizers, error: organizersError } = await supabase
      .from("organizers")
      .select(`
        id,
        organizer_name,
        logo_url,
        city,
        description
      `)
      .eq("status", "approved")
      .eq("active", true)
      .order("created_at", { ascending: false })
      .limit(3);

    if (organizersError) throw organizersError;

    // Fetch upcoming events (next 3 upcoming events)
    const { data: artistEvents, error: artistEventsError } = await supabase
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
        artist_name
      `)
      .eq("is_past", false)
      .order("event_date", { ascending: true })
      .limit(3);

    if (artistEventsError) throw artistEventsError;

    const { data: organizerEvents, error: organizerEventsError } = await supabase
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
        artist_name
      `)
      .eq("is_past", false)
      .order("event_date", { ascending: true })
      .limit(3);

    if (organizerEventsError) throw organizerEventsError;

    // Combine and sort events
    const allEvents = [
      ...(artistEvents || []),
      ...(organizerEvents || [])
    ].sort((a, b) => 
      new Date(a.event_date).getTime() - new Date(b.event_date).getTime()
    ).slice(0, 3);

    return res.status(200).json({
      success: true,
      featured: {
        artists: featuredArtists || [],
        organizers: featuredOrganizers || [],
        events: allEvents
      }
    });
  } catch (error) {
    console.error("Error fetching featured content:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch featured content"
    });
  }
}
}

export const publicController = new PublicController();