"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { LoginForm } from "./login-form"
import { checkAdminSession } from "@/lib/admin-client"

interface AuthProviderProps {
  children: React.ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Verificar si el usuario ya está autenticado
    checkAdminSession().then((authenticated) => {
      setIsAuthenticated(authenticated)
      setIsLoading(false)
    })

    const onExpired = () => setIsAuthenticated(false)
    window.addEventListener("admin-session-expired", onExpired)
    return () => window.removeEventListener("admin-session-expired", onExpired)
  }, [])

  const handleLogin = () => {
    setIsAuthenticated(true)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <div className="text-accent text-xl font-semibold">Cargando...</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginForm onLogin={handleLogin} />
  }

  return <>{children}</>
}
