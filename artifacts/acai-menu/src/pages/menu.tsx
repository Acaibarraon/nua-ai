import { useState } from "react"
import { AppLayout } from "@/components/layout/app-layout"
import { NU_CATEGORIES, NU_PRODUCTS, NU_TOPPINGS, BRAND_INFO } from "@/data/nu-copo-menu"
import { ProductCard } from "@/components/product-card"
import * as Tabs from "@radix-ui/react-tabs"
import { motion } from "framer-motion"
import { Search, IceCream, CupSoda, Gift, Sparkles } from "lucide-react"

export default function MenuPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const sortedCategories = [...NU_CATEGORIES].sort((a, b) => a.displayOrder - b.displayOrder)

  const filteredProducts = NU_PRODUCTS.filter((p) => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return true
    return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
  })

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="font-heading font-black text-4xl md:text-5xl text-white mb-4">
              CARDÁPIO <span className="text-gradient">{BRAND_INFO.name.toUpperCase()}</span>
            </h1>
            <p className="text-white/70 max-w-xl">
              {BRAND_INFO.tagline} — {BRAND_INFO.slogan}. Escolha seu copo tradicional ou experimente a novidade Açaí Trufado!
            </p>
          </div>
          
          <div className="relative w-full md:w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar copo ou sabor..." 
              className="w-full h-12 bg-white/5 border border-white/10 rounded-full pl-12 pr-4 text-base text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-white/40"
            />
          </div>
        </div>

        {/* Acompanhamentos disponíveis em destaque */}
        <div className="glass-card rounded-2xl p-5 mb-10 border border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-accent font-bold text-sm uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              Acompanhamentos Disponíveis
            </div>
            <span className="text-xs font-semibold text-white/70 bg-white/10 px-3 py-1 rounded-full">
              Adicional extra: R$ 2,00 cada
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {NU_TOPPINGS.map((t) => (
              <span
                key={t.id}
                className="text-xs md:text-sm font-medium text-white/90 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full"
              >
                {t.name}
              </span>
            ))}
          </div>
        </div>

        <Tabs.Root defaultValue={sortedCategories[0].id.toString()} className="w-full">
          <Tabs.List className="flex overflow-x-auto hide-scrollbar gap-2 mb-10 pb-4">
            {sortedCategories.map(cat => (
              <Tabs.Trigger
                key={cat.id}
                value={cat.id.toString()}
                className="px-6 py-3 rounded-full whitespace-nowrap text-sm font-bold flex items-center transition-all data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-[0_0_15px_rgba(199,21,133,0.4)] data-[state=inactive]:bg-white/5 data-[state=inactive]:text-white/60 data-[state=inactive]:hover:bg-white/10"
              >
                <span className="mr-2">
                  {cat.icon === 'IceCream' && <IceCream className="w-4 h-4" />}
                  {cat.icon === 'CupSoda' && <CupSoda className="w-4 h-4" />}
                  {cat.icon === 'Gift' && <Gift className="w-4 h-4" />}
                </span>
                {cat.name}
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          {sortedCategories.map(cat => {
            const catProducts = filteredProducts.filter(p => p.categoryId === cat.id);
            
            return (
              <Tabs.Content key={cat.id} value={cat.id.toString()} className="focus:outline-none outline-none">
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {cat.description && (
                    <p className="text-white/70 mb-8 text-lg">{cat.description}</p>
                  )}
                  
                  {catProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {catProducts.map((prod, idx) => (
                        <ProductCard key={prod.id} product={prod} index={idx} />
                      ))}
                    </div>
                  ) : (
                    <div className="py-20 text-center glass-card rounded-3xl flex flex-col items-center justify-center">
                      <Search className="w-12 h-12 text-white/30 mb-4" />
                      <h3 className="text-xl font-bold text-white mb-2">Nenhum produto encontrado</h3>
                      <p className="text-white/50">Tente buscar outro termo ou limpe a pesquisa.</p>
                    </div>
                  )}
                </motion.div>
              </Tabs.Content>
            )
          })}
        </Tabs.Root>
      </div>
      
      <style dangerouslySetInnerHTML={{__html:`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </AppLayout>
  )
}
