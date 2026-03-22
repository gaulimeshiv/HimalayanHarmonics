import { Router } from "express";
import { setTokenCookie } from "../utils/jwt";
import { adminController } from "../controllers/adminController";
import { requireAuth } from "../middlewares/auth";

const router = Router();

// =====================================================
// Public Admin Routes (No Auth Required)
// =====================================================
router.post("/admin/login", (req, res) => {
  const { email, password } = req.body;
  
  // Use environment variables instead of hardcoded values
  if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ 
      success: false,
      error: "Invalid credentials" 
    });
  }

  setTokenCookie(res, {
    userId: "admin-1",
    role: "admin",
    email,
    name: "Administrator",
  });

  res.json({ 
    success: true,
    message: "Admin login successful",
    user: {
      role: "admin",
      email,
      name: "Administrator"
    }
  });
});

// =====================================================
// Protected Admin Routes (Require Admin Role)
// =====================================================
router.use(requireAuth(["admin"]));

// Artist Management
router.get("/admin/artists", adminController.getAllArtists.bind(adminController));
router.get("/admin/artists/:id", adminController.getArtistById.bind(adminController));
router.patch("/admin/artists/:id/status", adminController.updateArtistStatus.bind(adminController));

// Organizer Management
router.get("/admin/organizers", adminController.getAllOrganizers.bind(adminController));
router.get("/admin/organizers/:id", adminController.getOrganizerById.bind(adminController));
router.patch("/admin/organizers/:id/status", adminController.updateOrganizerStatus.bind(adminController));

// Dashboard
router.get("/admin/pending-counts", adminController.getPendingCounts.bind(adminController));
router.get("/admin/stats", adminController.getDashboardStats.bind(adminController));

export default router;