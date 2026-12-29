import { NextResponse } from "next/server"
import { isAdmin } from "@/lib/admin-auth"
import { supabaseStorage } from "@/lib/ferrecar-db"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const { op, args } = await request.json().catch(() => ({}))
  if (typeof op !== "string" || !Object.hasOwn(supabaseStorage, op) || !Array.isArray(args)) {
    return NextResponse.json({ error: "Operación inválida" }, { status: 400 })
  }

  const run = supabaseStorage[op as keyof typeof supabaseStorage] as (...a: unknown[]) => Promise<unknown>
  return NextResponse.json({ result: await run(...args) })
}
