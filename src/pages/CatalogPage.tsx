import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ModelCard } from '../components/ModelCard'
import { carModels } from '../data/models'

export function CatalogPage() {
  return (
    <section className="catalog-page section-pad">
      <div className="container">
        <Link className="back-link" to="/"><ArrowLeft size={15} /> На главную</Link>
        <span className="eyebrow"><i />Модельный ряд SUBARU KG</span>
        <div className="catalog-title-row"><h1>Каталог <span>Subaru</span></h1><p>Найдите автомобиль для города, гор и всего, что между ними.</p></div>
        <div className="models-grid">{carModels.map((model, index) => <ModelCard key={model.name} model={model} index={index} />)}</div>
        <div className="catalog-note"><span>Не знаете, с чего начать?</span><Link to="/#contacts">Поможем выбрать <ArrowUpRight size={16} /></Link></div>
      </div>
    </section>
  )
}
