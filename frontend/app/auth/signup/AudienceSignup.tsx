"use client";
import React, { useState, useRef } from "react";
import toast from "react-hot-toast";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { useRouter } from "next/navigation";

export default function UserSignup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [genres, setGenres] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [passwordStrength, setPasswordStrength] = useState("");
  const [errors, setErrors] = useState<any>({});

  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  // EMAIL VALIDATION
  const validateEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // PASSWORD VALIDATION (8 chars + 1 number + 1 special char)
  const validatePassword = (password: string) => {
    const hasNumber = /\d/;
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/;

    return password.length >= 8 && hasNumber.test(password) && hasSpecial.test(password);
  };

  // Password strength meter
  const checkStrength = (pass: string) => {
    if (pass.length < 6) setPasswordStrength("Weak");
    else if (pass.length < 10) setPasswordStrength("Medium");
    else setPasswordStrength("Strong");
  };

  const validateForm = () => {
    const newErrors: any = {};

    if (!name.trim()) newErrors.name = "Name is required.";
    if (!email.trim()) newErrors.email = "Email is required.";
    else if (!validateEmail(email)) newErrors.email = "Invalid email address.";

    if (!city.trim()) newErrors.city = "City is required.";
    if (!genres.trim()) newErrors.genres = "Preferred genres are required.";

    if (!password.trim()) newErrors.password = "Password is required.";
    else if (!validatePassword(password))
      newErrors.password =
        "Password must be 8+ characters, include 1 number & 1 special char.";

    if (!confirmPassword.trim())
      newErrors.confirmPassword = "Confirm password required.";
    else if (confirmPassword !== password)
      newErrors.confirmPassword = "Passwords do not match.";

    return newErrors;
  };

  // SCROLL TO FIRST ERROR FIELD
  const scrollToFirstError = (errorKeys: string[]) => {
    const firstErrorKey = errorKeys[0];
    const element = document.getElementById(firstErrorKey);
    if (element) {
      element.scrollIntoView({ 
        behavior: "smooth", 
        block: "center" 
      });
    }
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setCity("");
    setGenres("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirm(false);
    setPasswordStrength("");
    setErrors({});

    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const validationErrors = validateForm();
    const errorKeys = Object.keys(validationErrors);
    
    if (errorKeys.length > 0) {
      setErrors(validationErrors);
      toast.error(`Please fix ${errorKeys.length} error(s)`);
      
      // ✅ SCROLL TO FIRST ERROR FIELD
      scrollToFirstError(errorKeys);
      
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/audience/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, city, genres, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Signup failed");

      toast.success("Signup successful! Enter OTP sent to your email.");
      setShowOtpModal(true);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) return toast.error("Please enter OTP");
    setOtpLoading(true);

    try {
      const res = await fetch("http://localhost:8000/api/audience/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "OTP verification failed");

      toast.success("OTP verified successfully!");
      setShowOtpModal(false);
      resetForm();
      router.push("/auth/login");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setOtpLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/audience/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to resend OTP");

      toast.success("OTP resent successfully!");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setOtpLoading(false);
    }
  };

  const fields = [
    { placeholder: "Name", value: name, set: setName, key: "name" },
    { placeholder: "Email", value: email, set: setEmail, key: "email" },
    { placeholder: "City", value: city, set: setCity, key: "city" },
    { placeholder: "Preferred Genres", value: genres, set: setGenres, key: "genres" },
  ];

  return (
    <>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="w-full flex flex-col items-center gap-6 text-white font-abhaya"
      >
        <div className="text-center mb-4 relative">
          {/* Centered logo */}
          <div className="flex flex-col items-center justify-center">
            <img
              src="https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png"
              className="w-24 md:w-28 mb-2 cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => window.history.back()}
              alt="Logo"
            />
            <h1 className="text-3xl md:text-4xl font-extrabold transition-all text-orange-500">
              Himalayan Harmonics
            </h1>
            <p className="text-gray-400 mt-1">Audience Signup</p>
          </div>
        </div>

        {/* Input Fields */}
        {fields.map((f, idx) => (
          <div key={idx} id={f.key} className="w-full relative">
            <input
              value={f.value}
              onChange={(e) => {
                f.set(e.target.value);
                // Clear error when user starts typing
                if (errors[f.key]) {
                  setErrors((prev: any) => ({ ...prev, [f.key]: undefined }));
                }
              }}
              placeholder=" "
              className={`peer w-full p-4 pt-6 rounded-xl bg-[#10121d] border 
                border-white/10
                text-white placeholder-transparent focus:outline-none 
                focus:border-orange-500 focus:scale-105 transition-all ${
                  errors[f.key] ? "border-red-500 focus:border-red-500" : ""
                }`}
            />
            <label
              className={`absolute left-4 transition-all
                ${f.value ? "top-2 text-sm text-orange-500" : "top-6 text-gray-400"}
                peer-focus:top-2 peer-focus:text-sm peer-focus:text-orange-500`}
            >
              {f.placeholder}
            </label>
            {errors[f.key] && (
              <p className="text-red-400 text-sm mt-1">{errors[f.key]}</p>
            )}
          </div>
        ))}

        {/* Password Field */}
        <div className="w-full relative" id="password">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              checkStrength(e.target.value);
              // Clear error when user starts typing
              if (errors.password) {
                setErrors((prev: any) => ({ ...prev, password: undefined }));
              }
            }}
            placeholder=" "
            className={`peer w-full p-4 pt-6 rounded-xl bg-[#10121d] border
              border-white/10
              text-white placeholder-transparent focus:outline-none focus:border-orange-500 transition-all ${
                errors.password ? "border-red-500 focus:border-red-500" : ""
              }`}
          />
          <label
            className={`absolute left-4 transition-all
              ${password ? "top-2 text-sm text-orange-500" : "top-6 text-gray-400"}
              peer-focus:top-2 peer-focus:text-sm peer-focus:text-orange-500`}
          >
            Password
          </label>
          <div
            className="absolute right-4 top-4 cursor-pointer text-gray-400"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
          </div>
          {password && (
            <p
              className={`text-sm mt-1 ${
                passwordStrength === "Weak"
                  ? "text-red-500"
                  : passwordStrength === "Medium"
                  ? "text-yellow-400"
                  : "text-green-400"
              }`}
            >
              Strength: {passwordStrength}
            </p>
          )}
          {errors.password && (
            <p className="text-red-400 text-sm mt-1">{errors.password}</p>
          )}
        </div>

        {/* Confirm Password Field */}
        <div className="w-full relative" id="confirmPassword">
          <input
            type={showConfirm ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              // Clear error when user starts typing
              if (errors.confirmPassword) {
                setErrors((prev: any) => ({ ...prev, confirmPassword: undefined }));
              }
            }}
            placeholder=" "
            className={`peer w-full p-4 pt-6 rounded-xl bg-[#10121d] border
              border-white/10
              text-white placeholder-transparent focus:outline-none focus:border-orange-500 transition-all ${
                errors.confirmPassword ? "border-red-500 focus:border-red-500" : ""
              }`}
          />
          <label
            className={`absolute left-4 transition-all
              ${confirmPassword ? "top-2 text-sm text-orange-500" : "top-6 text-gray-400"}
              peer-focus:top-2 peer-focus:text-sm peer-focus:text-orange-500`}
          >
            Confirm Password
          </label>
          <div
            className="absolute right-4 top-4 cursor-pointer text-gray-400"
            onClick={() => setShowConfirm(!showConfirm)}
          >
            {showConfirm ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
          </div>
          {errors.confirmPassword && (
            <p className="text-red-400 text-sm mt-1">{errors.confirmPassword}</p>
          )}
        </div>

        {/* RESET BUTTON */}
        <button
          type="button"
          onClick={resetForm}
          className="rounded-xl font-bold text-lg text-white hover:text-orange-500 hover:underline"
        >
          Reset Form
        </button>

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-4 rounded-xl font-bold text-lg text-white bg-gradient-to-r 
            from-orange-500 to-orange-600 shadow-lg shadow-orange-500/30
            transition-all hover:scale-[1.02] hover:-translate-y-1 
            ${loading && "opacity-60 cursor-not-allowed"}`}
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Signing Up...
            </div>
          ) : (
            "Sign Up"
          )}
        </button>

        {/* Divider */}
        <div className="w-full flex items-center gap-3 my-2">
          <div className="flex-1 h-px bg-white/10"></div>
          <span className="text-gray-400 text-sm">OR</span>
          <div className="flex-1 h-px bg-white/10"></div>
        </div>

        {/* Google Login (audience only) */}
        <button
          type="button"
          onClick={() => {
            window.location.href = "http://localhost:8000/api/audience/google";
          }}
          className="w-full mt-5 py-3 rounded-xl bg-[#111318] border border-white/10
            text-white font-medium flex items-center justify-center gap-3
            hover:scale-105 hover:-translate-y-1 transition-all"
        >
          <img
            src="https://www.svgrepo.com/show/475656/google-color.svg"
            className="w-5 h-5 invert brightness-200"
          />
          Continue with Google
        </button>
        <p className="text-center text-sm text-gray-300 font-abhaya">
          Already have an account?{" "}
          <a href="/auth/login" className="text-orange-400 hover:underline">
            Login
          </a>
        </p>
      </form>

      {showOtpModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/70 z-50">
          <div className="bg-[#10121d] p-6 rounded-2xl w-full max-w-md text-white border border-white/10">
            <h2 className="text-2xl font-bold mb-4">Enter OTP</h2>
            <p className="text-gray-400 mb-4">
              We sent a 6-digit OTP to <b>{email}</b>
            </p>
            <input
              type="text"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full p-3 rounded-lg bg-[#0d0f1a] border border-white/10 text-white mb-4 focus:outline-none focus:border-orange-500"
              placeholder="Enter OTP"
            />
            <div className="flex justify-between items-center">
              <button
                onClick={handleVerifyOtp}
                disabled={otpLoading}
                className="bg-orange-500 px-6 py-2 rounded-xl font-semibold hover:brightness-110 transition disabled:opacity-50"
              >
                {otpLoading ? "Verifying..." : "Submit"}
              </button>
              <button
                onClick={handleResendOtp}
                disabled={otpLoading}
                className="text-sm text-gray-400 hover:text-white underline disabled:opacity-50"
              >
                Resend OTP
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}