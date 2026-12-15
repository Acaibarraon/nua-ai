import { motion } from "framer-motion"
import { Product } from "@workspace/api-client-react"
import { LocalProduct } from "@/data/nu-copo-menu"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { Link } from "wouter"

interface ProductCardProps {
  product: Product | LocalProduct;
  index: number;
}

export function ProductCard({ product, index }: ProductCardProps) {
  // Try to use a relevant generated image based on product name if imageUrl is not present
  // In a real app we'd map this more robustly, here we map some names to our generated assets
  let imageSrc = product.imageUrl;
  if (!imageSrc) {
    const n = product.name.toLowerCase();
    if (n.includes('chocolate') || n.includes('nutella')) imageSrc = '/images/product-bowl-chocolate.jpg';
    else if (n.includes('tropical') || n.includes('verão')) imageSrc = '/images/product-bowl-tropical.jpg';
    else if (n.includes('combo')) imageSrc = '/images/product-combo-1.jpg';
    else if (n.includes('smoothie') || n.includes('copo')) imageSrc = '/images/product-smoothie.jpg';
    else imageSrc = '/images/product-bowl-classic.jpg';
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="glass-card rounded-2xl overflow-hidden group flex flex-col h-full hover:border-primary/50 transition-colors"
    >
      <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-black/20 p-3 sm:p-5">
        {product.badge && (
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 bg-accent text-accent-foreground text-[10px] sm:text-xs font-black px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full uppercase tracking-wider shadow-lg">
            {product.badge}
          </div>
        )}
        <img 
          src={imageSrc} 
          alt={product.name}
          className="w-full h-full object-cover rounded-xl transform group-hover:scale-105 transition-transform duration-500 drop-shadow-xl"
          onError={(e) => {
             // Fallback for missing images
             e.currentTarget.src = "https://placehold.co/400x400/2D0A4E/ffffff?text=" + encodeURIComponent(product.name);
          }}
        />
      </div>
      
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <h3 className="font-heading font-bold text-base sm:text-lg text-white mb-1.5 sm:mb-2 line-clamp-2">
          {product.name}
        </h3>
        <p className="text-xs sm:text-sm text-white/60 line-clamp-2 mb-3 sm:mb-4 flex-1">
          {product.description}
        </p>
        
        <div className="flex items-end justify-between gap-3 mt-auto pt-3 sm:pt-4 border-t border-white/10">
          <div className="flex flex-col gap-1">
            {product.sizes && product.sizes.length > 0 ? (
              product.sizes.map((size, idx) => (
                <div key={idx} className="flex items-baseline gap-1.5 text-xs sm:text-sm">
                  <span className="text-white/70 font-semibold">
                    {'name' in size ? size.name : size.label}:
                  </span>
                  <span className="font-bold text-accent">
                    R$ {size.price.toFixed(2).replace('.', ',')}
                  </span>
                </div>
              ))
            ) : (
              <>
                <span className="text-[11px] sm:text-xs text-white/50 font-medium">A partir de</span>
                <span className="text-base sm:text-lg font-bold text-accent">
                  R$ {product.basePrice.toFixed(2).replace('.', ',')}
                </span>
              </>
            )}
          </div>
          
          <Link href={`/produto/${product.id}`}>
            <Button className="rounded-full h-11 px-4 shadow-lg hover:shadow-primary/50 gap-1.5 text-xs font-bold shrink-0">
              <Plus className="h-4 w-4" />
              <span>Montar</span>
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
