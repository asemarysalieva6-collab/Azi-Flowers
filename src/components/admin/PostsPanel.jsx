import { useState } from 'react'
import AdminPanel, { listStatus } from './AdminPanel.jsx'
import AdminPostItem from './AdminPostItem.jsx'
import PostEditor from './PostEditor.jsx'

/** Editor + list side by side. */
export default function PostsPanel({ request, items, reload }) {
  const [editingPost, setEditingPost] = useState(null)
  const [error, setError] = useState('')

  async function remove(post) {
    setError('')
    try {
      await request(`/api/admin/posts/${encodeURIComponent(post.id)}`, { method: 'DELETE' })
      if (editingPost?.id === post.id) setEditingPost(null)
      await reload()
    } catch (removeError) {
      setError(removeError.message || 'Не удалось удалить публикацию.')
    }
  }

  return (
    <div className="admin-two-col">
      <PostEditor
        request={request}
        editingPost={editingPost}
        onCancel={() => setEditingPost(null)}
        onSaved={() => { setEditingPost(null); reload() }}
      />
      <AdminPanel
        id="posts-heading"
        title="Все публикации"
        count={items?.length}
        status={error || listStatus(items, items ?? [], { loading: 'Загружаем публикации…', empty: 'Публикаций пока нет.' })}
      >
        <div className="admin-post-list">
          {(items ?? []).map((post) => (
            <AdminPostItem key={post.id} post={post} active={editingPost?.id === post.id} onEdit={setEditingPost} onDelete={remove} />
          ))}
        </div>
      </AdminPanel>
    </div>
  )
}
