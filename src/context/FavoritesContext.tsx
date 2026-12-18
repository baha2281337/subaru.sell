import { createContext, useCallback, useContext, useEffect, useState, type PropsWithChildren } from 'react'

const storageKey = 'subaru-kg-favorites'
type FavoritesContextValue = {
  favorites: string[]
  toggleFavorite: (slug: string) => void
}
const FavoritesContext = createContext<FavoritesContextValue | null>(null)

function parseFavorites(value: string | null): string[] {
  if (!value) return []
  try {
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? [...new Set(parsed.filter((item): item is string => typeof item === 'string' && /^[a-z0-9-]+$/.test(item)))] : []
  } catch {
    return []
  }
}

function readFavorites() {
  try { return parseFavorites(window.localStorage.getItem(storageKey)) } catch { return [] }
}

export function FavoritesProvider({ children }: PropsWithChildren) {
  const [favorites, setFavorites] = useState<string[]>(readFavorites)
  const toggleFavorite = useCallback((slug: string) => {
    setFavorites((current) => current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug])
  }, [])

  useEffect(() => {
    try { window.localStorage.setItem(storageKey, JSON.stringify(favorites)) } catch { /* Keep favorites in memory when storage is unavailable. */ }
  }, [favorites])

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) setFavorites(parseFavorites(event.newValue))
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  return <FavoritesContext.Provider value={{ favorites, toggleFavorite }}>{children}</FavoritesContext.Provider>
}

export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (!context) throw new Error('useFavorites must be used inside FavoritesProvider')
  return context
}
