import { Router } from "express";
import {
  organizerEditBasics,
  uploadLogo,
  uploadEvent,
  uploadGallery,
  getOrganizerForUserProfile,
  createUpcomingEvent,
  moveEventToPastEvents,
  addGalleryImages,
  deleteGalleryImage
} from "./organizerEditController";
import { requireAuth } from "../../auth/middlewares/auth";

const router = Router();

/* -------------------- EDIT BASICS -------------------- */
router.put(
  "/organizer/edit/basics",
  requireAuth(["organizer"]),
  uploadLogo.single("logo"),
  organizerEditBasics
);

/* -------------------- GET ORGANIZER FOR USER PROFILE -------------------- */
router.get(
  "/organizer/:id",
  requireAuth(["organizer", "user"]),
  getOrganizerForUserProfile
);

/* -------------------- CREATE UPCOMING EVENT -------------------- */
router.post(
  "/organizer/upcoming-event",
  requireAuth(["organizer"]),
  uploadEvent.single("poster"),
  createUpcomingEvent
);

/* -------------------- MOVE OUTDATED EVENT TO PAST -------------------- */
router.post(
  "/organizer/move-to-past",
  requireAuth(["organizer"]),
  moveEventToPastEvents
);

/* -------------------- GALLERY ROUTES -------------------- */
router.post(
  "/organizer/gallery/add",
  requireAuth(["organizer"]),
  uploadGallery.array("images", 10),
  addGalleryImages
);

router.delete(
  "/organizer/gallery/delete",
  requireAuth(["organizer"]),
  deleteGalleryImage
);

export default router;