
'use client'

import dynamic from 'next/dynamic'
import type { GeoPoint } from '@/lib/data'

export type AgroMapLocation = {
  id: string
  name: string
  description?: string
  latitude: number
  longitude: number
  type?: 'productor' | 'destino' | 'recogida'
}

type AgroMapProps = {
  locations: AgroMapLocation[]
  height?: string
  zoom?: number
  selectable?: boolean
  selectedLocation?: GeoPoint
  onLocationSelect?: (location: GeoPoint) => void
}

const AgroMapClient = dynamic(
  () => import('./agro-map-client'),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex items-center justify-center rounded-xl border bg-muted text-sm text-muted-foreground"
        style={{ height: '420px' }}
      >
        Cargando mapa de AgroQuisqueya...
      </div>
    ),
  }
)

export function AgroMap({
  locations,
  height = '420px',
  zoom = 8,
  selectable = false,
  selectedLocation,
  onLocationSelect,
}: AgroMapProps) {
  const validLocations = locations.filter(
    (location) =>
      Number.isFinite(location.latitude) &&
      Number.isFinite(location.longitude) &&
      location.latitude >= -90 &&
      location.latitude <= 90 &&
      location.longitude >= -180 &&
      location.longitude <= 180
  )

  const validSelectedLocation =
    selectedLocation &&
    Number.isFinite(selectedLocation.latitude) &&
    Number.isFinite(selectedLocation.longitude) &&
    selectedLocation.latitude >= -90 &&
    selectedLocation.latitude <= 90 &&
    selectedLocation.longitude >= -180 &&
    selectedLocation.longitude <= 180
      ? selectedLocation
      : undefined

  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <AgroMapClient
        locations={validLocations}
        height={height}
        zoom={zoom}
        selectable={selectable}
        selectedLocation={validSelectedLocation}
        onLocationSelect={onLocationSelect}
      />
    </div>
  )
}
