"use client";

import { useUser } from "../auth/hooks/useUser";


export default function DashboardPage() {
  const { user, loading, logout } = useUser();

  if (loading) return <p className="text-white">Loading...</p>;

  if (!user)
    return (
      <p className="text-white">
        Not logged in. <a href="/login" className="text-orange-400 hover:underline">Go to Login</a>
      </p>
    );

  return (
    <div className="min-h-screen bg-black text-white font-abhaya p-10">
      {/* User Info Section */}
      <div className="mb-12 p-6 rounded-2xl bg-[#0d0f1a]/60 backdrop-blur-xl border border-white/5">
        <h1 className="text-3xl mb-4 text-orange-400">
          Welcome, {user.role === "artist" ? user.name || "Artist" : user.email}!
        </h1>

        <div className="grid grid-cols-2 gap-4 text-gray-300">
          <p><strong className="text-gray-500">User ID:</strong> {user.id}</p>
          <p><strong className="text-gray-500">Email:</strong> {user.email}</p>
          <p><strong className="text-gray-500">Role:</strong> {user.role}</p>
          {user.role === "artist" && (
            <p><strong className="text-gray-500">Stage Name:</strong> {user.name}</p>
          )}
        </div>

        <button
          className="mt-6 px-6 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-black font-semibold transition-colors"
          onClick={logout}
        >
          Logout
        </button>
      </div>

      
    </div>
  );
}