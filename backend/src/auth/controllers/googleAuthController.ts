// src/controllers/googleAuthController.ts
import { Request, Response } from "express";
import { supabase } from "../../db";
import axios from "axios";
import qs from "qs";
import { setTokenCookie } from "../utils/jwt";

const FRONTEND_URL = "http://localhost:3000"; 
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID!;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET!;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI!;

/**
 * Redirects the user to Google's OAuth 2.0 consent screen
 */
export const googleAuthRedirect = (req: Request, res: Response) => {
   console.log("GOOGLE_REDIRECT_URI:", GOOGLE_REDIRECT_URI);
  const scope = [
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
  ].join(" ");

  const redirectUrl =
    "https://accounts.google.com/o/oauth2/v2/auth?" +
    qs.stringify({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: GOOGLE_REDIRECT_URI,
      response_type: "code",
      prompt: "select_account",
      access_type: "offline",
      scope,
    });

  res.redirect(redirectUrl);
};

/**
 * Handles Google's OAuth callback
 * Fetches/creates user and sets JWT cookie
 */
export const googleAuthCallback = async (req: Request, res: Response) => {
  const code = req.query.code as string;
  if (!code) return res.status(400).send("No code returned from Google");

  try {
    // Exchange code for access token
    const tokenRes = await axios.post(
      "https://oauth2.googleapis.com/token",
      qs.stringify({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: GOOGLE_REDIRECT_URI,
        grant_type: "authorization_code",
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const { access_token } = tokenRes.data;

    // Get user info
    const userRes = await axios.get(
      `https://www.googleapis.com/oauth2/v2/userinfo?access_token=${access_token}`
    );

    const { email, name } = userRes.data;

    // Check if user already exists
    const { data: existingUser, error: selectError } = await supabase
      .from("audiences")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    if (selectError) throw selectError;

    let user = existingUser;

    // If user doesn't exist, create one with verified = true
if (!existingUser) {
  const { data: newUser, error: insertError } = await supabase
    .from("audiences")
    .insert([
      {
        name,
        email,
        city: "GOOGLE_USER",
        genres: "GOOGLE_USER",
        password: "GOOGLE_USER_NO_PASSWORD", 
        is_verified: true,
        otp_code: null,
        otp_expires_at: null,
      },
    ])
    .select("id, name, email")
    .single();

  if (insertError) throw insertError;
  user = newUser;
}
    // Set JWT cookie
    setTokenCookie(res, { userId: user.id, role: "audience" });

    // Redirect to frontend
    return res.redirect(`${FRONTEND_URL}/dashboard`);
  } catch (err) {
    console.error("Google OAuth error:", err);
    return res.redirect(`${FRONTEND_URL}/login?error=google_auth_failed`);
  }
};
