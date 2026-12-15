// Lightweight Supabase REST & Storage helper.
// Uses VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY when configured.

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
}

function getHeaders(extra?: Record<string, string>): Record<string, string> {
  const key = SUPABASE_ANON_KEY ?? ""
  const base: Record<string, string> = {
    apikey: key,
    ...extra,
  }
  if (key.startsWith("eyJ")) {
    base.Authorization = `Bearer ${key}`
  }
  return base
}

export async function fetchSupabaseMenuState<T>(): Promise<{ data: T | null; error?: string }> {
  if (!isSupabaseConfigured()) return { data: null }
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/menu_config?id=eq.1&select=data`,
      { headers: getHeaders() }
    )
    if (!res.ok) {
      const errBody = await res.text()
      return { data: null, error: `Erro ${res.status}: ${errBody}` }
    }
    const rows = (await res.json()) as Array<{ data: T }>
    return { data: rows?.[0]?.data ?? null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Falha de conexão" }
  }
}

export async function saveSupabaseMenuState<T>(data: T): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) return { ok: false, error: "Supabase não configurado" }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/menu_config`, {
      method: "POST",
      headers: getHeaders({
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates",
      }),
      body: JSON.stringify({
        id: 1,
        data,
        updated_at: new Date().toISOString(),
      }),
    })
    if (!res.ok) {
      const errBody = await res.text()
      return { ok: false, error: `Erro ${res.status}: ${errBody}` }
    }
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Falha ao salvar" }
  }
}

export async function uploadImageToSupabase(
  file: File
): Promise<{ url: string | null; error?: string }> {
  if (!isSupabaseConfigured()) return { url: null }
  try {
    const ext = file.name.split(".").pop() || "png"
    const fileName = `product-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const res = await fetch(
      `${SUPABASE_URL}/storage/v1/object/menu-images/${fileName}`,
      {
        method: "POST",
        headers: getHeaders({
          "Content-Type": file.type || "image/png",
          "x-upsert": "true",
        }),
        body: file,
      }
    )
    if (!res.ok) {
      const errBody = await res.text()
      return { url: null, error: `Erro ${res.status}: ${errBody}` }
    }
    return { url: `${SUPABASE_URL}/storage/v1/object/public/menu-images/${fileName}` }
  } catch (err) {
    return { url: null, error: err instanceof Error ? err.message : "Falha no upload" }
  }
}
