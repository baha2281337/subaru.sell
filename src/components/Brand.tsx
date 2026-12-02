import { Link } from 'react-router-dom'

export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="SUBARU KG — на главную">
      <span className="brand-mark" aria-hidden="true"><span>✦</span><span>✦</span><span>✦</span><span>✦</span><span>✦</span><span>✦</span></span>
      <span className="brand-wordmark"><strong>SUBARU</strong><small>KG</small></span>
    </Link>
  )
}
