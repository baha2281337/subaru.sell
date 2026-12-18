import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { CalendarDays, CarFront, ChevronDown, LockKeyhole, LogOut, MessageSquareText, Phone, RefreshCw, ShieldCheck } from 'lucide-react'
import { LeadActivity } from '../components/LeadActivity'
import { LeadFilters } from '../components/LeadFilters'
import { ExchangeRateSettings } from '../components/ExchangeRateSettings'

type LeadStatus = 'new' | 'in_progress' | 'completed'

const statusLabels: Record<LeadStatus, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  completed: 'Завершена',
}

type AdminLead = {
  id: number
  name: string
  phone: string
  modelSlug: string | null
  modelName: string | null
  message: string
  status: LeadStatus
  createdAt: string
}

const dateTime = new Intl.DateTimeFormat('ru-KG', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Bishkek',
})

export function AdminPage() {
  const [leads, setLeads] = useState<AdminLead[]>([])
  const [checkingSession, setCheckingSession] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [savingLeadId, setSavingLeadId] = useState<number | null>(null)
  const [expandedLeadId, setExpandedLeadId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [leadQuery, setLeadQuery] = useState('')
  const [leadModel, setLeadModel] = useState('all')
  const [leadStatus, setLeadStatus] = useState('all')

  const modelOptions = useMemo(() => {
    const models = new Map<string, string>()
    for (const lead of leads) {
      if (lead.modelSlug && lead.modelName) models.set(lead.modelSlug, lead.modelName)
    }
    return [...models].sort((a, b) => a[1].localeCompare(b[1], 'ru')).map(([value, label]) => ({ value, label }))
  }, [leads])

  const visibleLeads = useMemo(() => {
    const query = leadQuery.trim().toLocaleLowerCase('ru')
    const phoneQuery = query.replace(/[^\d]/g, '')
    return leads.filter((lead) => {
      const matchesQuery = !query || lead.name.toLocaleLowerCase('ru').includes(query)
        || lead.phone.toLocaleLowerCase('ru').includes(query)
        || (phoneQuery.length > 0 && lead.phone.replace(/[^\d]/g, '').includes(phoneQuery))
      return matchesQuery && (leadModel === 'all' || lead.modelSlug === leadModel)
        && (leadStatus === 'all' || lead.status === leadStatus)
    })
  }, [leads, leadQuery, leadModel, leadStatus])

  function resetLeadFilters() {
    setLeadQuery('')
    setLeadModel('all')
    setLeadStatus('all')
  }

  const loadLeads = useCallback(async () => {
    const response = await fetch('/api/admin/leads', { credentials: 'same-origin' })
    const data = await response.json() as { leads?: AdminLead[]; error?: string }
    if (response.status === 401) {
      setAuthenticated(false)
      return
    }
    if (!response.ok) throw new Error(data.error ?? 'Не удалось загрузить заявки.')
    setLeads(data.leads ?? [])
    setAuthenticated(true)
    setError(null)
  }, [])

  const handleSessionExpired = useCallback(() => {
    setAuthenticated(false)
    setLeads([])
    setError('Сессия завершилась. Войдите снова.')
  }, [])

  useEffect(() => {
    loadLeads()
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Не удалось подключиться к серверу.'))
      .finally(() => setCheckingSession(false))
  }, [loadLeads])

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await response.json() as { error?: string }
      if (!response.ok) throw new Error(data.error ?? 'Не удалось войти.')
      setPassword('')
      await loadLeads()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось подключиться к серверу.')
    } finally {
      setBusy(false)
    }
  }

  async function handleLogout() {
    setBusy(true)
    try {
      await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' })
      setAuthenticated(false)
      setLeads([])
    } finally {
      setBusy(false)
    }
  }

  async function handleRefresh() {
    setBusy(true)
    setError(null)
    try {
      await loadLeads()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось загрузить заявки.')
    } finally {
      setBusy(false)
    }
  }

  async function handleStatusChange(id: number, status: LeadStatus) {
    setSavingLeadId(id)
    setError(null)
    try {
      const response = await fetch('/api/admin/leads/' + id + '/status', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      const data = await response.json() as { status?: LeadStatus; error?: string }
      if (response.status === 401) {
        setAuthenticated(false)
        setLeads([])
        setError('Сессия завершилась. Войдите снова.')
        return
      }
      if (!response.ok || !data.status) throw new Error(data.error ?? 'Не удалось изменить статус.')
      setLeads((current) => current.map((lead) => lead.id === id ? { ...lead, status: data.status! } : lead))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось изменить статус.')
    } finally {
      setSavingLeadId(null)
    }
  }

  if (checkingSession) {
    return <main className="admin-page"><div className="admin-shell"><p className="admin-loading" role="status">Проверяем доступ…</p></div></main>
  }

  if (!authenticated) {
    return (
      <main className="admin-page admin-login-page">
        <section className="admin-login-card" aria-labelledby="admin-login-title">
          <a className="admin-brand" href="/">SUBARU <span>KG</span></a>
          <div className="admin-login-icon"><LockKeyhole size={22} /></div>
          <span className="admin-eyebrow">Панель управления</span>
          <h1 id="admin-login-title">Вход администратора</h1>
          <p className="admin-login-copy">Доступ к обращениям покупателей.</p>
          <form className="admin-login-form" onSubmit={handleLogin}>
            <label>Логин
              <input name="username" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required />
            </label>
            <label>Пароль
              <input name="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={12} required />
            </label>
            {error && <p className="admin-error" role="alert">{error}</p>}
            <button className="admin-primary-button" type="submit" disabled={busy}>
              {busy ? 'Проверяем…' : 'Войти'}
            </button>
          </form>
          <a className="admin-back-link" href="/">Вернуться на сайт</a>
        </section>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <header className="admin-header">
          <a className="admin-brand" href="/">SUBARU <span>KG</span></a>
          <div className="admin-header-actions">
            <button className="admin-quiet-button" type="button" onClick={handleRefresh} disabled={busy} aria-label="Обновить список">
              <RefreshCw size={15} className={busy ? 'admin-spinning' : ''} /> Обновить
            </button>
            <button className="admin-quiet-button" type="button" onClick={handleLogout} disabled={busy}>
              <LogOut size={15} /> Выйти
            </button>
          </div>
        </header>
        <section className="admin-heading">
          <div>
            <span className="admin-eyebrow"><ShieldCheck size={14} /> Защищённый раздел</span>
            <h1>Заявки покупателей</h1>
            <p>Обращения из формы на сайте, новые сверху.</p>
          </div>
          <div className="admin-count"><strong>{leads.length}</strong><span>{leads.length === 1 ? 'заявка' : leads.length > 1 && leads.length < 5 ? 'заявки' : 'заявок'}</span></div>
        </section>

        {error && <p className="admin-error admin-banner" role="alert">{error}</p>}
        <ExchangeRateSettings onSessionExpired={handleSessionExpired} />
        <LeadFilters
          query={leadQuery} model={leadModel} status={leadStatus}
          models={modelOptions}
          statuses={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))}
          onQueryChange={setLeadQuery} onModelChange={setLeadModel} onStatusChange={setLeadStatus}
          onReset={resetLeadFilters}
        />
        <p className="lead-filter-count" aria-live="polite">Показано {visibleLeads.length} из {leads.length}</p>
        {leads.length === 0 ? (
          <section className="admin-empty">
            <div className="admin-empty-icon"><MessageSquareText size={22} /></div>
            <h2>Пока нет заявок</h2>
            <p>Новые обращения с сайта появятся здесь.</p>
          </section>
        ) : visibleLeads.length === 0 ? (
          <section className="admin-empty">
            <h2>Заявки не найдены</h2>
            <p>Измените условия поиска или сбросьте фильтры.</p>
            <button type="button" className="lead-filter-reset" onClick={resetLeadFilters}>Сбросить фильтры</button>
          </section>
        ) : (
          <section className="admin-lead-list" aria-label="Список заявок">
            {visibleLeads.map((lead) => (
              <article className="admin-lead-card" key={lead.id}>
                <div className="admin-lead-main">
                  <div className="admin-lead-title"><span className={'admin-lead-dot status-' + lead.status} /><h2>{lead.name}</h2><span className={'admin-status-badge status-' + lead.status}>{statusLabels[lead.status]}</span></div>
                  <a className="admin-phone" href={`tel:${lead.phone.replace(/[^+\d]/g, '')}`}><Phone size={15} />{lead.phone}</a>
                </div>
                <div className="admin-lead-meta">
                  {lead.modelName && <span><CarFront size={15} /> Subaru {lead.modelName}</span>}
                  <span><CalendarDays size={14} />{dateTime.format(new Date(lead.createdAt))}</span>
                </div>
                {lead.message && <p className="admin-lead-message"><MessageSquareText size={15} />{lead.message}</p>}
                <label className="admin-status-control">
                  <span>{savingLeadId === lead.id ? 'Сохраняем…' : 'Статус заявки'}</span>
                  <select value={lead.status} disabled={savingLeadId !== null || busy} onChange={(event) => handleStatusChange(lead.id, event.target.value as LeadStatus)}>
                    {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
                <button type="button" className="lead-activity-toggle" aria-expanded={expandedLeadId === lead.id} aria-controls={'lead-activity-' + lead.id} onClick={() => setExpandedLeadId(expandedLeadId === lead.id ? null : lead.id)}>
                  Заметки и история <ChevronDown size={15} />
                </button>
                {expandedLeadId === lead.id && <LeadActivity leadId={lead.id} currentStatus={lead.status} createdAt={lead.createdAt} statusLabels={statusLabels} onSessionExpired={handleSessionExpired} />}
              </article>
            ))}
          </section>
        )}
        <footer className="admin-footer">SUBARU KG <span>·</span> Панель заявок</footer>
      </div>
    </main>
  )
}
