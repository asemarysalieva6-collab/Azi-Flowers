import nodemailer from 'nodemailer'

/*
 * Outgoing mail. Two options:
 *  - Brevo API: BREVO_API_KEY (starts with "xkeysib-"). The sender (SMTP_FROM or SMTP_USER)
 *    must be a verified sender in Brevo → Senders, Domains & Dedicated IPs.
 *  - SMTP: for Gmail, SMTP_USER = the Gmail address,
 *    SMTP_PASS = a 16-character Google "App password" (requires 2-Step Verification).
 * Brevo is used when its key is set.
 */
export function createMailer({ host, port, user, pass, from, brevoApiKey } = {}) {
  if (brevoApiKey) return createBrevoMailer({ apiKey: brevoApiKey, from: from || user })

  const configured = Boolean(user && pass)
  const portNumber = Number(port || 465)
  const transport = configured
    ? nodemailer.createTransport({
      host: host || 'smtp.gmail.com',
      port: portNumber,
      secure: portNumber === 465,
      auth: { user, pass },
    })
    : null

  async function send({ to, subject, text, html }) {
    if (!transport) throw new Error('SMTP is not configured')
    await transport.sendMail({ from: from || `AZI Flowers <${user}>`, to, subject, text, html })
  }

  return { configured, send }
}

/** Accepts "Name <a@b.c>" or "a@b.c". */
function parseAddress(value) {
  const match = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(value || '')
  if (match) return { name: match[1] || 'AZI Flowers', email: match[2].trim() }
  return { name: 'AZI Flowers', email: String(value || '').trim() }
}

function createBrevoMailer({ apiKey, from }) {
  const sender = parseAddress(from)
  const configured = Boolean(sender.email.includes('@'))

  async function send({ to, subject, text, html }) {
    if (!configured) throw new Error('Brevo sender is not configured: set SMTP_FROM or SMTP_USER')
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ sender, to: [{ email: to }], subject, textContent: text, htmlContent: html }),
      signal: AbortSignal.timeout(15_000),
    })
    if (!response.ok) {
      const details = await response.text().catch(() => '')
      throw new Error(`Brevo API ${response.status}: ${details.slice(0, 300)}`)
    }
  }

  return { configured, send }
}
