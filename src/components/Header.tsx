import { useState } from 'react'
import { ArrowUpRight, Columns2, Heart, Menu, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { Brand } from './Brand'
import { useFavorites } from '../context/FavoritesContext'

const links = [
  { label: 'Главная', to: '/' },
  { label: 'Каталог', to: '/catalog' },
  { label: 'О компании', to: '/#about' },
  { label: 'Контакты', to: '/#contacts' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const { favorites } = useFavorites()
  return (
    <header className="site-header">
      <div className="header-inner container">
        <Brand />
        <nav className={`main-nav ${open ? 'is-open' : ''}`} aria-label="Основная навигация">
          {links.map(({ label, to }) => (
            <NavLink key={label} to={to} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
          <NavLink className="favorites-nav" to="/favorites" onClick={() => setOpen(false)}>
            <Heart size={15} /> Избранное {favorites.length > 0 && <span className="favorites-nav-count">{favorites.length}</span>}
          </NavLink>
          <NavLink className="favorites-nav" to="/compare" onClick={() => setOpen(false)}><Columns2 size={15} /> Сравнение</NavLink>
          <Link className="mobile-cta" to="/#contacts" onClick={() => setOpen(false)}>Подобрать автомобиль <ArrowUpRight size={16} /></Link>
        </nav>
        <Link className="header-cta" to="/#contacts">Подобрать автомобиль <ArrowUpRight size={16} /></Link>
        <button className="menu-toggle" aria-label={open ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  )
}
