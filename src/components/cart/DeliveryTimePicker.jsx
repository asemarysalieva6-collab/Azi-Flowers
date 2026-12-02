import { useState } from 'react'
import { DELIVERY_SLOTS } from '../../constants.js'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { getLocalDate } from '../../utils/format.js'

const MIN_LEAD_MINUTES = 60
const toMinutes = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5))
const addDays = (isoDate, days) => {
  const date = new Date(`${isoDate}T12:00:00`)
  date.setDate(date.getDate() + days)
  return getLocalDate(date)
}

/** Delivery date + time-slot chips; slots that are too soon today are disabled. */
export default function DeliveryTimePicker() {
  const { t } = usePreferences()
  const today = getLocalDate()
  const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes()
  const slotOpen = (date, slot) => date !== today || toMinutes(slot.end) - nowMinutes >= MIN_LEAD_MINUTES
  const firstDate = DELIVERY_SLOTS.some((slot) => slotOpen(today, slot)) ? today : addDays(today, 1)
  const [date, setDate] = useState(firstDate)
  const [slot, setSlot] = useState(() => DELIVERY_SLOTS.find((entry) => slotOpen(firstDate, entry))?.value ?? '')

  function changeDate(nextDate) {
    setDate(nextDate)
    if (!DELIVERY_SLOTS.some((entry) => entry.value === slot && slotOpen(nextDate, entry))) {
      setSlot(DELIVERY_SLOTS.find((entry) => slotOpen(nextDate, entry))?.value ?? '')
    }
  }

  return (
    <fieldset className="delivery-picker">
      <legend>{t('Когда доставить')}</legend>
      <label className="checkout-field">
        <span>{t('Дата доставки')}</span>
        <input name="deliveryDate" type="date" min={firstDate} max={addDays(today, 60)} value={date} onChange={(event) => changeDate(event.target.value)} required />
      </label>
      <div className="delivery-slots" role="radiogroup" aria-label={t('Время доставки')}>
        {DELIVERY_SLOTS.map((entry) => {
          const disabled = !slotOpen(date, entry)
          return (
            <label key={entry.value} className={`delivery-slot ${slot === entry.value ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}`}>
              <input type="radio" name="deliverySlot" value={entry.value} checked={slot === entry.value} disabled={disabled} onChange={() => setSlot(entry.value)} required />
              {entry.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
