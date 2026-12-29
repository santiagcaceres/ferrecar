import { createHash, createHmac, timingSafeEqual } from "crypto"
import { cookies } from "next/headers"

// Sesión del panel: la contraseña vive solo en ADMIN_PASSWORD (Vercel) y se
// comprueba en el servidor. Cambiarla cierra todas las sesiones abiertas.
const COOKIE = "admin_session"
const MAX_AGE = 60 * 60 * 12 // 12 horas

function sessionKey(): string | null {
  const password = process.env.ADMIN_PASSWORD
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!password || !secret) return null
  return createHmac("sha256", secret).update(`admin-session:${password}`).digest("hex")
}

function safeEqual(a: string, b: string): boolean {
  const hash = (v: string) => createHash("sha256").update(v).digest()
  return timingSafeEqual(hash(a), hash(b))
}

function sign(exp: string, key: string): string {
  return createHmac("sha256", key).update(exp).digest("hex")
}

export function isAdminConfigured(): boolean {
  return sessionKey() !== null
}

export function checkAdminCredentials(password: unknown, _email?: unknown): boolean {
  const expected = process.env.ADMIN_PASSWORD
  if (!expected || typeof password !== "string") return false
  const passwordOk = safeEqual(password, expected)
  return passwordOk
}

export async function startAdminSession(): Promise<void> {
  const key = sessionKey()
  if (!key) throw new Error("Falta configurar ADMIN_PASSWORD")
  const exp = String(Date.now() + MAX_AGE * 1000)
  const store = await cookies()
  store.set(COOKIE, `${exp}.${sign(exp, key)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: MAX_AGE,
    path: "/",
  })
}

export async function endAdminSession(): Promise<void> {
  const store = await cookies()
  store.set(COOKIE, "", { maxAge: 0, path: "/" })
}

export async function isAdmin(): Promise<boolean> {
  const key = sessionKey()
  if (!key) return false
  const store = await cookies()
  const [exp, signature] = (store.get(COOKIE)?.value ?? "").split(".")
  if (!exp || !signature || !safeEqual(signature, sign(exp, key))) return false
  return Number(exp) > Date.now()
}
