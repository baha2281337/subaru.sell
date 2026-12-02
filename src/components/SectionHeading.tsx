type Props = { eyebrow: string; title: string; detail?: string; light?: boolean }

export function SectionHeading({ eyebrow, title, detail, light = false }: Props) {
  return (
    <div className={`section-heading ${light ? 'section-heading-light' : ''}`}>
      <span className="eyebrow"><i />{eyebrow}</span>
      <div className="section-heading-row"><h2>{title}</h2>{detail && <p>{detail}</p>}</div>
    </div>
  )
}
