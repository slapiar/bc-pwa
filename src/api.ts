type AuthStatus = 'pending' | 'active' | 'denied'

type AuthResponse = {
  status: AuthStatus
  approval_code?: string
  expires_at?: string
  user?: Record<string, unknown>
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

const DEVICE_ID_KEY = 'bc_device_id'

const createFallbackUuid = () => {
  const template = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'
  return template.replace(/[xy]/g, (char) => {
    const rand = Math.floor(Math.random() * 16)
    const value = char === 'x' ? rand : (rand % 4) + 8
    return value.toString(16)
  })
}

const ensureDeviceId = () => {
  const existing = localStorage.getItem(DEVICE_ID_KEY)
  if (existing) return existing

  const nextId =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : createFallbackUuid()

  localStorage.setItem(DEVICE_ID_KEY, nextId)
  return nextId
}

const apiFetch = async (path: string, options: RequestInit = {}) => {
  if (!API_BASE_URL) {
    throw new Error('Chyba konfigurácie: chýba VITE_API_BASE_URL.')
  }

  const deviceId = ensureDeviceId()
  const headers = new Headers(options.headers)
  headers.set('X-Device-Id', deviceId)

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  })

  return response
}

export const requestAccess = async (nickname: string) => {
  const response = await apiFetch('/auth/request-access', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ nickname }),
  })

  if (!response.ok && response.status !== 401 && response.status !== 403) {
    throw new Error('Server neodpovedá na požiadavku o prístup.')
  }

  const data = (await response.json()) as AuthResponse
  return data
}

export const refreshAuth = async () => {
  const response = await apiFetch('/auth/refresh', {
    method: 'POST',
  })

  if (!response.ok && response.status !== 401 && response.status !== 403) {
    throw new Error('Server neodpovedá na overenie prístupu.')
  }

  const data = (await response.json()) as AuthResponse
  return data
}

export type { AuthResponse, AuthStatus }
