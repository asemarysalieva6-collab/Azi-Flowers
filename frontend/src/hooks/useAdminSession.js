import { useCallback, useEffect, useState } from 'react'
import { requestJson } from '../utils/api.js'

/** Loads the admin session and exposes a CSRF-aware request helper. */
export default function useAdminSession() {
  const [state, setState] = useState({ status: 'loading', csrfToken: '', error: '' })

  useEffect(() => {
    let active = true
    requestJson('/api/admin/session')
      .then((session) => {
        if (!active) return
        setState(session.authenticated
          ? { status: 'authenticated', csrfToken: session.csrfToken, error: '' }
          : { status: 'anonymous', csrfToken: '', error: '' })
      })
      .catch((error) => {
        if (!active) return
        setState(error.status === 401
          ? { status: 'anonymous', csrfToken: '', error: '' }
          : { status: 'error', csrfToken: '', error: error.message })
      })
    return () => { active = false }
  }, [])

  const request = useCallback((path, options = {}) =>
    requestJson(path, { ...options, csrfToken: state.csrfToken }), [state.csrfToken])

  return { ...state, request }
}
