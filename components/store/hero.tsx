import Image from 'next/image'
import Link from 'next/link'
import { BadgeCheck, Leaf, Truck } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-4 md:pt-8">
      <div className="relative overflow-hidden rounded-2xl bg-primary text-primary-foreground">
        <Image
          src="/images/hero.png"
          alt="Productor dominicano sosteniendo una caja de vegetales frescos en su finca"
          fill
          priority
          sizes="(min-width: 1152px) 1152px, 100vw"
          className="object-cover opacity-40 md:opacity-100 md:[mask-image:linear-gradient(to_right,transparent_35%,black_70%)]"
        />
        <div className="relative flex max-w-xl flex-col gap-4 p-6 md:p-10">
          <p className="w-fit rounded-full bg-highlight px-3 py-1 text-xs font-semibold text-highlight-foreground">
            Directo del productor
          </p>
          <h1 className="font-serif text-3xl leading-tight font-semibold text-balance md:text-5xl">
            Del campo dominicano a tu mesa, sin intermediarios.
          </h1>
          <p className="text-pretty text-primary-foreground/85 md:text-lg">
            Compra al detalle para tu casa o al por mayor para tu negocio, con precios justos para quienes cultivan.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="#catalogo" className={cn(buttonVariants({ size: 'lg' }), 'bg-highlight text-highlight-foreground hover:bg-highlight/90')}>
              Explorar productos
            </Link>
            <Link
              href="/registro?tipo=productor"
              className={cn(buttonVariants({ size: 'lg', variant: 'outline' }), 'border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground')}
            >
              Soy productor
            </Link>
          </div>
        </div>
      </div>
      <ul className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
        {[
          { icon: Leaf, text: 'Cosechas frescas de todo el país' },
          { icon: BadgeCheck, text: 'Pago seguro con tarjeta' },
          { icon: Truck, text: 'Delivery o recogida en finca' },
        ].map((item) => (
          <li key={item.text} className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2.5 text-secondary-foreground">
            <item.icon className="size-4 shrink-0" aria-hidden="true" />
            {item.text}
          </li>
        ))}
      </ul>
    </section>
  )
}
