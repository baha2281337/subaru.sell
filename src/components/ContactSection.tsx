import { useState, type FormEvent } from 'react'
import { ArrowUpRight, CheckCircle2, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useCatalog } from '../context/CatalogContext'
import { SectionHeading } from './SectionHeading'

export function ContactSection() {
  const { models } = useCatalog()
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submitLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setSubmitting(true)
    setSubmitted(false)
    setError(null)

    const formData = new FormData(event.currentTarget)
    const payload = {
      name: String(formData.get('name') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      modelSlug: String(formData.get('modelSlug') ?? '') || undefined,
      message: String(formData.get('message') ?? ''),
    }

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json() as { message?: string; error?: string }
      if (!response.ok) throw new Error(result.error ?? 'Не удалось отправить заявку.')
      setSubmitted(true)
      form.reset()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось отправить заявку. Попробуйте ещё раз.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="contact-section" id="contacts">
      <div className="container contact-shell">
        <div className="contact-copy"><SectionHeading eyebrow="Всегда на связи" title="Ваш следующий Subaru — ближе, чем кажется" light /><p>Оставьте номер — мы свяжемся с вами и поможем подобрать автомобиль под ваши планы и бюджет.</p>
          <form className="contact-lead-form" onSubmit={submitLead}>
            <label>Как к вам обращаться<input name="name" autoComplete="name" minLength={2} maxLength={80} placeholder="Ваше имя" required /></label>
            <label>Номер телефона<input name="phone" type="tel" autoComplete="tel" placeholder="+996 555 123 456" minLength={9} maxLength={20} required /></label>
            <label>Какая модель интересует?<select name="modelSlug" defaultValue=""><option value="">Пока не выбрал</option>{models.map((model) => <option key={model.slug} value={model.slug}>{model.name} · {model.year}</option>)}</select></label>
            <label>Комментарий <span className="form-optional">необязательно</span><textarea name="message" maxLength={1000} placeholder="Например, интересует Forester для поездок в горы" rows={3} /></label>
            <button className="contact-form-submit" type="submit" disabled={submitting}>{submitting ? 'Отправляем…' : 'Отправить заявку'}<ArrowUpRight size={17} /></button>
            {submitted && <p className="form-feedback form-success" role="status"><CheckCircle2 size={16} />Заявка сохранена. Мы скоро свяжемся с вами.</p>}
            {error && <p className="form-feedback form-error" role="alert">{error}</p>}
          </form>
          <a className="contact-primary" href="https://wa.me/996558800967" target="_blank" rel="noreferrer">Или напишите в WhatsApp <ArrowUpRight size={17} /></a>
        </div>
        <div className="contact-details" id="contact-details">
          <a className="contact-item" href="tel:+996558800967"><span className="contact-icon"><Phone size={18} /></span><span><small>Позвонить</small><strong>+996 558 800 967</strong></span><ArrowUpRight className="contact-item-arrow" size={17} /></a>
          <a className="contact-item" href="https://wa.me/996558800967" target="_blank" rel="noreferrer"><span className="contact-icon"><MessageCircle size={18} /></span><span><small>Напишите нам</small><strong>WhatsApp</strong></span><ArrowUpRight className="contact-item-arrow" size={17} /></a>
          <div className="contact-item"><span className="contact-icon"><MapPin size={18} /></span><span><small>Мы находимся</small><strong>Бишкек, Кыргызстан</strong></span></div>
          <a className="contact-item" href="https://www.instagram.com/" target="_blank" rel="noreferrer"><span className="contact-icon"><Instagram size={18} /></span><span><small>Следите за нами</small><strong>Instagram</strong></span><ArrowUpRight className="contact-item-arrow" size={17} /></a>
        </div>
      </div>
    </section>
  )
}
