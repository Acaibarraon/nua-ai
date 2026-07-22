import { useState } from "react"
import { useLocation } from "wouter"
import { AppLayout } from "@/components/layout/app-layout"
import { useCart } from "@/hooks/use-cart"
import { Button } from "@/components/ui/button"
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, MapPin, Store, Truck } from "lucide-react"
import { Link } from "wouter"
import { motion, AnimatePresence } from "framer-motion"
import { useCreateOrder } from "@workspace/api-client-react"
import { useToast } from "@/hooks/use-toast"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import * as RadioGroup from "@radix-ui/react-radio-group"

const formSchema = z.object({
  customerName: z.string().min(2, "Nome é obrigatório"),
  customerPhone: z.string().min(10, "Telefone inválido"),
  deliveryType: z.enum(["delivery", "pickup"]),
  customerAddress: z.string().optional(),
  notes: z.string().optional()
}).refine(data => {
  if (data.deliveryType === "delivery" && (!data.customerAddress || data.customerAddress.trim().length === 0)) {
    return false;
  }
  return true;
}, {
  message: "Endereço é obrigatório para entrega",
  path: ["customerAddress"]
});

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, subtotal, clearCart } = useCart()
  const [, setLocation] = useLocation()
  const { toast } = useToast()
  
  const createOrder = useCreateOrder()
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      deliveryType: "delivery",
      customerAddress: "",
      notes: ""
    }
  })
  
  const isDelivery = form.watch("deliveryType") === "delivery"
  const deliveryFee = isDelivery ? 5.00 : 0
  const total = subtotal + deliveryFee

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (items.length === 0) return;

    createOrder.mutate({
      data: {
        customerName: values.customerName,
        customerPhone: values.customerPhone,
        customerAddress: values.deliveryType === "delivery" ? values.customerAddress : undefined,
        deliveryType: values.deliveryType,
        notes: values.notes,
        items: items.map(item => ({
          productId: item.productId,
          sizeLabel: item.sizeLabel,
          quantity: item.quantity,
          toppingIds: item.toppings.map(t => t.toppingId),
          notes: item.notes
        }))
      }
    }, {
      onSuccess: (order) => {
        clearCart();
        setLocation(`/pedido/${order.id}`);
        toast({
          title: "Pedido confirmado!",
          description: "Seu pedido foi recebido e já estamos preparando.",
          variant: "default",
        })
      },
      onError: () => {
        toast({
          title: "Erro ao criar pedido",
          description: "Por favor, tente novamente.",
          variant: "destructive",
        })
      }
    });
  }

  if (items.length === 0) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-20 flex flex-col items-center justify-center text-center min-h-[60vh]">
          <div className="w-48 h-48 mb-8 opacity-20 drop-shadow-[0_0_30px_rgba(199,21,133,0.5)]">
            <ShoppingBag className="w-full h-full text-white" strokeWidth={1} />
          </div>
          <h2 className="font-heading font-black text-3xl text-white mb-4">SEU CARRINHO ESTÁ VAZIO</h2>
          <p className="text-white/60 mb-8 max-w-md">
            Parece que você ainda não escolheu seu açaí. Vamos dar uma olhada no cardápio?
          </p>
          <Link href="/cardapio">
            <Button variant="accent" size="lg" className="h-14 px-8 text-lg rounded-full">
              Ver Cardápio
            </Button>
          </Link>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <h1 className="font-heading font-black text-3xl md:text-4xl text-white mb-8">
          MEU <span className="text-gradient">PEDIDO</span>
        </h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Cart Items List */}
          <div className="lg:col-span-7 space-y-4">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20, scale: 0.95 }}
                  className="glass-card rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row gap-6 relative group"
                >
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="absolute top-4 right-4 text-white/20 hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                  
                  <div className="w-24 h-24 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                    <img 
                      src={item.imageUrl || '/attached_assets/generated_images/product-bowl-classic.jpg'} 
                      alt={item.productName} 
                      className="w-20 h-20 object-contain drop-shadow-lg"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  </div>
                  
                  <div className="flex-1 flex flex-col justify-between min-h-[6rem]">
                    <div>
                      <h3 className="font-bold text-white text-lg leading-tight pr-8">{item.productName}</h3>
                      <p className="text-sm text-primary font-bold mb-2">Tam: {item.sizeLabel}</p>
                      
                      {item.toppings.length > 0 && (
                        <div className="text-sm text-white/50 mb-2 line-clamp-2">
                          <span className="text-white/70 font-medium">Adicionais: </span>
                          {item.toppings.map(t => t.name).join(", ")}
                        </div>
                      )}
                      
                      {item.notes && (
                        <p className="text-xs text-accent/80 italic mb-2">Obs: {item.notes}</p>
                      )}
                    </div>
                    
                    <div className="flex items-end justify-between mt-4">
                      <div className="flex items-center bg-white/5 rounded-full border border-white/10 p-1">
                        <button 
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center font-bold text-white text-sm">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-lg font-bold text-white">R$ {item.total.toFixed(2).replace('.', ',')}</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          
          {/* Checkout Form */}
          <div className="lg:col-span-5">
            <div className="glass-card rounded-3xl p-6 md:p-8 sticky top-28 border border-primary/30">
              <h3 className="font-heading font-bold text-xl text-white mb-6 border-b border-white/10 pb-4">Detalhes da Entrega</h3>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  
                  <FormField
                    control={form.control}
                    name="deliveryType"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormControl>
                          <RadioGroup.Root 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                            className="grid grid-cols-2 gap-4"
                          >
                            <div className="relative">
                              <RadioGroup.Item 
                                value="delivery" 
                                id="delivery" 
                                className="peer sr-only" 
                              />
                              <label
                                htmlFor="delivery"
                                className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-white/10 bg-white/5 cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 hover:border-white/30 transition-all text-center"
                              >
                                <Truck className={`h-6 w-6 ${field.value === 'delivery' ? 'text-primary' : 'text-white/50'}`} />
                                <span className={`font-semibold ${field.value === 'delivery' ? 'text-white' : 'text-white/60'}`}>Entrega</span>
                              </label>
                            </div>
                            
                            <div className="relative">
                              <RadioGroup.Item 
                                value="pickup" 
                                id="pickup" 
                                className="peer sr-only" 
                              />
                              <label
                                htmlFor="pickup"
                                className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-white/10 bg-white/5 cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 hover:border-white/30 transition-all text-center"
                              >
                                <Store className={`h-6 w-6 ${field.value === 'pickup' ? 'text-primary' : 'text-white/50'}`} />
                                <span className={`font-semibold ${field.value === 'pickup' ? 'text-white' : 'text-white/60'}`}>Retirada</span>
                              </label>
                            </div>
                          </RadioGroup.Root>
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <div className="space-y-4 pt-4">
                    <FormField
                      control={form.control}
                      name="customerName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80">Nome Completo</FormLabel>
                          <FormControl>
                            <input 
                              {...field} 
                              className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                              placeholder="João da Silva"
                            />
                          </FormControl>
                          <FormMessage className="text-destructive text-xs mt-1" />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="customerPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80">WhatsApp</FormLabel>
                          <FormControl>
                            <input 
                              {...field} 
                              type="tel"
                              className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                              placeholder="(11) 99999-9999"
                            />
                          </FormControl>
                          <FormMessage className="text-destructive text-xs mt-1" />
                        </FormItem>
                      )}
                    />

                    <AnimatePresence>
                      {isDelivery && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <FormField
                            control={form.control}
                            name="customerAddress"
                            render={({ field }) => (
                              <FormItem className="pt-2">
                                <FormLabel className="text-white/80">Endereço de Entrega</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                    <MapPin className="absolute left-4 top-3.5 h-5 w-5 text-white/30" />
                                    <input 
                                      {...field} 
                                      className="w-full h-12 bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                      placeholder="Rua, Número, Bairro, Ref"
                                    />
                                  </div>
                                </FormControl>
                                <FormMessage className="text-destructive text-xs mt-1" />
                              </FormItem>
                            )}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  {/* Summary */}
                  <div className="bg-black/30 rounded-2xl p-5 mt-6 border border-white/5">
                    <div className="flex justify-between items-center mb-3 text-sm">
                      <span className="text-white/60">Subtotal ({items.length} itens)</span>
                      <span className="text-white font-medium">R$ {subtotal.toFixed(2).replace('.', ',')}</span>
                    </div>
                    {isDelivery && (
                      <div className="flex justify-between items-center mb-3 text-sm">
                        <span className="text-white/60">Taxa de Entrega</span>
                        <span className="text-white font-medium">R$ {deliveryFee.toFixed(2).replace('.', ',')}</span>
                      </div>
                    )}
                    <div className="border-t border-white/10 my-3 pt-3 flex justify-between items-center">
                      <span className="text-white font-bold text-lg">Total</span>
                      <span className="text-accent font-black text-2xl">R$ {total.toFixed(2).replace('.', ',')}</span>
                    </div>
                  </div>
                  
                  <Button 
                    type="submit" 
                    variant="accent" 
                    size="lg" 
                    className="w-full h-14 text-lg mt-6 gap-2 shadow-[0_0_20px_rgba(255,215,0,0.2)]"
                    disabled={createOrder.isPending}
                  >
                    {createOrder.isPending ? "Processando..." : (
                      <>
                        Finalizar Pedido
                        <ArrowRight className="h-5 w-5" />
                      </>
                    )}
                  </Button>
                  
                </form>
              </Form>
              
            </div>
          </div>
          
        </div>
      </div>
    </AppLayout>
  )
}
