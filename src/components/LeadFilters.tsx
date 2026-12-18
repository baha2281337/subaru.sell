import { RotateCcw, Search } from 'lucide-react'
import './LeadFilters.css'

type Option = { value: string; label: string }

type LeadFiltersProps = {
  query: string
  model: string
  status: string
  models: Option[]
  statuses: Option[]
  onQueryChange: (value: string) => void
  onModelChange: (value: string) => void
  onStatusChange: (value: string) => void
  onReset: () => void
}

export function LeadFilters(props: LeadFiltersProps) {
  const active = Boolean(props.query || props.model !== 'all' || props.status !== 'all')

  return (
    <section className="lead-filters" aria-label="Фильтры заявок">
      <label className="lead-filter-search">
        <Search size={17} aria-hidden="true" />
        <span className="sr-only">Поиск заявки</span>
        <input type="search" value={props.query} onChange={(event) => props.onQueryChange(event.target.value)} placeholder="Имя или телефон" />
      </label>
      <div className="lead-filter-options">
        <label>Модель
          <select value={props.model} onChange={(event) => props.onModelChange(event.target.value)}>
            <option value="all">Все модели</option>
            {props.models.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <label>Статус
          <select value={props.status} onChange={(event) => props.onStatusChange(event.target.value)}>
            <option value="all">Все статусы</option>
            {props.statuses.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        {active && <button type="button" className="lead-filter-reset" onClick={props.onReset}><RotateCcw size={14} /> Сбросить</button>}
      </div>
    </section>
  )
}
