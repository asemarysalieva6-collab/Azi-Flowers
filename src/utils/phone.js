/**
 * Live mask for phone inputs. Kyrgyz numbers are shaped as "+996 700 123 456";
 * a number typed with another country code ("+7…") is left as digits after the plus.
 */
export function formatPhoneInput(value) {
  const raw = String(value ?? '')
  let digits = raw.replace(/\D/g, '')
  if (!digits) return raw.trim().startsWith('+') ? '+' : ''
  if (raw.trim().startsWith('+') && !digits.startsWith('996')) return `+${digits.slice(0, 15)}`
  if (digits.startsWith('996')) digits = digits.slice(3)
  // Local numbers are dialled with a trunk "0" (0555…) — drop it, also after "+996 ".
  digits = digits.replace(/^0+/, '')
  digits = digits.slice(0, 9)
  const groups = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 9)].filter(Boolean)
  return `+996 ${groups.join(' ')}`.trimEnd()
}

/** Mirrors normalizePhone() in server/validation.js closely enough for instant feedback. */
export function isValidPhone(value) {
  const digits = String(value ?? '').replace(/\D/g, '')
  if (digits.startsWith('996')) return /^996[23579]\d{8}$/.test(digits)
  return String(value ?? '').trim().startsWith('+') && digits.length >= 10 && digits.length <= 15
}
