"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/app/auth/hooks/useUser";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import toast from "react-hot-toast";

interface AudienceProfile {
  id: number;
  name: string;
  email: string;
  city: string;
  genres: string[] | string;
  auth_provider?: string;
  created_at: string;
}

type LoadingState = {
  update: boolean;
  verifyCurrentPassword: boolean;
  passwordRequest: boolean;
  passwordVerify: boolean;
  deleteRequest: boolean;
  deleteVerify: boolean;
  logout: boolean;
};

export default function AudienceProfilePage() {
  const { user, loading: userLoading, logout: userLogout } = useUser();
  const [profile, setProfile] = useState<AudienceProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [passwordStep, setPasswordStep] = useState<'current' | 'request' | 'verify'>('current');
  const [deleteStep, setDeleteStep] = useState<'request' | 'verify'>('request');
  const [otp, setOtp] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [buttonLoading, setButtonLoading] = useState<LoadingState>({
    update: false,
    verifyCurrentPassword: false,
    passwordRequest: false,
    passwordVerify: false,
    deleteRequest: false,
    deleteVerify: false,
    logout: false,
  });
  
  const [formData, setFormData] = useState({
    name: "",
    city: "",
    genres: "",
  });
  
  const router = useRouter();
  const API_BASE = "http://localhost:8000/api";

  // Password validation function
  const validatePassword = (password: string): { valid: boolean; message: string } => {
    if (password.length < 8) {
      return { valid: false, message: "Password must be at least 8 characters long" };
    }
    
    const hasNumber = /\d/;
    if (!hasNumber.test(password)) {
      return { valid: false, message: "Password must contain at least one number" };
    }
    
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/;
    if (!hasSpecial.test(password)) {
      return { valid: false, message: "Password must contain at least one special character" };
    }
    
    return { valid: true, message: "" };
  };

  // Check if user is logged in
  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, userLoading, router]);

  // Fetch profile only if user is logged in
  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  // Helper function to parse genres
  const parseGenres = (genres: any): string[] => {
    if (!genres) return [];
    if (Array.isArray(genres)) return genres;
    if (typeof genres === 'string') {
      try {
        return JSON.parse(genres);
      } catch {
        return genres.split(',').map(g => g.trim()).filter(g => g);
      }
    }
    return [];
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/audience/profile`, {
        credentials: "include",
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          await userLogout();
          router.push("/auth/login");
          return;
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to fetch profile");
      }
      
      const data = await response.json();
      
      const parsedGenres = parseGenres(data.audience.genres);
      
      const updatedProfile = {
        ...data.audience,
        genres: parsedGenres
      };
      
      setProfile(updatedProfile);
      setFormData({
        name: data.audience.name || "",
        city: data.audience.city || "",
        genres: parsedGenres.join(", "),
      });
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setButtonLoading(prev => ({ ...prev, update: true }));
    
    try {
      const genresArray = formData.genres
        .split(",")
        .map(g => g.trim())
        .filter(g => g);

      const response = await fetch(`${API_BASE}/audience/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: formData.name,
          city: formData.city,
          genres: genresArray,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to update profile");
      }
      
      const parsedGenres = parseGenres(data.audience.genres);
      const updatedProfile = {
        ...data.audience,
        genres: parsedGenres
      };
      
      setProfile(updatedProfile);
      setIsEditing(false);
      toast.success("Profile updated successfully!");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setButtonLoading(prev => ({ ...prev, update: false }));
    }
  };

  const handleVerifyCurrentPassword = async () => {
    if (!currentPassword) {
      toast.error("Please enter your current password");
      return;
    }

    setButtonLoading(prev => ({ ...prev, verifyCurrentPassword: true }));
    
    try {
      const response = await fetch(`${API_BASE}/audience/password/verify-current`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ current_password: currentPassword }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Current password is incorrect");
      }
      
      // If current password is correct, move to OTP request step
      setPasswordStep('request');
      toast.success("Current password verified! Sending OTP...");
      
      // Automatically send OTP after successful password verification
      await handleRequestPasswordOtp();
      
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setButtonLoading(prev => ({ ...prev, verifyCurrentPassword: false }));
    }
  };

  const handleRequestPasswordOtp = async () => {
    setButtonLoading(prev => ({ ...prev, passwordRequest: true }));
    
    try {
      const response = await fetch(`${API_BASE}/audience/password/request-otp`, {
        method: "POST",
        credentials: "include",
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to send OTP");
      }
      
      setPasswordStep('verify');
      toast.success("OTP sent to your email!");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setButtonLoading(prev => ({ ...prev, passwordRequest: false }));
    }
  };

  const handleVerifyOtpAndChangePassword = async () => {
    // Check if passwords match
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    // Validate new password strength
    const validation = validatePassword(newPassword);
    
    if (!validation.valid) {
      toast.error(validation.message);
      return;
    }

    setButtonLoading(prev => ({ ...prev, passwordVerify: true }));
    
    try {
      const response = await fetch(`${API_BASE}/audience/password/verify-and-change`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ 
          otp, 
          new_password: newPassword 
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to change password");
      }
      
      setShowPasswordModal(false);
      setPasswordStep('current');
      setOtp("");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password changed successfully!");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setButtonLoading(prev => ({ ...prev, passwordVerify: false }));
    }
  };

  const handleRequestDeletionOtp = async () => {
    setButtonLoading(prev => ({ ...prev, deleteRequest: true }));
    
    try {
      const response = await fetch(`${API_BASE}/audience/account/request-deletion-otp`, {
        method: "POST",
        credentials: "include",
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to send OTP");
      }
      
      setDeleteStep('verify');
      toast.success("OTP sent to your email! Check your inbox.");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setButtonLoading(prev => ({ ...prev, deleteRequest: false }));
    }
  };

  const handleVerifyOtpAndDelete = async () => {
    setButtonLoading(prev => ({ ...prev, deleteVerify: true }));
    
    try {
      const response = await fetch(`${API_BASE}/audience/account/verify-and-delete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ otp }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete account");
      }
      
      toast.success("Account deleted successfully");
      await userLogout();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setButtonLoading(prev => ({ ...prev, deleteVerify: false }));
    }
  };

  const handleLogout = async () => {
    setButtonLoading(prev => ({ ...prev, logout: true }));
    
    try {
      await fetch(`${API_BASE}/audience/logout`, {
        method: "POST",
        credentials: "include",
      });
      await userLogout();
    } catch (error) {
      console.error("Error logging out:", error);
      setButtonLoading(prev => ({ ...prev, logout: false }));
    }
  };

  const displayGenres = (genres: any): string => {
    if (!genres) return "Not specified";
    if (Array.isArray(genres)) return genres.join(", ");
    if (typeof genres === 'string') {
      try {
        const parsed = JSON.parse(genres);
        return Array.isArray(parsed) ? parsed.join(", ") : genres;
      } catch {
        return genres;
      }
    }
    return "Not specified";
  };

  if (userLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Header />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Header />
      <main className="px-4 md:px-10 py-10 max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-orange-500">
            MY PROFILE
          </h1>
          <button
            onClick={handleLogout}
            disabled={buttonLoading.logout}
            className="px-4 py-2 bg-red-600/20 text-red-400 rounded-lg hover:bg-red-600/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {buttonLoading.logout ? "Logging out..." : "Logout"}
          </button>
        </div>

        {isEditing ? (
          <form onSubmit={handleUpdate} className="space-y-6">
            <div>
              <label className="block text-gray-400 mb-2">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-lg focus:border-orange-500"
                required
                disabled={buttonLoading.update}
              />
            </div>

            <div>
              <label className="block text-gray-400 mb-2">City</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({...formData, city: e.target.value})}
                className="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-lg focus:border-orange-500"
                required
                disabled={buttonLoading.update}
              />
            </div>

            <div>
              <label className="block text-gray-400 mb-2">Genres (comma-separated)</label>
              <input
                type="text"
                value={formData.genres}
                onChange={(e) => setFormData({...formData, genres: e.target.value})}
                className="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-lg focus:border-orange-500"
                placeholder="Rock, Jazz, Classical"
                disabled={buttonLoading.update}
              />
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={buttonLoading.update}
                className="px-6 py-3 bg-orange-500 text-black font-medium rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {buttonLoading.update ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                disabled={buttonLoading.update}
                className="px-6 py-3 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-8">
            <div className="border border-gray-800 rounded-lg p-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-gray-500 text-sm mb-1">Name</p>
                  <p className="text-white">{profile?.name}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm mb-1">Email</p>
                  <p className="text-white">{profile?.email}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm mb-1">City</p>
                  <p className="text-white">{profile?.city || "Not specified"}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm mb-1">Genres</p>
                  <p className="text-white">{displayGenres(profile?.genres)}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm mb-1">Account Type</p>
                  <p className="text-white capitalize">{profile?.auth_provider || "email"}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm mb-1">Member Since</p>
                  <p className="text-white">
                    {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : "N/A"}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => setIsEditing(true)}
                className="px-6 py-3 bg-orange-500 text-black font-medium rounded-lg hover:bg-orange-600 transition-colors"
              >
                Edit Profile
              </button>
              
              <button
                onClick={() => setShowPasswordModal(true)}
                className="px-6 py-3 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Change Password
              </button>
              
              <button
                onClick={() => setShowDeleteModal(true)}
                className="px-6 py-3 bg-red-600/20 text-red-400 rounded-lg hover:bg-red-600/30 transition-colors"
              >
                Delete Account
              </button>
            </div>
          </div>
        )}

        {/* Password Change Modal */}
        {showPasswordModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-900 rounded-xl p-6 max-w-md w-full border border-gray-800">
              <h2 className="text-2xl font-bold mb-4 text-orange-500">
                Change Password
              </h2>
              
              {passwordStep === 'current' && (
                <>
                  <p className="text-gray-400 mb-4">
                    Step 1: Verify your current password
                  </p>
                  <input
                    type="password"
                    placeholder="Current Password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg mb-4"
                    disabled={buttonLoading.verifyCurrentPassword}
                  />
                  <div className="flex gap-3">
                    <button
                      onClick={handleVerifyCurrentPassword}
                      disabled={buttonLoading.verifyCurrentPassword || !currentPassword}
                      className="flex-1 px-4 py-3 bg-orange-500 text-black font-medium rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {buttonLoading.verifyCurrentPassword ? "Verifying..." : "Verify Password"}
                    </button>
                    <button
                      onClick={() => {
                        setShowPasswordModal(false);
                        setCurrentPassword("");
                        setPasswordStep('current');
                      }}
                      disabled={buttonLoading.verifyCurrentPassword}
                      className="flex-1 px-4 py-3 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}

              {passwordStep === 'request' && (
                <>
                  <p className="text-gray-400 mb-4">
                    Step 2: Sending OTP to your email...
                  </p>
                  <div className="flex justify-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                  </div>
                </>
              )}
              
              {passwordStep === 'verify' && (
                <>
                  <p className="text-gray-400 mb-4">
                    Step 3: Enter OTP and new password
                  </p>
                  <p className="text-xs text-gray-500 mb-2">
                    Password must be at least 8 characters, contain at least one number and one special character.
                  </p>
                  <input
                    type="text"
                    placeholder="OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg mb-4"
                    disabled={buttonLoading.passwordVerify}
                  />
                  <input
                    type="password"
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg mb-4"
                    disabled={buttonLoading.passwordVerify}
                  />
                  <input
                    type="password"
                    placeholder="Confirm New Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg mb-6"
                    disabled={buttonLoading.passwordVerify}
                  />
                  <div className="flex gap-3">
                    <button
                      onClick={handleVerifyOtpAndChangePassword}
                      disabled={buttonLoading.passwordVerify || !otp || !newPassword || !confirmPassword}
                      className="flex-1 px-4 py-3 bg-orange-500 text-black font-medium rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {buttonLoading.passwordVerify ? "Changing..." : "Change Password"}
                    </button>
                    <button
                      onClick={() => {
                        setShowPasswordModal(false);
                        setPasswordStep('current');
                        setOtp("");
                        setCurrentPassword("");
                        setNewPassword("");
                        setConfirmPassword("");
                      }}
                      disabled={buttonLoading.passwordVerify}
                      className="flex-1 px-4 py-3 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Delete Account Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-900 rounded-xl p-6 max-w-md w-full border border-gray-800">
              <h2 className="text-2xl font-bold mb-4 text-red-500">Delete Account</h2>
              
              {deleteStep === 'request' ? (
                <>
                  <p className="text-gray-400 mb-6">
                    This action cannot be undone. We'll send an OTP to your email to confirm.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={handleRequestDeletionOtp}
                      disabled={buttonLoading.deleteRequest}
                      className="flex-1 px-4 py-3 bg-red-500 text-white font-medium rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {buttonLoading.deleteRequest ? "Sending..." : "Send OTP"}
                    </button>
                    <button
                      onClick={() => {
                        setShowDeleteModal(false);
                        setDeleteStep('request');
                      }}
                      disabled={buttonLoading.deleteRequest}
                      className="flex-1 px-4 py-3 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-gray-400 mb-4">
                    Enter the OTP sent to your email to confirm deletion.
                  </p>
                  <input
                    type="text"
                    placeholder="OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg mb-6"
                    disabled={buttonLoading.deleteVerify}
                  />
                  <div className="flex gap-3">
                    <button
                      onClick={handleVerifyOtpAndDelete}
                      disabled={buttonLoading.deleteVerify}
                      className="flex-1 px-4 py-3 bg-red-500 text-white font-medium rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {buttonLoading.deleteVerify ? "Deleting..." : "Delete Account"}
                    </button>
                    <button
                      onClick={() => {
                        setShowDeleteModal(false);
                        setDeleteStep('request');
                        setOtp("");
                      }}
                      disabled={buttonLoading.deleteVerify}
                      className="flex-1 px-4 py-3 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}