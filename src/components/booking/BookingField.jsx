/** Label + control wrapper used by the booking form. */
export default function BookingField({ id, label, hint, note, children }) {
  return (
    <div className="booking-field">
      <label htmlFor={id}>{label}{hint && <> <span>({hint})</span></>}</label>
      {children}
      {note && <span className="booking-field-note">{note}</span>}
    </div>
  )
}
