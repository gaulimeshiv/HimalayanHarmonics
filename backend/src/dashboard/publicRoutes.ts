import { Router } from "express";
import { publicController } from "./publicController";

const router = Router();

// =====================================================
// Public Routes (No Authentication Required)
// =====================================================

// Artists
router.get("/artists/approved", publicController.getApprovedArtists.bind(publicController));
router.get("/artists/:id", publicController.getApprovedArtistById.bind(publicController));

// Organizers
router.get("/organizers/approved", publicController.getApprovedOrganizers.bind(publicController));
router.get("/organizers/:id", publicController.getApprovedOrganizerById.bind(publicController));

// Events
router.get("/events/upcoming", publicController.getAllUpcomingEvents.bind(publicController));
router.get("/events/city/:city", publicController.getUpcomingEventsByCity.bind(publicController));
router.get("/events/:id", publicController.getUpcomingEventById.bind(publicController)); 
// Featured Content (for dashboard)
router.get("/featured", publicController.getFeaturedContent.bind(publicController));

export default router;