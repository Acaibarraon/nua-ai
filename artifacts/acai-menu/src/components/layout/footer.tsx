import * as React from "react"
import { Link } from "wouter"
import { Instagram, MapPin, Phone, Clock } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-[#0f051c] text-white pt-16 pb-8 border-t border-card-border mt-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          <div className="space-y-4">
            <span className="font-heading font-black text-2xl tracking-tighter text-gradient block">
              AÇAÍ<span className="text-white">VIBE</span>
            </span>
            <p className="text-white/60 text-sm leading-relaxed">
              O melhor açaí da cidade. Uma explosão de sabor e energia na sua casa ou para retirar.
            </p>
            <div className="flex gap-4">
              <a href="#" className="h-10 w-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              {/* Other social icons could go here */}
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-heading font-bold text-lg">Links Úteis</h4>
            <ul className="space-y-2">
              <li><Link href="/" className="text-white/60 hover:text-accent transition-colors text-sm">Início</Link></li>
              <li><Link href="/cardapio" className="text-white/60 hover:text-accent transition-colors text-sm">Cardápio</Link></li>
              <li><Link href="/carrinho" className="text-white/60 hover:text-accent transition-colors text-sm">Carrinho</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-heading font-bold text-lg">Contato</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm text-white/60">
                <MapPin className="h-5 w-5 text-accent shrink-0" />
                <span>Rua das Frutas, 123 - Centro<br/>São Paulo - SP</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/60">
                <Phone className="h-5 w-5 text-accent shrink-0" />
                <span>(11) 99999-9999</span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-heading font-bold text-lg">Horário</h4>
            <ul className="space-y-2">
              <li className="flex items-center gap-3 text-sm text-white/60">
                <Clock className="h-5 w-5 text-primary shrink-0" />
                <span>Segunda a Domingo<br/>14:00 às 23:00</span>
              </li>
            </ul>
            <div className="mt-4 p-3 rounded-lg bg-primary/20 border border-primary/30 inline-block">
              <p className="text-xs font-semibold text-accent">Delivery num raio de 5km!</p>
            </div>
          </div>
          
        </div>
        
        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-white/40">
          <p>&copy; {new Date().getFullYear()} AçaíVibe. Todos os direitos reservados.</p>
          <p className="mt-2 md:mt-0">Desenvolvido com energia ⚡️</p>
        </div>
      </div>
    </footer>
  )
}
