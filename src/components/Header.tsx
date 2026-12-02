import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { Brand } from './Brand'

const links = [
  { label: 'Главная', to: '/' },
  { label: 'Каталог', to: '/catalog' },
  { label: 'О компании', to: '/#about' },
  { label: 'Контакты', to: '/#contacts' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="site-header">
      <div className="header-inner container">
        <Brand />
        <nav className={`main-nav ${open ? 'is-open' : ''}`} aria-label="Основная навигация">
          {links.map(({ label, to }) => (
            <NavLink key={label} to={to} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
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
