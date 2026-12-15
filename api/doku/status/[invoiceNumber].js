const crypto = require('crypto');

const DOKU_BASE_URL = process.env.DOKU_BASE_URL || 'https://api-sandbox.doku.com';

function buildGetSignature({ clientId, secretKey, requestId, timestamp, requestTarget }) {
  const componentSignature = [
    `Client-Id:${clientId}`,
    `Request-Id:${requestId}`,
    `Request-Timestamp:${timestamp}`,
    `Request-Target:${requestTarget}`,
  ].join('\n');
  const hmac = crypto.createHmac('sha256', secretKey).update(componentSignature).digest('base64');
  return `HMACSHA256=${hmac}`;
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const clientId = process.env.DOKU_CLIENT_ID || '';
  const secretKey = process.env.DOKU_SECRET_KEY || '';
  if (!clientId || !secretKey) {
    return res.status(500).json({ ok: false, error: 'DOKU_CLIENT_ID / DOKU_SECRET_KEY belum diset di Vercel.' });
  }

  const invoiceNumber = req.query?.invoiceNumber || '';
  if (!invoiceNumber) {
    return res.status(400).json({ ok: false, error: 'Invoice number wajib diisi.' });
  }

  try {
    const requestTarget = `/orders/v1/status/${encodeURIComponent(invoiceNumber)}`;
    const requestId = crypto.randomUUID();
    const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
    const signature = buildGetSignature({ clientId, secretKey, requestId, timestamp, requestTarget });

    const dokuRes = await fetch(`${DOKU_BASE_URL}${requestTarget}`, {
      method: 'GET',
      headers: {
        'Client-Id': clientId,
        'Request-Id': requestId,
        'Request-Timestamp': timestamp,
        Signature: signature,
      },
    });

    const dokuJson = await dokuRes.json();
    const txStatus =
      dokuJson?.transaction?.status ||
      dokuJson?.order?.status ||
      dokuJson?.acquirer?.status ||
      'PENDING';
    const paid = ['SUCCESS', 'PAID', 'SETTLED', 'COMPLETED'].includes(String(txStatus).toUpperCase());

    return res.status(dokuRes.ok ? 200 : dokuRes.status || 502).json({
      ok: dokuRes.ok,
      invoiceNumber,
      paid,
      transactionStatus: txStatus,
      raw: dokuJson,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Gagal mengecek status DOKU Sandbox.' });
  }
};
