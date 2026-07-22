import { motion } from "framer-motion"
import { Link } from "wouter"
import { Button } from "@/components/ui/button"
import { ArrowRight, Star } from "lucide-react"

export function Hero() {
  return (
    <section className="relative overflow-hidden py-20 lg:py-32">
      {/* Background decorations */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/30 rounded-full blur-[100px] -z-10 mix-blend-screen" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-[100px] -z-10 mix-blend-screen" />
      
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-start text-left"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-6 backdrop-blur-md">
              <Star className="h-4 w-4 text-accent fill-accent" />
              <span className="text-sm font-semibold text-white/90">O Açaí Mais Pedido da Região</span>
            </div>
            
            <h1 className="font-heading font-black text-5xl sm:text-6xl md:text-7xl leading-[1.1] mb-6 tracking-tight text-white drop-shadow-lg">
              JÁ TOMOU SEU <br/>
              <span className="text-gradient">AÇAÍ HOJE?</span>
            </h1>
            
            <p className="text-lg md:text-xl text-white/80 mb-8 max-w-lg leading-relaxed">
              Monte do seu jeito ou escolha um dos nossos combos explosivos. 
              Sabor premium, frutas frescas e entrega super rápida.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Link href="/cardapio">
                <Button variant="accent" size="lg" className="w-full sm:w-auto gap-2 group h-14 text-lg">
                  Fazer Pedido Agora
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/cardapio">
                <Button variant="outline" size="lg" className="w-full sm:w-auto text-white border-white/20 hover:bg-white/10 h-14 text-lg">
                  Ver Cardápio
                </Button>
              </Link>
            </div>
            
            <div className="mt-10 flex items-center gap-4 text-sm text-white/60 font-medium">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-background bg-secondary flex items-center justify-center overflow-hidden">
                    {/* Placeholder for avatars, using a nice gradient instead */}
                    <div className="w-full h-full bg-gradient-to-br from-primary to-accent opacity-70" />
                  </div>
                ))}
              </div>
              <p>+5000 clientes satisfeitos<br/>na última semana</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative h-[400px] sm:h-[500px] lg:h-[600px] flex items-center justify-center"
          >
            {/* The main hero image. We use the generated classic bowl */}
            <div className="relative w-full h-full max-w-md mx-auto">
              <motion.div 
                animate={{ y: [0, -15, 0] }} 
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="absolute inset-0 z-10 drop-shadow-2xl"
              >
                <img 
                  src="/attached_assets/generated_images/product-bowl-classic.jpg" 
                  alt="Açaí Bowl" 
                  className="w-full h-full object-contain object-center scale-110"
                  onError={(e) => {
                    // Fallback to a stylised placeholder if image generation is pending
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement!.classList.add('bg-gradient-to-br', 'from-primary', 'to-secondary', 'rounded-full', 'shadow-2xl', 'shadow-primary/50');
                  }}
                />
              </motion.div>
              
              {/* Floating badges */}
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
                className="absolute top-20 -left-8 md:-left-16 z-20 glass-card px-4 py-2 rounded-2xl flex items-center gap-3"
              >
                <span className="text-2xl">🍓</span>
                <div className="flex flex-col">
                  <span className="text-xs text-white/60 font-bold uppercase tracking-wider">Frescor</span>
                  <span className="text-sm font-bold text-white">Frutas do Dia</span>
                </div>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1 }}
                className="absolute bottom-32 -right-4 md:-right-12 z-20 glass-card px-4 py-2 rounded-2xl flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                  <Star className="h-4 w-4 text-background fill-background" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-white/60 font-bold uppercase tracking-wider">Qualidade</span>
                  <span className="text-sm font-bold text-white">Premium</span>
                </div>
              </motion.div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
