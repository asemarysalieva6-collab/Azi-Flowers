const apiBaseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

function apiUrl(path) {
  if (!apiBaseUrl) return path
  if (/^https?:\/\//i.test(path)) return path
  return `${apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`
}

export function apiAssetUrl(path) {
  if (!apiBaseUrl || typeof path !== 'string' || !path.startsWith('/uploads/')) return path
  return `${apiBaseUrl}${path}`
}

/** JSON fetch helper: throws an Error with the server's message on failure. */
export async function requestJson(path, { method = 'GET', body, csrfToken, fallbackError = 'Серверде ката чыкты.' } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (csrfToken && method !== 'GET') headers['X-CSRF-Token'] = csrfToken

  let response
  try {
    response = await fetch(apiUrl(path), {
      method,
      headers,
      credentials: 'include',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error('Серверге туташуу мүмкүн болгон жок. Кайра аракет кылыңыз.')
  }
  if (response.status === 204) return null
  const result = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(result.error || fallbackError)
    error.status = response.status
    throw error
  }
  return result
}
