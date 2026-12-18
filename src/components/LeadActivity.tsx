import { useEffect, useState, type FormEvent } from 'react'
import { Clock3, MessageSquareText, Plus } from 'lucide-react'
import './LeadActivity.css'

type LeadNote = { id: number; author: string; body: string; createdAt: string }
type StatusChange = { id: number; previousStatus: string; status: string; changedBy: string; createdAt: string }
type LeadActivityProps = {
  leadId: number
  currentStatus: string
  createdAt: string
  statusLabels: Record<string, string>
  onSessionExpired: () => void
}

const dateTime = new Intl.DateTimeFormat('ru-KG', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Bishkek',
})

export function LeadActivity({ leadId, currentStatus, createdAt, statusLabels, onSessionExpired }: LeadActivityProps) {
  const [notes, setNotes] = useState<LeadNote[]>([])
  const [history, setHistory] = useState<StatusChange[]>([])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setLoaded(false)
    setError(null)
    fetch('/api/admin/leads/' + leadId + '/activity', { credentials: 'same-origin', signal: controller.signal })
      .then(async (response) => {
        const data = await response.json() as { notes?: LeadNote[]; history?: StatusChange[]; error?: string }
        if (response.status === 401) { onSessionExpired(); return }
        if (!response.ok) throw new Error(data.error ?? 'Не удалось загрузить историю.')
        setNotes(data.notes ?? [])
        setHistory(data.history ?? [])
        setLoaded(true)
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Не удалось загрузить историю.')
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [leadId, currentStatus, onSessionExpired])

  async function addNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body = draft.trim()
    if (!body) return
    setSaving(true)
    setError(null)
    try {
      const response = await fetch('/api/admin/leads/' + leadId + '/notes', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body }),
      })
      const data = await response.json() as { note?: LeadNote; error?: string }
      if (response.status === 401) { onSessionExpired(); return }
      if (!response.ok || !data.note) throw new Error(data.error ?? 'Не удалось сохранить заметку.')
      const note = data.note
      setNotes((current) => [note, ...current])
      setDraft('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось сохранить заметку.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="lead-activity" id={'lead-activity-' + leadId}>
      <section>
        <h3><MessageSquareText size={16} /> Заметки менеджера</h3>
        <form className="lead-note-form" onSubmit={addNote}>
          <label className="sr-only" htmlFor={'lead-note-' + leadId}>Текст заметки</label>
          <textarea id={'lead-note-' + leadId} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} rows={3} placeholder="Например, договорились связаться завтра" />
          <button type="submit" disabled={saving || !loaded || !draft.trim()}><Plus size={15} />{saving ? 'Сохраняем…' : 'Добавить заметку'}</button>
        </form>
        {loaded && notes.length === 0 && <p className="lead-activity-muted">Заметок пока нет.</p>}
        {notes.map((note) => <article className="lead-note" key={note.id}>
          <p>{note.body}</p><small>{note.author} · {dateTime.format(new Date(note.createdAt))}</small>
        </article>)}
      </section>
      <section>
        <h3><Clock3 size={16} /> История статусов</h3>
        {loading ? <p className="lead-activity-muted" role="status">Загружаем историю…</p> : loaded && (
          <ol className="lead-history">
            {history.map((item) => <li key={item.id}>
              <span>{statusLabels[item.previousStatus] ?? item.previousStatus} → {statusLabels[item.status] ?? item.status}</span>
              <small>{item.changedBy} · {dateTime.format(new Date(item.createdAt))}</small>
            </li>)}
            <li><span>Заявка создана</span><small>{dateTime.format(new Date(createdAt))}</small></li>
          </ol>
        )}
      </section>
      {error && <p className="admin-error" role="alert">{error}</p>}
    </div>
  )
}
