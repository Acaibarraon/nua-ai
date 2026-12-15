import { cn } from "@/lib/utils"
import { useMenuStore } from "@/hooks/use-menu-store"

interface NuCopoLogoProps {
  size?: "sm" | "md" | "lg"
  withPill?: boolean
  src?: string
  className?: string
}

export function NuCopoLogo({ size = "md", withPill = false, src, className }: NuCopoLogoProps) {
  const { footerSettings } = useMenuStore()
  const logoSrc = src || footerSettings.logoUrl || "/images/nucopo-logo.png"

  const sizeClasses = {
    sm: "h-11 sm:h-13",
    md: "h-14 sm:h-16",
    lg: "h-20 sm:h-24",
  }[size]

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center select-none",
        withPill && "rounded-2xl bg-white/95 px-4 py-1.5 shadow-[0_4px_20px_rgba(255,255,255,0.18)] border border-white/60",
        sizeClasses,
        className
      )}
    >
      <img
        src={logoSrc}
        alt={footerSettings.copyrightName || "Nu Copo Açaí"}
        className="h-full w-auto object-contain"
      />
    </div>
  )
}
