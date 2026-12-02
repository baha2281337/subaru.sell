import { ArrowUpRight } from 'lucide-react'
import type { CarModel } from '../types'

export function ModelCard({ model, index }: { model: CarModel; index: number }) {
  return (
    <a className="model-card" href="#contacts" style={{ animationDelay: `${index * 70}ms` }}>
      <div className="model-image-wrap"><img src={model.image} alt={`Subaru ${model.name}`} loading="lazy" /><span className="model-tag">{model.tag}</span><span className="model-arrow"><ArrowUpRight size={18} /></span></div>
      <div className="model-card-info"><div><h3>Subaru {model.name}</h3><p>{model.type}</p></div><span className="model-card-more">Подробнее <ArrowUpRight size={14} /></span></div>
    </a>
  )
}
