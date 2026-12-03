import type { Metadata } from 'next'
import { ProducerShell } from '@/components/producer/producer-shell'

export const metadata: Metadata = { title: { default: 'Panel del productor', template: '%s · Panel del productor' } }

export default function ProducerLayout({ children }: { children: React.ReactNode }) {
  return <ProducerShell>{children}</ProducerShell>
}
