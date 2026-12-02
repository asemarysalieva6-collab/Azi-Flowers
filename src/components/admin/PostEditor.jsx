import { useEffect, useRef, useState } from 'react'
import StatusMessage from '../ui/StatusMessage.jsx'

const EMPTY = { title: '', excerpt: '', body: '', published: false }

export default function PostEditor({ request, editingPost, onCancel, onSaved }) {
  const [fields, setFields] = useState(EMPTY)
  const [message, setMessage] = useState({ text: '', kind: '' })
  const [saving, setSaving] = useState(false)
  const cardRef = useRef(null)

  useEffect(() => {
    setFields(editingPost
      ? { title: editingPost.title, excerpt: editingPost.excerpt || '', body: editingPost.body, published: editingPost.published }
      : EMPTY)
    if (editingPost) {
      setMessage({ text: '', kind: '' })
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [editingPost])

  const update = (name, value) => setFields((current) => ({ ...current, [name]: value }))

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setMessage({ text: '', kind: '' })
    try {
      await request(editingPost ? `/api/admin/posts/${encodeURIComponent(editingPost.id)}` : '/api/admin/posts', {
        method: editingPost ? 'PUT' : 'POST',
        body: fields,
      })
      setFields(EMPTY)
      setMessage({ text: 'Публикация сохранена.', kind: 'success' })
      onSaved()
    } catch (error) {
      setMessage({ text: error.message || 'Не удалось сохранить публикацию.', kind: '' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="editor-card" ref={cardRef}>
      <h2>{editingPost ? 'Изменить публикацию' : 'Новая публикация'}</h2>
      <form onSubmit={submit}>
        <label htmlFor="post-title">Заголовок</label>
        <input id="post-title" value={fields.title} onChange={(event) => update('title', event.target.value)} maxLength={120} required />
        <label htmlFor="post-excerpt">Краткое описание</label>
        <textarea id="post-excerpt" value={fields.excerpt} onChange={(event) => update('excerpt', event.target.value)} rows={3} maxLength={300} />
        <label htmlFor="post-body">Текст публикации</label>
        <textarea id="post-body" value={fields.body} onChange={(event) => update('body', event.target.value)} rows={9} maxLength={20000} required />
        <label className="checkbox-label">
          <input type="checkbox" checked={fields.published} onChange={(event) => update('published', event.target.checked)} />
          <span>Опубликовать на сайте</span>
        </label>
        <div className="form-actions">
          <button className="primary-button" type="submit" disabled={saving}>{editingPost ? 'Сохранить изменения' : 'Сохранить'}</button>
          {editingPost && <button className="secondary-button" type="button" onClick={onCancel}>Отменить</button>}
        </div>
      </form>
      <StatusMessage message={message.text} kind={message.kind} />
    </section>
  )
}
