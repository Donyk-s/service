const TELEGRAM_API = 'https://api.telegram.org';

const escapeHtml = value =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const setCorsHeaders = (res, origin) => {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || 'https://donyk-s.github.io';
  if (origin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
};

const validatePayload = payload => {
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const phone = typeof payload.phone === 'string' ? payload.phone.trim() : '';
  const objectType = typeof payload.objectType === 'string' ? payload.objectType.trim() : '';
  const message = typeof payload.message === 'string' ? payload.message.trim() : '';
  const consent = payload.consent === true || payload.consent === 'true';

  if (!name || name.length > 80) return 'Вкажіть коректне ім’я.';
  if (!phone || phone.length > 30) return 'Вкажіть коректний номер телефону.';
  if (objectType.length > 80) return 'Вкажіть коректний тип об’єкта.';
  if (message.length > 1200) return 'Повідомлення надто довге.';
  if (!consent) return 'Потрібна згода на обробку персональних даних.';

  return '';
};

module.exports = async function handler(req, res) {
  setCorsHeaders(res, req.headers.origin);

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Метод не підтримується.' });
    return;
  }

  const payload = req.body || {};
  if (payload.website) {
    res.status(400).json({ error: 'Заявку не прийнято.' });
    return;
  }

  const validationError = validatePayload(payload);
  if (validationError) {
    res.status(400).json({ error: validationError });
    return;
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    res.status(500).json({ error: 'Telegram-бот не налаштований.' });
    return;
  }

  const name = payload.name.trim();
  const phone = payload.phone.trim();
  const objectType = payload.objectType.trim() || 'Не вказано';
  const message = payload.message.trim() || 'Не вказано';

  const telegramText = [
    '<b>Нова заявка з сайту</b>',
    '',
    `<b>Ім’я:</b> ${escapeHtml(name)}`,
    `<b>Телефон:</b> ${escapeHtml(phone)}`,
    `<b>Тип об’єкта:</b> ${escapeHtml(objectType)}`,
    `<b>Повідомлення:</b> ${escapeHtml(message)}`,
  ].join('\n');

  let telegramResponse;
  try {
    telegramResponse = await fetch(`${TELEGRAM_API}/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: telegramText,
        parse_mode: 'HTML',
      }),
    });
  } catch {
    res.status(502).json({ error: 'Не вдалося зв’язатися з Telegram.' });
    return;
  }

  if (!telegramResponse.ok) {
    const telegramError = await telegramResponse.text();
    console.error('Telegram API error:', telegramError);
    res.status(502).json({ error: 'Telegram не прийняв заявку.' });
    return;
  }

  res.status(200).json({ ok: true });
};
