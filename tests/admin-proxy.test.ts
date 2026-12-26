import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PATCH } from '@/app/api/admin/[...path]/route'

const username = vi.hoisted(() => vi.fn())
vi.mock('@/lib/admin-auth', () => ({ getAdminUsername: username, getAdminOrigin: () => 'http://localhost:3004' }))

const fetchMock = vi.fn()
const save = () => PATCH(new Request('http://localhost:3004/api/admin/notices/1', {
  method: 'PATCH', headers: { origin: 'http://localhost:3004' }, body: '{}',
}))

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('ADMIN_API_TOKEN', 'b'.repeat(64))
  username.mockResolvedValue('admin')
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

it('returns 401 only when the admin session has ended', async () => {
  username.mockResolvedValue(null)
  expect((await save()).status).toBe(401)

  username.mockResolvedValue('admin')
  fetchMock.mockResolvedValue(Response.json({ statusCode: 401, message: 'Unauthorized' }, { status: 401 }))
  const refused = await save()
  expect(refused.status).toBe(502)
  expect(await refused.json()).toEqual({ error: 'admin_api_token' })
})

it('reports a missing token the same way', async () => {
  vi.stubEnv('ADMIN_API_TOKEN', '')
  const refused = await save()
  expect(refused.status).toBe(503)
  expect(await refused.json()).toEqual({ error: 'admin_api_token' })
})

it('passes an input error through with its reasons', async () => {
  const body = { statusCode: 400, message: ['title must be longer than or equal to 2 characters'] }
  fetchMock.mockResolvedValue(Response.json(body, { status: 400 }))
  const refused = await save()
  expect(refused.status).toBe(400)
  expect(await refused.json()).toEqual(body)
})
