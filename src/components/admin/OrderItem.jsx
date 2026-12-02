import { CalendarClock, Mail, MapPin, MessageSquare, Phone } from 'lucide-react'
import StatusControl from './StatusControl.jsx'
import { DELIVERY_SLOT_LABELS, ORDER_STATUS, notificationLabel, showDate, som } from './adminLabels.js'

export default function OrderItem({ order, compact = false, onStatusChange }) {
  return (
    <article className={`admin-entry ${compact ? 'is-compact' : ''} status-${order.status}`}>
      <div className="admin-entry-head">
        <div>
          <h3>{order.name}</h3>
          <span className="post-meta">№ {order.id.slice(0, 8)} · {showDate(order.createdAt)}</span>
        </div>
        <strong className="admin-price">{som(order.total)}</strong>
      </div>
      {order.deliveryDate && (
        <div className="admin-delivery-when">
          <CalendarClock size={15} aria-hidden="true" />
          {order.deliveryDate} · {DELIVERY_SLOT_LABELS[order.deliverySlot] || order.deliverySlot}
        </div>
      )}
      <ul className="admin-order-items">
        {order.items.map((item) => (
          <li key={item.id || item.name}><span>{item.name} × {item.quantity}</span><span>{som(item.price * item.quantity)}</span></li>
        ))}
      </ul>
      {!compact && (
        <div className="admin-entry-details">
          <a href={`tel:${order.phone.replace(/\s/g, '')}`}><Phone size={14} aria-hidden="true" />{order.phone}</a>
          {order.customerEmail && <a href={`mailto:${order.customerEmail}`}><Mail size={14} aria-hidden="true" />{order.customerEmail}</a>}
          <span><MapPin size={14} aria-hidden="true" />{order.address}</span>
          {order.notes && <span><MessageSquare size={14} aria-hidden="true" />{order.notes}</span>}
        </div>
      )}
      {onStatusChange && <StatusControl status={order.status} config={ORDER_STATUS} onChange={(status) => onStatusChange(order, status)} />}
      {!compact && (
        <div className="post-meta">
          <span className={`status-pill notify-${order.notificationStatus}`}>{notificationLabel(order.notificationStatus)}</span>
        </div>
      )}
    </article>
  )
}
