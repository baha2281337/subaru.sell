import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Brand } from './Brand'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand"><Brand /><p>Свобода начинается с дороги.<br />Найдём Subaru, который подходит вам.</p></div>
        <div className="footer-column"><span className="footer-title">Навигация</span><Link to="/">Главная</Link><Link to="/catalog">Каталог</Link><Link to="/#about">О компании</Link></div>
        <div className="footer-column"><span className="footer-title">Связаться</span><a href="tel:+996558800967">+996 558 800 967</a><a href="https://wa.me/996558800967" target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={14} /></a><span>Instagram · добавить ссылку</span></div>
        <div className="footer-column"><span className="footer-title">Наш адрес</span><span>Бишкек, Кыргызстан</span><span>Пн–Сб · 09:00–19:00</span></div>
      </div>
      <div className="container footer-bottom"><span>© 2026 SUBARU KG</span><span>Автомобили для дорог Кыргызстана</span><a href="#top">Наверх ↑</a></div>
    </footer>
  )
}
