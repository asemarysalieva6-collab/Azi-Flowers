import ConfirmButton from '../ui/ConfirmButton.jsx'
import { showDate } from './adminLabels.js'

export default function AdminPostItem({ post, active, onEdit, onDelete }) {
  return (
    <article className={`post-entry ${active ? 'is-editing' : ''}`}>
      <h3>{post.title}</h3>
      <p>{post.excerpt || 'Краткое описание не добавлено.'}</p>
      <div className="post-meta">
        <span className={`status-pill ${post.published ? 'is-published' : 'is-draft'}`}>{post.published ? 'Опубликовано' : 'Черновик'}</span> · {showDate(post.updatedAt)}
      </div>
      <div className="post-actions">
        <button type="button" onClick={() => onEdit(post)}>Изменить</button>
        <ConfirmButton onConfirm={() => onDelete(post)}>Удалить</ConfirmButton>
      </div>
    </article>
  )
}
