import { useState, useMemo, useEffect } from "react"
import { useLocation, useParams } from "wouter"
import { AppLayout } from "@/components/layout/app-layout"
import { LocalTopping } from "@/data/nu-copo-menu"
import { useMenuStore } from "@/hooks/use-menu-store"
import { useCart } from "@/hooks/use-cart"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Check, Minus, Plus, ShoppingBag } from "lucide-react"
import { Link } from "wouter"
import { motion } from "framer-motion"

export default function ProductPage() {
  const { id } = useParams()
  const [, setLocation] = useLocation()
  const { addToCart } = useCart()

  const { visibleProducts, toppings } = useMenuStore()

  const product = visibleProducts.find((p) => p.id === Number(id)) ?? visibleProducts[0]

  // Selection state
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0)
  const [selectedFlavor, setSelectedFlavor] = useState(product?.flavors?.[0] ?? "")
  const [quantity, setQuantity] = useState(1)
  const [selectedToppings, setSelectedToppings] = useState<Record<number, boolean>>({})
  const [notes, setNotes] = useState("")

  useEffect(() => {
    setSelectedSizeIdx(0)
    setSelectedFlavor(product?.flavors?.[0] ?? "")
  }, [product?.id])

  const toggleTopping = (toppingId: number) => {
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

  const selectedSize = product?.sizes?.[selectedSizeIdx]
  const maxFree = selectedSize?.maxFreeToppings ?? product?.maxFreeToppings ?? 0
  const selectedCount = Object.keys(selectedToppings).length
  const remainingFree = Math.max(0, maxFree - selectedCount)
  const extraCount = Math.max(0, selectedCount - maxFree)

  // Calculate price
  const totalPrice = useMemo(() => {
    if (!product || !selectedSize) return 0
    const base = selectedSize.price * quantity
    const selectedToppingDetails = toppings.filter(t => selectedToppings[t.id])
    selectedToppingDetails.sort((a, b) => a.price - b.price)

    let toppingsCost = 0
    for (let i = 0; i < selectedToppingDetails.length; i++) {
      if (i >= maxFree) {
        toppingsCost += Number(selectedToppingDetails[i].price) || 0
      }
    }
    return base + toppingsCost * quantity
  }, [product, selectedSize, quantity, selectedToppings, toppings, maxFree])

  const handleAddToCart = () => {
    if (!product || !selectedSize) return

    const selectedIds = Object.keys(selectedToppings).map(Number)
    const toppingsList = selectedIds
      .map(tid => {
        const t = toppings.find(top => top.id === tid)
        return t ? { toppingId: t.id, name: t.name, price: t.price } : null
      })
      .filter((t): t is NonNullable<typeof t> => t !== null)

    addToCart({
      productId: product.id,
      productName: selectedFlavor ? `${product.name} — ${selectedFlavor}` : product.name,
      sizeLabel: selectedSize.name,
      quantity,
      unitPrice: selectedSize.price,
      total: totalPrice,
      toppings: toppingsList,
      imageUrl: product.imageUrl,
      notes: notes.trim() ? notes : undefined
    })

    setLocation("/carrinho")
  }

  if (!product) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="font-heading font-bold text-2xl text-white mb-4">Produto não encontrado</h2>
          <Link href="/cardapio">
            <Button>Voltar ao Cardápio</Button>
          </Link>
        </div>
      </AppLayout>
    )
  }

  const toppingsByCategory = toppings.reduce((acc, t) => {
    if (!acc[t.category]) acc[t.category] = []
    acc[t.category].push(t)
    return acc
  }, {} as Record<string, LocalTopping[]>)

  const imageSrc = product.imageUrl || '/images/acai_tradicional_v2_1785247703489.jpg'

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <Link href="/" className="inline-flex items-center text-white/60 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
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
              
              {/* Seletor rápido: Tradicional ou Trufado */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <h3 className="font-heading font-bold text-xl text-white">Tipo do Copo</h3>
                  <span className="text-xs font-bold text-accent uppercase tracking-wider bg-accent/10 px-2 py-1 rounded">
                    Troque aqui
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {visibleProducts.map((p) => {
                    const isCurrent = p.id === product.id
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setLocation(`/produto/${p.id}`)}
                        className={`relative flex items-center gap-3 p-3 rounded-2xl border-2 transition-all text-left cursor-pointer ${
                          isCurrent
                            ? "border-primary bg-primary/15 shadow-[0_0_15px_rgba(199,21,133,0.3)]"
                            : "border-white/10 hover:border-white/30 bg-white/5 opacity-80 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-11 h-11 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-heading font-bold text-sm text-white truncate">
                            {p.name}
                          </span>
                          <span className="text-[11px] text-accent font-semibold">
                            A partir de R$ {p.basePrice.toFixed(2).replace('.', ',')}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Step 1: Size */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <h3 className="font-heading font-bold text-xl text-white">1. Escolha o Tamanho</h3>
                  <span className="text-xs font-bold text-primary uppercase tracking-wider bg-primary/10 px-2 py-1 rounded">Obrigatório</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {product.sizes.map((size, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedSizeIdx(idx)}
                      className={`relative flex flex-col items-start p-4 rounded-2xl border-2 transition-all text-left ${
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
                      <span className="font-heading font-black text-lg text-white mb-0.5">{size.name}</span>
                      {size.subtitle && (
                        <span className="text-xs text-white/60 mb-2">{size.subtitle}</span>
                      )}
                      <span className="text-accent font-bold text-lg mt-auto">R$ {size.price.toFixed(2).replace('.', ',')}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 1.5: Sabor (apenas para Açaí Trufado) */}
              {product.flavors && product.flavors.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <h3 className="font-heading font-bold text-xl text-white">2. Escolha o Sabor</h3>
                    <span className="text-xs font-bold text-primary uppercase tracking-wider bg-primary/10 px-2 py-1 rounded">Obrigatório</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {product.flavors.map((flavor) => {
                      const isSelected = selectedFlavor === flavor
                      return (
                        <button
                          key={flavor}
                          onClick={() => setSelectedFlavor(flavor)}
                          className={`relative flex items-center justify-between p-4 rounded-2xl border-2 transition-all text-left min-h-[56px] ${
                            isSelected
                              ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(199,21,133,0.3)]"
                              : "border-white/10 hover:border-white/30 bg-white/5"
                          }`}
                        >
                          <span className="font-heading font-bold text-sm text-white pr-4">{flavor}</span>
                          {isSelected && (
                            <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center text-white shrink-0">
                              <Check className="h-3 w-3" />
                            </div>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Step 2 / 3: Toppings */}
              {product.toppingGroups && product.toppingGroups.length > 0 && (
                <div className="space-y-8">
                  <div className="border-b border-white/10 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-heading font-bold text-xl text-white">
                        {product.flavors && product.flavors.length > 0 ? "3. Acompanhamentos Extras" : "2. Acompanhamentos"}
                      </h3>
                      {maxFree > 0 ? (
                        <p className="text-sm text-accent mt-1">
                          {remainingFree > 0
                            ? `Você ainda pode escolher ${remainingFree} acompanhamento(s) grátis (de ${maxFree}).`
                            : `Limite de ${maxFree} grátis atingido! Extras: R$ 2,00 cada.`}
                        </p>
                      ) : (
                        <p className="text-sm text-white/60 mt-1">
                          Deseja adicionar extras? Taxa de acréscimo: R$ 2,00 cada.
                        </p>
                      )}
                    </div>
                    {extraCount > 0 && (
                      <span className="text-xs font-bold bg-accent/20 text-accent px-3 py-1.5 rounded-full self-start">
                        +{extraCount} extra(s) (+R$ {(extraCount * 2).toFixed(2).replace('.', ',')})
                      </span>
                    )}
                  </div>
                  
                  {Object.entries(toppingsByCategory).map(([categoryName, categoryToppings]) => (
                    <div key={categoryName} className="space-y-4">
                      <div className="flex justify-between items-end">
                        <h4 className="font-bold text-white/90">{categoryName}</h4>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {categoryToppings.filter(t => t.isAvailable).map(topping => {
                          const isSelected = !!selectedToppings[topping.id];
                          return (
                            <div 
                              key={topping.id}
                              onClick={() => toggleTopping(topping.id)}
                              className={`flex items-center p-3.5 min-h-[50px] rounded-xl border cursor-pointer transition-colors active:scale-[0.99] ${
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
                                <span className="text-accent font-medium text-xs">
                                  {maxFree > 0 && remainingFree > 0 && !isSelected
                                    ? "Grátis"
                                    : `+R$ ${topping.price.toFixed(2).replace('.', ',')}`}
                                </span>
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
      <div className="sticky bottom-0 z-40 bg-[#0f051c]/95 backdrop-blur-xl border-t border-card-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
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
