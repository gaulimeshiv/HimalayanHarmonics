import { Request, Response } from "express";
import { supabase } from "../../db";
import { sendEmail } from "../utils/mailer";

export class AdminController {
  // Get all artists with complete details including upcoming events
  async getAllArtists(req: Request, res: Response) {
    try {
      const { data: artists, error } = await supabase
        .from("artists")
        .select(`
          *,
          artist_upcoming_events (
            id,
            event_title,
            event_date,
            venue,
            city,
            poster_url,
            ticket_price,
            is_past
          )
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      return res.status(200).json({
        success: true,
        artists: artists || []
      });
    } catch (error) {
      console.error("Error fetching artists:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch artists"
      });
    }
  }

  // Get all organizers with complete details including upcoming events
  async getAllOrganizers(req: Request, res: Response) {
    try {
      const { data: organizers, error } = await supabase
        .from("organizers")
        .select(`
          *,
          organizer_upcoming_events (
            id,
            event_title,
            event_date,
            venue,
            city,
            poster_url,
            ticket_price,
            is_past
          )
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      return res.status(200).json({
        success: true,
        organizers: organizers || []
      });
    } catch (error) {
      console.error("Error fetching organizers:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch organizers"
      });
    }
  }

// Update artist status (approve/reject) - IMPROVED VERSION
async updateArtistStatus(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        error: "Invalid status. Must be 'approved' or 'rejected'"
      });
    }

    if (!reason || reason.trim() === "") {
      return res.status(400).json({
        success: false,
        error: "Reason is required for approval/rejection"
      });
    }

    // Get artist details before update
    const { data: artist, error: fetchError } = await supabase
      .from("artists")
      .select("email, stage_name, status, artist_type, city, description") // Added more fields for better context
      .eq("id", id)
      .single();

    if (fetchError || !artist) {
      return res.status(404).json({
        success: false,
        error: "Artist not found"
      });
    }

    // Update artist status
    const { data: updatedArtist, error: updateError } = await supabase
      .from("artists")
      .update({
        status,
        status_reason: reason.trim(),
        updated_at: new Date().toISOString()
      })
      .eq("id", id)
      .select(`
        *,
        artist_upcoming_events (
          id,
          event_title,
          event_date,
          venue,
          city,
          poster_url,
          ticket_price,
          is_past
        )
      `) // Include upcoming events in the response
      .single();

    if (updateError) throw updateError;

    // Send email notification
    try {
      const subject = status === "approved" 
        ? "🎉 Your Artist Profile Has Been Approved!" 
        : "📝 Update on Your Artist Profile Application";

      const emailBody = status === "approved"
        ? `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #10b981;">Congratulations ${artist.stage_name}! 🎉</h2>
            <p>Your artist profile has been <strong style="color: #10b981;">approved</strong> by our admin team.</p>
            <div style="background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
              <strong style="color: #10b981;">Profile Summary:</strong><br/>
              <p style="margin-top: 8px;">
                <strong>Artist Type:</strong> ${artist.artist_type}<br/>
                <strong>City:</strong> ${artist.city}<br/>
                <strong>Status:</strong> Active
              </p>
            </div>
            <p style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <strong>Admin Note:</strong><br/>
              ${reason}
            </p>
            <p>You can now:</p>
            <ul style="margin-bottom: 20px;">
              <li>✅ Log in to your artist dashboard</li>
              <li>✅ Upload upcoming events</li>
              <li>✅ Get discovered by organizers</li>
              <li>✅ Update your profile and catalog</li>
              <li>✅ Manage your gallery and past performances</li>
              <li>✅ Set your availability for bookings</li>
            </ul>
            <a href="${process.env.FRONTEND_URL}/auth/login" 
               style="background: #10b981; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 6px; display: inline-block;">
              Login to Your Dashboard
            </a>
          </div>
        `
        : `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #ef4444;">Update on Your Artist Profile Application</h2>
            <p>Dear ${artist.stage_name},</p>
            <p>After careful review of your application as a <strong>${artist.artist_type}</strong> artist from <strong>${artist.city}</strong>, we regret to inform you that your profile has been <strong style="color: #ef4444;">rejected</strong>.</p>
            <div style="background: #fef2f2; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
              <strong style="color: #ef4444;">Reason for rejection:</strong><br/>
              <p style="margin-top: 8px;">${reason}</p>
            </div>
            <p style="background: #fff3cd; padding: 15px; border-radius: 8px; border-left: 4px solid #ffc107;">
              <strong>📋 Next Steps:</strong><br/>
              You're welcome to address the feedback above and submit a new application. Make sure to:
              <ul style="margin-top: 8px;">
                <li>Complete all required fields</li>
                <li>Provide accurate information</li>
                <li>Upload high-quality images</li>
                <li>Include your social media links</li>
              </ul>
            </p>
            <a href="${process.env.FRONTEND_URL}/auth/signup" 
               style="background: #f97316; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 6px; display: inline-block; margin-top: 20px;">
              Submit New Application
            </a>
          </div>
        `;

      await sendEmail(
        artist.email,
        subject,
        emailBody
      );

      console.log(`Status update email sent to ${artist.email}`);
    } catch (emailError) {
      console.error("Failed to send email notification:", emailError);
      // Don't fail the request if email fails
    }

    return res.status(200).json({
      success: true,
      message: `Artist ${status} successfully`,
      artist: updatedArtist
    });

  } catch (error) {
    console.error("Error updating artist status:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to update artist status"
    });
  }
}

  // Update organizer status (approve/reject)
  async updateOrganizerStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status, reason } = req.body;

      if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({
          success: false,
          error: "Invalid status. Must be 'approved' or 'rejected'"
        });
      }

      if (!reason || reason.trim() === "") {
        return res.status(400).json({
          success: false,
          error: "Reason is required for approval/rejection"
        });
      }

      // Get organizer details before update
      const { data: organizer, error: fetchError } = await supabase
        .from("organizers")
        .select("email, organizer_name, status")
        .eq("id", id)
        .single();

      if (fetchError || !organizer) {
        return res.status(404).json({
          success: false,
          error: "Organizer not found"
        });
      }

      // Update organizer status
      const { data: updatedOrganizer, error: updateError } = await supabase
        .from("organizers")
        .update({
          status,
          status_reason: reason.trim(),
          updated_at: new Date().toISOString()
        })
        .eq("id", id)
        .select()
        .single();

      if (updateError) throw updateError;

      // Send email notification
      try {
        const subject = status === "approved" 
          ? "🎉 Your Organizer Profile Has Been Approved!" 
          : "📝 Update on Your Organizer Profile Application";

        const emailBody = status === "approved"
          ? `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #10b981;">Congratulations ${organizer.organizer_name}! 🎉</h2>
              <p>Your organizer profile has been <strong style="color: #10b981;">approved</strong> by our admin team.</p>
              <p style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <strong>Admin Note:</strong><br/>
                ${reason}
              </p>
              <p>You can now:</p>
              <ul style="margin-bottom: 20px;">
                <li>✅ Log in to your organizer dashboard</li>
                <li>✅ Create and manage events</li>
                <li>✅ Discover and book artists</li>
                <li>✅ Update your venue information</li>
              </ul>
              <a href="${process.env.FRONTEND_URL}/auth/login" 
                 style="background: #10b981; color: white; padding: 12px 24px; 
                        text-decoration: none; border-radius: 6px; display: inline-block;">
                Login to Your Dashboard
              </a>
            </div>
          `
          : `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #ef4444;">Update on Your Organizer Profile</h2>
              <p>Dear ${organizer.organizer_name},</p>
              <p>After reviewing your application, we regret to inform you that your organizer profile has been <strong style="color: #ef4444;">rejected</strong>.</p>
              <div style="background: #fef2f2; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
                <strong style="color: #ef4444;">Reason for rejection:</strong><br/>
                <p style="margin-top: 8px;">${reason}</p>
              </div>
              <p>You're welcome to address the feedback above and submit a new application.</p>
              <a href="${process.env.FRONTEND_URL}/auth/signup" 
                 style="background: #f97316; color: white; padding: 12px 24px; 
                        text-decoration: none; border-radius: 6px; display: inline-block; margin-top: 20px;">
                Submit New Application
              </a>
            </div>
          `;

        await sendEmail(
          organizer.email,
          subject,
          emailBody
        );

        console.log(`Status update email sent to ${organizer.email}`);
      } catch (emailError) {
        console.error("Failed to send email notification:", emailError);
      }

      return res.status(200).json({
        success: true,
        message: `Organizer ${status} successfully`,
        organizer: updatedOrganizer
      });

    } catch (error) {
      console.error("Error updating organizer status:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to update organizer status"
      });
    }
  }

  // Get pending counts for dashboard
  async getPendingCounts(req: Request, res: Response) {
    try {
      const { count: pendingArtists, error: artistsError } = await supabase
        .from("artists")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

      const { count: pendingOrganizers, error: organizersError } = await supabase
        .from("organizers")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

      if (artistsError || organizersError) throw artistsError || organizersError;

      return res.status(200).json({
        success: true,
        pendingArtists: pendingArtists || 0,
        pendingOrganizers: pendingOrganizers || 0,
        totalPending: (pendingArtists || 0) + (pendingOrganizers || 0)
      });

    } catch (error) {
      console.error("Error fetching pending counts:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch pending counts"
      });
    }
  }

  // Get single artist by ID with full details
  async getArtistById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const { data: artist, error } = await supabase
        .from("artists")
        .select(`
          *,
          artist_upcoming_events (
            id,
            event_title,
            event_date,
            venue,
            city,
            poster_url,
            ticket_price,
            is_past,
            created_at
          )
        `)
        .eq("id", id)
        .single();

      if (error || !artist) {
        return res.status(404).json({
          success: false,
          error: "Artist not found"
        });
      }

      return res.status(200).json({
        success: true,
        artist
      });

    } catch (error) {
      console.error("Error fetching artist:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch artist"
      });
    }
  }

  // Get single organizer by ID with full details
  async getOrganizerById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const { data: organizer, error } = await supabase
        .from("organizers")
        .select(`
          *,
          organizer_upcoming_events (
            id,
            event_title,
            event_date,
            venue,
            city,
            poster_url,
            ticket_price,
            is_past,
            created_at
          )
        `)
        .eq("id", id)
        .single();

      if (error || !organizer) {
        return res.status(404).json({
          success: false,
          error: "Organizer not found"
        });
      }

      return res.status(200).json({
        success: true,
        organizer
      });

    } catch (error) {
      console.error("Error fetching organizer:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch organizer"
      });
    }
  }

  // Get dashboard statistics
  async getDashboardStats(req: Request, res: Response) {
    try {
      // Artists stats
      const { count: totalArtists, error: artistsError } = await supabase
        .from("artists")
        .select("*", { count: "exact", head: true });

      const { count: approvedArtists, error: approvedArtistsError } = await supabase
        .from("artists")
        .select("*", { count: "exact", head: true })
        .eq("status", "approved");

      const { count: rejectedArtists, error: rejectedArtistsError } = await supabase
        .from("artists")
        .select("*", { count: "exact", head: true })
        .eq("status", "rejected");

      const { count: pendingArtists, error: pendingArtistsError } = await supabase
        .from("artists")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

      // Organizers stats
      const { count: totalOrganizers, error: organizersError } = await supabase
        .from("organizers")
        .select("*", { count: "exact", head: true });

      const { count: approvedOrganizers, error: approvedOrganizersError } = await supabase
        .from("organizers")
        .select("*", { count: "exact", head: true })
        .eq("status", "approved");

      const { count: rejectedOrganizers, error: rejectedOrganizersError } = await supabase
        .from("organizers")
        .select("*", { count: "exact", head: true })
        .eq("status", "rejected");

      const { count: pendingOrganizers, error: pendingOrganizersError } = await supabase
        .from("organizers")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

      if (artistsError || organizersError) {
        throw artistsError || organizersError;
      }

      return res.status(200).json({
        success: true,
        stats: {
          artists: {
            total: totalArtists || 0,
            approved: approvedArtists || 0,
            rejected: rejectedArtists || 0,
            pending: pendingArtists || 0
          },
          organizers: {
            total: totalOrganizers || 0,
            approved: approvedOrganizers || 0,
            rejected: rejectedOrganizers || 0,
            pending: pendingOrganizers || 0
          }
        }
      });

    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch dashboard statistics"
      });
    }
  }
}

export const adminController = new AdminController();