import { ArrowUpRight, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react'
import { SectionHeading } from './SectionHeading'

export function ContactSection() {
  return (
    <section className="contact-section" id="contacts">
      <div className="container contact-shell">
        <div className="contact-copy"><SectionHeading eyebrow="Всегда на связи" title="Ваш следующий Subaru — ближе, чем кажется" light /><p>Расскажите, что для вас важно. Поможем сориентироваться и подберём автомобиль под ваши планы и бюджет.</p><a className="contact-primary" href="https://wa.me/996558800967" target="_blank" rel="noreferrer">Подобрать автомобиль <ArrowUpRight size={17} /></a></div>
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
