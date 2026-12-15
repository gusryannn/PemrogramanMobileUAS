const crypto = require('crypto');

const DOKU_BASE_URL = process.env.DOKU_BASE_URL || 'https://api-sandbox.doku.com';
const REQUEST_TARGET = '/checkout/v1/payment';

function buildSignature({ clientId, secretKey, requestId, timestamp, bodyString }) {
  const digest = crypto.createHash('sha256').update(bodyString, 'utf8').digest('base64');
  const componentSignature = [
    `Client-Id:${clientId}`,
    `Request-Id:${requestId}`,
    `Request-Timestamp:${timestamp}`,
    `Request-Target:${REQUEST_TARGET}`,
    `Digest:${digest}`,
  ].join('\n');
  const hmac = crypto.createHmac('sha256', secretKey).update(componentSignature).digest('base64');
  return `HMACSHA256=${hmac}`;
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const clientId = process.env.DOKU_CLIENT_ID || '';
  const secretKey = process.env.DOKU_SECRET_KEY || '';
  if (!clientId || !secretKey) {
    return res.status(500).json({ ok: false, error: 'DOKU_CLIENT_ID / DOKU_SECRET_KEY belum diset di Vercel.' });
  }

  try {
    const input = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const invoiceNumber = input.invoiceNumber || `INV-${Date.now().toString().slice(-8)}`;
    const amount = Math.max(1000, Math.round(Number(input.amount || 0)));

    const payload = {
      order: {
        amount,
        invoice_number: invoiceNumber,
        currency: 'IDR',
        callback_url: input.callbackUrl || 'https://jungutfreshcendol.example/payment-success',
      },
      payment: { payment_due_date: 60 },
      customer: {
        name: String(input.customerName || 'Pelanggan'),
        email: String(input.customerEmail || 'customer@jungutfreshcendol.id'),
        phone: String(input.customerPhone || '081234567890'),
      },
    };

    const bodyString = JSON.stringify(payload);
    const requestId = crypto.randomUUID();
    const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
    const signature = buildSignature({ clientId, secretKey, requestId, timestamp, bodyString });

    const dokuRes = await fetch(`${DOKU_BASE_URL}${REQUEST_TARGET}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Client-Id': clientId,
        'Request-Id': requestId,
        'Request-Timestamp': timestamp,
        Signature: signature,
      },
      body: bodyString,
    });

    const dokuJson = await dokuRes.json();
    const paymentUrl = dokuJson?.response?.payment?.url || '';
    if (!dokuRes.ok || !paymentUrl) {
      return res.status(dokuRes.status || 502).json({
        ok: false,
        error: dokuJson?.error?.message || dokuJson?.message || 'Gagal membuat transaksi DOKU Sandbox.',
        details: dokuJson,
      });
    }

    return res.status(200).json({ ok: true, invoiceNumber, paymentUrl, raw: dokuJson });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Internal server error' });
  }
};
