// index.ts - Updated version
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser"; 
import AudienceRoutes from "./auth/routes/audienceRoutes";
import ArtistRoutes from "./auth/routes/artistRoutes";
import OrganizerRoutes from "./auth/routes/organizerRoutes"; 
import AuthRoutes from "./auth/routes/authRoutes"; 
import AdminRoutes from "./auth/routes/adminRoutes";
import DashboardRoutes from "./dashboard/publicRoutes"; // Import dashboard routes
import ArtistEditRoutes from "./profile/artist/artistEditRoutes";
import OrganizerEditRoutes from "./profile/organizer/organizerEditRoutes"; // Add this import
import paymentRoutes from "./eventTickets/paymentRoutes";

dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true, 
}));
app.use("/payments/webhook", express.raw({ type: "application/json" }));


app.use(express.json());
app.use(cookieParser()); 

// =====================================================
// DASHBOARD ROUTES (Public - No Auth Required)
// =====================================================
app.use("/dashboard", DashboardRoutes);

app.use("/payments", paymentRoutes);
// =====================================================
// API ROUTES (May have auth)
// =====================================================
app.use("/api", AudienceRoutes);
app.use("/api", ArtistRoutes);
app.use("/api", OrganizerRoutes); 
app.use("/api", AuthRoutes); 
app.use("/api", AdminRoutes);



// Edit profile routes 
app.use("/profile", ArtistEditRoutes);
app.use("/profile", OrganizerEditRoutes); // Add this line

// Optional: Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ 
    success: true, 
    message: "Server is running",
    timestamp: new Date().toISOString()
  });
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});