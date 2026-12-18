import { useCatalog } from '../context/CatalogContext'
import { formatKgs, formatUsd } from '../utils/prices'
import './Price.css'

export function Price({ usd, prefix = '' }: { usd: number; prefix?: string }) {
  const { exchangeRate } = useCatalog()
  return (
    <span className="price-display">
      <strong className="price-primary">{prefix}{exchangeRate ? '≈ ' + formatKgs(usd * exchangeRate.rate) : formatUsd(usd)}</strong>
      {exchangeRate && <span className="price-secondary">{formatUsd(usd)} USD</span>}
    </span>
  )
}
