import { useSearchParams, Link } from 'react-router-dom'
import { ArrowUpRight, Columns2, RotateCcw } from 'lucide-react'
import { Price } from '../components/Price'
import { useCatalog } from '../context/CatalogContext'
import type { ApiCarModel } from '../types/api'
import './ComparePage.css'

type Side = 'left' | 'right'

function resolveModel(models: ApiCarModel[], slug: string | null, fallback: ApiCarModel | undefined) {
  return models.find((model) => model.slug === slug) ?? fallback
}

export function ComparePage() {
  const { models, loading, error, reload } = useCatalog()
  const [params, setParams] = useSearchParams()
  const left = resolveModel(models, params.get('left'), models[0])
  const right = resolveModel(models, params.get('right'), models.find((model) => model.slug !== left?.slug) ?? models[0])

  function updateSelection(side: Side, value: string, kind: 'model' | 'trim') {
    const next = new URLSearchParams(params)
    const other = side === 'left' ? right : left
    if (other) next.set(side === 'left' ? 'right' : 'left', other.slug)
    if (kind === 'model') {
      next.set(side, value)
      next.delete(side + 'Trim')
    } else {
      next.set(side + 'Trim', value)
    }
    setParams(next, { replace: true })
  }

  if (loading) return <section className="compare-page section-pad"><div className="container"><p role="status">Загружаем автомобили…</p></div></section>
  if (error) return <section className="compare-page section-pad"><div className="container"><p role="alert">{error}</p><button type="button" onClick={reload}>Попробовать снова</button></div></section>
  if (!left || !right) return <section className="compare-page section-pad"><div className="container"><p>В каталоге пока нет автомобилей.</p></div></section>

  const sides = ([['left', left], ['right', right]] as const).map(([side, model]) => ({
    side,
    model,
    trim: model.trims.find((trim) => trim.name === params.get(side + 'Trim')) ?? model.trims[0],
  }))

  return (
    <section className="compare-page section-pad">
      <div className="container">
        <span className="eyebrow"><i /><Columns2 size={14} /> Модельный ряд</span>
        <div className="compare-heading">
          <div><h1>Сравнение <span>Subaru</span></h1><p>Выберите две модели и комплектации, чтобы сравнить цены и оснащение.</p></div>
          {params.toString() && <button type="button" className="compare-reset" onClick={() => setParams({}, { replace: true })}><RotateCcw size={15} /> Сбросить</button>}
        </div>
        <div className="compare-select-grid">
          {sides.map(({ side, model, trim }, index) => <article className="compare-select-card" key={side}>
            <div className="compare-image"><img src={trim?.image ?? model.image} alt={'Subaru ' + model.name + (trim ? ' ' + trim.name : '')} /></div>
            <div className="compare-select-body">
              <span className="compare-number">Автомобиль 0{index + 1}</span>
              <label>Модель
                <select value={model.slug} onChange={(event) => updateSelection(side, event.target.value, 'model')}>
                  {models.map((option) => <option key={option.slug} value={option.slug}>Subaru {option.name}</option>)}
                </select>
              </label>
              <label>Комплектация
                <select value={trim?.name ?? ''} disabled={!trim} onChange={(event) => updateSelection(side, event.target.value, 'trim')}>
                  {model.trims.map((option) => <option key={option.name} value={option.name}>{option.name}</option>)}
                </select>
              </label>
              <Link to={'/catalog/' + model.slug}>О модели <ArrowUpRight size={14} /></Link>
            </div>
          </article>)}
        </div>
        <div className="compare-specs" aria-label="Характеристики автомобилей">
          <section className="compare-row"><h2>Цена</h2><div className="compare-values">
            {sides.map(({ side, model, trim }) => <div key={side}>{trim ? <Price usd={trim.price} /> : <Price usd={model.priceFrom} prefix="от " />}</div>)}
          </div></section>
          <section className="compare-row"><h2>Модельный год</h2><div className="compare-values">
            {sides.map(({ side, model }) => <div key={side}>{model.year}</div>)}
          </div></section>
          <section className="compare-row"><h2>Тип автомобиля</h2><div className="compare-values">
            {sides.map(({ side, model }) => <div key={side}>{model.type}</div>)}
          </div></section>
          <section className="compare-row"><h2>Оснащение</h2><div className="compare-values">
            {sides.map(({ side, trim }) => <div key={side}>{trim ? <ul>{trim.features.map((feature) => <li key={feature}>{feature}</li>)}</ul> : 'Нет данных'}</div>)}
          </div></section>
          <section className="compare-row"><h2>Цвета кузова</h2><div className="compare-values">
            {sides.map(({ side, model, trim }) => <div key={side}>
              <div className="compare-colors">{(trim?.colors ?? model.colors).map((color) => <span key={color}>{color}</span>)}</div>
              {!trim?.colors && <small>Палитра модели, доступность зависит от комплектации.</small>}
            </div>)}
          </div></section>
        </div>
        <p className="compare-note">Цены основаны на MSRP США. Суммы в сомах ориентировочные.</p>
      </div>
    </section>
  )
}
