import { Request, Response } from "express";
import { supabase } from "../../db";
import bcrypt from "bcrypt";
import { setTokenCookie, clearTokenCookie } from "../utils/jwt";
import { sendEmail } from "../utils/mailer";

// Extend Request type to include user
interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: string;
  };
}

export const audienceSignup = async (req: Request, res: Response) => {
  try {
    const { name, email, city, genres, password } = req.body;
    if (!name || !email || !city || !genres || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from("audiences")
      .select("id, is_verified")
      .eq("email", email)
      .maybeSingle();

    if (existingUser && existingUser.is_verified) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Insert or update user
    const { data, error } = existingUser
      ? await supabase
          .from("audiences")
          .update({
            name,
            city,
            genres: JSON.stringify(genres), // Store as JSON string
            password: hashedPassword,
            otp_code: otp,
            otp_expires_at: expiresAt,
            is_verified: false,
          })
          .eq("email", email)
          .select("id")
          .single()
      : await supabase
          .from("audiences")
          .insert({
            name,
            email,
            city,
            genres: JSON.stringify(genres), // Store as JSON string
            password: hashedPassword,
            otp_code: otp,
            otp_expires_at: expiresAt,
            auth_provider: 'email',
          })
          .select("id")
          .single();

    if (error) return res.status(500).json({ error: error.message });

    // Send OTP via email
    await sendEmail(
      email,
      "Himalayan Harmonics – Verify Your Email",
      `<p>Hello ${name},</p>
       <p>Your verification code is <b>${otp}</b>. It expires in 10 minutes.</p>`
    );

    return res.status(200).json({
      message: "Signup successful. OTP sent to email.",
      userId: data.id,
    });
  } catch (err: any) {
    console.error("Signup Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ error: "Email and OTP required" });

    const { data: user, error } = await supabase
      .from("audiences")
      .select("id, otp_code, otp_expires_at")
      .eq("email", email)
      .maybeSingle();

    if (error) return res.status(500).json({ error: "Database error" });
    if (!user) return res.status(404).json({ error: "User not found" });

    if (user.otp_code !== otp) return res.status(400).json({ error: "Invalid OTP" });

    if (new Date() > new Date(user.otp_expires_at)) {
      return res.status(400).json({ error: "OTP expired" });
    }

    // Mark verified and clear OTP
    await supabase
      .from("audiences")
      .update({ is_verified: true, otp_code: null, otp_expires_at: null })
      .eq("id", user.id);

    return res.status(200).json({ message: "Email verified successfully" });
  } catch (err) {
    console.error("Verify OTP Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

export const resendOtp = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email required" });

    const { data: user, error } = await supabase
      .from("audiences")
      .select("id, name")
      .eq("email", email)
      .maybeSingle();

    if (error) return res.status(500).json({ error: "Database error" });
    if (!user) return res.status(404).json({ error: "User not found" });

    // Generate new OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await supabase
      .from("audiences")
      .update({ otp_code: otp, otp_expires_at: expiresAt })
      .eq("id", user.id);

    await sendEmail(
      email,
      "Himalayan Harmonics – Your New OTP",
      `<p>Hello ${user.name},</p>
       <p>Your new verification code is <b>${otp}</b>. It expires in 10 minutes.</p>`
    );

    return res.status(200).json({ message: "OTP resent successfully" });
  } catch (err) {
    console.error("Resend OTP Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

export const audienceLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const { data: user, error } = await supabase
      .from("audiences")
      .select("id, email, password, name, is_verified, auth_provider")
      .eq("email", email)
      .maybeSingle();

    if (error) return res.status(500).json({ error: "Database error" });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    // Check if email is verified
    if (!user.is_verified) {
      return res.status(403).json({ error: "Please complete OTP verification" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    // Set JWT cookie
    setTokenCookie(res, { userId: user.id, role: "audience" });

    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        auth_provider: user.auth_provider
      }
    });
  } catch (err) {
    console.error("Login Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// ============= PROFILE MANAGEMENT =============

// Get audience profile
export const getAudienceProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { data: audience, error } = await supabase
      .from("audiences")
      .select(`
        id,
        name,
        email,
        city,
        genres,
        auth_provider,
        created_at
      `)
      .eq("id", userId)
      .single();

    if (error) {
      console.error("Error fetching audience profile:", error);
      return res.status(500).json({ error: "Failed to fetch profile" });
    }

    if (!audience) {
      return res.status(404).json({ error: "Audience not found" });
    }

    // Parse genres from JSON string
    const parsedAudience = {
      ...audience,
      genres: audience.genres ? JSON.parse(audience.genres) : []
    };

    return res.status(200).json({
      success: true,
      audience: parsedAudience
    });
  } catch (err) {
    console.error("Get Profile Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Update audience profile
export const updateAudienceProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { name, city, genres } = req.body;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Build update object with only provided fields
    const updates: any = {};
    if (name !== undefined) updates.name = name;
    if (city !== undefined) updates.city = city;
    if (genres !== undefined) updates.genres = JSON.stringify(genres);

    const { data, error } = await supabase
      .from("audiences")
      .update(updates)
      .eq("id", userId)
      .select(`
        id,
        name,
        email,
        city,
        genres,
        auth_provider,
        created_at
      `)
      .single();

    if (error) {
      console.error("Error updating audience profile:", error);
      return res.status(500).json({ error: "Failed to update profile" });
    }

    // Parse genres from JSON string
    const parsedData = {
      ...data,
      genres: data.genres ? JSON.parse(data.genres) : []
    };

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      audience: parsedData
    });
  } catch (err) {
    console.error("Update Profile Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// ============= PASSWORD MANAGEMENT WITH OTP =============

// Request OTP for password change
export const requestPasswordChangeOtp = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Get user email
    const { data: user, error: userError } = await supabase
      .from("audiences")
      .select("email, name")
      .eq("id", userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP in database
    const { error: updateError } = await supabase
      .from("audiences")
      .update({
        password_change_otp: otp,
        password_change_otp_expires: expiresAt
      })
      .eq("id", userId);

    if (updateError) {
      console.error("Error storing OTP:", updateError);
      return res.status(500).json({ error: "Failed to generate OTP" });
    }

    // Send OTP via email
    await sendEmail(
      user.email,
      "Himalayan Harmonics – Password Change OTP",
      `<p>Hello ${user.name},</p>
       <p>You requested to change your password.</p>
       <p>Your OTP code is: <b>${otp}</b></p>
       <p>This code expires in 10 minutes.</p>
       <p>If you didn't request this, please ignore this email.</p>`
    );

    return res.status(200).json({
      success: true,
      message: "OTP sent to your email"
    });
  } catch (err) {
    console.error("Request Password Change OTP Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Verify OTP and change password
// Verify current password only
export const verifyCurrentPassword = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { current_password } = req.body;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!current_password) {
      return res.status(400).json({ error: "Current password is required" });
    }

    // Get user with current password
    const { data: user, error: fetchError } = await supabase
      .from("audiences")
      .select("password")
      .eq("id", userId)
      .single();

    if (fetchError || !user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(current_password, user.password);
    if (!isCurrentPasswordValid) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    return res.status(200).json({
      success: true,
      message: "Current password verified successfully"
    });
  } catch (err) {
    console.error("Verify Current Password Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Update verifyOtpAndChangePassword to remove current password check
export const verifyOtpAndChangePassword = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { otp, new_password } = req.body;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!otp || !new_password) {
      return res.status(400).json({ 
        error: "OTP and new password are required" 
      });
    }

    if (new_password.length < 8) {
      return res.status(400).json({ 
        error: "Password must be at least 8 characters long" 
      });
    }

    // Validate password strength
    const hasNumber = /\d/;
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/;
    
    if (!hasNumber.test(new_password)) {
      return res.status(400).json({ 
        error: "Password must contain at least one number" 
      });
    }
    
    if (!hasSpecial.test(new_password)) {
      return res.status(400).json({ 
        error: "Password must contain at least one special character" 
      });
    }

    // Get user with OTP
    const { data: user, error: fetchError } = await supabase
      .from("audiences")
      .select("password_change_otp, password_change_otp_expires, email, name")
      .eq("id", userId)
      .single();

    if (fetchError || !user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Verify OTP
    if (!user.password_change_otp || user.password_change_otp !== otp) {
      return res.status(400).json({ error: "Invalid OTP" });
    }

    if (new Date() > new Date(user.password_change_otp_expires)) {
      return res.status(400).json({ error: "OTP expired" });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(new_password, 10);

    // Update password and clear OTP fields
    const { error: updateError } = await supabase
      .from("audiences")
      .update({
        password: hashedPassword,
        password_change_otp: null,
        password_change_otp_expires: null
      })
      .eq("id", userId);

    if (updateError) {
      console.error("Error updating password:", updateError);
      return res.status(500).json({ error: "Failed to update password" });
    }

    // Send confirmation email
    await sendEmail(
      user.email,
      "Himalayan Harmonics – Password Changed Successfully",
      `<p>Hello ${user.name},</p>
       <p>Your password has been changed successfully.</p>
       <p>If you didn't make this change, please contact support immediately.</p>`
    ).catch(err => console.error("Failed to send confirmation email:", err));

    return res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });
  } catch (err) {
    console.error("Verify OTP and Change Password Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// ============= LOGOUT =============

// Logout
export const audienceLogout = async (req: Request, res: Response) => {
  try {
    // Clear the JWT cookie
    clearTokenCookie(res);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully"
    });
  } catch (err) {
    console.error("Logout Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// ============= ACCOUNT DELETION =============

// Request OTP for account deletion
export const requestAccountDeletionOtp = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Get user email
    const { data: user, error: userError } = await supabase
      .from("audiences")
      .select("email, name")
      .eq("id", userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP in database
    const { error: updateError } = await supabase
      .from("audiences")
      .update({
        account_deletion_otp: otp,
        account_deletion_otp_expires: expiresAt
      })
      .eq("id", userId);

    if (updateError) {
      console.error("Error storing deletion OTP:", updateError);
      return res.status(500).json({ error: "Failed to generate OTP" });
    }

    // Send OTP via email
    await sendEmail(
      user.email,
      "Himalayan Harmonics – Account Deletion OTP",
      `<p>Hello ${user.name},</p>
       <p>You requested to delete your account.</p>
       <p>Your OTP code is: <b>${otp}</b></p>
       <p>This code expires in 10 minutes.</p>
       <p>If you didn't request this, please ignore this email.</p>`
    );

    return res.status(200).json({
      success: true,
      message: "OTP sent to your email"
    });
  } catch (err) {
    console.error("Request Account Deletion OTP Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Verify OTP and delete account
export const verifyOtpAndDeleteAccount = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { otp } = req.body;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!otp) {
      return res.status(400).json({ error: "OTP is required" });
    }

    // Get user with OTP
    const { data: user, error: fetchError } = await supabase
      .from("audiences")
      .select("account_deletion_otp, account_deletion_otp_expires")
      .eq("id", userId)
      .single();

    if (fetchError || !user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Verify OTP
    if (!user.account_deletion_otp || user.account_deletion_otp !== otp) {
      return res.status(400).json({ error: "Invalid OTP" });
    }

    if (new Date() > new Date(user.account_deletion_otp_expires)) {
      return res.status(400).json({ error: "OTP expired" });
    }

    // Delete user account
    const { error: deleteError } = await supabase
      .from("audiences")
      .delete()
      .eq("id", userId);

    if (deleteError) {
      console.error("Error deleting account:", deleteError);
      return res.status(500).json({ error: "Failed to delete account" });
    }

    // Clear the JWT cookie
    clearTokenCookie(res);

    return res.status(200).json({
      success: true,
      message: "Account deleted successfully"
    });
  } catch (err) {
    console.error("Verify OTP and Delete Account Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};