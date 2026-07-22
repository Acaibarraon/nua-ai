import { AppLayout } from "@/components/layout/app-layout"
import { useListCategories, useListProducts } from "@workspace/api-client-react"
import { ProductCard } from "@/components/product-card"
import * as Tabs from "@radix-ui/react-tabs"
import { motion } from "framer-motion"
import { Search } from "lucide-react"

export default function MenuPage() {
  const { data: categories, isLoading: catsLoading } = useListCategories()
  const { data: products, isLoading: prodsLoading } = useListProducts()

  if (catsLoading || prodsLoading) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-12">
          <div className="h-12 w-48 bg-white/10 animate-pulse rounded-lg mb-8"></div>
          <div className="flex gap-4 mb-8">
             {[1,2,3,4].map(i => <div key={i} className="h-10 w-24 bg-white/10 animate-pulse rounded-full"></div>)}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-[400px] bg-white/5 animate-pulse rounded-2xl"></div>
            ))}
          </div>
        </div>
      </AppLayout>
    )
  }

  // Ensure categories are sorted by displayOrder
  const sortedCategories = categories ? [...categories].sort((a, b) => a.displayOrder - b.displayOrder) : []

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="font-heading font-black text-4xl md:text-5xl text-white mb-4">
              NOSSO <span className="text-gradient">CARDÁPIO</span>
            </h1>
            <p className="text-white/60 max-w-xl">
              Escolha entre nossos deliciosos bowls, monte do seu jeito com dezenas de acompanhamentos ou aproveite nossos combos.
            </p>
          </div>
          
          <div className="relative w-full md:w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
            <input 
              type="text" 
              placeholder="Buscar..." 
              className="w-full h-12 bg-white/5 border border-white/10 rounded-full pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-white/40"
            />
          </div>
        </div>

        {sortedCategories.length > 0 && products && (
          <Tabs.Root defaultValue={sortedCategories[0].id.toString()} className="w-full">
            <Tabs.List className="flex overflow-x-auto hide-scrollbar gap-2 mb-10 pb-4">
              {sortedCategories.map(cat => (
                <Tabs.Trigger
                  key={cat.id}
                  value={cat.id.toString()}
                  className="px-6 py-3 rounded-full whitespace-nowrap text-sm font-bold transition-all data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-[0_0_15px_rgba(199,21,133,0.4)] data-[state=inactive]:bg-white/5 data-[state=inactive]:text-white/60 data-[state=inactive]:hover:bg-white/10"
                >
                  <span className="mr-2">{cat.icon}</span> {cat.name}
                </Tabs.Trigger>
              ))}
            </Tabs.List>

            {sortedCategories.map(cat => {
              const catProducts = products.filter(p => p.categoryId === cat.id);
              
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
                        <div className="text-6xl mb-4 opacity-50">🍃</div>
                        <h3 className="text-xl font-bold text-white mb-2">Nenhum produto</h3>
                        <p className="text-white/50">Em breve novidades nesta categoria.</p>
                      </div>
                    )}
                  </motion.div>
                </Tabs.Content>
              )
            })}
          </Tabs.Root>
        )}
      </div>
      
      <style dangerouslySetInnerHTML={{__html:`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </AppLayout>
  )
}
