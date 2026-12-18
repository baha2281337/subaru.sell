import { Heart } from 'lucide-react'
import { useFavorites } from '../context/FavoritesContext'
import './Favorites.css'

export function FavoriteButton({ slug, name, variant = 'card' }: { slug: string; name: string; variant?: 'card' | 'detail' }) {
  const { favorites, toggleFavorite } = useFavorites()
  const selected = favorites.includes(slug)
  return (
    <button type="button" className={'favorite-button favorite-button-' + variant + (selected ? ' is-favorite' : '')}
      aria-pressed={selected} aria-label={(selected ? 'Убрать Subaru ' : 'Добавить Subaru ') + name + (selected ? ' из избранного' : ' в избранное')}
      onClick={() => toggleFavorite(slug)}>
      <Heart size={18} fill={selected ? 'currentColor' : 'none'} aria-hidden="true" />
      {variant === 'detail' && <span>{selected ? 'В избранном' : 'В избранное'}</span>}
    </button>
  )
}
