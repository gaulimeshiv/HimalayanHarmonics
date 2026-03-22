"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export interface User {
  id: string;
  email: string;
  role: string;
  name?: string;
}

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/user/me", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        setUser(null);
        throw new Error(data.error || "Failed to fetch user");
      }

      setUser(data);
    } catch (err: any) {
      toast.error(err.message);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await fetch("http://localhost:8000/api/user/logout", {
      method: "POST",
      credentials: "include",
    });

    setUser(null);
    window.location.href = "/auth/login";
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return { user, loading, logout, refetchUser: fetchUser };
}
