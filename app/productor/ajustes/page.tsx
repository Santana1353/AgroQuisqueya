import type { Metadata } from 'next'
import { ProducerSettings } from '@/components/producer/producer-settings'

export const metadata: Metadata = { title: 'Entrega y finca' }

export default function ProducerSettingsPage() {
  return <ProducerSettings />
}
