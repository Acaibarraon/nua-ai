import { Link } from "wouter"
import { Truck, Phone, Sparkles } from "lucide-react"
import { NuCopoLogo } from "@/components/brand/nu-copo-logo"
import { useMenuStore } from "@/hooks/use-menu-store"

export function Footer() {
  const { footerSettings } = useMenuStore()
  const whatsappClean = footerSettings.whatsappNumber.replace(/\D/g, "")
  const whatsappHref = `https://wa.me/${whatsappClean || "5567992814408"}`

  return (
    <footer className="bg-[#0f051c] text-white pt-16 pb-8 border-t border-card-border mt-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          <div className="space-y-4">
            <NuCopoLogo size="md" withPill />
            <p className="text-white/70 text-sm leading-relaxed">
              {footerSettings.tagline}<br />{footerSettings.slogan}
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="font-heading font-bold text-lg">Navegação</h4>
            <ul className="space-y-2">
              <li><Link href="/" className="text-white/60 hover:text-accent transition-colors text-sm">Início</Link></li>
              <li><Link href="/carrinho" className="text-white/60 hover:text-accent transition-colors text-sm">Meu Pedido</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-bold text-white text-lg">Peça Já o Seu</h4>
            <ul className="space-y-3 text-white/70 text-sm">
              <li className="flex items-center">
                <Phone className="h-4 w-4 mr-3 text-primary shrink-0" />
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                  WhatsApp: {footerSettings.whatsappDisplay}
                </a>
              </li>
              <li className="flex items-start">
                <Truck className="h-4 w-4 mr-3 text-accent shrink-0 mt-0.5" />
                <span>{footerSettings.deliveryNote}</span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-heading font-bold text-lg">Acompanhamentos</h4>
            <ul className="space-y-2">
              <li className="flex items-start gap-2.5 text-sm text-white/70">
                <Sparkles className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                <span>{footerSettings.extraNote}</span>
              </li>
              {footerSettings.verse && (
                <li className="text-xs text-white/40 italic pt-1">
                  {footerSettings.verse}
                </li>
              )}
            </ul>
          </div>
          
        </div>
        
        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-white/40">
          <p>&copy; {new Date().getFullYear()} {footerSettings.copyrightName}. Todos os direitos reservados.</p>
          <div className="flex items-center gap-4">
            <p>{footerSettings.slogan}</p>
            <Link
              href="/admin"
              className="text-white/20 hover:text-white/60 transition-colors text-[11px]"
              aria-label="Área Administrativa"
            >
              Adm
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
