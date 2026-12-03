import Link from 'next/link'
import { Logo } from '@/components/shared/logo'

export function SiteFooter() {
  return (
    <footer className="mb-16 border-t bg-muted/50 md:mb-0">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Conectamos directamente a productores agrícolas dominicanos con hogares y negocios. Cada productor es
            responsable de la calidad, precio e inventario de sus productos.
          </p>
        </div>
        <nav aria-label="Enlaces del sitio" className="flex gap-10 text-sm">
          <ul className="flex flex-col gap-2">
            <li className="font-medium">Compradores</li>
            <li><Link href="/" className="text-muted-foreground hover:text-foreground">Catálogo</Link></li>
            <li><Link href="/pedidos" className="text-muted-foreground hover:text-foreground">Mis pedidos</Link></li>
          </ul>
          <ul className="flex flex-col gap-2">
            <li className="font-medium">Productores</li>
            <li><Link href="/registro?tipo=productor" className="text-muted-foreground hover:text-foreground">Vender gratis</Link></li>
            <li><Link href="/productor" className="text-muted-foreground hover:text-foreground">Panel de productor</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
