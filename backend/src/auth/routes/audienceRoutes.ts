import { Router } from "express";
import {
  audienceSignup,
  audienceLogin,
  verifyOtp,
  resendOtp,
  getAudienceProfile,
  updateAudienceProfile,
  requestPasswordChangeOtp,
  verifyCurrentPassword,
  verifyOtpAndChangePassword,
  requestAccountDeletionOtp,
  verifyOtpAndDeleteAccount,
  audienceLogout
} from "../controllers/audienceController";
import {
  googleAuthRedirect,
  googleAuthCallback,
} from "../controllers/googleAuthController";
import { requireAuth } from "../middlewares/auth";

const router = Router();

// Public routes (no authentication required)
router.post("/audience/signup", audienceSignup);
router.post("/audience/verify-otp", verifyOtp);
router.post("/audience/resend-otp", resendOtp);
router.post("/audience/login", audienceLogin);

// Google OAuth routes
router.get("/audience/google", googleAuthRedirect);
router.get("/audience/google/callback", googleAuthCallback);

// Protected routes (require authentication with 'audience' role)
router.get("/audience/profile", requireAuth(['audience']), getAudienceProfile);
router.put("/audience/profile", requireAuth(['audience']), updateAudienceProfile);

// Password management with OTP
router.post("/audience/password/request-otp", requireAuth(['audience']), requestPasswordChangeOtp);
router.post("/audience/password/verify-current", requireAuth(['audience']), verifyCurrentPassword);
router.post("/audience/password/verify-and-change", requireAuth(['audience']), verifyOtpAndChangePassword);


// Account deletion with OTP
router.post("/audience/account/request-deletion-otp", requireAuth(['audience']), requestAccountDeletionOtp);
router.post("/audience/account/verify-and-delete", requireAuth(['audience']), verifyOtpAndDeleteAccount);

// Logout
router.post("/audience/logout", requireAuth(['audience']), audienceLogout);

export default router;