import { AppLayout } from "@/components/layout/app-layout"
import { Hero } from "@/components/home/hero"
import { FeaturedSection } from "@/components/home/featured-section"
import { ShieldCheck, Truck, Clock, Heart } from "lucide-react"

function Features() {
  const features = [
    {
      icon: <Heart className="h-8 w-8 text-primary" />,
      title: "Qualidade Premium",
      description: "Açaí puro e cremoso, batido na hora com ingredientes frescos."
    },
    {
      icon: <Truck className="h-8 w-8 text-accent" />,
      title: "Entrega Rápida",
      description: "Seu açaí chega na temperatura perfeita, sem derreter."
    },
    {
      icon: <ShieldCheck className="h-8 w-8 text-primary" />,
      title: "Embalagem Segura",
      description: "Embalagens térmicas que garantem a textura ideal."
    },
    {
      icon: <Clock className="h-8 w-8 text-accent" />,
      title: "Aberto Todos os Dias",
      description: "Para matar sua vontade de açaí em qualquer dia da semana."
    }
  ]

  return (
    <section className="py-16 bg-black/20 border-y border-white/5">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, i) => (
            <div key={i} className="flex flex-col items-center text-center p-6 glass-card rounded-2xl hover:-translate-y-2 transition-transform duration-300">
              <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mb-6">
                {feature.icon}
              </div>
              <h3 className="font-heading font-bold text-lg text-white mb-2">{feature.title}</h3>
              <p className="text-sm text-white/60">{feature.description}</p>
            </div>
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
      <Features />
      <FeaturedSection />
    </AppLayout>
  )
}
