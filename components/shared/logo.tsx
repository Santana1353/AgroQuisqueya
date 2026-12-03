import Link from 'next/link'
import { Sprout } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({ href = '/', className, inverted = false }: { href?: string; className?: string; inverted?: boolean }) {
  return (
    <Link href={href} className={cn('flex items-center gap-2', className)} aria-label="AgroQuisqueya, inicio">
      <span
        className={cn(
          'flex size-8 items-center justify-center rounded-lg',
          inverted ? 'bg-sidebar-primary text-sidebar-primary-foreground' : 'bg-primary text-primary-foreground',
        )}
      >
        <Sprout className="size-4.5" aria-hidden="true" />
      </span>
      <span className="font-serif text-lg font-semibold tracking-tight">
        Agro<span className={inverted ? 'text-sidebar-primary' : 'text-primary'}>Quisqueya</span>
      </span>
    </Link>
  )
}
