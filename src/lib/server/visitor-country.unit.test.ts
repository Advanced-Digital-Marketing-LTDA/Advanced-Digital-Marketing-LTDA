import { gzipSync } from 'node:zlib'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Reads JSON ({ address: country }) in place of a binary MMDB file.
vi.mock('maxmind', () => ({
  Reader: class {
    private readonly countries: Record<string, string>
    constructor(file: Buffer) {
      this.countries = JSON.parse(file.toString())
    }
    get(address: string) {
      const iso_code = this.countries[address]
      return iso_code ? { country: { iso_code } } : null
    }
  },
}))

const BRAZIL = '200.160.2.3'
const DECEMBER = new Date('2026-12-30T12:00:00Z')
const JANUARY = new Date('2027-01-01T12:00:00Z')

const fetchMock = vi.fn<typeof fetch>()
const databaseFile = (countries: Record<string, string>) => new Response(new Uint8Array(gzipSync(JSON.stringify(countries))))

let module: typeof import('./visitor-country')
const countryOf = (address: string) => module.visitorCountry(() => address)

beforeEach(async () => {
  vi.resetModules()
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  vi.spyOn(console, 'error').mockImplementation(() => {})
  module = await import('./visitor-country')
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('country database updates', () => {
  it('downloads the file of the month and answers from it', async () => {
    fetchMock.mockResolvedValue(databaseFile({ [BRAZIL]: 'BR', '2001:690::1': 'PT' }))
    await module.refreshCountryDatabase(DECEMBER)
    expect(fetchMock.mock.calls[0][0]).toBe('https://download.db-ip.com/free/dbip-country-lite-2026-12.mmdb.gz')
    expect(countryOf(BRAZIL)).toBe('BR')
    expect(countryOf('2001:690::1')).toBe('PT')
    expect(countryOf('8.8.8.8')).toBeUndefined()
    expect(console.error).not.toHaveBeenCalled()
  })

  it('downloads again only when the month changes', async () => {
    fetchMock.mockResolvedValueOnce(databaseFile({ [BRAZIL]: 'BR' })).mockResolvedValueOnce(databaseFile({ [BRAZIL]: 'PT' }))
    await module.refreshCountryDatabase(DECEMBER)
    await module.refreshCountryDatabase(DECEMBER)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await module.refreshCountryDatabase(JANUARY)
    expect(countryOf(BRAZIL)).toBe('PT')
  })

  it.each([
    ['an error status', () => Promise.resolve(new Response('', { status: 404 }))],
    ['a network failure', () => Promise.reject(new Error('offline'))],
    ['a corrupt file', () => Promise.resolve(new Response('not gzip'))],
  ])('logs %s, keeps the loaded data and tries again at the next check', async (_name, failure) => {
    fetchMock.mockResolvedValueOnce(databaseFile({ [BRAZIL]: 'BR' })).mockImplementationOnce(failure).mockResolvedValueOnce(databaseFile({ [BRAZIL]: 'PT' }))
    await module.refreshCountryDatabase(DECEMBER)
    await module.refreshCountryDatabase(JANUARY)
    expect(console.error).toHaveBeenCalledTimes(1)
    expect(countryOf(BRAZIL)).toBe('BR')
    await module.refreshCountryDatabase(JANUARY)
    expect(countryOf(BRAZIL)).toBe('PT')
  })

  it('downloads at startup and checks again a day later', async () => {
    vi.useFakeTimers({ now: DECEMBER })
    fetchMock.mockImplementation(() => Promise.resolve(new Response('', { status: 503 })))
    module.startCountryDatabaseUpdates()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(24 * 60 * 60 * 1000 - 1)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})

describe('unknown visitor country', () => {
  it('is unknown before any database is loaded', () => {
    expect(countryOf(BRAZIL)).toBeUndefined()
  })

  it.each(['10.0.0.1', '100.64.0.1', '127.0.0.1', '169.254.1.1', '172.18.0.5', '192.168.1.1', '::1', 'fd00::1', 'fe80::1', '::ffff:10.0.0.1', 'garbage', ''])('logs the unusable address "%s" and never looks it up', async (address) => {
    fetchMock.mockResolvedValue(databaseFile({ [address]: 'BR' }))
    await module.refreshCountryDatabase(DECEMBER)
    expect(countryOf(address)).toBeUndefined()
    expect(console.error).toHaveBeenCalledTimes(1)
  })
})
