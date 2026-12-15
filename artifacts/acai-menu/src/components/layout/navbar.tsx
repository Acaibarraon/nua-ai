import { Link } from "wouter"
import { ShoppingCart } from "lucide-react"
import { useCart } from "@/hooks/use-cart"
import { Button } from "@/components/ui/button"
import { NuCopoLogo } from "@/components/brand/nu-copo-logo"

export function NavBar() {
  const { itemCount } = useCart()

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-purple-200/70 shadow-sm transition-all duration-300">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link href="/" className="flex items-center group hover:scale-[1.03] transition-transform">
            <NuCopoLogo size="sm" />
          </Link>

          <Link href="/carrinho">
            <Button
              variant="accent"
              className="rounded-full px-4 sm:px-6 h-11 font-bold shadow-[0_0_20px_rgba(255,215,0,0.3)]"
            >
              <ShoppingCart className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-sm sm:text-base">Meu Pedido</span>
              {itemCount > 0 && (
                <span className="ml-2 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  )
}
