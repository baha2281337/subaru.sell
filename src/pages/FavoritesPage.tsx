import { ArrowUpRight, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ModelCard } from '../components/ModelCard'
import { useCatalog } from '../context/CatalogContext'
import { useFavorites } from '../context/FavoritesContext'

export function FavoritesPage() {
  const { models, loading, error, reload } = useCatalog()
  const { favorites } = useFavorites()
  const selected = favorites.flatMap((slug) => {
    const model = models.find((item) => item.slug === slug)
    return model ? [model] : []
  })

  return (
    <section className="favorites-page section-pad">
      <div className="container">
        <span className="eyebrow"><i /><Heart size={14} /> Ваш выбор</span>
        <h1>Избранные <span>Subaru</span></h1>
        <p className="favorites-intro">Автомобили, которые вы сохранили в этом браузере.</p>
        {loading ? <p role="status">Загружаем автомобили…</p> : error ? (
          <div className="favorites-empty" role="alert"><p>{error}</p><button type="button" onClick={reload}>Попробовать снова</button></div>
        ) : selected.length ? (
          <div className="models-grid">{selected.map((model, index) => <ModelCard key={model.slug} model={model} index={index} />)}</div>
        ) : (
          <div className="favorites-empty">
            <h2>Пока ничего не сохранено</h2>
            <p>Нажмите на сердечко у модели в каталоге.</p>
            <Link to="/catalog">Перейти в каталог <ArrowUpRight size={15} /></Link>
          </div>
        )}
      </div>
    </section>
  )
}
