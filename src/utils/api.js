/** JSON fetch helper: throws an Error with the server's message on failure. */
export async function requestJson(path, { method = 'GET', body, csrfToken, fallbackError = 'Серверде ката чыкты.' } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (csrfToken && method !== 'GET') headers['X-CSRF-Token'] = csrfToken

  let response
  try {
    response = await fetch(path, {
      method,
      headers,
      credentials: 'same-origin',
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
