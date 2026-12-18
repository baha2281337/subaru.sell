import { ArrowLeft, ArrowUpRight, RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ModelCard } from '../components/ModelCard'
import { useCatalog } from '../context/CatalogContext'
import { formatKgs, formatUsd } from '../utils/prices'

export function CatalogPage() {
  const { models, loading, error, reload, exchangeRate } = useCatalog()
  const [query, setQuery] = useState('')
  const [year, setYear] = useState('all')
  const [maxPrice, setMaxPrice] = useState(50000)
  const [sort, setSort] = useState<'recommended' | 'asc' | 'desc'>('recommended')
  const years = [...new Set(models.map((model) => model.year))].sort((a, b) => b - a)
  const visibleModels = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('ru')
    const filtered = models.filter((model) => {
      const matchesQuery = !normalizedQuery || `${model.name} ${model.type} ${model.tag ?? ''}`.toLocaleLowerCase('ru').includes(normalizedQuery)
      return matchesQuery && (year === 'all' || model.year === Number(year)) && model.priceFrom <= maxPrice
    })
    if (sort === 'asc') return filtered.sort((a, b) => a.priceFrom - b.priceFrom)
    if (sort === 'desc') return filtered.sort((a, b) => b.priceFrom - a.priceFrom)
    return filtered
  }, [maxPrice, models, query, sort, year])
  const hasFilters = query.length > 0 || year !== 'all' || maxPrice < 50000 || sort !== 'recommended'
  const resetFilters = () => { setQuery(''); setYear('all'); setMaxPrice(50000); setSort('recommended') }

  return (
    <section className="catalog-page section-pad">
      <div className="container">
        <Link className="back-link" to="/"><ArrowLeft size={15} /> На главную</Link>
        <span className="eyebrow"><i />Модельный ряд SUBARU KG</span>
        <div className="catalog-title-row"><h1>Каталог <span>Subaru</span></h1><p>Найдите автомобиль для города, гор и всего, что между ними.</p></div>
        {error ? <div className="api-message" role="alert"><p>{error} Проверьте, что backend запущен.</p><button type="button" onClick={reload}>Попробовать снова</button></div> : <>
        <div className="catalog-controls" aria-label="Фильтры каталога">
          <label className="catalog-search"><Search size={18} aria-hidden="true" /><span className="sr-only">Поиск модели</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Модель или тип автомобиля" /></label>
          <div className="catalog-filter-row">
            <label className="catalog-select"><span>Год выпуска</span><select value={year} onChange={(event) => setYear(event.target.value)}><option value="all">Все годы</option>{years.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
            <label className="catalog-budget"><span>Цена до <strong>{exchangeRate ? formatKgs(maxPrice * exchangeRate.rate) : formatUsd(maxPrice)}</strong></span><input type="range" min="25000" max="50000" step="1000" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} aria-label="Максимальная цена" aria-valuetext={exchangeRate ? formatKgs(maxPrice * exchangeRate.rate) : formatUsd(maxPrice)} /></label>
            <label className="catalog-select catalog-sort"><span>Сортировка</span><select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}><option value="recommended">Рекомендуемые</option><option value="asc">Сначала дешевле</option><option value="desc">Сначала дороже</option></select></label>
          </div>
        </div>
        <div className="catalog-results"><span><SlidersHorizontal size={15} /> Найдено моделей: <strong>{visibleModels.length}</strong></span>{hasFilters && <button type="button" onClick={resetFilters}><RotateCcw size={14} /> Сбросить</button>}</div>
        {loading ? <p className="catalog-loading" role="status">Загружаем модели Subaru…</p> : visibleModels.length ? <div className="models-grid">{visibleModels.map((model, index) => <ModelCard key={model.name} model={model} index={index} />)}</div> : <div className="catalog-empty"><strong>По этим условиям моделей не нашлось</strong><p>Попробуйте изменить фильтры или сбросить их.</p><button type="button" onClick={resetFilters}>Сбросить фильтры</button></div>}
        </>}
        <div className="catalog-note"><span>Не знаете, с чего начать?</span><Link to="/#contacts">Поможем выбрать <ArrowUpRight size={16} /></Link></div>
      </div>
    </section>
  )
}
