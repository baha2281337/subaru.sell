import { useEffect, useState, type FormEvent } from 'react'
import { Banknote } from 'lucide-react'
import { useCatalog } from '../context/CatalogContext'
import type { ExchangeRate } from '../types/api'
import './ExchangeRateSettings.css'

const dateFormatter = new Intl.DateTimeFormat('ru-KG', { dateStyle: 'medium', timeZone: 'Asia/Bishkek' })

export function ExchangeRateSettings({ onSessionExpired }: { onSessionExpired: () => void }) {
  const { exchangeRate, updateExchangeRate } = useCatalog()
  const [value, setValue] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (exchangeRate) setValue(String(exchangeRate.rate))
  }, [exchangeRate])

  async function saveRate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)
    setError(null)
    const rate = Number(value.replace(',', '.'))
    if (!Number.isFinite(rate) || rate < 1 || rate > 1000) {
      setError('Укажите число от 1 до 1000.')
      return
    }
    setSaving(true)
    try {
      const response = await fetch('/api/admin/exchange-rate', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rate }),
      })
      const data = await response.json() as ExchangeRate & { error?: string }
      if (response.status === 401) { onSessionExpired(); return }
      if (!response.ok) throw new Error(data.error ?? 'Не удалось сохранить курс.')
      updateExchangeRate(data)
      setMessage('Курс сохранён.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось сохранить курс.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <details className="rate-settings">
      <summary><Banknote size={17} /> Курс USD к сому <span>{exchangeRate ? exchangeRate.rate.toLocaleString('ru-KG') + ' сом' : 'Нет данных'}</span></summary>
      <p>{exchangeRate ? (exchangeRate.source === 'nbkr_reference' ? 'Начальный ориентир НБКР' : 'Установлен вручную') + ' · ' + dateFormatter.format(new Date(exchangeRate.updatedAt)) : 'Текущий курс недоступен.'}</p>
      <p><a href="https://www.nbkr.kg/index1.jsp?item=1562&lang=RUS" target="_blank" rel="noreferrer">Курсы НБКР ↗</a></p>
      <form onSubmit={saveRate}>
        <label>Сомов за 1 USD
          <input type="text" inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} required />
        </label>
        <button type="submit" disabled={saving}>{saving ? 'Сохраняем…' : 'Сохранить курс'}</button>
      </form>
      {message && <p className="rate-success" role="status">{message}</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}
    </details>
  )
}
