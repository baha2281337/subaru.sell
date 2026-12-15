import { createServer } from 'node:http'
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
const insertLead = database.prepare(`
  INSERT INTO leads (name, phone, model_slug, message, created_at)
  VALUES (?, ?, ?, ?, ?)
`)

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
