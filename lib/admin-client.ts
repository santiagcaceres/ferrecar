// Acceso al panel desde el navegador. La comprobación real ocurre en el servidor.
export async function checkAdminSession(): Promise<boolean> {
  try {
    const res = await fetch("/api/admin/session", { cache: "no-store" })
    return res.ok && (await res.json()).authenticated === true
  } catch {
    return false
  }
}

export async function loginAdmin(credentials: { password: string; email?: string }): Promise<string | null> {
  try {
    const res = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    })
    if (res.ok) return null
    const data = await res.json().catch(() => null)
    return data?.error ?? "No se pudo iniciar sesión."
  } catch {
    return "No se pudo conectar. Intenta de nuevo."
  }
}

export async function logoutAdmin(): Promise<void> {
  await fetch("/api/admin/session", { method: "DELETE" }).catch(() => {})
}
