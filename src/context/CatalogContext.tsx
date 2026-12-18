import { createContext, useCallback, useContext, useEffect, useState, type PropsWithChildren } from 'react'
import type { ApiCarModel, ExchangeRate } from '../types/api'

type CatalogContextValue = {
  models: ApiCarModel[]
  loading: boolean
  error: string | null
  reload: () => void
  exchangeRate: ExchangeRate | null
  updateExchangeRate: (rate: ExchangeRate) => void
}

const CatalogContext = createContext<CatalogContextValue | null>(null)

export function CatalogProvider({ children }: PropsWithChildren) {
  const [models, setModels] = useState<ApiCarModel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [exchangeRate, setExchangeRate] = useState<ExchangeRate | null>(null)
  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    fetch('/api/models', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Не удалось загрузить каталог.')
        return response.json() as Promise<ApiCarModel[]>
      })
      .then(setModels)
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return
        setError(cause instanceof Error ? cause.message : 'Не удалось загрузить каталог.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [reloadKey])

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/exchange-rate', { signal: controller.signal })
      .then(async (response) => response.ok ? response.json() as Promise<ExchangeRate> : null)
      .then((rate) => { if (rate && !controller.signal.aborted) setExchangeRate(rate) })
      .catch(() => { /* Prices remain available in USD if the rate cannot be loaded. */ })
    return () => controller.abort()
  }, [reloadKey])

  return <CatalogContext.Provider value={{ models, loading, error, reload, exchangeRate, updateExchangeRate: setExchangeRate }}>{children}</CatalogContext.Provider>
}

export function useCatalog() {
  const context = useContext(CatalogContext)
  if (!context) throw new Error('useCatalog must be used inside CatalogProvider')
  return context
}
