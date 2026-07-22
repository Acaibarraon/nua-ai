import { useState, useMemo } from "react"
import { useLocation, useParams } from "wouter"
import { AppLayout } from "@/components/layout/app-layout"
import { useGetProduct, useListToppings, Topping } from "@workspace/api-client-react"
import { useCart } from "@/hooks/use-cart"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Check, Minus, Plus, ShoppingBag } from "lucide-react"
import { Link } from "wouter"
import { motion } from "framer-motion"

export default function ProductPage() {
  const { id } = useParams()
  const [, setLocation] = useLocation()
  const { addToCart } = useCart()
  
  const { data: product, isLoading: isProdLoading } = useGetProduct(Number(id), { 
    query: { enabled: !!id, queryKey: ['product', id] } 
  })
  
  const { data: toppings, isLoading: isToppingsLoading } = useListToppings()

  // Selection state
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [selectedToppings, setSelectedToppings] = useState<Record<number, boolean>>({})
  const [notes, setNotes] = useState("")

  const toggleTopping = (toppingId: number, groupType: string, maxFree: number) => {
    setSelectedToppings(prev => {
      const next = { ...prev }
      if (next[toppingId]) {
        delete next[toppingId]
      } else {
        next[toppingId] = true
      }
      return next
    })
  }

  const selectedSize = product?.sizes[selectedSizeIdx]
  
  // Calculate price
  const totalPrice = useMemo(() => {
    if (!product || !selectedSize || !toppings) return 0
    
    let base = selectedSize.price * quantity
    
    // Group selected toppings to calculate free vs paid
    if (product.toppingGroups) {
      // In a more complex app, we'd handle maxFree logic per group or globally here
      // For simplicity in this demo, let's assume all selected extra toppings cost their price
      // unless maxFreeToppings is set globally.
      
      let selectedIds = Object.keys(selectedToppings).map(Number)
      
      let toppingsCost = 0;
      let freeCount = 0;
      const maxFree = product.maxFreeToppings || 0;
      
      // Sort selected toppings by price descending so highest price becomes free first (customer benefit)
      const selectedToppingDetails = selectedIds
        .map(id => toppings.find(t => t.id === id))
        .filter((t): t is Topping => t !== undefined)
        .sort((a, b) => b.price - a.price);

      selectedToppingDetails.forEach(t => {
        if (freeCount < maxFree) {
          freeCount++;
        } else {
          toppingsCost += t.price;
        }
      });
      
      return base + (toppingsCost * quantity);
    }
    
    return base;
  }, [product, selectedSize, quantity, selectedToppings, toppings])

  const handleAddToCart = () => {
    if (!product || !selectedSize || !toppings) return
    
    const selectedIds = Object.keys(selectedToppings).map(Number)
    const toppingsList = selectedIds
      .map(tid => {
        const t = toppings.find(top => top.id === tid)
        return t ? { toppingId: t.id, name: t.name, price: t.price } : null
      })
      .filter((t): t is NonNullable<typeof t> => t !== null)

    addToCart({
      productId: product.id,
      productName: product.name,
      sizeLabel: selectedSize.label,
      quantity,
      unitPrice: selectedSize.price,
      total: totalPrice,
      toppings: toppingsList,
      imageUrl: product.imageUrl,
      notes: notes.trim() ? notes : undefined
    })
    
    setLocation("/carrinho")
  }

  if (isProdLoading || isToppingsLoading) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="h-96 bg-white/5 animate-pulse rounded-2xl mb-8"></div>
        </div>
      </AppLayout>
    )
  }

  if (!product) return null

  // Group toppings
  const toppingsByType = toppings?.reduce((acc, t) => {
    if (!acc[t.type]) acc[t.type] = [];
    acc[t.type].push(t);
    return acc;
  }, {} as Record<string, Topping[]>) || {};

  // Image resolution logic matching ProductCard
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
    <AppLayout>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <Link href="/cardapio" className="inline-flex items-center text-white/60 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" /> Voltar ao cardápio
        </Link>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Image & Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-card p-8 rounded-3xl aspect-square flex items-center justify-center relative overflow-hidden bg-black/20">
              <motion.img 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                src={imageSrc} 
                alt={product.name}
                className="w-full h-full object-contain drop-shadow-2xl z-10 relative"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent"></div>
            </div>
            
            <div>
              <h1 className="font-heading font-black text-3xl text-white mb-2">{product.name}</h1>
              <p className="text-white/70 text-lg leading-relaxed">{product.description}</p>
            </div>
          </div>
          
          {/* Right Column: Customization */}
          <div className="lg:col-span-7">
            <div className="glass-card rounded-3xl p-6 md:p-8 space-y-10">
              
              {/* Step 1: Size */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <h3 className="font-heading font-bold text-xl text-white">1. Escolha o Tamanho</h3>
                  <span className="text-xs font-bold text-primary uppercase tracking-wider bg-primary/10 px-2 py-1 rounded">Obrigatório</span>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {product.sizes.map((size, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedSizeIdx(idx)}
                      className={`relative flex flex-col items-center p-4 rounded-2xl border-2 transition-all ${
                        selectedSizeIdx === idx 
                          ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(199,21,133,0.3)]" 
                          : "border-white/10 hover:border-white/30 bg-white/5"
                      }`}
                    >
                      {selectedSizeIdx === idx && (
                        <div className="absolute -top-3 -right-3 h-6 w-6 rounded-full bg-primary flex items-center justify-center text-white">
                          <Check className="h-4 w-4" />
                        </div>
                      )}
                      <span className="font-heading font-black text-2xl text-white mb-1">{size.label}</span>
                      <span className="text-xs text-white/50 mb-2">{size.ml}ml</span>
                      <span className="text-accent font-bold mt-auto">R$ {size.price.toFixed(2).replace('.', ',')}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Toppings */}
              {product.toppingGroups && product.toppingGroups.length > 0 && (
                <div className="space-y-8">
                  <div className="border-b border-white/10 pb-2">
                    <h3 className="font-heading font-bold text-xl text-white">2. Adicionais</h3>
                    {product.maxFreeToppings && product.maxFreeToppings > 0 && (
                      <p className="text-sm text-accent mt-1">Os {product.maxFreeToppings} primeiros adicionais são grátis!</p>
                    )}
                  </div>
                  
                  {product.toppingGroups.map((group) => (
                    <div key={group.type} className="space-y-4">
                      <div className="flex justify-between items-end">
                        <h4 className="font-bold text-white/90">{group.label}</h4>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {toppingsByType[group.type]?.filter(t => t.available).map(topping => {
                          const isSelected = !!selectedToppings[topping.id];
                          return (
                            <div 
                              key={topping.id}
                              onClick={() => toggleTopping(topping.id, group.type, group.maxFree)}
                              className={`flex items-center p-3 rounded-xl border cursor-pointer transition-colors ${
                                isSelected ? "border-primary bg-primary/10" : "border-white/10 bg-white/5 hover:bg-white/10"
                              }`}
                            >
                              <div className={`w-5 h-5 rounded border flex items-center justify-center mr-3 shrink-0 transition-colors ${
                                isSelected ? "bg-primary border-primary" : "border-white/30"
                              }`}>
                                {isSelected && <Check className="h-3 w-3 text-white" />}
                              </div>
                              <div className="flex-1 flex justify-between items-center text-sm">
                                <span className={isSelected ? "text-white font-medium" : "text-white/80"}>
                                  {topping.name}
                                </span>
                                {topping.price > 0 && (
                                  <span className="text-accent font-medium">+R$ {topping.price.toFixed(2).replace('.', ',')}</span>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Notes */}
              <div className="space-y-4">
                <div className="border-b border-white/10 pb-2">
                  <h3 className="font-heading font-bold text-xl text-white">Observações</h3>
                </div>
                <textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Tirar a banana, colocar em potes separados..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent min-h-[100px] resize-y"
                />
              </div>

            </div>
          </div>
          
        </div>
      </div>
      
      {/* Sticky Bottom Bar for Mobile/Desktop Checkout */}
      <div className="sticky bottom-0 z-40 bg-[#0f051c]/90 backdrop-blur-xl border-t border-card-border p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
        <div className="container mx-auto px-0 md:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex flex-col">
              <span className="text-xs text-white/50 uppercase tracking-widest font-bold">Total</span>
              <span className="font-heading font-black text-2xl text-accent">R$ {totalPrice.toFixed(2).replace('.', ',')}</span>
            </div>
            
            <div className="flex items-center bg-white/10 rounded-full border border-white/10 p-1">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center font-bold text-white text-lg">{quantity}</span>
              <button 
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
          
          <Button 
            onClick={handleAddToCart}
            variant="accent" 
            size="lg" 
            className="w-full sm:w-64 h-14 text-lg gap-2 shadow-[0_0_20px_rgba(255,215,0,0.2)]"
          >
            <ShoppingBag className="h-5 w-5" />
            Adicionar R$ {totalPrice.toFixed(2).replace('.', ',')}
          </Button>
          
        </div>
      </div>
    </AppLayout>
  )
}
