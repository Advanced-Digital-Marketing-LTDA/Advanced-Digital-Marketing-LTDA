/**
 * Frappe CRM client (opt-in contact form).
 *
 * All Frappe CRM API access lives here. A verified contact becomes a
 * `CRM Lead`, and its consent record (subject, email and SMS consents with
 * their timestamps) becomes an `FCRM Note` linked to that lead.
 *
 * Both are created through Frappe's REST API (`POST /api/resource/<DocType>`)
 * with token auth: `Authorization: token <api key>:<api secret>`.
 *
 * Server-only: reads `FRAPPE_CRM_URL`, `FRAPPE_CRM_API_KEY` and
 * `FRAPPE_CRM_API_SECRET` from the environment. Every failure throws a
 * `FrappeCrmError` with a stable code; credentials never leave this module.
 */

import { isTimeoutError } from './timeout-error.ts'

export const FRAPPE_CRM_REQUEST_TIMEOUT_MS = 15_000

export type FrappeCrmErrorCode = 'missing_config' | 'unauthorized' | 'rejected' | 'api_error' | 'timeout' | 'invalid_response'

export class FrappeCrmError extends Error {
  code: FrappeCrmErrorCode

  constructor(code: FrappeCrmErrorCode, message: string) {
    super(message)
    this.name = 'FrappeCrmError'
    this.code = code
  }
}

export type FrappeLeadInput = {
  name: string
  email: string
  /** E.164 mobile number, present only with SMS consent. */
  mobile?: string
}

type FrappeConfig = { origin: string; authorization: string }

/** The Frappe document types this client writes, and their REST resource paths. */
type FrappeDoctype = 'CRM Lead' | 'FCRM Note'

const RESOURCE_PATHS: Record<FrappeDoctype, string> = {
  'CRM Lead': '/api/resource/CRM%20Lead',
  'FCRM Note': '/api/resource/FCRM%20Note',
}

const CONFIG_VARS = ['FRAPPE_CRM_URL', 'FRAPPE_CRM_API_KEY', 'FRAPPE_CRM_API_SECRET'] as const

/** The three settings, trimmed; throws `missing_config` naming every unset one. */
function readSettings(): Record<(typeof CONFIG_VARS)[number], string> {
  const values = CONFIG_VARS.map((name) => process.env[name]?.trim() ?? '')
  const unset = CONFIG_VARS.filter((_, index) => values[index] === '')
  if (unset.length > 0) throw new FrappeCrmError('missing_config', `${unset.join(', ')} not set`)
  const [url, key, secret] = values
  return { FRAPPE_CRM_URL: url, FRAPPE_CRM_API_KEY: key, FRAPPE_CRM_API_SECRET: secret }
}

/**
 * The origin of `FRAPPE_CRM_URL`, which must be the https root of the CRM
 * site: a path would be dropped and every request would miss the API, so it
 * is `missing_config` like a non-https URL.
 */
function httpsOrigin(url: string): string {
  const parsed = URL.canParse(url) ? new URL(url) : undefined
  if (parsed?.protocol !== 'https:' || parsed.pathname !== '/') {
    throw new FrappeCrmError('missing_config', 'FRAPPE_CRM_URL must be the https root URL of the CRM site')
  }
  return parsed.origin
}

function readConfig(): FrappeConfig {
  const settings = readSettings()
  return {
    origin: httpsOrigin(settings.FRAPPE_CRM_URL),
    authorization: `token ${settings.FRAPPE_CRM_API_KEY}:${settings.FRAPPE_CRM_API_SECRET}`,
  }
}

/**
 * Frappe error bodies can echo the submitted document, so only the exception
 * class name (`exc_type`, e.g. `ValidationError`) is logged, never the body.
 * A body that is not JSON has no class name to log; the HTTP status still is.
 */
async function excTypeOf(response: Response): Promise<string | undefined> {
  const body = (await response.json().catch(() => undefined)) as { exc_type?: unknown } | undefined
  const excType = body?.exc_type
  return typeof excType === 'string' && /^\w{1,80}$/.test(excType) ? excType : undefined
}

/** Request timeout and rate limiting: the server's state, not the document's. */
const TRANSIENT_STATUSES = new Set([408, 429])

function errorCodeFor(status: number): FrappeCrmErrorCode {
  if (status === 401 || status === 403) return 'unauthorized'
  if (status >= 500 || TRANSIENT_STATUSES.has(status)) return 'api_error'
  return 'rejected'
}

/** The system error code behind a failed fetch (e.g. `ENOTFOUND`), if any. */
function causeCodeOf(error: unknown): string | undefined {
  const code = (error as { cause?: { code?: unknown } } | undefined)?.cause?.code
  return typeof code === 'string' ? code : undefined
}

/** POSTs the document, turning transport failures into `timeout` / `api_error`. */
async function postDocument(config: FrappeConfig, doctype: FrappeDoctype, doc: Record<string, unknown>): Promise<Response> {
  const url = `${config.origin}${RESOURCE_PATHS[doctype]}`
  try {
    return await fetch(url, {
      method: 'POST',
      headers: { Authorization: config.authorization, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(doc),
      signal: AbortSignal.timeout(FRAPPE_CRM_REQUEST_TIMEOUT_MS),
    })
  } catch (error) {
    const code: FrappeCrmErrorCode = isTimeoutError(error) ? 'timeout' : 'api_error'
    const cause = causeCodeOf(error)
    const causeLabel = cause ? `: ${cause}` : ''
    throw new FrappeCrmError(code, `Frappe CRM request for ${doctype} failed (${code}${causeLabel})`)
  }
}

/** Logs a refused insert (status and exception class only) and returns its error. */
async function refusal(response: Response, doctype: FrappeDoctype): Promise<FrappeCrmError> {
  const excType = await excTypeOf(response)
  const excLabel = excType ? ` exc_type=${excType}` : ''
  console.error(`[frappe-crm] ${doctype} insert failed (HTTP ${response.status})${excLabel}`)
  return new FrappeCrmError(errorCodeFor(response.status), `Frappe CRM refused the ${doctype}`)
}

/** Reads `data.name` from a successful insert response. */
async function documentName(response: Response, doctype: FrappeDoctype): Promise<string> {
  const body = (await response.json().catch(() => undefined)) as { data?: { name?: unknown } } | null | undefined
  const name = body?.data?.name
  if (typeof name !== 'string' || !name) {
    throw new FrappeCrmError('invalid_response', `Frappe CRM returned no document name for ${doctype}`)
  }
  return name
}

/** Inserts one document and returns its `name` (the Frappe document id). */
async function insertDocument(doctype: FrappeDoctype, doc: Record<string, unknown>): Promise<string> {
  const response = await postDocument(readConfig(), doctype, doc)
  if (!response.ok) throw await refusal(response, doctype)
  return documentName(response, doctype)
}

/** Splits a full name into Frappe's first/last name fields at the first space. */
export function splitName(fullName: string): { first_name: string; last_name?: string } {
  const trimmed = fullName.trim()
  const space = trimmed.indexOf(' ')
  if (space === -1) return { first_name: trimmed }
  return { first_name: trimmed.slice(0, space), last_name: trimmed.slice(space + 1).trim() }
}

/** Creates a `CRM Lead` and returns its document name. */
export function createFrappeLead(input: FrappeLeadInput): Promise<string> {
  return insertDocument('CRM Lead', {
    ...splitName(input.name),
    email: input.email,
    ...(input.mobile ? { mobile_no: input.mobile } : {}),
  })
}

export type FrappeLeadNote = { leadName: string; title: string; contentHtml: string }

/** Attaches an `FCRM Note` (HTML content) to a `CRM Lead`. */
export async function addFrappeLeadNote(note: FrappeLeadNote): Promise<void> {
  await insertDocument('FCRM Note', {
    title: note.title,
    content: note.contentHtml,
    reference_doctype: 'CRM Lead',
    reference_docname: note.leadName,
  })
}
