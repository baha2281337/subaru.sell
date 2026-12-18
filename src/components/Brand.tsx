import { Link } from 'react-router-dom'
import subaruMark from '../assets/subaru-mark.svg'

export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="SUBARU KG — на главную">
      <img className="brand-mark" src={subaruMark} alt="" />
      <span className="brand-wordmark"><strong>SUBARU</strong><small>KG</small></span>
    </Link>
  )
}
