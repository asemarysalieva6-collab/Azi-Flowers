import { CalendarClock, MessageSquare, Phone } from 'lucide-react'
import StatusControl from './StatusControl.jsx'
import { RESERVATION_STATUS, notificationLabel, showDate, som } from './adminLabels.js'

export default function ReservationItem({ reservation, compact = false, onStatusChange }) {
  const upcoming = new Date(`${reservation.date}T${reservation.time}`).getTime() >= Date.now()
  return (
    <article className={`admin-entry ${compact ? 'is-compact' : ''} status-${reservation.status}`}>
      <div className="admin-entry-head">
        <div>
          <h3>{reservation.name}</h3>
          <span className="post-meta">{reservation.productName} × {reservation.quantity}</span>
        </div>
        <strong className="admin-price">{som(reservation.unitPrice * reservation.quantity)}</strong>
      </div>
      <div className="admin-entry-details">
        <span className={upcoming ? 'is-upcoming' : ''}><CalendarClock size={14} aria-hidden="true" />{reservation.date}, {reservation.time}{upcoming ? '' : ' (прошло)'}</span>
        <a href={`tel:${reservation.phone.replace(/\s/g, '')}`}><Phone size={14} aria-hidden="true" />{reservation.phone}</a>
        {!compact && reservation.wishes && <span><MessageSquare size={14} aria-hidden="true" />{reservation.wishes}</span>}
      </div>
      {onStatusChange && (
        <StatusControl status={reservation.status} config={RESERVATION_STATUS} onChange={(status) => onStatusChange(reservation, status)} />
      )}
      {!compact && (
        <div className="post-meta">
          Создана {showDate(reservation.createdAt)} · <span className={`status-pill notify-${reservation.notificationStatus}`}>{notificationLabel(reservation.notificationStatus)}</span>
        </div>
      )}
    </article>
  )
}
