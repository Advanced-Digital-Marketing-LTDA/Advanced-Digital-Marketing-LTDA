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

function readConfig(): FrappeConfig {
  const url = process.env.FRAPPE_CRM_URL?.trim()
  const apiKey = process.env.FRAPPE_CRM_API_KEY?.trim()
  const apiSecret = process.env.FRAPPE_CRM_API_SECRET?.trim()
  if (!url || !apiKey || !apiSecret) {
    throw new FrappeCrmError('missing_config', 'FRAPPE_CRM_URL, FRAPPE_CRM_API_KEY and FRAPPE_CRM_API_SECRET are required')
  }
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    throw new FrappeCrmError('missing_config', 'FRAPPE_CRM_URL is not a valid URL')
  }
  if (parsed.protocol !== 'https:') throw new FrappeCrmError('missing_config', 'FRAPPE_CRM_URL must use https')
  return { origin: parsed.origin, authorization: `token ${apiKey}:${apiSecret}` }
}

function isTimeoutError(error: unknown): boolean {
  if (error instanceof Error && error.name === 'TimeoutError') return true
  const cause = error instanceof Error ? (error as { cause?: unknown }).cause : undefined
  return cause instanceof Error && cause.name === 'TimeoutError'
}

/**
 * Frappe error bodies can echo the submitted document, so only the exception
 * class name (`exc_type`, e.g. `ValidationError`) is logged — never the body.
 */
async function excTypeOf(response: Response): Promise<string | undefined> {
  try {
    const body = (await response.json()) as { exc_type?: unknown }
    return typeof body.exc_type === 'string' && /^\w{1,80}$/.test(body.exc_type) ? body.exc_type : undefined
  } catch {
    return undefined
  }
}

function errorCodeFor(status: number): FrappeCrmErrorCode {
  if (status === 401 || status === 403) return 'unauthorized'
  if (status >= 500) return 'api_error'
  return 'rejected'
}

/** Inserts one document and returns its `name` (the Frappe document id). */
async function insertDocument(doctype: string, doc: Record<string, unknown>): Promise<string> {
  const config = readConfig()
  let response: Response
  try {
    response = await fetch(`${config.origin}/api/resource/${encodeURIComponent(doctype)}`, {
      method: 'POST',
      headers: { Authorization: config.authorization, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(doc),
      signal: AbortSignal.timeout(FRAPPE_CRM_REQUEST_TIMEOUT_MS),
    })
  } catch (error) {
    if (isTimeoutError(error)) throw new FrappeCrmError('timeout', `Frappe CRM request for ${doctype} timed out`)
    throw new FrappeCrmError('api_error', `Frappe CRM request for ${doctype} failed`)
  }

  if (!response.ok) {
    const excType = await excTypeOf(response)
    console.error(`[frappe-crm] ${doctype} insert failed (HTTP ${response.status})${excType ? ` exc_type=${excType}` : ''}`)
    throw new FrappeCrmError(errorCodeFor(response.status), `Frappe CRM refused the ${doctype}`)
  }

  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new FrappeCrmError('invalid_response', `Frappe CRM returned malformed JSON for ${doctype}`)
  }
  const name = (body as { data?: { name?: unknown } } | null)?.data?.name
  if (typeof name !== 'string' || !name) {
    throw new FrappeCrmError('invalid_response', `Frappe CRM returned no document name for ${doctype}`)
  }
  return name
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

/** Attaches an `FCRM Note` (HTML content) to a `CRM Lead`. */
export async function addFrappeLeadNote(leadName: string, title: string, contentHtml: string): Promise<void> {
  await insertDocument('FCRM Note', {
    title,
    content: contentHtml,
    reference_doctype: 'CRM Lead',
    reference_docname: leadName,
  })
}
