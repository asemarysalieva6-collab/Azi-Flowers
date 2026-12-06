import { Search, X } from 'lucide-react'

export default function AdminSearch({ value, onChange, placeholder }) {
  return (
    <label className="admin-search">
      <Search size={16} aria-hidden="true" />
      <span className="sr-only">{placeholder}</span>
      <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      {value && <button type="button" aria-label="Очистить поиск" onClick={() => onChange('')}><X size={14} /></button>}
    </label>
  )
}
