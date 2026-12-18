import { useState } from 'react'
import { ArrowLeft, ArrowUpRight, ChevronDown, Columns2, ExternalLink } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useCatalog } from '../context/CatalogContext'
import { Price } from '../components/Price'
import { FavoriteButton } from '../components/FavoriteButton'

const rateDate = new Intl.DateTimeFormat('ru-KG', { dateStyle: 'medium', timeZone: 'Asia/Bishkek' })

export function ModelDetailPage() {
  const { slug } = useParams()
  const { models, loading, error, reload, exchangeRate } = useCatalog()
  const model = models.find((item) => item.slug === slug)
  const trims = model?.trims
  const [expandedTrim, setExpandedTrim] = useState<string | null>(null)

  if (loading) return <section className="catalog-page section-pad"><div className="container"><p role="status">Загружаем данные модели…</p></div></section>
  if (error) return <section className="catalog-page section-pad"><div className="container api-message" role="alert"><p>{error} Проверьте, что backend запущен.</p><button type="button" onClick={reload}>Попробовать снова</button></div></section>
  if (!model || !trims) return <section className="catalog-page section-pad"><div className="container"><h1>Модель не найдена</h1><Link to="/catalog">Вернуться в каталог</Link></div></section>

  return (
    <main className="model-detail-page">
      <section className="model-detail-hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(10,11,13,.92),rgba(10,11,13,.25)),url("${model.image}")`, backgroundPosition: model.position ?? 'center' }}>
        <div className="container model-detail-hero-content">
          <Link className="back-link" to="/catalog"><ArrowLeft size={15} /> Все модели</Link>
          <span className="eyebrow"><i />Модельный год {model.year}</span>
          <h1>Subaru <span>{model.name}</span></h1>
          <p>{model.type}. Цены, версии и оснащение по официальным материалам Subaru USA.</p>
          <div className="detail-price"><small>Стартовый MSRP в США</small><Price usd={model.priceFrom} prefix="от " /></div>
          <FavoriteButton slug={model.slug} name={model.name} variant="detail" />
          <Link className="detail-compare-link" to={'/compare?left=' + model.slug}><Columns2 size={15} /> Сравнить</Link>
          {model.status && <p className="model-status">{model.status}</p>}
        </div>
      </section>

      <section className="model-gallery" aria-label={`Фотографии Subaru ${model.name}`}>
        <div className="container">
          <div className="gallery-heading"><div><span className="eyebrow"><i />В деталях</span><h2>Subaru {model.name}<span> в кадре</span></h2></div><a href={model.galleryUrl} target="_blank" rel="noreferrer">Вся галерея Subaru <ArrowUpRight size={15} /></a></div>
          <div className={`gallery-grid gallery-count-${Math.min(model.gallery.length, 3)}`}>
            {model.gallery.slice(0, 3).map((image, index) => <a className={`gallery-photo gallery-photo-${index + 1}`} href={image} key={image} target="_blank" rel="noreferrer" aria-label={`Открыть фотографию Subaru ${model.name}`}>
              <img src={image} alt={`Subaru ${model.name} ${model.year}`} loading={index === 0 ? 'eager' : 'lazy'} />
              {index === 0 && <span className="gallery-photo-caption">{model.year} · Subaru {model.name}</span>}
            </a>)}
          </div>
        </div>
      </section>

      <section className="trims-section section-pad">
        <div className="container">
          <div className="trims-heading"><div><span className="eyebrow"><i />Версии и оснащение</span><h2>Выберите <span>комплектацию</span></h2></div><p>Нажмите «Описание», чтобы посмотреть ключевые отличия и цвета кузова.</p></div>
          <div className="trim-grid">
            {trims.map((trim) => {
              const expanded = expandedTrim === trim.name
              const colors = trim.colors ?? model.colors
              return <article className={`trim-card${expanded ? ' is-expanded' : ''}`} key={trim.name}>
                <div className="trim-photo"><img src={trim.image ?? model.image} alt={`${model.year} Subaru ${model.name} ${trim.name}`} loading="lazy" /><span>{model.year} · {model.name} · {trim.name}</span></div>
                <div className="trim-card-top"><span>{model.year} Subaru {model.name}</span><span className="trim-year">{model.year}</span></div>
                <h3>{trim.name}</h3>
                <div className="trim-price"><Price usd={trim.price} /><small>MSRP, США</small></div>
                <ul className="trim-feature-list">{trim.features.slice(0, 2).map((feature) => <li key={feature}>{feature}</li>)}</ul>
                {expanded && <div className="trim-details">
                  <h4>Что входит в эту версию</h4>
                  <ul>{trim.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
                  <h4>Цвета кузова</h4>
                  {trim.colors ? <div className="trim-colors">{colors.map((color) => <span key={color}>{color}</span>)}</div> : <><div className="trim-colors">{colors.map((color) => <span key={color}>{color}</span>)}</div><p className="color-note">Палитра модельного ряда США; доступность конкретного цвета зависит от комплектации. Проверьте выбор в официальном конфигураторе Subaru.</p></>}
                </div>}
                <button className="trim-toggle" type="button" aria-expanded={expanded} onClick={() => setExpandedTrim(expanded ? null : trim.name)}>{expanded ? 'Свернуть' : 'Описание'}<ChevronDown size={16} /></button>
              </article>
            })}
          </div>
          <div className="official-source"><div><strong>Проверяйте точную цену и наличие</strong><p>Суммы в сомах рассчитаны по настроенному курсу. MSRP — рекомендованная цена для рынка США. Доставка, опции и итоговая цена в Кыргызстане рассчитываются отдельно.</p>{exchangeRate && <p>Курс пересчёта на {rateDate.format(new Date(exchangeRate.updatedAt))} — {exchangeRate.rate.toLocaleString('ru-KG')} сом за 1 USD.</p>}</div><a href={model.sourceUrl} target="_blank" rel="noreferrer">Официальный источник Subaru <ExternalLink size={15} /></a></div>
          <div className="detail-contact"><span>Нужна помощь с выбором?</span><a href="https://wa.me/996558800967" target="_blank" rel="noreferrer">Обсудить автомобиль <ArrowUpRight size={16} /></a></div>
        </div>
      </section>
    </main>
  )
}
