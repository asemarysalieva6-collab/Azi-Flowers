import { DELIVERY_SLOTS } from './validation.js'

/*
 * Telegram notifications with inline status buttons.
 * Button presses arrive through long polling (getUpdates), so no public
 * webhook URL is needed — it works on a laptop as well as on a server.
 */

export const ORDER_STATUS_LABELS = {
  new: '🆕 Новый',
  confirmed: '✅ Подтверждён',
  assembling: '💐 Собирается',
  delivering: '🚚 В пути',
  done: '✔️ Доставлен',
  cancelled: '❌ Отменён',
}
export const RESERVATION_STATUS_LABELS = {
  pending: '🆕 Ожидает подтверждения',
  confirmed: '✅ Подтверждена',
  done: '✔️ Выдана',
  cancelled: '❌ Отменена',
}

// Next actions offered for each status.
const ORDER_ACTIONS = {
  new: [['confirmed', '✅ Подтвердить'], ['cancelled', '❌ Отменить']],
  confirmed: [['assembling', '💐 Собирается'], ['cancelled', '❌ Отменить']],
  assembling: [['delivering', '🚚 Передан курьеру']],
  delivering: [['done', '✔️ Доставлен']],
}
const RESERVATION_ACTIONS = {
  pending: [['confirmed', '✅ Подтвердить'], ['cancelled', '❌ Отменить']],
  confirmed: [['done', '✔️ Выдана'], ['cancelled', '❌ Отменить']],
}

const escapeHtml = (value) => String(value ?? '').replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]))
const som = (value) => `${Number(value).toLocaleString('ru-RU')} сом`

export function orderMessage(order) {
  return [
    `🌷 <b>Заказ AZI Flowers</b> · № ${escapeHtml(order.id.slice(0, 8))}`,
    `Статус: <b>${ORDER_STATUS_LABELS[order.status] ?? order.status}</b>`,
    '',
    `👤 ${escapeHtml(order.name)}`,
    `📞 ${escapeHtml(order.phone)}`,
    ...(order.customerEmail ? [`✉️ ${escapeHtml(order.customerEmail)}`] : []),
    `📍 ${escapeHtml(order.address)}`,
    `🗓 ${escapeHtml(order.deliveryDate)}, ${escapeHtml(DELIVERY_SLOTS[order.deliverySlot]?.label ?? order.deliverySlot)}`,
    '',
    ...order.items.map((item) => `• ${escapeHtml(item.name)} × ${item.quantity} — ${som(item.price * item.quantity)}`),
    '',
    `Товары: ${som(order.subtotal)}`,
    `Доставка: ${order.deliveryFee ? som(order.deliveryFee) : 'бесплатно'}`,
    `<b>Итого: ${som(order.total)}</b>`,
    order.notes ? `💬 ${escapeHtml(order.notes)}` : '',
  ].filter((line, index, lines) => line !== '' || lines[index - 1] !== '').join('\n')
}

export function reservationMessage(item) {
  return [
    `🌷 <b>Бронь букета</b> · № ${escapeHtml(item.id.slice(0, 8))}`,
    `Статус: <b>${RESERVATION_STATUS_LABELS[item.status] ?? item.status}</b>`,
    '',
    `👤 ${escapeHtml(item.name)}`,
    `📞 ${escapeHtml(item.phone)}`,
    `💐 ${escapeHtml(item.productName)} × ${item.quantity} — ${som(item.unitPrice * item.quantity)}`,
    `🗓 Получение: ${escapeHtml(item.date)}, ${escapeHtml(item.time)}`,
    item.wishes ? `💬 ${escapeHtml(item.wishes)}` : '',
  ].filter(Boolean).join('\n')
}

export function reviewMessage(review, productName) {
  return [
    '🌷 <b>Новый отзыв — ждёт модерации</b>',
    '',
    `💐 ${escapeHtml(productName)}`,
    `⭐ ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}`,
    `👤 ${escapeHtml(review.name)}`,
    `💬 ${escapeHtml(review.text)}`,
    review.photos.length ? `📷 Фото: ${review.photos.length}` : '',
    '',
    'Опубликовать или отклонить можно в админке → Отзывы.',
  ].filter((line, index, lines) => line !== '' || lines[index - 1] !== '').join('\n')
}

const keyboard = (prefix, id, actions) =>
  actions?.length ? { inline_keyboard: [actions.map(([status, label]) => ({ text: label, callback_data: `${prefix}:${id}:${status}` }))] } : { inline_keyboard: [] }

export const orderKeyboard = (order) => keyboard('o', order.id, ORDER_ACTIONS[order.status])
export const reservationKeyboard = (item) => keyboard('r', item.id, RESERVATION_ACTIONS[item.status])

export function createTelegram({ token, chatId, fetchImpl = fetch }) {
  const configured = Boolean(token && chatId)

  async function call(method, payload, timeoutMs = 8000) {
    const response = await fetchImpl(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok || result.ok !== true) {
      throw new Error(`Telegram ${method} failed: ${result.description || `HTTP ${response.status}`}`)
    }
    return result.result
  }

  /** Sends a message; returns { status, messageId }. Never throws. */
  async function notify(text, replyMarkup) {
    if (!configured) return { status: 'not-configured', messageId: null }
    try {
      const message = await call('sendMessage', {
        chat_id: chatId, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true },
        ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
      })
      return { status: 'sent', messageId: message.message_id }
    } catch (error) {
      console.error(error.message)
      return { status: 'failed', messageId: null }
    }
  }

  /** Re-renders an earlier message after a status change. */
  async function updateMessage(messageId, text, replyMarkup) {
    if (!configured || !messageId) return
    try {
      await call('editMessageText', { chat_id: chatId, message_id: messageId, text, parse_mode: 'HTML', reply_markup: replyMarkup })
    } catch (error) {
      if (!/message is not modified/.test(error.message)) console.error(error.message)
    }
  }

  /**
   * Long-polls for button presses. `onAction(kind, id, status)` applies the change
   * and returns the updated entity (or throws with a message for the user).
   */
  function startPolling(onAction) {
    if (!configured) return () => {}
    let offset = 0
    let stopped = false
    const loop = async () => {
      while (!stopped) {
        try {
          const updates = await call('getUpdates', { offset, timeout: 25, allowed_updates: ['callback_query'] }, 35000)
          for (const update of updates) {
            offset = update.update_id + 1
            const query = update.callback_query
            if (!query) continue
            let answer = 'Готово'
            if (String(query.message?.chat?.id) !== String(chatId)) answer = 'Нет доступа'
            else {
              const [prefix, id, status] = String(query.data || '').split(':')
              try {
                await onAction(prefix === 'o' ? 'order' : prefix === 'r' ? 'reservation' : '', id, status)
              } catch (error) {
                answer = error.message || 'Не удалось изменить статус'
              }
            }
            await call('answerCallbackQuery', { callback_query_id: query.id, text: answer }).catch(() => {})
          }
        } catch (error) {
          if (stopped) return
          console.error(`Telegram polling: ${error.message}`)
          await new Promise((resolve) => setTimeout(resolve, 5000))
        }
      }
    }
    loop()
    return () => { stopped = true }
  }

  return { configured, notify, updateMessage, startPolling }
}
