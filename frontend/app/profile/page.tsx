"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "../auth/hooks/useUser";

export default function ProfileRedirectPage() {
  const router = useRouter();
  const { user, loading } = useUser();

  useEffect(() => {
    if (loading) return;

    // not logged in
    if (!user) {
      router.replace("/auth/login");
      return;
    }

    // role-based redirect
    switch (user.role) {
      case "artist":
        router.replace("/profile/artistProfile");
        break;

      case "audience":
        router.replace("/profile/audienceProfile");
        break;

      case "organizer":
        router.replace("/profile/organizerProfile");
        break;

      default:
        router.replace("/");
    }
  }, [user, loading, router]);

  return (
    <div className="flex justify-center items-center h-screen">
      <p>Loading profile...</p>
    </div>
  );
}
