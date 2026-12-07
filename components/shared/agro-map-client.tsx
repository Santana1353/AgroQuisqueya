
'use client'

import { useEffect, useState } from 'react'

import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  Polyline,
  useMapEvents,
} from 'react-leaflet'

import 'leaflet/dist/leaflet.css'

import type { GeoPoint } from '@/lib/data'
import type { AgroMapLocation } from './agro-map'

type AgroMapClientProps = {
  locations: AgroMapLocation[]
  height: string
  zoom: number
  selectable?: boolean
  selectedLocation?: GeoPoint
  onLocationSelect?: (location: GeoPoint) => void
}

type RouteResponse = {
  code: string
  routes?: {
    geometry: {
      coordinates: [number, number][]
    }
    distance: number
    duration: number
  }[]
}

const DOMINICAN_REPUBLIC_CENTER: [number, number] = [
  18.7357,
  -70.1627,
]

const markerColors = {
  productor: '#27864b',
  destino: '#2563eb',
  recogida: '#d97706',
}

const markerLabels = {
  productor: 'Productor',
  destino: 'Destino de entrega',
  recogida: 'Punto de recogida',
}

function MapClickHandler({
  enabled,
  onSelect,
}: {
  enabled: boolean
  onSelect?: (location: GeoPoint) => void
}) {
  useMapEvents({
    click(event) {
      if (!enabled || !onSelect) return

      onSelect({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      })
    },
  })

  return null
}

export default function AgroMapClient({
  locations,
  height,
  zoom,
  selectable = false,
  selectedLocation,
  onLocationSelect,
}: AgroMapClientProps) {
  const [routePositions, setRoutePositions] =
    useState<[number, number][]>([])

  const [routeInfo, setRouteInfo] = useState<{
    distance: number
    duration: number
  } | null>(null)

  const [routeLoading, setRouteLoading] = useState(false)

  const origin = locations.find(
    (location) => location.type === 'productor'
  )

  const destination = locations.find(
    (location) => location.type === 'destino'
  )

  useEffect(() => {
    if (
      !origin ||
      !destination ||
      selectable
    ) {
      setRoutePositions([])
      setRouteInfo(null)
      setRouteLoading(false)
      return
    }

    const controller = new AbortController()

    async function calculateRoute() {
      setRouteLoading(true)
      setRoutePositions([])
      setRouteInfo(null)

      try {
        const url =
          `https://router.project-osrm.org/route/v1/driving/` +
          `${origin!.longitude},${origin!.latitude};` +
          `${destination!.longitude},${destination!.latitude}` +
          '?overview=full&geometries=geojson'

        const response = await fetch(url, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('No se pudo calcular la ruta.')
        }

        const data: RouteResponse = await response.json()

        if (
          data.code !== 'Ok' ||
          !data.routes?.length
        ) {
          throw new Error('No se encontró una ruta.')
        }

        const route = data.routes[0]

        const positions: [number, number][] =
          route.geometry.coordinates.map(
            ([longitude, latitude]) => [
              latitude,
              longitude,
            ]
          )

        setRoutePositions(positions)

        setRouteInfo({
          distance: route.distance / 1000,
          duration: route.duration / 60,
        })
      } catch (error) {
        if (
          error instanceof Error &&
          error.name === 'AbortError'
        ) {
          return
        }

        console.error('Error calculando ruta:', error)
        setRoutePositions([])
        setRouteInfo(null)
      } finally {
        if (!controller.signal.aborted) {
          setRouteLoading(false)
        }
      }
    }

    calculateRoute()

    return () => controller.abort()
  }, [
    origin?.latitude,
    origin?.longitude,
    destination?.latitude,
    destination?.longitude,
    selectable,
  ])

  return (
    <div className="relative w-full" style={{ height }}>
      <MapContainer
        center={
          selectedLocation
            ? [
                selectedLocation.latitude,
                selectedLocation.longitude,
              ]
            : DOMINICAN_REPUBLIC_CENTER
        }
        zoom={selectedLocation ? 13 : zoom}
        scrollWheelZoom
        className="z-0 h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler
          enabled={selectable}
          onSelect={onLocationSelect}
        />

        {/* RUTA POR CARRETERA */}

        {routePositions.length > 0 && (
          <>
            <Polyline
              positions={routePositions}
              pathOptions={{
                color: '#2563eb',
                weight: 6,
                opacity: 0.85,
              }}
            />

            <Polyline
              positions={routePositions}
              pathOptions={{
                color: '#ffffff',
                weight: 2,
                opacity: 0.9,
              }}
            />
          </>
        )}

        {/* MARCADORES */}

        {locations.map((location) => {
          const type = location.type ?? 'productor'

          return (
            <CircleMarker
              key={location.id}
              center={[
                location.latitude,
                location.longitude,
              ]}
              radius={9}
              pathOptions={{
                color: markerColors[type],
                fillColor: markerColors[type],
                fillOpacity: 0.85,
                weight: 2,
              }}
            >
              <Popup>
                <div className="min-w-40">
                  <strong>{location.name}</strong>

                  <p className="mt-1 text-sm">
                    {markerLabels[type]}
                  </p>

                  {location.description && (
                    <p className="mt-1 text-sm">
                      {location.description}
                    </p>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          )
        })}

        {selectedLocation && (
          <CircleMarker
            center={[
              selectedLocation.latitude,
              selectedLocation.longitude,
            ]}
            radius={11}
            pathOptions={{
              color: '#15803d',
              fillColor: '#22c55e',
              fillOpacity: 1,
              weight: 3,
            }}
          >
            <Popup>
              <strong>
                Ubicación seleccionada
              </strong>
            </Popup>
          </CircleMarker>
        )}
      </MapContainer>

      {/* INFORMACIÓN DE LA RUTA */}

      {!selectable && origin && destination && (
        <div className="absolute top-3 right-3 z-400 max-w-64 rounded-lg border bg-white p-3 text-xs text-gray-800 shadow-md">
          <p className="font-semibold">
            <MapPinLabel />
            Ruta de entrega
          </p>

          {routeLoading ? (
            <p className="mt-2 text-gray-600">
              Calculando recorrido...
            </p>
          ) : routeInfo ? (
            <>
              <p className="mt-2">
                Distancia: {routeInfo.distance.toFixed(2)} km
              </p>

              <p className="mt-1">
                Duración estimada: {Math.round(routeInfo.duration)} minutos
              </p>

              <p className="mt-2 text-gray-500">
                Recorrido por carretera. El tiempo es aproximado.
              </p>
            </>
          ) : (
            <p className="mt-2 text-gray-600">
              No fue posible calcular la ruta. Comprueba la conexión o las ubicaciones.
            </p>
          )}
        </div>
      )}

      {/* LEYENDA */}

      <div className="absolute bottom-3 left-3 z-400 rounded-lg border bg-white p-3 text-xs shadow-md">
        <p className="mb-2 font-semibold text-gray-800">
          Referencias del mapa
        </p>

        {Object.entries(markerLabels).map(([type, label]) => (
          <div
            key={type}
            className="mb-1 flex items-center gap-2 text-gray-700"
          >
            <span
              className="size-3 rounded-full"
              style={{
                backgroundColor:
                  markerColors[type as keyof typeof markerColors],
              }}
            />

            {label}
          </div>
        ))}

        {!selectable && (
          <div className="mt-2 flex items-center gap-2 text-gray-700">
            <span className="h-1 w-5 rounded bg-blue-600" />
            Ruta por carretera
          </div>
        )}
      </div>
    </div>
  )
}

function MapPinLabel() {
  return (
    <span className="mr-1 text-blue-600">
      ●
    </span>
  )
}
