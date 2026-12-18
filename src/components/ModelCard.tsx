import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { CarModel } from '../types'
import { Price } from './Price'

export function ModelCard({ model, index }: { model: CarModel; index: number }) {
  return (
    <Link className="model-card" to={`/catalog/${model.slug}`} style={{ animationDelay: `${index * 70}ms` }}>
      <div className="model-image-wrap"><img src={model.image} alt={`Subaru ${model.name}`} loading="lazy" /><span className="model-tag">{model.tag}</span><span className="model-arrow"><ArrowUpRight size={18} /></span></div>
      <div className="model-card-info"><div><h3>Subaru {model.name}</h3><p>{model.type}</p><div className="model-card-price"><Price usd={model.priceFrom} prefix="от " /></div></div><span className="model-card-more">Подробнее <ArrowUpRight size={14} /></span></div>
    </Link>
  )
}
