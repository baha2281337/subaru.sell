import { ArrowDown, ArrowRight, ArrowUpRight, Check, Compass, FileCheck2, Headphones, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ContactSection } from '../components/ContactSection'
import { useCatalog } from '../context/CatalogContext'
import { ModelCard } from '../components/ModelCard'
import { SectionHeading } from '../components/SectionHeading'
import { heroImage } from '../data/models'

const benefits = [
  { icon: Compass, title: 'Подбор автомобиля', text: 'Учитываем ваши задачи, стиль жизни и бюджет — без лишних вариантов.' },
  { icon: Headphones, title: 'Личная консультация', text: 'Отвечаем на вопросы и помогаем разобраться в особенностях моделей.' },
  { icon: FileCheck2, title: 'Помощь при покупке', text: 'Сопровождаем на каждом шаге — от выбора до ключей в руках.' },
  { icon: ShieldCheck, title: 'Прозрачная информация', text: 'Рассказываем об автомобиле честно и подробно.' },
]

export function HomePage() {
  const { models, loading, error } = useCatalog()
  return (
    <>
      <section className="hero" id="top" style={{ backgroundImage: `url(${heroImage})` }}>
        <div className="hero-shade" />
        <div className="container hero-content">
          <div className="hero-kicker"><span className="live-dot" />SUBARU ДЛЯ ВАШЕГО МАРШРУТА</div>
          <h1>Найди свой<br /><span>Subaru</span></h1>
          <p>Автомобили для дорог Кыргызстана.<br className="desktop-break" /> Подберём тот, что станет вашим.</p>
          <Link className="button button-red" to="/catalog">Смотреть каталог <ArrowRight size={17} /></Link>
          <div className="hero-bottom"><div className="hero-location"><span className="location-line" />БИШКЕК · КЫРГЫЗСТАН</div><a href="#models" className="scroll-cue"><ArrowDown size={15} />Листайте, чтобы узнать больше</a></div>
        </div>
        <div className="hero-stamp"><span>DESIGNED FOR</span><strong>THE<br />JOURNEY</strong><i>SUBARU KG · 2026</i></div>
      </section>

      <section className="models-section section-pad" id="models">
        <div className="container">
          <SectionHeading eyebrow="Модельный ряд" title="Выберите свой характер" detail="Пять моделей Subaru — и у каждой свой путь." />
          {error ? <p className="catalog-loading" role="status">Не удалось загрузить модели. Проверьте, что backend запущен.</p> : loading ? <p className="catalog-loading" role="status">Загружаем модели Subaru…</p> : <div className="models-grid">{models.map((model, index) => <ModelCard key={model.name} model={model} index={index} />)}</div>}
          <Link className="text-link" to="/catalog">Весь каталог <ArrowUpRight size={17} /></Link>
        </div>
      </section>

      <section className="benefits-section section-pad">
        <div className="container benefits-layout">
          <div className="benefits-intro"><SectionHeading eyebrow="С заботой о вас" title="Хороший выбор начинается с хорошего диалога" /><p>Помогаем сделать покупку понятной и комфортной. Вы выбираете направление — мы берём на себя детали.</p><Link className="text-link" to="/#contacts">Поговорить с нами <ArrowUpRight size={17} /></Link><div className="benefit-number">01 <span>— 04</span></div></div>
          <div className="benefit-list">{benefits.map(({ icon: Icon, title, text }, index) => <article className="benefit-card" key={title}><div className="benefit-top"><span className="benefit-icon"><Icon size={20} strokeWidth={1.6} /></span><span className="benefit-index">0{index + 1}</span></div><h3>{title}</h3><p>{text}</p><span className="benefit-check"><Check size={13} /></span></article>)}</div>
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="about-image" style={{ backgroundImage: `url(${heroImage})` }}><span>SUBARU · KYRGYZSTAN</span></div>
        <div className="about-content"><span className="eyebrow"><i />О SUBARU KG</span><h2>Дорога — это<br />часть <em>истории.</em></h2><p>SUBARU KG — команда, которая помогает найти автомобиль для настоящей жизни. Для поездок по городу, встреч с близкими и маршрутов за горизонтом.</p><p>Мы верим в честный разговор, внимательный подбор и свободу, которую даёт собственная дорога.</p><Link className="button button-outline" to="/#contacts">Познакомиться <ArrowUpRight size={16} /></Link><div className="about-stat"><strong>4×4</strong><span>характер Subaru<br />для любой дороги</span></div></div>
      </section>

      <ContactSection />
    </>
  )
}
