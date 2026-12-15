import { useState } from "react"
import { useLocation } from "wouter"
import { AppLayout } from "@/components/layout/app-layout"
import { useCart } from "@/hooks/use-cart"
import { useMenuStore } from "@/hooks/use-menu-store"
import { Button } from "@/components/ui/button"
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, MapPin, Store, Truck, Wallet, CreditCard, QrCode } from "lucide-react"
import { Link } from "wouter"
import { motion, AnimatePresence } from "framer-motion"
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
  paymentMethod: z.enum(["dinheiro", "pix", "cartao"]),
  needsChange: z.enum(["yes", "no"]).optional(),
  changeFor: z.string().optional(),
  notes: z.string().optional()
}).refine(data => {
  if (data.deliveryType === "delivery" && (!data.customerAddress || data.customerAddress.trim().length === 0)) {
    return false;
  }
  return true;
}, {
  message: "Endereço é obrigatório para entrega",
  path: ["customerAddress"]
}).refine(data => {
  if (data.paymentMethod === "dinheiro" && !data.needsChange) {
    return false;
  }
  return true;
}, {
  message: "Informe se precisa de troco",
  path: ["needsChange"]
}).refine(data => {
  if (data.paymentMethod === "dinheiro" && data.needsChange === "yes" && (!data.changeFor || data.changeFor.trim().length === 0)) {
    return false;
  }
  return true;
}, {
  message: "Informe para quanto é o troco",
  path: ["changeFor"]
});

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, subtotal, clearCart } = useCart()
  const { footerSettings } = useMenuStore()
  const [, setLocation] = useLocation()
  const { toast } = useToast()
  
  const [mapsLink, setMapsLink] = useState("")
  const [isLocating, setIsLocating] = useState(false)
  const [finalUrl, setFinalUrl] = useState<string | null>(null)
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      deliveryType: "delivery",
      customerAddress: "",
      paymentMethod: "pix",
      changeFor: "",
      notes: ""
    }
  })
  
  const isDelivery = form.watch("deliveryType") === "delivery"
  const isDinheiro = form.watch("paymentMethod") === "dinheiro"
  const isPix = form.watch("paymentMethod") === "pix"
  const deliveryFee = 0
  const total = subtotal

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast({ title: "Ops!", description: "Seu navegador não suporta localização.", variant: "destructive" });
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setMapsLink(`https://www.google.com/maps?q=${latitude},${longitude}`);
        toast({ title: "Localização capturada!", description: "Seu GPS foi anexado ao pedido." });
        setIsLocating(false);
      },
      (error) => {
        toast({ title: "Erro de Localização", description: "Permita o acesso ao GPS ou digite o endereço manualmente.", variant: "destructive" });
        setIsLocating(false);
      },
      { enableHighAccuracy: true }
    );
  }

  const formatWhatsAppMessage = (values: z.infer<typeof formSchema>, orderTotal: number) => {
    let message = `*NOVO PEDIDO - NU Copo Açaí*\n\n`;
    message += `*Cliente:* ${values.customerName}\n`;
    message += `*Telefone:* ${values.customerPhone}\n`;
    message += `*Tipo:* ${values.deliveryType === 'delivery' ? 'Entrega' : 'Retirada'}\n`;
    
    if (values.deliveryType === 'delivery') {
      message += `*Endereço:* ${values.customerAddress}\n`;
      if (mapsLink) {
        message += `*Localização (GPS):* ${mapsLink}\n`;
      }
    }
    
    message += `\n*Forma de Pagamento:* ${values.paymentMethod.toUpperCase()}\n`;
    if (values.paymentMethod === 'dinheiro') {
      message += `*Precisa de Troco?* ${values.needsChange === 'yes' ? 'Sim' : 'Não'}\n`;
      if (values.needsChange === 'yes' && values.changeFor) {
        message += `*Troco para:* R$ ${values.changeFor}\n`;
      }
    }
    
    if (values.notes) {
      message += `*Observações Gerais:* ${values.notes}\n`;
    }
    
    message += `\n*ÍTENS DO PEDIDO:*\n`;
    items.forEach(item => {
      message += `-------------------\n`;
      message += `${item.quantity}x *${item.productName}* (${item.sizeLabel}) - R$ ${item.total.toFixed(2)}\n`;
      if (item.toppings && item.toppings.length > 0) {
        message += `  _Adicionais: ${item.toppings.map(t => t.name).join(', ')}_\n`;
      }
      if (item.notes) {
        message += `  _Obs: ${item.notes}_\n`;
      }
    });
    
    message += `-------------------\n`;
    if (values.deliveryType === 'delivery') {
      message += `*Subtotal:* R$ ${subtotal.toFixed(2)}\n`;
      message += `*Frete / Entrega:* A conferir no WhatsApp (conforme localização)\n`;
    }
    message += `*TOTAL DOS ITENS:* R$ ${orderTotal.toFixed(2)}\n`;
    
    return encodeURIComponent(message);
  }

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (items.length === 0) return;

    const message = formatWhatsAppMessage(values, total);
    const whatsappNumber = footerSettings.whatsappNumber.replace(/\D/g, "") || "5567992814408";
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${message}`;
    
    setFinalUrl(whatsappUrl);
    clearCart();
  }

  if (finalUrl) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-20 flex flex-col items-center justify-center text-center min-h-[60vh]">
          <div className="w-24 h-24 mb-6 rounded-full bg-green-500/20 flex items-center justify-center">
            <ShoppingBag className="w-12 h-12 text-green-500" strokeWidth={2} />
          </div>
          <h2 className="font-heading font-black text-3xl text-white mb-4">PEDIDO PRONTO!</h2>
          <p className="text-white/80 mb-8 max-w-md text-lg">
            Seu pedido foi estruturado e está pronto para ser enviado.
            Para concluir, envie a mensagem no nosso WhatsApp clicando no botão abaixo!
          </p>
          <a 
            href={finalUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            onClick={() => {
              // Option to redirect to home after they click the link
              setTimeout(() => setLocation("/"), 1000);
            }}
            className="w-full sm:w-auto bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-8 rounded-xl shadow-[0_0_20px_rgba(34,197,94,0.4)] transition-all flex items-center justify-center gap-3 text-lg"
          >
            Enviar Pedido no WhatsApp
          </a>
        </div>
      </AppLayout>
    )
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
                    className="absolute top-4 right-4 text-white/20 hover:text-destructive transition-colors z-10"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                  
                  <div className="w-24 h-24 rounded-xl bg-black/20 flex items-center justify-center shrink-0 overflow-hidden">
                    <img 
                      src={item.imageUrl || '/images/product-bowl-classic.jpg'} 
                      alt={item.productName} 
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.src = '/images/product-bowl-classic.jpg'; }}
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
                          type="button"
                          onClick={(e) => { e.preventDefault(); updateQuantity(item.id, -1) }}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center font-bold text-white text-sm">{item.quantity}</span>
                        <button 
                          type="button"
                          onClick={(e) => { e.preventDefault(); updateQuantity(item.id, 1) }}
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
          
          <div className="lg:col-span-5">
            <div className="glass-card rounded-3xl p-6 md:p-8 sticky top-28 border border-primary/30">
              <h3 className="font-heading font-bold text-xl text-white mb-6 border-b border-white/10 pb-4">Finalizar Pedido</h3>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  
                  <FormField
                    control={form.control}
                    name="deliveryType"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel className="text-white/80">Entrega ou Retirada?</FormLabel>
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
                          <FormLabel className="text-white/80">Seu Nome</FormLabel>
                          <FormControl>
                            <input 
                              {...field} 
                              className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                              placeholder="Como quer ser chamado?"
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
                              placeholder="(  ) 99999-9999"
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
                                <FormLabel className="text-white/80">Endereço Completo</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                    <MapPin className="absolute left-4 top-3.5 h-5 w-5 text-white/30" />
                                    <input 
                                      {...field} 
                                      className="w-full h-12 bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                      placeholder="Rua, Número, Bairro, Complemento"
                                    />
                                  </div>
                                </FormControl>
                                <div className="flex justify-end mt-2">
                                  <Button 
                                    type="button" 
                                    variant="outline" 
                                    size="sm" 
                                    className={`w-full sm:w-auto transition-colors border-white/10 ${mapsLink ? 'bg-primary/20 text-primary border-primary/50' : 'bg-white/5 text-white/80 hover:bg-white/10'}`}
                                    onClick={handleGetLocation}
                                    disabled={isLocating}
                                  >
                                    <MapPin className="h-4 w-4 mr-2" />
                                    {isLocating ? "Obtendo localização..." : (mapsLink ? "Localização atual anexada! (Atualizar)" : "Enviar minha localização atual (GPS)")}
                                  </Button>
                                </div>
                                <FormMessage className="text-destructive text-xs mt-1" />
                              </FormItem>
                            )}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  <div className="pt-4 border-t border-white/10">
                    <FormField
                      control={form.control}
                      name="paymentMethod"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="text-white/80">Forma de Pagamento</FormLabel>
                          <FormControl>
                            <RadioGroup.Root 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                              className="grid grid-cols-3 gap-3"
                            >
                              <div className="relative">
                                <RadioGroup.Item value="pix" id="pix" className="peer sr-only" />
                                <label htmlFor="pix" className="flex flex-col items-center gap-2 p-3 rounded-xl border-2 border-white/10 bg-white/5 cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 hover:border-white/30 transition-all text-center">
                                  <QrCode className={`h-5 w-5 ${field.value === 'pix' ? 'text-primary' : 'text-white/50'}`} />
                                  <span className={`text-xs font-semibold ${field.value === 'pix' ? 'text-white' : 'text-white/60'}`}>PIX</span>
                                </label>
                              </div>
                              <div className="relative">
                                <RadioGroup.Item value="cartao" id="cartao" className="peer sr-only" />
                                <label htmlFor="cartao" className="flex flex-col items-center gap-2 p-3 rounded-xl border-2 border-white/10 bg-white/5 cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 hover:border-white/30 transition-all text-center">
                                  <CreditCard className={`h-5 w-5 ${field.value === 'cartao' ? 'text-primary' : 'text-white/50'}`} />
                                  <span className={`text-xs font-semibold ${field.value === 'cartao' ? 'text-white' : 'text-white/60'}`}>Cartão</span>
                                </label>
                              </div>
                              <div className="relative">
                                <RadioGroup.Item value="dinheiro" id="dinheiro" className="peer sr-only" />
                                <label htmlFor="dinheiro" className="flex flex-col items-center gap-2 p-3 rounded-xl border-2 border-white/10 bg-white/5 cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 hover:border-white/30 transition-all text-center">
                                  <Wallet className={`h-5 w-5 ${field.value === 'dinheiro' ? 'text-primary' : 'text-white/50'}`} />
                                  <span className={`text-xs font-semibold ${field.value === 'dinheiro' ? 'text-white' : 'text-white/60'}`}>Dinheiro</span>
                                </label>
                              </div>
                            </RadioGroup.Root>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    
                    <AnimatePresence>
                      {isPix && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden mt-4"
                        >
                          <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 text-center space-y-1.5">
                            <p className="text-sm font-semibold text-white">
                              Pagamento via PIX selecionado
                            </p>
                            <p className="text-xs text-white/70">
                              Enviaremos a chave PIX no WhatsApp junto com a confirmação do seu pedido.
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <AnimatePresence>
                      {isDinheiro && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden mt-4"
                        >
                          <div className="space-y-4">
                            <FormField
                              control={form.control}
                              name="needsChange"
                              render={({ field }) => (
                                <FormItem className="space-y-3">
                                  <FormLabel className="text-white/80">Precisa de troco?</FormLabel>
                                  <FormControl>
                                    <RadioGroup.Root 
                                      onValueChange={field.onChange} 
                                      defaultValue={field.value}
                                      className="grid grid-cols-2 gap-3"
                                    >
                                      <div className="relative">
                                        <RadioGroup.Item value="yes" id="change-yes" className="peer sr-only" />
                                        <label htmlFor="change-yes" className="flex items-center justify-center py-2 px-3 rounded-xl border-2 border-white/10 bg-white/5 cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 hover:border-white/30 transition-all text-center">
                                          <span className={`text-sm font-semibold ${field.value === 'yes' ? 'text-white' : 'text-white/60'}`}>Sim</span>
                                        </label>
                                      </div>
                                      <div className="relative">
                                        <RadioGroup.Item value="no" id="change-no" className="peer sr-only" />
                                        <label htmlFor="change-no" className="flex items-center justify-center py-2 px-3 rounded-xl border-2 border-white/10 bg-white/5 cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 hover:border-white/30 transition-all text-center">
                                          <span className={`text-sm font-semibold ${field.value === 'no' ? 'text-white' : 'text-white/60'}`}>Não</span>
                                        </label>
                                      </div>
                                    </RadioGroup.Root>
                                  </FormControl>
                                  <FormMessage className="text-destructive text-xs mt-1" />
                                </FormItem>
                              )}
                            />

                            <AnimatePresence>
                              {form.watch("needsChange") === "yes" && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                >
                                  <FormField
                                    control={form.control}
                                    name="changeFor"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel className="text-white/80">Para quanto?</FormLabel>
                                        <FormControl>
                                          <input 
                                            {...field} 
                                            type="text"
                                            className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                            placeholder="Ex: 100 reais"
                                          />
                                        </FormControl>
                                        <FormMessage className="text-destructive text-xs mt-1" />
                                      </FormItem>
                                    )}
                                  />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  <div className="bg-black/30 rounded-2xl p-5 mt-6 border border-white/5">
                    <div className="flex justify-between items-center mb-3 text-sm">
                      <span className="text-white/60">Subtotal ({items.length} itens)</span>
                      <span className="text-white font-medium">R$ {subtotal.toFixed(2).replace('.', ',')}</span>
                    </div>
                    {isDelivery && (
                      <div className="space-y-1 mb-3">
                        <div className="flex justify-between items-center text-sm gap-2">
                          <span className="text-white/60">Valor do frete</span>
                          <span className="text-accent font-semibold text-xs text-right">Conferir no WhatsApp</span>
                        </div>
                        <p className="text-[11px] text-white/50">
                          O valor da entrega será confirmado no WhatsApp conforme sua localização.
                        </p>
                      </div>
                    )}
                    <div className="border-t border-white/10 my-3 pt-3 flex justify-between items-center">
                      <span className="text-white font-bold text-lg">Total a Pagar</span>
                      <span className="text-accent font-black text-2xl">R$ {total.toFixed(2).replace('.', ',')}</span>
                    </div>
                  </div>
                  
                  <Button 
                    type="submit" 
                    variant="accent" 
                    size="lg" 
                    className="w-full h-14 text-lg mt-6 gap-2 shadow-[0_0_20px_rgba(255,215,0,0.2)] bg-green-500 hover:bg-green-600 text-white"
                  >
                    Enviar Pedido no WhatsApp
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
