import { useMenuStore } from "@/hooks/use-menu-store"
import { ProductCard } from "@/components/product-card"

export function FeaturedSection() {
  const { visibleProducts, heroSettings } = useMenuStore();

  if (!visibleProducts || visibleProducts.length === 0) return null;

  return (
    <section className="py-14 sm:py-20 relative">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div>
            <h2 className="font-heading font-black text-2xl sm:text-3xl md:text-4xl text-white">
              {heroSettings.featuredTitle}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {visibleProducts.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      </div>
    </section>
  )
}
