import { motion } from "framer-motion"
import { Product } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { Link } from "wouter"

interface ProductCardProps {
  product: Product;
  index: number;
}

export function ProductCard({ product, index }: ProductCardProps) {
  // Try to use a relevant generated image based on product name if imageUrl is not present
  // In a real app we'd map this more robustly, here we map some names to our generated assets
  let imageSrc = product.imageUrl;
  if (!imageSrc) {
    const n = product.name.toLowerCase();
    if (n.includes('chocolate') || n.includes('nutella')) imageSrc = '/attached_assets/generated_images/product-bowl-chocolate.jpg';
    else if (n.includes('tropical') || n.includes('verão')) imageSrc = '/attached_assets/generated_images/product-bowl-tropical.jpg';
    else if (n.includes('combo')) imageSrc = '/attached_assets/generated_images/product-combo-1.jpg';
    else if (n.includes('smoothie') || n.includes('copo')) imageSrc = '/attached_assets/generated_images/product-smoothie.jpg';
    else imageSrc = '/attached_assets/generated_images/product-bowl-classic.jpg';
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="glass-card rounded-2xl overflow-hidden group flex flex-col h-full hover:border-primary/50 transition-colors"
    >
      <div className="relative aspect-square overflow-hidden bg-black/20 p-6">
        {product.badge && (
          <div className="absolute top-4 left-4 z-10 bg-accent text-accent-foreground text-xs font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
            {product.badge}
          </div>
        )}
        <img 
          src={imageSrc} 
          alt={product.name}
          className="w-full h-full object-contain transform group-hover:scale-110 transition-transform duration-500 drop-shadow-xl"
          onError={(e) => {
             // Fallback for missing images
             e.currentTarget.src = "https://placehold.co/400x400/2D0A4E/ffffff?text=" + encodeURIComponent(product.name);
          }}
        />
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-heading font-bold text-lg text-white mb-2 line-clamp-2">
          {product.name}
        </h3>
        <p className="text-sm text-white/60 line-clamp-2 mb-4 flex-1">
          {product.description}
        </p>
        
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10">
          <div className="flex flex-col">
            <span className="text-xs text-white/50 font-medium">A partir de</span>
            <span className="text-lg font-bold text-accent">
              R$ {product.basePrice.toFixed(2).replace('.', ',')}
            </span>
          </div>
          
          <Link href={`/produto/${product.id}`}>
            <Button size="icon" className="rounded-full shadow-lg hover:shadow-primary/50">
              <Plus className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
