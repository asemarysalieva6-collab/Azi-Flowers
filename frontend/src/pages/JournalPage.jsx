import { useEffect, useState } from 'react'
import PageHero from '../components/home/PageHero.jsx'
import PostCard from '../components/home/PostCard.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { usePreferences } from '../context/PreferencesContext.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { requestJson } from '../utils/api.js'

export default function JournalPage() {
  const { t } = usePreferences()
  const [state, setState] = useState({ posts: [], loading: true, error: '' })
  useDocumentTitle('Журнал')

  useEffect(() => {
    let active = true
    requestJson('/api/posts', { fallbackError: 'Публикации не удалось загрузить. Попробуйте позже.' })
      .then((posts) => active && setState({ posts, loading: false, error: '' }))
      .catch((error) => active && setState({ posts: [], loading: false, error: error.message }))
    return () => { active = false }
  }, [])

  return (
    <>
      <PageHero
        eyebrow={t('Журнал AZI')}
        title={t('Истории')}
        accent={t('и вдохновение')}
        text={t('Небольшие советы по уходу, сезонные заметки и истории цветов — от наших флористов.')}
      />
      <section className="journal-section section-pad" aria-busy={state.loading}>
        {state.loading && <div className="skeleton journal-skeleton" aria-hidden="true" />}
        {state.error && <p className="review-form-error" role="alert">{t(state.error)}</p>}
        {!state.loading && !state.error && state.posts.length === 0 && (
          <EmptyState icon="✎" title={t('Пока нет опубликованных материалов.')} />
        )}
        <div className="public-post-list">
          {state.posts.map((post, index) => <PostCard key={post.id} post={post} index={index} />)}
        </div>
      </section>
    </>
  )
}
