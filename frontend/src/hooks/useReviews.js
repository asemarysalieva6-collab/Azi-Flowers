import { useEffect, useState } from 'react'
import { usePreferences } from '../context/PreferencesContext.jsx'
import { requestJson } from '../utils/api.js'

/** Published reviews from the API. */
export default function useReviews() {
  const { t } = usePreferences()
  const [state, setState] = useState({ reviews: [], loading: true, error: '' })

  useEffect(() => {
    let active = true
    requestJson('/api/reviews', { fallbackError: 'Не удалось загрузить отзывы.' })
      .then((result) => {
        if (!Array.isArray(result)) throw new Error('Не удалось загрузить отзывы.')
        if (active) setState({ reviews: result, loading: false, error: '' })
      })
      .catch((error) => {
        console.error('Could not load reviews:', error)
        if (active) setState({ reviews: [], loading: false, error: error.message })
      })
    return () => { active = false }
  }, [])

  return { ...state, error: state.error && t(state.error) }
}
