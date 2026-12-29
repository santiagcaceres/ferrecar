import { NextResponse } from "next/server"
import {
  checkAdminCredentials,
  endAdminSession,
  isAdmin,
  isAdminConfigured,
  startAdminSession,
} from "@/lib/admin-auth"

export const dynamic = "force-dynamic"

export async function GET() {
  return NextResponse.json({ authenticated: await isAdmin() })
}

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json({ error: "Falta configurar la contraseña del panel en Vercel." }, { status: 503 })
  }
  const body = await request.json().catch(() => ({}))
  if (!checkAdminCredentials(body?.password, body?.email)) {
    // Frena los intentos repetidos
    await new Promise((resolve) => setTimeout(resolve, 800))
    return NextResponse.json({ error: "Credenciales incorrectas" }, { status: 401 })
  }
  await startAdminSession()
  return NextResponse.json({ authenticated: true })
}

export async function DELETE() {
  await endAdminSession()
  return NextResponse.json({ authenticated: false })
}
