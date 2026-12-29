import { createClient } from "@supabase/supabase-js"

// Solo servidor: usa la clave privada. No importar desde componentes del navegador.
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
