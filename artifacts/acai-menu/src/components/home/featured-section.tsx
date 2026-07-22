import { useListFeaturedProducts } from "@workspace/api-client-react"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { Link } from "wouter"
import { ArrowRight, Flame } from "lucide-react"

export function FeaturedSection() {
  const { data: featuredProducts, isLoading } = useListFeaturedProducts();

  if (isLoading) {
    return (
      <section className="py-20 bg-background/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between mb-12">
            <div className="h-10 w-64 bg-white/10 animate-pulse rounded-lg"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-[400px] bg-white/5 animate-pulse rounded-2xl"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!featuredProducts || featuredProducts.length === 0) return null;

  return (
    <section className="py-20 relative">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-primary font-bold mb-2 uppercase tracking-widest text-sm">
              <Flame className="h-4 w-4" /> Destaques
            </div>
            <h2 className="font-heading font-black text-3xl md:text-4xl text-white">
              MAIS PEDIDOS
            </h2>
          </div>
          <Link href="/cardapio">
            <Button variant="ghost" className="text-white hover:bg-white/5 gap-2 group">
              Ver todo o cardápio
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.slice(0, 4).map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      </div>
    </section>
  )
}
