import { useGetOrder } from "@workspace/api-client-react"
import { useParams, Link } from "wouter"
import { AppLayout } from "@/components/layout/app-layout"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Clock, MapPin, Store, Receipt, ArrowLeft, PackageCheck, Motorbike } from "lucide-react"
import { motion } from "framer-motion"

export default function OrderStatusPage() {
  const { id } = useParams()
  const { data: order, isLoading } = useGetOrder(Number(id), {
    query: { enabled: !!id, queryKey: ['order', id], refetchInterval: 5000 } // Poll every 5s
  })

  if (isLoading) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-20 flex flex-col items-center justify-center text-center">
          <div className="h-16 w-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-8"></div>
          <h2 className="text-2xl font-bold text-white">Carregando pedido...</h2>
        </div>
      </AppLayout>
    )
  }

  if (!order) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Pedido não encontrado</h2>
          <Link href="/">
            <Button variant="accent">Voltar ao Início</Button>
          </Link>
        </div>
      </AppLayout>
    )
  }

  const statusMap: Record<string, { label: string; color: string; icon: any; percent: number }> = {
    pending: { label: "Aguardando Confirmação", color: "text-white/60", icon: Clock, percent: 10 },
    confirmed: { label: "Confirmado", color: "text-primary", icon: CheckCircle2, percent: 30 },
    preparing: { label: "Preparando", color: "text-accent", icon: PackageCheck, percent: 60 },
    ready: { label: "Pronto para Retirada", color: "text-green-500", icon: Store, percent: 100 },
    delivered: { label: order.deliveryType === 'pickup' ? "Retirado" : "Saiu para Entrega", color: "text-green-500", icon: order.deliveryType === 'pickup' ? CheckCircle2 : Motorbike, percent: 100 },
    cancelled: { label: "Cancelado", color: "text-destructive", icon: Clock, percent: 0 },
  }

  const currentStatus = statusMap[order.status] || statusMap.pending

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        
        <div className="text-center mb-10">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(34,197,94,0.3)]"
          >
            <CheckCircle2 className="h-10 w-10 text-green-500" />
          </motion.div>
          <h1 className="font-heading font-black text-3xl md:text-4xl text-white mb-2">PEDIDO REALIZADO!</h1>
          <p className="text-white/60">Acompanhe o status do seu pedido abaixo.</p>
        </div>

        {/* Status Tracker */}
        <div className="glass-card p-6 md:p-8 rounded-3xl mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-white/10">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${currentStatus.percent}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-primary to-accent"
            />
          </div>
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-2xl bg-white/5 border border-white/10`}>
                <currentStatus.icon className={`h-8 w-8 ${currentStatus.color}`} />
              </div>
              <div>
                <p className="text-xs text-white/50 uppercase tracking-widest font-bold mb-1">Status Atual</p>
                <h3 className={`font-heading font-bold text-2xl ${currentStatus.color}`}>
                  {currentStatus.label}
                </h3>
              </div>
            </div>
            
            <div className="text-center md:text-right border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6 w-full md:w-auto">
              <p className="text-xs text-white/50 uppercase tracking-widest font-bold mb-1">Nº do Pedido</p>
              <p className="text-2xl font-mono text-white">#{order.id.toString().padStart(4, '0')}</p>
            </div>
          </div>
        </div>

        {/* Order Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          
          <div className="glass-card p-6 rounded-3xl border border-white/5">
            <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
              <Receipt className="text-primary h-5 w-5" />
              <h3 className="font-bold text-white text-lg">Resumo</h3>
            </div>
            
            <div className="space-y-4 mb-6">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between items-start text-sm">
                  <div className="flex gap-3">
                    <span className="text-white/40 font-mono">{item.quantity}x</span>
                    <div>
                      <p className="text-white font-medium">{item.productName}</p>
                      <p className="text-xs text-primary">{item.sizeLabel}</p>
                      {item.toppings && item.toppings.length > 0 && (
                        <p className="text-xs text-white/40 mt-1">
                          + {item.toppings.map(t => t.name).join(", ")}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-white">R$ {item.total.toFixed(2).replace('.', ',')}</span>
                </div>
              ))}
            </div>
            
            <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-white/60">
                <span>Subtotal</span>
                <span>R$ {(order.total - (order.deliveryFee || 0)).toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between text-white/60">
                <span>Taxa de Entrega</span>
                <span>R$ {(order.deliveryFee || 0).toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between text-white font-bold text-lg pt-2 mt-2 border-t border-white/5">
                <span>Total Pago</span>
                <span className="text-accent">R$ {order.total.toFixed(2).replace('.', ',')}</span>
              </div>
            </div>
          </div>
          
          <div className="glass-card p-6 rounded-3xl border border-white/5 h-fit">
            <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
              {order.deliveryType === 'delivery' ? (
                <MapPin className="text-primary h-5 w-5" />
              ) : (
                <Store className="text-primary h-5 w-5" />
              )}
              <h3 className="font-bold text-white text-lg">
                {order.deliveryType === 'delivery' ? 'Entrega para' : 'Retirada por'}
              </h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-xs text-white/40 uppercase mb-1">Cliente</p>
                <p className="text-white font-medium">{order.customerName}</p>
                <p className="text-white/70 text-sm">{order.customerPhone}</p>
              </div>
              
              {order.deliveryType === 'delivery' && order.customerAddress && (
                <div>
                  <p className="text-xs text-white/40 uppercase mb-1">Endereço</p>
                  <p className="text-white/80 text-sm leading-relaxed">{order.customerAddress}</p>
                </div>
              )}
              
              {order.notes && (
                <div className="bg-primary/10 border border-primary/20 p-3 rounded-xl mt-4">
                  <p className="text-xs text-primary uppercase mb-1 font-bold">Observações</p>
                  <p className="text-white/80 text-sm italic">"{order.notes}"</p>
                </div>
              )}
            </div>
          </div>
          
        </div>
        
        <div className="text-center">
          <Link href="/">
            <Button variant="outline" className="text-white border-white/20 hover:bg-white/10 gap-2">
              <ArrowLeft className="h-4 w-4" />
              Voltar ao Início
            </Button>
          </Link>
        </div>

      </div>
    </AppLayout>
  )
}
