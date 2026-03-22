import { Router } from "express";
import {
  artistEditBasics,
  uploadBasics,
  uploadEvent,
  uploadGallery,
  uploadCatalog,           // <-- Add this import
  getArtistForUserProfile,
  createUpcomingEvent,
  moveEventToPastPerformances,
  addGalleryImages,
  deleteGalleryImage,
  addCatalogItem,          // <-- Add this import
  deleteCatalogItem        // <-- Add this import
} from "./artistEditController";
import { requireAuth } from "../../auth/middlewares/auth";

const router = Router();

/* -------------------- EDIT BASICS -------------------- */
router.put(
  "/artist/edit/basics",
  requireAuth(["artist"]),
  uploadBasics.single("profile_picture"),
  artistEditBasics
);

/* -------------------- GET ARTIST FOR USER PROFILE -------------------- */
router.get(
  "/artist/:id",
  requireAuth(["artist", "user"]),
  getArtistForUserProfile
);

/* -------------------- CREATE UPCOMING EVENT -------------------- */
router.post(
  "/artist/upcoming-event",
  requireAuth(["artist"]),
  uploadEvent.single("poster"),
  createUpcomingEvent
);

/* -------------------- MOVE OUTDATED EVENT TO PAST -------------------- */
router.post(
  "/artist/move-to-past",
  requireAuth(["artist"]),
  moveEventToPastPerformances
);

/* -------------------- GALLERY ROUTES -------------------- */
router.post(
  "/artist/gallery/add",
  requireAuth(["artist"]),
  uploadGallery.array("images", 10),
  addGalleryImages
);

router.delete(
  "/artist/gallery/delete",
  requireAuth(["artist"]),
  deleteGalleryImage
);

/* -------------------- CATALOG ROUTES -------------------- */
router.post(
  "/artist/catalog/add",
  requireAuth(["artist"]),
  uploadCatalog.single("coverArt"),
  addCatalogItem
);

router.delete(
  "/artist/catalog/delete",
  requireAuth(["artist"]),
  deleteCatalogItem
);

export default router;