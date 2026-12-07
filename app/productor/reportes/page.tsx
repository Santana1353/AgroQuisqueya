import type { Metadata } from 'next'
import { ProducerReports } from '@/components/producer/producer-reports'

export const metadata: Metadata = { title: 'Reportes de ventas' }

export default function ProducerReportsPage() {
  return <ProducerReports />
}
