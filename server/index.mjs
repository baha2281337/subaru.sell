import { createServer } from 'node:http'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { carModels } from '../src/data/models.ts'
import { trimsByModel } from '../src/data/trims.ts'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dataDirectory = resolve(projectRoot, 'data')
mkdirSync(dataDirectory, { recursive: true })

const database = new DatabaseSync(resolve(dataDirectory, 'subaru.sqlite'), {
  enableForeignKeyConstraints: true,
})

database.exec(`
  CREATE TABLE IF NOT EXISTS models (
    slug TEXT PRIMARY KEY,
    data_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS trims (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    model_slug TEXT NOT NULL REFERENCES models(slug) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    data_json TEXT NOT NULL,
    UNIQUE(model_slug, position)
  );

  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    model_slug TEXT REFERENCES models(slug) ON DELETE SET NULL,
    message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads(created_at DESC);

  CREATE TABLE IF NOT EXISTS lead_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    author TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS lead_status_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    previous_status TEXT NOT NULL,
    status TEXT NOT NULL,
    changed_by TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS lead_notes_lead_idx ON lead_notes(lead_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS lead_history_lead_idx ON lead_status_history(lead_id, created_at DESC);

  CREATE TABLE IF NOT EXISTS exchange_rate (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    rate REAL NOT NULL,
    source TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  INSERT OR IGNORE INTO exchange_rate (id, rate, source, updated_at)
  VALUES (1, 87.4488, 'nbkr_reference', '2026-12-18T00:00:00.000Z');
`)

const insertModel = database.prepare(`
  INSERT INTO models (slug, data_json, updated_at)
  VALUES (?, ?, ?)
  ON CONFLICT(slug) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at
`)
const insertTrim = database.prepare(`
  INSERT INTO trims (model_slug, position, data_json) VALUES (?, ?, ?)
  ON CONFLICT(model_slug, position) DO UPDATE SET data_json = excluded.data_json
`)

function seedCatalog() {
  database.exec('BEGIN IMMEDIATE')
  try {
    const seededAt = new Date().toISOString()
    for (const model of carModels) {
      insertModel.run(model.slug, JSON.stringify(model), seededAt)
      for (const [position, trim] of (trimsByModel[model.slug] ?? []).entries()) {
        insertTrim.run(model.slug, position, JSON.stringify(trim))
      }
    }
    database.exec('COMMIT')
  } catch (error) {
    database.exec('ROLLBACK')
    throw error
  }
}
seedCatalog()

const listModels = database.prepare('SELECT data_json FROM models ORDER BY json_extract(data_json, \'$.name\')')
const listTrims = database.prepare('SELECT data_json FROM trims WHERE model_slug = ? ORDER BY position')
const findModel = database.prepare('SELECT data_json FROM models WHERE slug = ?')
const readExchangeRate = database.prepare('SELECT rate, source, updated_at AS updatedAt FROM exchange_rate WHERE id = 1')
const saveExchangeRate = database.prepare('UPDATE exchange_rate SET rate = ?, source = ?, updated_at = ? WHERE id = 1')
const listLeads = database.prepare(`
  SELECT leads.id, leads.name, leads.phone, leads.model_slug AS modelSlug,
    leads.message, leads.status, leads.created_at AS createdAt, models.data_json AS modelJson
  FROM leads
  LEFT JOIN models ON models.slug = leads.model_slug
  ORDER BY leads.created_at DESC, leads.id DESC
`)
const updateLeadStatus = database.prepare('UPDATE leads SET status = ? WHERE id = ?')
const findLeadStatus = database.prepare('SELECT status FROM leads WHERE id = ?')
const listLeadNotes = database.prepare('SELECT id, author, body, created_at AS createdAt FROM lead_notes WHERE lead_id = ? ORDER BY created_at DESC, id DESC')
const listLeadHistory = database.prepare('SELECT id, previous_status AS previousStatus, status, changed_by AS changedBy, created_at AS createdAt FROM lead_status_history WHERE lead_id = ? ORDER BY created_at DESC, id DESC')
const insertLeadNote = database.prepare('INSERT INTO lead_notes (lead_id, author, body, created_at) VALUES (?, ?, ?, ?)')
const insertLeadHistory = database.prepare('INSERT INTO lead_status_history (lead_id, previous_status, status, changed_by, created_at) VALUES (?, ?, ?, ?, ?)')
const insertLead = database.prepare(`
  INSERT INTO leads (name, phone, model_slug, message, created_at)
  VALUES (?, ?, ?, ?, ?)
`)

const adminUsername = process.env.ADMIN_USERNAME ?? 'admin'
const adminPassword = process.env.ADMIN_PASSWORD ?? ''
const adminSessionCookie = 'subaru_admin_session'
const adminSessionDurationMs = 8 * 60 * 60 * 1000
const adminSessions = new Map()
const failedAdminLogins = new Map()

function modelWithTrims(model) {
  return { ...model, trims: listTrims.all(model.slug).map((row) => JSON.parse(row.data_json)) }
}

function sendJson(response, status, data) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  })
  response.end(JSON.stringify(data))
}

function sessionCookie(value, maxAge) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `${adminSessionCookie}=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`
}

function readAdminSession(request) {
  const cookieHeader = request.headers.cookie ?? ''
  const cookie = cookieHeader.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${adminSessionCookie}=`))
  const token = cookie?.slice(adminSessionCookie.length + 1)
  if (!token) return false

  const expiresAt = adminSessions.get(token)
  if (!expiresAt) return false
  if (expiresAt <= Date.now()) {
    adminSessions.delete(token)
    return false
  }
  return true
}

function credentialsMatch(candidate, expected) {
  const candidateHash = createHash('sha256').update(candidate).digest()
  const expectedHash = createHash('sha256').update(expected).digest()
  return timingSafeEqual(candidateHash, expectedHash)
}

class RequestError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

async function readJson(request) {
  let raw = ''
  for await (const chunk of request) {
    raw += chunk
    if (raw.length > 16_384) throw new RequestError(413, 'Размер заявки превышает допустимый лимит.')
  }
  try {
    return JSON.parse(raw)
  } catch {
    throw new RequestError(400, 'Проверьте формат отправленных данных.')
  }
}

const api = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', 'http://localhost')

    if (request.method === 'GET' && url.pathname === '/api/health') {
      return sendJson(response, 200, { status: 'ok' })
    }

    if (request.method === 'GET' && url.pathname === '/api/exchange-rate') {
      return sendJson(response, 200, readExchangeRate.get())
    }

    if (request.method === 'PATCH' && url.pathname === '/api/admin/exchange-rate') {
      if (!readAdminSession(request)) return sendJson(response, 401, { error: 'Требуется вход администратора.' })
      const body = await readJson(request)
      const rate = body && typeof body === 'object' ? body.rate : null
      if (typeof rate !== 'number' || !Number.isFinite(rate) || rate < 1 || rate > 1000) {
        throw new RequestError(400, 'Укажите курс от 1 до 1000 сомов за доллар.')
      }
      saveExchangeRate.run(rate, 'manual', new Date().toISOString())
      return sendJson(response, 200, readExchangeRate.get())
    }

    if (request.method === 'POST' && url.pathname === '/api/admin/login') {
      if (!adminPassword || adminPassword.length < 12) {
        return sendJson(response, 503, { error: 'Вход администратора не настроен. Задайте ADMIN_PASSWORD длиной не менее 12 символов.' })
      }

      const ip = request.socket.remoteAddress ?? 'unknown'
      const failedLogin = failedAdminLogins.get(ip)
      if (failedLogin && failedLogin.blockedUntil > Date.now()) {
        return sendJson(response, 429, { error: 'Слишком много попыток входа. Попробуйте через 15 минут.' })
      }

      const body = await readJson(request)
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new RequestError(400, 'Проверьте логин и пароль.')
      const username = typeof body.username === 'string' ? body.username : ''
      const password = typeof body.password === 'string' ? body.password : ''
      const valid = credentialsMatch(username, adminUsername) && credentialsMatch(password, adminPassword)
      if (!valid) {
        const attempts = failedLogin && failedLogin.blockedUntil === 0 ? failedLogin.attempts : 0
        const nextAttempts = attempts + 1
        failedAdminLogins.set(ip, {
          attempts: nextAttempts,
          blockedUntil: nextAttempts >= 5 ? Date.now() + 15 * 60 * 1000 : 0,
        })
        return sendJson(response, 401, { error: 'Неверный логин или пароль.' })
      }

      failedAdminLogins.delete(ip)
      const token = randomBytes(32).toString('base64url')
      adminSessions.set(token, Date.now() + adminSessionDurationMs)
      response.setHeader('Set-Cookie', sessionCookie(token, adminSessionDurationMs / 1000))
      return sendJson(response, 200, { authenticated: true })
    }

    if (request.method === 'POST' && url.pathname === '/api/admin/logout') {
      const cookieHeader = request.headers.cookie ?? ''
      const cookie = cookieHeader.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${adminSessionCookie}=`))
      const token = cookie?.slice(adminSessionCookie.length + 1)
      if (token) adminSessions.delete(token)
      response.setHeader('Set-Cookie', sessionCookie('', 0))
      return sendJson(response, 200, { authenticated: false })
    }

    if (request.method === 'GET' && url.pathname === '/api/admin/leads') {
      if (!readAdminSession(request)) return sendJson(response, 401, { error: 'Требуется вход администратора.' })
      const leads = listLeads.all().map(({ modelJson, ...lead }) => ({
        ...lead,
        modelName: modelJson ? JSON.parse(modelJson).name : null,
      }))
      return sendJson(response, 200, { leads })
    }

    const leadStatusPath = url.pathname.match(/^\/api\/admin\/leads\/(\d+)\/status$/)
    if (request.method === 'PATCH' && leadStatusPath) {
      if (!readAdminSession(request)) return sendJson(response, 401, { error: 'Требуется вход администратора.' })
      const body = await readJson(request)
      const status = body && typeof body === 'object' ? body.status : null
      if (!['new', 'in_progress', 'completed'].includes(status)) throw new RequestError(400, 'Выберите корректный статус.')
      const id = Number(leadStatusPath[1])
      const lead = findLeadStatus.get(id)
      if (!lead) return sendJson(response, 404, { error: 'Заявка не найдена.' })
      if (lead.status !== status) {
        database.exec('BEGIN IMMEDIATE')
        try {
          updateLeadStatus.run(status, id)
          insertLeadHistory.run(id, lead.status, status, adminUsername, new Date().toISOString())
          database.exec('COMMIT')
        } catch (error) {
          database.exec('ROLLBACK')
          throw error
        }
      }
      return sendJson(response, 200, { status })
    }

    const activityPath = url.pathname.match(/^\/api\/admin\/leads\/(\d{1,15})\/(activity|notes)$/)
    if (activityPath && ((request.method === 'GET' && activityPath[2] === 'activity') || (request.method === 'POST' && activityPath[2] === 'notes'))) {
      if (!readAdminSession(request)) return sendJson(response, 401, { error: 'Требуется вход администратора.' })
      const id = Number(activityPath[1])
      if (!findLeadStatus.get(id)) return sendJson(response, 404, { error: 'Заявка не найдена.' })
      if (request.method === 'GET') {
        return sendJson(response, 200, { notes: listLeadNotes.all(id), history: listLeadHistory.all(id) })
      }
      const body = await readJson(request)
      const note = body && typeof body.body === 'string' ? body.body.trim() : ''
      if (!note || note.length > 2000) throw new RequestError(400, 'Введите заметку длиной до 2000 символов.')
      const createdAt = new Date().toISOString()
      const result = insertLeadNote.run(id, adminUsername, note, createdAt)
      return sendJson(response, 201, { note: { id: Number(result.lastInsertRowid), author: adminUsername, body: note, createdAt } })
    }

    if (request.method === 'GET' && url.pathname === '/api/models') {
      const models = listModels.all().map((row) => modelWithTrims(JSON.parse(row.data_json)))
      return sendJson(response, 200, models)
    }

    const modelPath = url.pathname.match(/^\/api\/models\/([a-z0-9-]+)$/)
    if (request.method === 'GET' && modelPath) {
      const row = findModel.get(modelPath[1])
      if (!row) return sendJson(response, 404, { error: 'Модель не найдена.' })
      return sendJson(response, 200, modelWithTrims(JSON.parse(row.data_json)))
    }

    if (request.method === 'POST' && url.pathname === '/api/leads') {
      const body = await readJson(request)
      const name = typeof body.name === 'string' ? body.name.trim() : ''
      const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
      const phoneDigits = phone.replace(/[\s()-]/g, '')
      const modelSlug = typeof body.modelSlug === 'string' && body.modelSlug ? body.modelSlug : null
      const message = typeof body.message === 'string' ? body.message.trim() : ''

      if (name.length < 2 || name.length > 80) throw new RequestError(400, 'Укажите имя длиной от 2 до 80 символов.')
      if (!/^\+?[0-9]{9,15}$/.test(phoneDigits)) throw new RequestError(400, 'Укажите корректный номер телефона.')
      if (message.length > 1000) throw new RequestError(400, 'Сообщение не должно превышать 1000 символов.')
      if (modelSlug && !findModel.get(modelSlug)) throw new RequestError(400, 'Выбранная модель не найдена.')

      const result = insertLead.run(name, phone, modelSlug, message, new Date().toISOString())
      return sendJson(response, 201, { id: Number(result.lastInsertRowid), message: 'Заявка сохранена.' })
    }

    return sendJson(response, 404, { error: 'Маршрут API не найден.' })
  } catch (error) {
    if (error instanceof RequestError) return sendJson(response, error.status, { error: error.message })
    console.error('API request failed:', error)
    return sendJson(response, 500, { error: 'Внутренняя ошибка сервера.' })
  }
})

const host = process.env.API_HOST ?? '127.0.0.1'
const port = Number(process.env.API_PORT ?? 5174)
api.listen(port, host, () => console.log(`SUBARU KG API: http://${host}:${port}`))

function shutdown() {
  api.close(() => {
    database.close()
    process.exit(0)
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
