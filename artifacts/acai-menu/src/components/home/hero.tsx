import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Link } from "wouter"
import { ArrowRight, Instagram, MessageCircle } from "lucide-react"
import { BRAND_INFO } from "@/data/nu-copo-menu"
import { useMenuStore } from "@/hooks/use-menu-store"

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "")
  if (clean.length !== 6) return [91, 24, 136]
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  if ([r, g, b].some(Number.isNaN)) return [91, 24, 136]
  return [r, g, b]
}

function buildHeroGradient(hex?: string): string {
  const [r, g, b] = hexToRgb(hex || "#5b1888")
  const mid = `rgb(${Math.round(r * 0.52)}, ${Math.round(g * 0.52)}, ${Math.round(b * 0.52)})`
  const dark = `rgb(${Math.round(r * 0.24)}, ${Math.round(g * 0.24)}, ${Math.round(b * 0.24)})`
  return `radial-gradient(circle at 55% 45%, rgb(${r}, ${g}, ${b}) 0%, ${mid} 52%, ${dark} 100%)`
}

const FLOATER_POSITIONS = [
  { className: "top-4 -left-3 sm:-left-10", blur: false },
  { className: "bottom-12 -left-3 sm:-left-12 opacity-85", blur: true },
  { className: "top-12 -right-3 sm:-right-10", blur: false },
]

export function Hero() {
  const { visibleProducts, heroSettings } = useMenuStore()
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (activeIndex >= visibleProducts.length && visibleProducts.length > 0) {
      setActiveIndex(0)
    }
  }, [activeIndex, visibleProducts.length])

  useEffect(() => {
    if (isPaused || visibleProducts.length <= 1) return
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % visibleProducts.length)
    }, 5500)
    return () => clearInterval(timer)
  }, [isPaused, visibleProducts.length])

  if (visibleProducts.length === 0) return null

  const current = visibleProducts[activeIndex] ?? visibleProducts[0]
  const watermark = (current.heroWatermark || current.name.split(" ")[0] || "AÇAÍ").toUpperCase()
  const shortLabel = current.heroShortLabel || current.name
  const bgStyle = buildHeroGradient(current.heroColor)
  const floaters = (current.heroFloaters || []).slice(0, 3).map((text, idx) => ({
    text,
    ...(FLOATER_POSITIONS[idx] ?? FLOATER_POSITIONS[0]),
  }))

  const priceText =
    current.sizes && current.sizes.length > 0
      ? current.sizes
          .map((s) => `${s.name} R$ ${s.price.toFixed(2).replace(".", ",")}`)
          .join(" • ")
      : `R$ ${current.basePrice.toFixed(2).replace(".", ",")}`

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden min-h-[auto] lg:min-h-[680px] flex items-center py-8 sm:py-14 lg:py-20 transition-all duration-700"
      style={{ background: bgStyle }}
    >
      {/* Watermark gigante atrás do copo no Desktop */}
      <div className="hidden lg:flex absolute inset-0 items-center justify-center pointer-events-none select-none overflow-hidden z-0">
        <AnimatePresence mode="wait">
          <motion.span
            key={watermark}
            initial={{ x: 140, opacity: 0 }}
            animate={{ x: 0, opacity: 0.12 }}
            exit={{ x: -140, opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="font-heading font-black text-[10.5rem] tracking-tighter text-white whitespace-nowrap leading-none"
          >
            {watermark}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-6 items-center">
          {/* Coluna Esquerda: Título, Descrição e Botão Pill */}
          <div className="lg:col-span-4 flex flex-col items-start text-left order-2 lg:order-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35 }}
                className="space-y-2.5 sm:space-y-4"
              >
                <h1 className="font-heading font-black text-3xl sm:text-5xl leading-[1.08] tracking-tight text-white drop-shadow-md">
                  {current.name}
                </h1>

                <p className="text-sm sm:text-lg text-white/85 leading-relaxed max-w-md">
                  {current.description}
                </p>

                <div className="inline-block px-4 py-1.5 rounded-full bg-black/25 border border-white/15 text-accent font-extrabold text-xs sm:text-sm">
                  {priceText}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-3 mt-5 sm:mt-7 w-full sm:w-auto">
              <Link href={`/produto/${current.id}`} className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-white text-[#1a0a2e] font-heading font-extrabold text-sm sm:text-base shadow-[0_10px_30px_rgba(0,0,0,0.3)] hover:scale-105 active:scale-95 transition-transform flex items-center justify-center gap-2 cursor-pointer min-h-[48px]">
                  <span>Pedir Agora</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </div>
          </div>

          {/* Centro: Copo Flutuante + Ingredientes + Watermark Mobile */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center order-1 lg:order-2 relative">
            {/* Watermark gigante exatamente atrás do copo no Mobile */}
            <div className="lg:hidden absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none select-none z-0">
              <AnimatePresence mode="wait">
                <motion.span
                  key={watermark}
                  initial={{ x: 60, opacity: 0 }}
                  animate={{ x: 0, opacity: 0.14 }}
                  exit={{ x: -60, opacity: 0 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  className="font-heading font-black text-[14vw] sm:text-[12vw] tracking-tighter text-white whitespace-nowrap leading-none"
                >
                  {watermark}
                </motion.span>
              </AnimatePresence>
            </div>

            <div className="relative w-56 h-64 sm:w-80 sm:h-96 flex items-center justify-center z-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, scale: 0.86, y: 24 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.88, y: -24 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  className="relative w-full h-full flex items-center justify-center"
                >
                  {/* Ingredientes flutuantes ao redor */}
                  {floaters.map((item, idx) => (
                    <motion.span
                      key={idx}
                      animate={{
                        y: [0, idx % 2 === 0 ? -10 : 10, 0],
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 3.5 + idx * 0.6,
                        ease: "easeInOut",
                      }}
                      className={`absolute z-20 select-none pointer-events-none px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-[11px] sm:text-xs font-bold tracking-wide shadow-xl ${item.className} ${
                        item.blur ? "blur-[0.5px]" : ""
                      }`}
                    >
                      {item.text}
                    </motion.span>
                  ))}

                  {/* Copo Principal */}
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="relative w-52 h-64 sm:w-72 sm:h-88 rounded-[2rem] sm:rounded-[2.25rem] overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.55)] border-2 border-white/20 bg-black/20 z-10"
                  >
                    <img
                      src={current.imageUrl}
                      alt={current.name}
                      className="w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 flex items-center justify-between text-white">
                      <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/15">
                        {shortLabel}
                      </span>
                    </div>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Seletor rápido dos copos em destaque no Mobile logo abaixo do copo */}
            <div className="lg:hidden w-full max-w-xs mt-5 z-10">
              <div className="grid grid-cols-2 gap-3">
                {visibleProducts.map((prod, idx) => {
                  const isActive = idx === activeIndex
                  return (
                    <button
                      key={prod.id}
                      onClick={() => {
                        setActiveIndex(idx)
                        setIsPaused(true)
                      }}
                      className={`group relative rounded-2xl overflow-hidden h-20 transition-all duration-300 cursor-pointer flex items-center gap-2.5 p-2 text-left ${
                        isActive
                          ? "bg-white/20 ring-2 ring-white shadow-[0_0_20px_rgba(255,255,255,0.28)]"
                          : "bg-black/25 opacity-75 hover:opacity-100 border border-white/15"
                      }`}
                      aria-label={`Selecionar ${prod.name}`}
                    >
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        className="w-12 h-14 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-extrabold text-white truncate">
                          {prod.heroShortLabel || prod.name}
                        </span>
                        <span className="text-[10px] text-accent font-bold truncate">
                          {prod.sizes?.length
                            ? `R$ ${prod.sizes[0].price.toFixed(2).replace(".", ",")}`
                            : `R$ ${prod.basePrice.toFixed(2).replace(".", ",")}`}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Coluna Direita: Slogan + Miniaturas Seletoras + Redes Sociais */}
          <div className="lg:col-span-4 flex flex-col justify-between items-start lg:items-end text-left lg:text-right order-3 space-y-6">
            <div className="space-y-2 max-w-xs">
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-white leading-tight">
                {heroSettings.rightTitle}
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                {heroSettings.rightSubtitle}
              </p>
            </div>

            {/* Cards Miniaturas Interativas (Desktop) */}
            <div className="hidden lg:block w-full lg:w-auto">
              <p className="text-xs font-bold uppercase tracking-widest text-white/60 mb-3">
                Escolha o seu copo
              </p>
              <div className="flex flex-wrap justify-end gap-3 max-w-sm lg:ml-auto">
                {visibleProducts.map((prod, idx) => {
                  const isActive = idx === activeIndex
                  return (
                    <button
                      key={prod.id}
                      onClick={() => {
                        setActiveIndex(idx)
                        setIsPaused(true)
                      }}
                      className={`group relative rounded-2xl overflow-hidden aspect-[3/4] w-24 transition-all duration-300 cursor-pointer ${
                        isActive
                          ? "ring-2 ring-white scale-105 shadow-[0_0_25px_rgba(255,255,255,0.35)]"
                          : "opacity-65 hover:opacity-100 border border-white/15"
                      }`}
                      aria-label={`Selecionar ${prod.name}`}
                    >
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <span className="absolute bottom-2 left-1.5 right-1.5 text-xs font-bold text-white text-center truncate">
                        {prod.heroShortLabel || prod.name}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Ícones Sociais */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href={BRAND_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center gap-2 text-xs font-semibold text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
                <span>{BRAND_INFO.instagramHandle}</span>
              </a>
              <a
                href={BRAND_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 w-10 rounded-full bg-white/10 hover:bg-[#25D366] border border-white/15 flex items-center justify-center text-white transition-colors"
                aria-label="WhatsApp NU Copo Açaí"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
