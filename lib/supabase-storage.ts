import type { supabaseStorage as Database } from "./ferrecar-db"
import type { Cliente, Vehicle, Service, TipoAceite } from "./storage"

export { SERVICIOS_DISPONIBLES, TIPOS_ACEITE } from "./storage"
export type { Cliente, Vehicle, Service, TipoAceite }

// El navegador ya no entra directo a la base: cada operación pasa por
// /api/db, que comprueba la sesión en el servidor.
async function call(op: string, args: unknown[]) {
  const res = await fetch("/api/db", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ op, args }),
  })
  if (res.status === 401) {
    window.dispatchEvent(new Event("admin-session-expired"))
    throw new Error("La sesión venció. Inicie sesión de nuevo.")
  }
  if (!res.ok) throw new Error("No se pudo completar la operación.")
  return (await res.json()).result
}

const operations = [
  "getClientes",
  "saveCliente",
  "updateCliente",
  "deleteCliente",
  "getClienteById",
  "searchClientes",
  "getVehicles",
  "saveVehicle",
  "updateVehicle",
  "deleteVehicle",
  "getVehicleById",
  "searchVehicles",
  "getVehiclesByCliente",
  "getServices",
  "saveService",
  "updateService",
  "deleteService",
  "getServicesByVehicle",
  "getServicesByCliente",
  "getServicesByDateRange",
] as const satisfies readonly (keyof typeof Database)[]

export const supabaseStorage = Object.fromEntries(
  operations.map((op) => [op, (...args: unknown[]) => call(op, args)]),
) as unknown as typeof Database
