import { useState, useEffect } from "react"
import { AppLayout } from "@/components/layout/app-layout"
import { InstagramPost, useMenuStore } from "@/hooks/use-menu-store"
import { LocalProduct, LocalTopping, ProductSize } from "@/data/nu-copo-menu"
import { uploadImageToSupabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import {
  Eye,
  EyeOff,
  Instagram,
  Lock,
  LogOut,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  CheckCircle2,
  Database,
} from "lucide-react"

const ADMIN_PASS = "Nu2026On"
const SESSION_KEY = "nucopo_admin_auth"

const COLOR_PRESETS = [
  { label: "Roxo Açaí", hex: "#5b1888" },
  { label: "Marrom Trufado", hex: "#733519" },
  { label: "Dourado Ninho", hex: "#b58328" },
  { label: "Vinho Morango", hex: "#881337" },
  { label: "Verde Pistache", hex: "#3f6212" },
  { label: "Azul Berry", hex: "#1e3a8a" },
]

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error("Erro ao ler imagem"))
    reader.readAsDataURL(file)
  })
}

export default function AdminPage() {
  const {
    products,
    toppings,
    heroSettings,
    instagramSettings,
    instagramPosts,
    footerSettings,
    supabaseConnected,
    isSyncing,
    syncError,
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
  } = useMenuStore()

  const { toast } = useToast()

  const [isUnlocked, setIsUnlocked] = useState(
    () => sessionStorage.getItem(SESSION_KEY) === "true"
  )
  const [password, setPassword] = useState("")
  const [authError, setAuthError] = useState("")

  // Product form state
  const [editingProduct, setEditingProduct] = useState<LocalProduct | null>(null)
  const [isCreatingProduct, setIsCreatingProduct] = useState(false)

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [heroWatermark, setHeroWatermark] = useState("")
  const [heroShortLabel, setHeroShortLabel] = useState("")
  const [heroColor, setHeroColor] = useState("#5b1888")
  const [heroFloatersText, setHeroFloatersText] = useState("")
  const [flavorsText, setFlavorsText] = useState("")
  const [sizes, setSizes] = useState<ProductSize[]>([
    { name: "300ml", subtitle: "1 a 3 acompanhamentos", price: 20, maxFreeToppings: 3 },
  ])
  const [isVisible, setIsVisible] = useState(true)
  const [isUploading, setIsUploading] = useState(false)

  // Hero texts state
  const [rightTitle, setRightTitle] = useState(heroSettings.rightTitle)
  const [rightSubtitle, setRightSubtitle] = useState(heroSettings.rightSubtitle)
  const [featuredTitle, setFeaturedTitle] = useState(heroSettings.featuredTitle)

  // New / Edit topping state
  const [editingTopping, setEditingTopping] = useState<LocalTopping | null>(null)
  const [newToppingName, setNewToppingName] = useState("")
  const [newToppingCategory, setNewToppingCategory] = useState("Crocantes & Doces")
  const [newToppingPrice, setNewToppingPrice] = useState("2.00")

  // Instagram mural state
  const [igTitle, setIgTitle] = useState(instagramSettings.title)
  const [igSubtitle, setIgSubtitle] = useState(instagramSettings.subtitle)
  const [igHandle, setIgHandle] = useState(instagramSettings.handle)
  const [igProfileUrl, setIgProfileUrl] = useState(instagramSettings.profileUrl)
  const [igVisible, setIgVisible] = useState(instagramSettings.isVisible)

  const [editingIgPost, setEditingIgPost] = useState<InstagramPost | null>(null)
  const [newPostMediaUrl, setNewPostMediaUrl] = useState("")
  const [newPostMediaType, setNewPostMediaType] = useState<"image" | "video">("image")
  const [newPostCaption, setNewPostCaption] = useState("")
  const [newPostUrl, setNewPostUrl] = useState("")
  const [isUploadingIg, setIsUploadingIg] = useState(false)

  // Footer & Logo state
  const [ftLogoUrl, setFtLogoUrl] = useState(footerSettings.logoUrl)
  const [ftTagline, setFtTagline] = useState(footerSettings.tagline)
  const [ftSlogan, setFtSlogan] = useState(footerSettings.slogan)
  const [ftIgHandle, setFtIgHandle] = useState(footerSettings.instagramHandle)
  const [ftIgUrl, setFtIgUrl] = useState(footerSettings.instagramUrl)
  const [ftWaDisplay, setFtWaDisplay] = useState(footerSettings.whatsappDisplay)
  const [ftWaNumber, setFtWaNumber] = useState(footerSettings.whatsappNumber)
  const [ftDeliveryNote, setFtDeliveryNote] = useState(footerSettings.deliveryNote)
  const [ftExtraNote, setFtExtraNote] = useState(footerSettings.extraNote)
  const [ftVerse, setFtVerse] = useState(footerSettings.verse)
  const [ftCopyrightName, setFtCopyrightName] = useState(footerSettings.copyrightName)
  const [isUploadingLogo, setIsUploadingLogo] = useState(false)

  useEffect(() => {
    setRightTitle(heroSettings.rightTitle)
    setRightSubtitle(heroSettings.rightSubtitle)
    setFeaturedTitle(heroSettings.featuredTitle)
  }, [heroSettings])

  useEffect(() => {
    setIgTitle(instagramSettings.title)
    setIgSubtitle(instagramSettings.subtitle)
    setIgHandle(instagramSettings.handle)
    setIgProfileUrl(instagramSettings.profileUrl)
    setIgVisible(instagramSettings.isVisible)
  }, [instagramSettings])

  useEffect(() => {
    setFtLogoUrl(footerSettings.logoUrl)
    setFtTagline(footerSettings.tagline)
    setFtSlogan(footerSettings.slogan)
    setFtIgHandle(footerSettings.instagramHandle)
    setFtIgUrl(footerSettings.instagramUrl)
    setFtWaDisplay(footerSettings.whatsappDisplay)
    setFtWaNumber(footerSettings.whatsappNumber)
    setFtDeliveryNote(footerSettings.deliveryNote)
    setFtExtraNote(footerSettings.extraNote)
    setFtVerse(footerSettings.verse)
    setFtCopyrightName(footerSettings.copyrightName)
  }, [footerSettings])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === ADMIN_PASS) {
      sessionStorage.setItem(SESSION_KEY, "true")
      setIsUnlocked(true)
      setAuthError("")
    } else {
      setAuthError("Senha incorreta. Tente novamente.")
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY)
    setIsUnlocked(false)
    setPassword("")
  }

  const openNewProductForm = () => {
    setIsCreatingProduct(true)
    setEditingProduct(null)
    setName("")
    setDescription("")
    setImageUrl("/images/acai_tradicional_v2_1785247703489.jpg")
    setHeroWatermark("NOVIDADE")
    setHeroShortLabel("Novo Copo")
    setHeroColor("#5b1888")
    setHeroFloatersText("Morango, Leite Ninho, Creme de Avelã")
    setFlavorsText("")
    setSizes([
      { name: "300ml", subtitle: "Copo 300ml", price: 25, maxFreeToppings: 3 },
      { name: "500ml", subtitle: "Copo 500ml", price: 33, maxFreeToppings: 5 },
    ])
    setIsVisible(true)
  }

  const openEditProductForm = (prod: LocalProduct) => {
    setIsCreatingProduct(false)
    setEditingProduct(prod)
    setName(prod.name)
    setDescription(prod.description)
    setImageUrl(prod.imageUrl)
    setHeroWatermark(prod.heroWatermark || "")
    setHeroShortLabel(prod.heroShortLabel || "")
    setHeroColor(prod.heroColor || "#5b1888")
    setHeroFloatersText((prod.heroFloaters || []).join(", "))
    setFlavorsText((prod.flavors || []).join(", "))
    setSizes(
      prod.sizes?.length
        ? prod.sizes
        : [{ name: "300ml", subtitle: "", price: prod.basePrice, maxFreeToppings: 0 }]
    )
    setIsVisible(prod.isVisible !== false)
  }

  const closeProductForm = () => {
    setEditingProduct(null)
    setIsCreatingProduct(false)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploading(true)
    try {
      if (supabaseConnected) {
        const { url, error } = await uploadImageToSupabase(file)
        if (url) {
          setImageUrl(url)
          toast({ title: "Imagem enviada ao Supabase!", description: "Foto atualizada." })
        } else {
          toast({
            title: "Erro ao enviar foto ao Supabase",
            description: error || "Verifique as permissões do bucket menu-images.",
            variant: "destructive",
          })
        }
      } else {
        const dataUrl = await fileToDataUrl(file)
        setImageUrl(dataUrl)
        toast({ title: "Imagem carregada!", description: "Foto PNG/JPG aplicada localmente." })
      }
    } catch {
      toast({ title: "Erro ao carregar imagem", variant: "destructive" })
    } finally {
      setIsUploading(false)
    }
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const parsedSizes = sizes.filter((s) => s.name.trim())
    const minPrice = parsedSizes.length
      ? Math.min(...parsedSizes.map((s) => Number(s.price) || 0))
      : 20

    const parsedFloaters = heroFloatersText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3)

    const parsedFlavors = flavorsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)

    const maxFree = parsedSizes[0]?.maxFreeToppings ?? 0

    const payload: Omit<LocalProduct, "id"> = {
      categoryId: editingProduct?.categoryId ?? 1,
      name: name.trim(),
      description: description.trim(),
      imageUrl: imageUrl.trim() || "/images/acai_tradicional_v2_1785247703489.jpg",
      basePrice: minPrice,
      isFeatured: true,
      isAvailable: true,
      isVisible,
      badge: parsedSizes.map((s) => s.name).join(" • "),
      heroWatermark: (heroWatermark.trim() || name.trim().split(" ")[0]).toUpperCase(),
      heroShortLabel: heroShortLabel.trim() || name.trim(),
      heroColor,
      heroFloaters: parsedFloaters,
      flavors: parsedFlavors.length > 0 ? parsedFlavors : undefined,
      sizes: parsedSizes,
      maxFreeToppings: maxFree,
      toppingGroups: [
        {
          name: "Acompanhamentos",
          type: "toppings",
          maxFree,
          required: false,
        },
      ],
    }

    if (editingProduct) {
      await updateProduct({ ...payload, id: editingProduct.id })
      toast({ title: "Produto atualizado!", description: `${name} salvo com sucesso.` })
    } else {
      await addProduct(payload)
      toast({ title: "Produto adicionado!", description: `${name} já está na Hero e nos destaques.` })
    }
    closeProductForm()
  }

  const handleSaveHeroTexts = async (e: React.FormEvent) => {
    e.preventDefault()
    await updateHeroSettings({ rightTitle, rightSubtitle, featuredTitle })
    toast({ title: "Textos da Hero atualizados!" })
  }

  const openEditTopping = (t: LocalTopping) => {
    setEditingTopping(t)
    setNewToppingName(t.name)
    setNewToppingCategory(t.category)
    setNewToppingPrice(t.price.toFixed(2))
  }

  const cancelEditTopping = () => {
    setEditingTopping(null)
    setNewToppingName("")
    setNewToppingCategory("Crocantes & Doces")
    setNewToppingPrice("2.00")
  }

  const handleSaveTopping = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newToppingName.trim()) return

    if (editingTopping) {
      await updateTopping({
        ...editingTopping,
        name: newToppingName.trim(),
        category: newToppingCategory,
        price: Number(newToppingPrice) || 0,
      })
      toast({ title: "Acompanhamento atualizado!" })
    } else {
      await addTopping({
        name: newToppingName.trim(),
        category: newToppingCategory,
        price: Number(newToppingPrice) || 2.0,
        isAvailable: true,
      })
      toast({ title: "Acompanhamento adicionado!" })
    }
    cancelEditTopping()
  }

  const handleSaveInstagramSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    await updateInstagramSettings({
      title: igTitle,
      subtitle: igSubtitle,
      handle: igHandle,
      profileUrl: igProfileUrl,
      isVisible: igVisible,
    })
    toast({ title: "Seção do Instagram atualizada!" })
  }

  const handleIgMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const isVideo = file.type.startsWith("video/") || file.name.toLowerCase().endsWith(".mp4")
    setNewPostMediaType(isVideo ? "video" : "image")
    setIsUploadingIg(true)
    try {
      if (supabaseConnected) {
        const { url, error } = await uploadImageToSupabase(file)
        if (url) {
          setNewPostMediaUrl(url)
          toast({ title: "Mídia enviada ao Supabase!" })
        } else {
          toast({
            title: "Erro ao enviar mídia ao Supabase",
            description: error || "Verifique as permissões do bucket menu-images.",
            variant: "destructive",
          })
        }
      } else {
        const dataUrl = await fileToDataUrl(file)
        setNewPostMediaUrl(dataUrl)
        toast({ title: isVideo ? "Vídeo MP4 carregado!" : "Foto carregada!" })
      }
    } catch {
      toast({ title: "Erro ao carregar arquivo", variant: "destructive" })
    } finally {
      setIsUploadingIg(false)
    }
  }

  const openEditIgPost = (post: InstagramPost) => {
    setEditingIgPost(post)
    setNewPostMediaUrl(post.mediaUrl)
    setNewPostMediaType(post.mediaType)
    setNewPostCaption(post.caption || "")
    setNewPostUrl(post.postUrl || "")
  }

  const cancelEditIgPost = () => {
    setEditingIgPost(null)
    setNewPostMediaUrl("")
    setNewPostMediaType("image")
    setNewPostCaption("")
    setNewPostUrl("")
  }

  const handleSaveInstagramPost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPostMediaUrl.trim()) return

    if (editingIgPost) {
      await updateInstagramPost({
        ...editingIgPost,
        mediaUrl: newPostMediaUrl.trim(),
        mediaType: newPostMediaType,
        caption: newPostCaption.trim() || undefined,
        postUrl: newPostUrl.trim() || igProfileUrl,
      })
      toast({ title: "Postagem atualizada!" })
    } else {
      await addInstagramPost({
        mediaUrl: newPostMediaUrl.trim(),
        mediaType: newPostMediaType,
        caption: newPostCaption.trim() || undefined,
        postUrl: newPostUrl.trim() || igProfileUrl,
        isVisible: true,
      })
      toast({ title: "Postagem adicionada ao mural!" })
    }
    cancelEditIgPost()
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploadingLogo(true)
    try {
      if (supabaseConnected) {
        const { url, error } = await uploadImageToSupabase(file)
        if (url) {
          setFtLogoUrl(url)
          toast({ title: "Logo enviada ao Supabase!" })
        } else {
          toast({
            title: "Erro ao enviar logo ao Supabase",
            description: error || "Verifique as permissões do bucket menu-images.",
            variant: "destructive",
          })
        }
      } else {
        const dataUrl = await fileToDataUrl(file)
        setFtLogoUrl(dataUrl)
        toast({ title: "Logo carregada!" })
      }
    } catch {
      toast({ title: "Erro ao carregar logo", variant: "destructive" })
    } finally {
      setIsUploadingLogo(false)
    }
  }

  const handleSaveFooterSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    const ok = await updateFooterSettings({
      logoUrl: ftLogoUrl.trim() || "/images/nucopo-logo.png",
      tagline: ftTagline,
      slogan: ftSlogan,
      instagramHandle: ftIgHandle,
      instagramUrl: ftIgUrl,
      whatsappDisplay: ftWaDisplay,
      whatsappNumber: ftWaNumber,
      deliveryNote: ftDeliveryNote,
      extraNote: ftExtraNote,
      verse: ftVerse,
      copyrightName: ftCopyrightName,
    })
    if (ok) {
      toast({ title: "Logo e rodapé atualizados!" })
    } else {
      toast({ title: "Salvo localmente (erro ao sincronizar com Supabase)", variant: "destructive" })
    }
  }

  if (!isUnlocked) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-20 flex items-center justify-center min-h-[70vh]">
          <form
            onSubmit={handleLogin}
            className="glass-card rounded-3xl p-8 w-full max-w-md space-y-6 border border-white/15"
          >
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center border border-primary/40">
                <Lock className="w-6 h-6 text-primary" />
              </div>
              <h1 className="font-heading font-black text-2xl text-white">
                Área Administrativa
              </h1>
              <p className="text-sm text-white/60">
                Digite a senha para gerenciar produtos, Hero, cores e fotos.
              </p>
            </div>

            <div className="space-y-2">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Senha de acesso"
                className="w-full h-12 rounded-xl bg-white/5 border border-white/15 px-4 text-base text-white focus:outline-none focus:ring-2 focus:ring-primary"
                autoFocus
              />
              {authError && <p className="text-xs text-red-400 font-medium">{authError}</p>}
            </div>

            <Button type="submit" variant="accent" className="w-full h-12 rounded-xl font-bold text-base">
              Entrar no Painel
            </Button>
          </form>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-10 md:py-14 space-y-10">
        {/* Header Admin */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 rounded-3xl border border-white/15">
          <div>
            <h1 className="font-heading font-black text-2xl sm:text-3xl text-white">
              Painel Administrativo — Nu Copo Açaí
            </h1>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold ${
                  supabaseConnected && !syncError
                    ? "bg-green-500/20 text-green-300 border border-green-500/30"
                    : syncError
                    ? "bg-red-500/20 text-red-300 border border-red-500/30"
                    : "bg-amber-500/20 text-amber-200 border border-amber-500/30"
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                {supabaseConnected && !syncError
                  ? "Sincronizado com Supabase"
                  : syncError
                  ? "Erro de permissão no Supabase (veja o SQL)"
                  : "Modo Local (pronto para conectar chaves Supabase)"}
              </span>
              {isSyncing && (
                <span className="text-white/60">Sincronizando...</span>
              )}
              {syncError && (
                <p className="w-full text-[11px] text-red-300/90 mt-1">
                  Detalhe: {syncError}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={async () => {
                await resetToDefaults()
                toast({ title: "Padrões restaurados!" })
              }}
              className="border-white/20 text-white hover:bg-white/10 gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Restaurar Padrão
            </Button>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="text-white/70 hover:text-white hover:bg-white/10 gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </Button>
          </div>
        </div>

        {/* Produtos & Hero */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-heading font-bold text-2xl text-white">
                Produtos e Vitrine (Hero)
              </h2>
              <p className="text-sm text-white/60">
                Adicione, edite textos, cor de fundo, palavra principal, fotos PNG/JPG, valores ou oculte produtos.
              </p>
            </div>
            <Button
              variant="accent"
              onClick={openNewProductForm}
              className="rounded-full px-6 h-11 font-bold gap-2 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              Adicionar Produto
            </Button>
          </div>

          {/* Formulário Criar / Editar Produto */}
          {(isCreatingProduct || editingProduct) && (
            <form
              onSubmit={handleSaveProduct}
              className="glass-card rounded-3xl p-6 md:p-8 border border-primary/40 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="font-heading font-bold text-xl text-white">
                  {editingProduct ? `Editando: ${editingProduct.name}` : "Novo Produto na Hero"}
                </h3>
                <button
                  type="button"
                  onClick={closeProductForm}
                  className="text-sm text-white/60 hover:text-white"
                >
                  Cancelar
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-white/80">Nome do Produto</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Copo Tradicional"
                    className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-4 text-base text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-white/80">
                    Nome Curto (miniatura Hero)
                  </label>
                  <input
                    type="text"
                    value={heroShortLabel}
                    onChange={(e) => setHeroShortLabel(e.target.value)}
                    placeholder="Ex: Tradicional"
                    className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-4 text-base text-white"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-white/80">Descrição</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                    placeholder="Descrição do copo..."
                    className="w-full rounded-xl bg-white/5 border border-white/15 p-3 text-base text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-white/80">
                    Palavra Principal de Fundo (Hero)
                  </label>
                  <input
                    type="text"
                    value={heroWatermark}
                    onChange={(e) => setHeroWatermark(e.target.value.toUpperCase())}
                    placeholder="Ex: TRADICIONAL, TRUFADO, MORANGO"
                    className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-4 text-base text-white uppercase"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-white/80">
                    Etiquetas Flutuantes na Hero (até 3, separadas por vírgula)
                  </label>
                  <input
                    type="text"
                    value={heroFloatersText}
                    onChange={(e) => setHeroFloatersText(e.target.value)}
                    placeholder="Ex: Morango, Leite Ninho, Ovomaltine"
                    className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-4 text-base text-white"
                  />
                </div>

                {/* Cor de fundo */}
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-white/80">
                    Cor de Fundo da Hero (destaque do produto)
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="color"
                      value={heroColor}
                      onChange={(e) => setHeroColor(e.target.value)}
                      className="h-11 w-16 rounded-xl bg-transparent border border-white/20 cursor-pointer"
                    />
                    {COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => setHeroColor(preset.hex)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold text-white border transition-all ${
                          heroColor.toLowerCase() === preset.hex.toLowerCase()
                            ? "border-white scale-105"
                            : "border-white/20 opacity-80"
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Foto PNG/JPG */}
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-white/80">
                    Foto do Copo (PNG ou JPG)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <img
                      src={imageUrl || "/images/acai_tradicional_v2_1785247703489.jpg"}
                      alt="Prévia"
                      className="w-20 h-20 rounded-2xl object-cover border border-white/20 bg-black/30 shrink-0"
                    />
                    <div className="flex-1 w-full space-y-2">
                      <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-sm font-semibold text-white cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <span>{isUploading ? "Enviando..." : "Enviar arquivo PNG / JPG"}</span>
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="Ou cole a URL da imagem..."
                        className="w-full h-10 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Sabores internos (opcional) */}
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-white/80">
                    Sabores internos para escolher no pedido (opcional, separados por vírgula)
                  </label>
                  <input
                    type="text"
                    value={flavorsText}
                    onChange={(e) => setFlavorsText(e.target.value)}
                    placeholder="Ex: Tentação Duo (Ninho & Avelã), Ninho Cremoso, Explosão de Avelã"
                    className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-4 text-base text-white"
                  />
                </div>
              </div>

              {/* Tamanhos e Valores */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-white/80">
                    Tamanhos, Valores e Acompanhamentos Grátis
                  </label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setSizes([
                        ...sizes,
                        { name: "700ml", subtitle: "Copo 700ml", price: 36, maxFreeToppings: 5 },
                      ])
                    }
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    + Tamanho
                  </Button>
                </div>

                <div className="space-y-3">
                  {sizes.map((sz, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 p-3 rounded-2xl bg-black/25 border border-white/10 items-center"
                    >
                      <input
                        type="text"
                        value={sz.name}
                        onChange={(e) => {
                          const next = [...sizes]
                          next[idx] = { ...sz, name: e.target.value }
                          setSizes(next)
                        }}
                        placeholder="300ml"
                        className="h-10 rounded-lg bg-white/5 border border-white/15 px-3 text-sm text-white"
                      />
                      <input
                        type="number"
                        step="0.01"
                        value={sz.price}
                        onChange={(e) => {
                          const next = [...sizes]
                          next[idx] = { ...sz, price: Number(e.target.value) }
                          setSizes(next)
                        }}
                        placeholder="Preço R$"
                        className="h-10 rounded-lg bg-white/5 border border-white/15 px-3 text-sm text-white"
                      />
                      <input
                        type="text"
                        value={sz.subtitle || ""}
                        onChange={(e) => {
                          const next = [...sizes]
                          next[idx] = { ...sz, subtitle: e.target.value }
                          setSizes(next)
                        }}
                        placeholder="Subtítulo"
                        className="h-10 rounded-lg bg-white/5 border border-white/15 px-3 text-sm text-white col-span-2 sm:col-span-1"
                      />
                      <input
                        type="number"
                        min={0}
                        value={sz.maxFreeToppings}
                        onChange={(e) => {
                          const next = [...sizes]
                          next[idx] = { ...sz, maxFreeToppings: Number(e.target.value) }
                          setSizes(next)
                        }}
                        placeholder="Grátis"
                        title="Quantidade de acompanhamentos grátis"
                        className="h-10 rounded-lg bg-white/5 border border-white/15 px-3 text-sm text-white"
                      />
                      {sizes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setSizes(sizes.filter((_, i) => i !== idx))}
                          className="h-10 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isVisible}
                  onChange={(e) => setIsVisible(e.target.checked)}
                  className="w-5 h-5 accent-primary"
                />
                <span className="text-sm font-medium text-white">
                  Produto visível para os clientes
                </span>
              </label>

              <Button type="submit" variant="accent" className="rounded-xl h-12 px-8 font-bold gap-2">
                <Save className="w-4 h-4" />
                Salvar Produto
              </Button>
            </form>
          )}

          {/* Lista de Produtos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((prod) => {
              const visible = prod.isVisible !== false
              return (
                <div
                  key={prod.id}
                  className={`glass-card rounded-2xl p-4 flex gap-4 items-center border ${
                    visible ? "border-white/15" : "border-white/5 opacity-60"
                  }`}
                >
                  <img
                    src={prod.imageUrl}
                    alt={prod.name}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 border border-white/15"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-heading font-bold text-white truncate">{prod.name}</h3>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                        style={{ backgroundColor: prod.heroColor || "#5b1888" }}
                        title="Cor da Hero"
                      />
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          visible ? "bg-green-500/20 text-green-300" : "bg-white/10 text-white/60"
                        }`}
                      >
                        {visible ? "Visível" : "Oculto"}
                      </span>
                    </div>
                    <p className="text-xs text-white/60 truncate">
                      Fundo: {prod.heroWatermark || "-"} •{" "}
                      {prod.sizes
                        ?.map((s) => `${s.name} R$ ${s.price.toFixed(2).replace(".", ",")}`)
                        .join(" | ")}
                    </p>
                    <div className="flex items-center gap-2 pt-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditProductForm(prod)}
                        className="h-8 px-3 text-xs border-white/20 text-white hover:bg-white/10 gap-1"
                      >
                        <Pencil className="w-3 h-3" /> Editar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleProductVisibility(prod.id)}
                        className="h-8 px-3 text-xs border-white/20 text-white hover:bg-white/10 gap-1"
                      >
                        {visible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        {visible ? "Ocultar" : "Mostrar"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          deleteProduct(prod.id)
                          toast({ title: "Produto excluído" })
                        }}
                        className="h-8 px-2.5 text-xs border-red-500/30 text-red-300 hover:bg-red-500/20"
                        aria-label="Excluir"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Textos Gerais da Hero */}
        <section className="glass-card rounded-3xl p-6 border border-white/15 space-y-4">
          <h2 className="font-heading font-bold text-xl text-white">Textos da Tela Inicial</h2>
          <form onSubmit={handleSaveHeroTexts} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/70">Slogan Lateral</label>
              <input
                type="text"
                value={rightTitle}
                onChange={(e) => setRightTitle(e.target.value)}
                className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/70">Subtítulo Lateral</label>
              <input
                type="text"
                value={rightSubtitle}
                onChange={(e) => setRightSubtitle(e.target.value)}
                className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/70">Título da Seção Abaixo</label>
              <input
                type="text"
                value={featuredTitle}
                onChange={(e) => setFeaturedTitle(e.target.value)}
                className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
              />
            </div>
            <div className="md:col-span-3">
              <Button type="submit" variant="accent" className="rounded-xl gap-2">
                <CheckCircle2 className="w-4 h-4" /> Salvar Textos
              </Button>
            </div>
          </form>
        </section>

        {/* Gerenciar Acompanhamentos */}
        <section className="glass-card rounded-3xl p-6 border border-white/15 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-xl text-white">
              {editingTopping ? `Editando: ${editingTopping.name}` : "Acompanhamentos (Adicionais)"}
            </h2>
            {editingTopping && (
              <button
                type="button"
                onClick={cancelEditTopping}
                className="text-xs text-white/60 hover:text-white"
              >
                Cancelar
              </button>
            )}
          </div>

          <form onSubmit={handleSaveTopping} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              value={newToppingName}
              onChange={(e) => setNewToppingName(e.target.value)}
              placeholder="Nome do adicional"
              className="h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
            />
            <select
              value={newToppingCategory}
              onChange={(e) => setNewToppingCategory(e.target.value)}
              className="h-11 rounded-xl bg-[#1a0a2e] border border-white/15 px-3 text-sm text-white"
            >
              <option value="Crocantes & Doces">Crocantes &amp; Doces</option>
              <option value="Cremes & Leite">Cremes &amp; Leite</option>
              <option value="Frutas Frescas">Frutas Frescas</option>
            </select>
            <input
              type="number"
              step="0.01"
              value={newToppingPrice}
              onChange={(e) => setNewToppingPrice(e.target.value)}
              placeholder="Valor extra R$"
              className="h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
            />
            <Button type="submit" variant="accent" className="h-11 rounded-xl font-bold gap-2">
              {editingTopping ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {editingTopping ? "Salvar" : "Adicionar"}
            </Button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {toppings.map((t: LocalTopping) => (
              <div
                key={t.id}
                className="flex items-center justify-between p-3 rounded-xl bg-black/25 border border-white/10 gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">{t.name}</p>
                  <p className="text-xs text-white/50">
                    {t.category} • R$ {t.price.toFixed(2).replace(".", ",")}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditTopping(t)}
                    className="p-2 rounded-lg bg-white/10 text-white hover:bg-white/20"
                    title="Editar"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateTopping({ ...t, isAvailable: !t.isAvailable })}
                    className={`p-2 rounded-lg text-xs ${
                      t.isAvailable ? "bg-green-500/20 text-green-300" : "bg-white/10 text-white/50"
                    }`}
                    title={t.isAvailable ? "Ocultar" : "Mostrar"}
                  >
                    {t.isAvailable ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTopping(t.id)}
                    className="p-2 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30"
                    title="Excluir"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Mural do Instagram */}
        <section className="glass-card rounded-3xl p-6 border border-white/15 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] flex items-center justify-center text-white shrink-0">
              <Instagram className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-xl text-white">Mural do Instagram</h2>
              <p className="text-xs text-white/60">
                Edite os textos, @perfil e adicione vídeos MP4 ou fotos PNG/JPG no mural.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveInstagramSettings} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/70">Título da Seção</label>
              <input
                type="text"
                value={igTitle}
                onChange={(e) => setIgTitle(e.target.value)}
                className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/70">@ do Instagram</label>
              <input
                type="text"
                value={igHandle}
                onChange={(e) => setIgHandle(e.target.value)}
                className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/70">Subtítulo</label>
              <input
                type="text"
                value={igSubtitle}
                onChange={(e) => setIgSubtitle(e.target.value)}
                className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/70">Link do Perfil</label>
              <input
                type="text"
                value={igProfileUrl}
                onChange={(e) => setIgProfileUrl(e.target.value)}
                className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
              />
            </div>
            <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={igVisible}
                  onChange={(e) => setIgVisible(e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
                <span className="text-sm text-white">Exibir seção do Instagram no site</span>
              </label>
              <Button type="submit" variant="accent" className="rounded-xl gap-2">
                <CheckCircle2 className="w-4 h-4" /> Salvar Perfil Instagram
              </Button>
            </div>
          </form>

          {/* Adicionar ou editar post (Foto PNG/JPG ou Vídeo MP4) */}
          <form
            onSubmit={handleSaveInstagramPost}
            className="p-4 rounded-2xl bg-black/25 border border-white/10 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-sm text-white">
                {editingIgPost
                  ? "Editando Postagem do Mural"
                  : "Adicionar Postagem ao Mural (Foto PNG/JPG ou Vídeo MP4)"}
              </h3>
              {editingIgPost && (
                <button
                  type="button"
                  onClick={cancelEditIgPost}
                  className="text-xs text-white/60 hover:text-white"
                >
                  Cancelar
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{isUploadingIg ? "Enviando..." : "Enviar Foto (PNG/JPG) ou Vídeo (MP4)"}</span>
                  <input
                    type="file"
                    accept=".mp4,.png,.jpg,.jpeg,.webp,video/mp4,image/png,image/jpeg,image/webp"
                    onChange={handleIgMediaUpload}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={newPostMediaUrl}
                  onChange={(e) => setNewPostMediaUrl(e.target.value)}
                  placeholder="Ou cole a URL da foto/vídeo MP4..."
                  className="w-full h-10 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                />
              </div>

              <div className="space-y-2">
                <div className="flex gap-2">
                  <select
                    value={newPostMediaType}
                    onChange={(e) => setNewPostMediaType(e.target.value as "image" | "video")}
                    className="h-10 rounded-xl bg-[#1a0a2e] border border-white/15 px-3 text-sm text-white"
                  >
                    <option value="image">Foto (PNG/JPG)</option>
                    <option value="video">Vídeo (MP4)</option>
                  </select>
                  <input
                    type="text"
                    value={newPostUrl}
                    onChange={(e) => setNewPostUrl(e.target.value)}
                    placeholder="Link do post (opcional)"
                    className="flex-1 h-10 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                  />
                </div>
                <input
                  type="text"
                  value={newPostCaption}
                  onChange={(e) => setNewPostCaption(e.target.value)}
                  placeholder="Legenda da postagem (opcional)"
                  className="w-full h-10 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                />
              </div>
            </div>
            <Button type="submit" variant="accent" className="rounded-xl font-bold gap-2">
              {editingIgPost ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {editingIgPost ? "Salvar Alterações" : "Adicionar ao Mural"}
            </Button>
          </form>

          {/* Lista de posts no mural */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {instagramPosts.map((post: InstagramPost) => (
              <div
                key={post.id}
                className={`rounded-2xl overflow-hidden bg-black/30 border flex flex-col ${
                  post.isVisible ? "border-white/15" : "border-white/5 opacity-55"
                }`}
              >
                <div className="relative aspect-[4/5] bg-black/40">
                  {post.mediaType === "video" ? (
                    <>
                      <video
                        src={post.mediaUrl}
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center text-white">
                        <Play className="w-3 h-3 fill-white" />
                      </span>
                    </>
                  ) : (
                    <img
                      src={post.mediaUrl}
                      alt={post.caption || "Post"}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="p-2.5 flex items-center justify-between gap-2">
                  <p className="text-[11px] text-white/75 truncate">
                    {post.caption || (post.mediaType === "video" ? "Vídeo MP4" : "Foto")}
                  </p>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditIgPost(post)}
                      className="p-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20"
                      title="Editar"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateInstagramPost({ ...post, isVisible: !post.isVisible })}
                      className="p-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20"
                      title={post.isVisible ? "Ocultar" : "Mostrar"}
                    >
                      {post.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteInstagramPost(post.id)}
                      className="p-1.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30"
                      title="Excluir"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Logo e Rodapé */}
        <section className="glass-card rounded-3xl p-6 border border-white/15 space-y-6">
          <div>
            <h2 className="font-heading font-bold text-xl text-white">Logo e Rodapé do Site</h2>
            <p className="text-xs text-white/60">
              Edite a logo principal (topo e rodapé), textos, WhatsApp dos pedidos, Instagram e informações do rodapé.
            </p>
          </div>

          <form onSubmit={handleSaveFooterSettings} className="space-y-5">
            {/* Upload da Logo */}
            <div className="p-4 rounded-2xl bg-black/25 border border-white/10 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="h-16 px-4 py-2 rounded-2xl bg-white/95 flex items-center justify-center shrink-0">
                <img
                  src={ftLogoUrl || "/images/nucopo-logo.png"}
                  alt="Prévia da Logo"
                  className="h-full w-auto object-contain"
                />
              </div>
              <div className="flex-1 w-full space-y-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{isUploadingLogo ? "Enviando..." : "Trocar Logo (PNG / JPG)"}</span>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={ftLogoUrl}
                  onChange={(e) => setFtLogoUrl(e.target.value)}
                  placeholder="Ou cole a URL da logo..."
                  className="w-full h-10 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/70">Frase 1 (ex: Açaí de verdade.)</label>
                <input
                  type="text"
                  value={ftTagline}
                  onChange={(e) => setFtTagline(e.target.value)}
                  className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/70">Frase 2 / Slogan</label>
                <input
                  type="text"
                  value={ftSlogan}
                  onChange={(e) => setFtSlogan(e.target.value)}
                  className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/70">Nome no Copyright</label>
                <input
                  type="text"
                  value={ftCopyrightName}
                  onChange={(e) => setFtCopyrightName(e.target.value)}
                  className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/70">WhatsApp (Texto exibido)</label>
                <input
                  type="text"
                  value={ftWaDisplay}
                  onChange={(e) => setFtWaDisplay(e.target.value)}
                  placeholder="(67) 99281-4408"
                  className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/70">WhatsApp (Número p/ pedidos, ex: 5567992814408)</label>
                <input
                  type="text"
                  value={ftWaNumber}
                  onChange={(e) => setFtWaNumber(e.target.value)}
                  placeholder="5567992814408"
                  className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/70">Texto de Entrega</label>
                <input
                  type="text"
                  value={ftDeliveryNote}
                  onChange={(e) => setFtDeliveryNote(e.target.value)}
                  className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/70">@ do Instagram (Rodapé)</label>
                <input
                  type="text"
                  value={ftIgHandle}
                  onChange={(e) => setFtIgHandle(e.target.value)}
                  className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/70">Link do Instagram (Rodapé)</label>
                <input
                  type="text"
                  value={ftIgUrl}
                  onChange={(e) => setFtIgUrl(e.target.value)}
                  className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/70">Texto de Acompanhamentos Extras</label>
                <input
                  type="text"
                  value={ftExtraNote}
                  onChange={(e) => setFtExtraNote(e.target.value)}
                  className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                />
              </div>
              <div className="space-y-1.5 md:col-span-2 lg:col-span-3">
                <label className="text-xs font-semibold text-white/70">Versículo / Detalhe (opcional)</label>
                <input
                  type="text"
                  value={ftVerse}
                  onChange={(e) => setFtVerse(e.target.value)}
                  className="w-full h-11 rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
                />
              </div>
            </div>

            <Button type="submit" variant="accent" className="rounded-xl gap-2 font-bold">
              <CheckCircle2 className="w-4 h-4" /> Salvar Logo e Rodapé
            </Button>
          </form>
        </section>
      </div>
    </AppLayout>
  )
}
