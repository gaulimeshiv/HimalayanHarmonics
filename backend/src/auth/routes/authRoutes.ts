// routes/authRoutes.ts
import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { supabase } from "../../db";

const router = Router();

router.get("/user/me", requireAuth(), async (req: any, res) => {
  try {
    const { userId, role } = req.user;

    let userData: any = null;

    switch (role) {
      case "artist":
        const { data: artist } = await supabase
          .from("artists")
          .select("id, email, stage_name")
          .eq("id", userId)
          .maybeSingle();
        if (!artist) return res.status(404).json({ error: "Artist not found" });
        userData = { id: artist.id, email: artist.email, name: artist.stage_name };
        break;

      case "audience": // audience
        const { data: audience } = await supabase
          .from("audiences")
          .select("id, email, name")
          .eq("id", userId)
          .maybeSingle();
        if (!audience) return res.status(404).json({ error: "User not found" });
        userData = { id: audience.id, email: audience.email, name: audience.name };
        break;

      case "organizer":
        const { data: organizer } = await supabase
          .from("organizers")
          .select("id, email, organizer_name")
          .eq("id", userId)
          .maybeSingle();
        if (!organizer) return res.status(404).json({ error: "Organizer not found" });
        userData = { id: organizer.id, email: organizer.email, name: organizer.organizer_name };
        break;

      case "admin":
        userData = { id: "admin-1", email: "admin@gmail.com", name: "Admin" };
        break;

      default:
        return res.status(400).json({ error: "Unknown role" });
    }

    return res.json({
      id: userData.id,
      email: userData.email,
      role,
      name: userData.name,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
