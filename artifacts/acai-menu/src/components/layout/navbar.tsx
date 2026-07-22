import * as React from "react"
import { Link, useLocation } from "wouter"
import { ShoppingCart, Menu, X } from "lucide-react"
import { useCart } from "@/hooks/use-cart"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

export function NavBar() {
  const [location] = useLocation()
  const { itemCount } = useCart()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false)

  const navLinks = [
    { href: "/", label: "Início" },
    { href: "/cardapio", label: "Cardápio" },
    { href: "/carrinho", label: "Carrinho" },
  ]

  // Close mobile menu on route change
  React.useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [location])

  return (
    <nav className="sticky top-0 z-50 w-full glass-card border-b-0 border-b border-card-border/50 transition-all duration-300">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link href="/" className="flex items-center gap-2">
            <span className="font-heading font-black text-2xl tracking-tighter text-gradient">
              AÇAÍ<span className="text-white">VIBE</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <div className="flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-sm font-semibold transition-colors hover:text-accent",
                    location === link.href ? "text-accent" : "text-white/80"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            
            <Link href="/carrinho">
              <Button variant="accent" className="rounded-full px-6 font-bold shadow-[0_0_20px_rgba(255,215,0,0.3)]">
                <ShoppingCart className="mr-2 h-5 w-5" />
                <span className="mr-2">Meu Pedido</span>
                {itemCount > 0 && (
                  <span className="bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Button>
            </Link>
          </div>

          {/* Mobile Cart & Menu Toggle */}
          <div className="flex md:hidden items-center gap-4">
            <Link href="/carrinho" className="relative p-2">
              <ShoppingCart className="h-6 w-6 text-white" />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 bg-accent text-accent-foreground text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-white p-2 focus:outline-none"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-card border-t border-card-border overflow-hidden"
          >
            <div className="flex flex-col px-4 py-6 gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-lg font-semibold py-2 px-4 rounded-lg transition-colors",
                    location === link.href ? "bg-primary/20 text-accent" : "text-white/80 hover:bg-white/5"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/cardapio" className="mt-4">
                <Button variant="accent" className="w-full text-lg h-14">Fazer Pedido</Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
