import { AppLayout } from "@/components/layout/app-layout"
import { Hero } from "@/components/home/hero"
import { FeaturedSection } from "@/components/home/featured-section"
import { InstagramSection } from "@/components/home/instagram-section"
import { motion } from "framer-motion"

function Icon3DHeart() {
  return (
    <svg viewBox="0 0 48 48" className="w-9 h-9 drop-shadow-[0_6px_10px_rgba(236,72,153,0.45)]" aria-hidden="true">
      <defs>
        <radialGradient id="heart3d" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fbcfe8" />
          <stop offset="45%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#831843" />
        </radialGradient>
      </defs>
      <path
        d="M24 41s-14-8.6-14-19.2C10 15.6 14.8 11 20.3 11c2.7 0 5.1 1.3 6.7 3.3C28.6 12.3 31 11 33.7 11 39.2 11 44 15.6 44 21.8 44 32.4 30 41 24 41z"
        transform="translate(-3 0)"
        fill="url(#heart3d)"
      />
      <ellipse cx="17" cy="17" rx="3.2" ry="1.8" transform="rotate(-28 17 17)" fill="#ffffff" opacity="0.55" />
    </svg>
  )
}

function Icon3DMoto() {
  return (
    <svg viewBox="0 0 48 48" className="w-9 h-9 drop-shadow-[0_6px_10px_rgba(250,204,21,0.4)]" aria-hidden="true">
      <defs>
        <linearGradient id="motoBox" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="motoBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e9d5ff" />
          <stop offset="50%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#581c87" />
        </linearGradient>
      </defs>
      {/* Linhas de velocidade */}
      <line x1="3" y1="18" x2="9" y2="18" stroke="#fde047" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <line x1="2" y1="23" x2="7" y2="23" stroke="#fde047" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      {/* Baú de entrega */}
      <rect x="8" y="13" width="12" height="10" rx="2.5" fill="url(#motoBox)" />
      <rect x="10" y="15" width="7" height="1.8" rx="0.9" fill="#ffffff" opacity="0.5" />
      {/* Corpo da motinha */}
      <path
        d="M11 26h14l4-8h4.5c1.5 0 2.5 1.2 2.2 2.7l-1.5 7.3H39c1.2 0 2 .9 2 2v1H10v-3c0-1.1.9-2 2-2z"
        fill="url(#motoBody)"
      />
      {/* Guidão e farol */}
      <path d="M31 14h4.5" stroke="#fde047" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="38" cy="21" r="2.2" fill="#fef08a" />
      {/* Rodas */}
      <circle cx="14" cy="33" r="5" fill="#1f1135" stroke="#fde047" strokeWidth="2.2" />
      <circle cx="14" cy="33" r="1.6" fill="#fde047" />
      <circle cx="36" cy="33" r="5" fill="#1f1135" stroke="#fde047" strokeWidth="2.2" />
      <circle cx="36" cy="33" r="1.6" fill="#fde047" />
    </svg>
  )
}

function Icon3DShield() {
  return (
    <svg viewBox="0 0 48 48" className="w-9 h-9 drop-shadow-[0_6px_10px_rgba(168,85,247,0.45)]" aria-hidden="true">
      <defs>
        <linearGradient id="shield3d" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f5d0fe" />
          <stop offset="45%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#4c1d95" />
        </linearGradient>
      </defs>
      <path
        d="M24 6L9 12.5v11.2c0 9.6 6.4 17.5 15 20.3 8.6-2.8 15-10.7 15-20.3V12.5L24 6z"
        fill="url(#shield3d)"
      />
      <path
        d="M17.5 24.5l4.3 4.3 8.7-9.3"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M13 14.5L24 9.8" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
    </svg>
  )
}

function Icon3DClock() {
  return (
    <svg viewBox="0 0 48 48" className="w-9 h-9 drop-shadow-[0_6px_10px_rgba(251,191,36,0.4)]" aria-hidden="true">
      <defs>
        <radialGradient id="clock3d" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#a16207" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="17" fill="url(#clock3d)" />
      <circle cx="24" cy="24" r="12.5" fill="#2a0d47" opacity="0.9" />
      <path
        d="M24 16v8.5l5.5 3.2"
        fill="none"
        stroke="#fde047"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse cx="18" cy="13" rx="4" ry="1.6" transform="rotate(-30 18 13)" fill="#ffffff" opacity="0.55" />
    </svg>
  )
}

function Features() {
  const features = [
    {
      icon: <Icon3DHeart />,
      title: "Qualidade Premium",
      description: "Açaí de verdade e cremoso",
    },
    {
      icon: <Icon3DMoto />,
      title: "Entrega Rápida",
      description: "Chega geladinho até você",
    },
    {
      icon: <Icon3DShield />,
      title: "Embalagem Segura",
      description: "Textura ideal preservada",
    },
    {
      icon: <Icon3DClock />,
      title: "Aberto Todos os Dias",
      description: "Pedidos todos os dias",
    },
  ]

  return (
    <section className="py-6 sm:py-8 border-t border-white/5 bg-black/15">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
              className="flex items-center gap-3 p-3 sm:p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-white/20 transition-colors"
            >
              <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                {feature.icon}
              </div>
              <div className="min-w-0">
                <h3 className="font-heading font-bold text-xs sm:text-sm text-white truncate">
                  {feature.title}
                </h3>
                <p className="text-[11px] sm:text-xs text-white/55 truncate">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <AppLayout>
      <Hero />
      <FeaturedSection />
      <InstagramSection />
      <Features />
    </AppLayout>
  )
}
