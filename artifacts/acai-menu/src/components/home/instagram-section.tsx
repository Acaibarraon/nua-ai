import { motion } from "framer-motion"
import { ExternalLink, Instagram, Play } from "lucide-react"
import { useMenuStore } from "@/hooks/use-menu-store"

export function InstagramSection() {
  const { instagramSettings, visibleInstagramPosts } = useMenuStore()

  if (!instagramSettings.isVisible) return null

  return (
    <section className="py-10 sm:py-16 relative">
      <div className="container mx-auto px-4 md:px-6">
        <div className="max-w-4xl mx-auto glass-card rounded-3xl p-4 sm:p-8 border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
          {/* Cabeçalho estilo perfil do Instagram */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 sm:pb-6 mb-5 sm:mb-6 border-b border-white/10">
            <div className="flex items-center gap-3.5 sm:gap-4">
              {/* Moldura gradiente estilo Story do Instagram (clicável para o perfil) */}
              <a
                href={instagramSettings.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-[2.5px] rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#962fbf] shrink-0 hover:scale-105 transition-transform"
                aria-label={`Abrir ${instagramSettings.handle} no Instagram`}
              >
                <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-full bg-[#1a0a2e] overflow-hidden">
                  <img
                    src="/images/ig-avatar.png"
                    alt={instagramSettings.handle}
                    className="w-full h-full object-cover"
                  />
                </div>
              </a>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-heading font-extrabold text-sm sm:text-base text-white">
                    {instagramSettings.handle}
                  </span>
                </div>
                <h2 className="font-heading font-black text-lg sm:text-2xl text-white leading-tight mt-0.5">
                  {instagramSettings.title}
                </h2>
                <p className="text-xs sm:text-sm text-white/65 mt-0.5 line-clamp-2">
                  {instagramSettings.subtitle}
                </p>
              </div>
            </div>

            <a
              href={instagramSettings.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white font-heading font-bold text-sm shadow-lg hover:scale-[1.03] active:scale-95 transition-transform min-h-[44px]"
            >
              <Instagram className="w-4 h-4" />
              <span>Seguir no Instagram</span>
            </a>
          </div>

          {/* Mural estilo Grid do Instagram */}
          {visibleInstagramPosts.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
              {visibleInstagramPosts.map((post, idx) => (
                <motion.a
                  key={post.id}
                  href={post.postUrl || instagramSettings.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-black/40 border border-white/15 shadow-md"
                >
                  {post.mediaType === "video" ? (
                    <>
                      <video
                        src={post.mediaUrl}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-white">
                        <Play className="w-3.5 h-3.5 fill-white" />
                      </div>
                    </>
                  ) : (
                    <img
                      src={post.mediaUrl}
                      alt={post.caption || "Post NuCopo Açaí"}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}

                  {/* Gradiente e legenda estilo mural */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2.5 sm:p-3.5">
                    {post.caption && (
                      <p className="text-[11px] sm:text-xs text-white font-medium line-clamp-2 leading-snug">
                        {post.caption}
                      </p>
                    )}
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-accent mt-1">
                      Ver no Instagram <ExternalLink className="w-2.5 h-2.5" />
                    </span>
                  </div>
                </motion.a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
