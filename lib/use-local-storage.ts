
'use client'

import { useEffect, useState } from 'react'

export function useLocalStorage<T>(
  key: string,
  initialValue: T
) {
  const [value, setValue] = useState<T>(initialValue)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key)

      if (saved !== null) {
        setValue(JSON.parse(saved) as T)
      }
    } catch (error) {
      console.error('Error al recuperar los datos:', error)
    } finally {
      setLoaded(true)
    }
  }, [key])

  useEffect(() => {
    if (!loaded) return

    try {
      localStorage.setItem(
        key,
        JSON.stringify(value)
      )
    } catch (error) {
      console.error('Error al guardar los datos:', error)
    }
  }, [key, value, loaded])

  return [value, setValue, loaded] as const
}
