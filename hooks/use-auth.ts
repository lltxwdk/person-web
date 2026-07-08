"use client"

import { useAuthStore } from "@/lib/store"

export function useAuth() {
  const { user, isAuthenticated, setUser } = useAuthStore()

  const logout = () => {
    setUser(null)
    if (typeof window !== "undefined") {
      localStorage.removeItem("geo-token")
    }
  }

  return {
    user,
    isAuthenticated,
    setUser,
    logout,
  }
}
