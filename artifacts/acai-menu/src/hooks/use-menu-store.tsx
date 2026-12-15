import { createContext, useContext, useEffect, useState, ReactNode } from "react"
import {
  BRAND_INFO,
  LocalProduct,
  LocalTopping,
  NU_PRODUCTS,
  NU_TOPPINGS,
} from "@/data/nu-copo-menu"
import {
  fetchSupabaseMenuState,
  isSupabaseConfigured,
  saveSupabaseMenuState,
} from "@/lib/supabase"

export interface HeroSettings {
  rightTitle: string
  rightSubtitle: string
  featuredTitle: string
}

export interface InstagramPost {
  id: number
  mediaUrl: string
  mediaType: "image" | "video"
  caption?: string
  postUrl?: string
  isVisible: boolean
}

export interface InstagramSettings {
  title: string
  subtitle: string
  handle: string
  profileUrl: string
  isVisible: boolean
}

export interface FooterSettings {
  logoUrl: string
  tagline: string
  slogan: string
  instagramHandle: string
  instagramUrl: string
  whatsappDisplay: string
  whatsappNumber: string
  deliveryNote: string
  extraNote: string
  verse: string
  copyrightName: string
}

export interface MenuStoreState {
  products: LocalProduct[]
  toppings: LocalTopping[]
  heroSettings: HeroSettings
  instagramSettings: InstagramSettings
  instagramPosts: InstagramPost[]
  footerSettings: FooterSettings
}

const DEFAULT_HERO_SETTINGS: HeroSettings = {
  rightTitle: BRAND_INFO.slogan,
  rightSubtitle:
    "Ovomaltine, Chocoball, M&M, Paçoca, Ninho, Morango, Banana, Uva e cremes especiais.",
  featuredTitle: "ESCOLHA O SEU COPO",
}

const DEFAULT_INSTAGRAM_SETTINGS: InstagramSettings = {
  title: "Siga a Nu Copo Açaí no Instagram",
  subtitle: "Acompanhe novidades, bastidores e copos montados na hora.",
  handle: BRAND_INFO.instagramHandle,
  profileUrl: BRAND_INFO.instagramUrl,
  isVisible: true,
}

const DEFAULT_INSTAGRAM_POSTS: InstagramPost[] = [
  {
    id: 1,
    mediaUrl: "/images/acai_tradicional_v2_1785247703489.jpg",
    mediaType: "image",
    caption: "Copo Tradicional 300ml e 500ml com açaí de verdade.",
    postUrl: BRAND_INFO.instagramUrl,
    isVisible: true,
  },
  {
    id: 2,
    mediaUrl: "/images/acai_leite_po_v2_1785247824910.jpg",
    mediaType: "image",
    caption: "Novidade Açaí Trufado: Tentação Duo, Ninho Cremoso e Explosão de Avelã.",
    postUrl: BRAND_INFO.instagramUrl,
    isVisible: true,
  },
  {
    id: 3,
    mediaUrl: "/images/acai_morango_v2_1785247804969.jpg",
    mediaType: "image",
    caption: "A felicidade que cabe em um copo.",
    postUrl: BRAND_INFO.instagramUrl,
    isVisible: true,
  },
]

const DEFAULT_FOOTER_SETTINGS: FooterSettings = {
  logoUrl: "/images/nucopo-logo.png",
  tagline: "Açaí de verdade.",
  slogan: "A felicidade que cabe em um copo.",
  instagramHandle: BRAND_INFO.instagramHandle,
  instagramUrl: BRAND_INFO.instagramUrl,
  whatsappDisplay: BRAND_INFO.whatsappDisplay,
  whatsappNumber: BRAND_INFO.whatsappNumber,
  deliveryNote: BRAND_INFO.deliveryNote,
  extraNote: "Adicionais extras por apenas R$ 2,00 cada.",
  verse: BRAND_INFO.verse,
  copyrightName: BRAND_INFO.name,
}

const DEFAULT_STATE: MenuStoreState = {
  products: NU_PRODUCTS,
  toppings: NU_TOPPINGS,
  heroSettings: DEFAULT_HERO_SETTINGS,
  instagramSettings: DEFAULT_INSTAGRAM_SETTINGS,
  instagramPosts: DEFAULT_INSTAGRAM_POSTS,
  footerSettings: DEFAULT_FOOTER_SETTINGS,
}

const STORAGE_KEY = "nucopo_menu_store_v1"

interface MenuStoreContextValue extends MenuStoreState {
  visibleProducts: LocalProduct[]
  visibleInstagramPosts: InstagramPost[]
  isSyncing: boolean
  syncError: string | null
  supabaseConnected: boolean
  addProduct: (product: Omit<LocalProduct, "id">) => Promise<boolean>
  updateProduct: (product: LocalProduct) => Promise<boolean>
  deleteProduct: (id: number) => Promise<boolean>
  toggleProductVisibility: (id: number) => Promise<boolean>
  addTopping: (topping: Omit<LocalTopping, "id">) => Promise<boolean>
  updateTopping: (topping: LocalTopping) => Promise<boolean>
  deleteTopping: (id: number) => Promise<boolean>
  updateHeroSettings: (settings: HeroSettings) => Promise<boolean>
  updateInstagramSettings: (settings: InstagramSettings) => Promise<boolean>
  updateFooterSettings: (settings: FooterSettings) => Promise<boolean>
  addInstagramPost: (post: Omit<InstagramPost, "id">) => Promise<boolean>
  updateInstagramPost: (post: InstagramPost) => Promise<boolean>
  deleteInstagramPost: (id: number) => Promise<boolean>
  resetToDefaults: () => Promise<boolean>
}

const MenuStoreContext = createContext<MenuStoreContextValue | null>(null)

function loadInitialLocalState(): MenuStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<MenuStoreState>
    return {
      products:
        Array.isArray(parsed.products) && parsed.products.length > 0
          ? parsed.products
          : DEFAULT_STATE.products,
      toppings:
        Array.isArray(parsed.toppings) && parsed.toppings.length > 0
          ? parsed.toppings
          : DEFAULT_STATE.toppings,
      heroSettings: parsed.heroSettings
        ? { ...DEFAULT_HERO_SETTINGS, ...parsed.heroSettings }
        : DEFAULT_HERO_SETTINGS,
      instagramSettings: parsed.instagramSettings
        ? {
            ...DEFAULT_INSTAGRAM_SETTINGS,
            ...parsed.instagramSettings,
            title:
              parsed.instagramSettings.title === "Siga a NuCopo Açaí no Instagram"
                ? "Siga a Nu Copo Açaí no Instagram"
                : parsed.instagramSettings.title,
          }
        : DEFAULT_INSTAGRAM_SETTINGS,
      instagramPosts:
        Array.isArray(parsed.instagramPosts) && parsed.instagramPosts.length > 0
          ? parsed.instagramPosts
          : DEFAULT_STATE.instagramPosts,
      footerSettings: parsed.footerSettings
        ? { ...DEFAULT_FOOTER_SETTINGS, ...parsed.footerSettings }
        : DEFAULT_FOOTER_SETTINGS,
    }
  } catch {
    return DEFAULT_STATE
  }
}

export function MenuStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<MenuStoreState>(loadInitialLocalState)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const supabaseConnected = isSupabaseConfigured()

  useEffect(() => {
    if (!supabaseConnected) return
    let mounted = true
    setIsSyncing(true)
    fetchSupabaseMenuState<MenuStoreState>()
      .then(({ data: remote, error }) => {
        if (!mounted) return
        if (error) {
          setSyncError(error)
          return
        }
        setSyncError(null)
        if (!remote) return
        const next: MenuStoreState = {
          products: remote.products?.length ? remote.products : DEFAULT_STATE.products,
          toppings: remote.toppings?.length ? remote.toppings : DEFAULT_STATE.toppings,
          heroSettings: remote.heroSettings
            ? { ...DEFAULT_HERO_SETTINGS, ...remote.heroSettings }
            : DEFAULT_HERO_SETTINGS,
          instagramSettings: remote.instagramSettings
            ? { ...DEFAULT_INSTAGRAM_SETTINGS, ...remote.instagramSettings }
            : DEFAULT_INSTAGRAM_SETTINGS,
          instagramPosts: remote.instagramPosts?.length
            ? remote.instagramPosts
            : DEFAULT_STATE.instagramPosts,
          footerSettings: remote.footerSettings
            ? { ...DEFAULT_FOOTER_SETTINGS, ...remote.footerSettings }
            : DEFAULT_FOOTER_SETTINGS,
        }
        setState(next)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      })
      .finally(() => {
        if (mounted) setIsSyncing(false)
      })
    return () => {
      mounted = false
    }
  }, [supabaseConnected])

  const persistState = async (next: MenuStoreState): Promise<boolean> => {
    setState(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore quota errors
    }
    if (supabaseConnected) {
      setIsSyncing(true)
      const res = await saveSupabaseMenuState(next)
      setIsSyncing(false)
      if (!res.ok) {
        setSyncError(res.error || "Erro ao salvar no Supabase")
        return false
      }
      setSyncError(null)
      return true
    }
    return true
  }

  const addProduct = async (product: Omit<LocalProduct, "id">) => {
    const nextId =
      state.products.reduce((max, p) => Math.max(max, p.id), 0) + 1
    return persistState({
      ...state,
      products: [...state.products, { ...product, id: nextId }],
    })
  }

  const updateProduct = async (updated: LocalProduct) => {
    return persistState({
      ...state,
      products: state.products.map((p) => (p.id === updated.id ? updated : p)),
    })
  }

  const deleteProduct = async (id: number) => {
    return persistState({
      ...state,
      products: state.products.filter((p) => p.id !== id),
    })
  }

  const toggleProductVisibility = async (id: number) => {
    return persistState({
      ...state,
      products: state.products.map((p) =>
        p.id === id ? { ...p, isVisible: p.isVisible === false ? true : false } : p
      ),
    })
  }

  const addTopping = async (topping: Omit<LocalTopping, "id">) => {
    const nextId =
      state.toppings.reduce((max, t) => Math.max(max, t.id), 0) + 1
    return persistState({
      ...state,
      toppings: [...state.toppings, { ...topping, id: nextId }],
    })
  }

  const updateTopping = async (updated: LocalTopping) => {
    return persistState({
      ...state,
      toppings: state.toppings.map((t) => (t.id === updated.id ? updated : t)),
    })
  }

  const deleteTopping = async (id: number) => {
    return persistState({
      ...state,
      toppings: state.toppings.filter((t) => t.id !== id),
    })
  }

  const updateHeroSettings = async (heroSettings: HeroSettings) => {
    return persistState({
      ...state,
      heroSettings,
    })
  }

  const updateInstagramSettings = async (instagramSettings: InstagramSettings) => {
    return persistState({
      ...state,
      instagramSettings,
    })
  }

  const updateFooterSettings = async (footerSettings: FooterSettings) => {
    return persistState({
      ...state,
      footerSettings,
    })
  }

  const addInstagramPost = async (post: Omit<InstagramPost, "id">) => {
    const nextId =
      state.instagramPosts.reduce((max, p) => Math.max(max, p.id), 0) + 1
    return persistState({
      ...state,
      instagramPosts: [{ ...post, id: nextId }, ...state.instagramPosts],
    })
  }

  const updateInstagramPost = async (updated: InstagramPost) => {
    return persistState({
      ...state,
      instagramPosts: state.instagramPosts.map((p) =>
        p.id === updated.id ? updated : p
      ),
    })
  }

  const deleteInstagramPost = async (id: number) => {
    return persistState({
      ...state,
      instagramPosts: state.instagramPosts.filter((p) => p.id !== id),
    })
  }

  const resetToDefaults = async () => {
    return persistState(DEFAULT_STATE)
  }

  const visibleProducts = state.products.filter((p) => p.isVisible !== false)
  const visibleInstagramPosts = state.instagramPosts.filter((p) => p.isVisible !== false)

  return (
    <MenuStoreContext.Provider
      value={{
        ...state,
        visibleProducts,
        visibleInstagramPosts,
        isSyncing,
        syncError,
        supabaseConnected,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductVisibility,
        addTopping,
        updateTopping,
        deleteTopping,
        updateHeroSettings,
        updateInstagramSettings,
        updateFooterSettings,
        addInstagramPost,
        updateInstagramPost,
        deleteInstagramPost,
        resetToDefaults,
      }}
    >
      {children}
    </MenuStoreContext.Provider>
  )
}

export function useMenuStore() {
  const ctx = useContext(MenuStoreContext)
  if (!ctx) {
    throw new Error("useMenuStore must be used inside MenuStoreProvider")
  }
  return ctx
}
