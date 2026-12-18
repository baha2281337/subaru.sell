import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { CarModel } from '../types'
import { Price } from './Price'
import { FavoriteButton } from './FavoriteButton'

export function ModelCard({ model, index }: { model: CarModel; index: number }) {
  return (
    <article className="model-card" style={{ animationDelay: `${index * 70}ms` }}>
      <Link className="model-card-link" to={`/catalog/${model.slug}`}>
      <div className="model-image-wrap"><img src={model.image} alt={`Subaru ${model.name}`} loading="lazy" /><span className="model-tag">{model.tag}</span><span className="model-arrow"><ArrowUpRight size={18} /></span></div>
      <div className="model-card-info"><div><h3>Subaru {model.name}</h3><p>{model.type}</p><div className="model-card-price"><Price usd={model.priceFrom} prefix="от " /></div></div><span className="model-card-more">Подробнее <ArrowUpRight size={14} /></span></div>
      </Link>
      <FavoriteButton slug={model.slug} name={model.name} />
    </article>
  )
}
