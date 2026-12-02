import { Copy } from 'lucide-react'
import { useState } from 'react'
import ConfirmButton from '../ui/ConfirmButton.jsx'
import AdminPanel, { listStatus } from './AdminPanel.jsx'
import AdminSearch from './AdminSearch.jsx'
import { showDate } from './adminLabels.js'

const LOCALE_LABELS = { ky: 'KG', ru: 'RU', en: 'EN' }

export default function SubscribersPanel({ items, request, reload }) {
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const visible = (items ?? []).filter((item) => item.email.includes(query.trim().toLowerCase()))

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(visible.map((item) => item.email).join(', '))
      setMessage(`Скопировано адресов: ${visible.length}. Вставьте их в поле «Кому/BCC» вашей почты.`)
    } catch {
      setMessage('Не удалось скопировать — браузер не дал доступ к буферу обмена.')
    }
  }

  async function remove(item) {
    setMessage('')
    try {
      await request(`/api/admin/subscribers/${encodeURIComponent(item.email)}`, { method: 'DELETE' })
      await reload()
    } catch (error) {
      setMessage(error.message || 'Не удалось удалить подписчика.')
    }
  }

  return (
    <AdminPanel
      id="subscribers-heading"
      title="Подписчики рассылки"
      count={items?.length}
      actions={(
        <>
          <AdminSearch value={query} onChange={setQuery} placeholder="Поиск по email" />
          <button className="secondary-button" type="button" onClick={copyAll} disabled={!visible.length}><Copy size={15} /> Скопировать адреса</button>
        </>
      )}
      status={message || listStatus(items, visible, { loading: 'Загружаем подписчиков…', empty: 'Пока никто не подписался.' })}
    >
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Email</th><th>Язык</th><th>Дата</th><th aria-label="Действия" /></tr></thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.email}>
                <td><a href={`mailto:${item.email}`}>{item.email}</a></td>
                <td>{LOCALE_LABELS[item.locale] || '—'}</td>
                <td>{showDate(item.createdAt)}</td>
                <td className="post-actions"><ConfirmButton onConfirm={() => remove(item)}>Удалить</ConfirmButton></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminPanel>
  )
}
