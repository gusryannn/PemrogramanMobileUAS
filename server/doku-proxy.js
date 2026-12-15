const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }y
  }
}

loadEnvFile();

const PORT = Number(process.env.PORT || 3001);
const DOKU_CLIENT_ID = process.env.DOKU_CLIENT_ID || 'BRN-0215-1781351972716';
const DOKU_SECRET_KEY = process.env.DOKU_SECRET_KEY || 'SK-dSLdM07r3oOF2p3w6wLy';
const DOKU_BASE_URL = process.env.DOKU_BASE_URL || 'https://api-sandbox.doku.com';
const REQUEST_TARGET = '/checkout/v1/payment';

function buildDokuSignature({ clientId, secretKey, requestId, timestamp, requestTarget, bodyString = null }) {
  const lines = [
    `Client-Id:${clientId}`,
    `Request-Id:${requestId}`,
    `Request-Timestamp:${timestamp}`,
    `Request-Target:${requestTarget}`,
  ];
  if (bodyString !== null) {
    const digest = crypto.createHash('sha256').update(bodyString, 'utf8').digest('base64');
    lines.push(`Digest:${digest}`);
  }
  const componentSignature = lines.join('\n');

  const hmac = crypto.createHmac('sha256', secretKey).update(componentSignature).digest('base64');
  return {
    signature: `HMACSHA256=${hmac}`,
  };
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  if (req.method === 'GET' && req.url === '/health') {
    sendJson(res, 200, { ok: true, mode: 'doku-sandbox', configured: Boolean(DOKU_CLIENT_ID && DOKU_SECRET_KEY) });
    return;
  }

  if (req.method === 'POST' && req.url === '/api/doku/checkout') {
    if (!DOKU_CLIENT_ID || !DOKU_SECRET_KEY) {
      sendJson(res, 500, { ok: false, error: 'DOKU_CLIENT_ID / DOKU_SECRET_KEY belum dikonfigurasi di server/.env' });
      return;
    }

    let rawBody = '';
    req.on('data', (chunk) => {
      rawBody += chunk;
    });

    req.on('end', async () => {
      try {
        const input = JSON.parse(rawBody || '{}');
        const invoiceNumber = input.invoiceNumber || `INV-${Date.now().toString().slice(-8)}`;
        const amount = Math.max(1000, Math.round(Number(input.amount || 0)));

        const payload = {
          order: {
            amount,
            invoice_number: invoiceNumber,
            currency: 'IDR',
            callback_url: input.callbackUrl || 'https://jungutfreshcendol.example/payment-success',
          },
          payment: {
            payment_due_date: 60,
          },
          customer: {
            name: String(input.customerName || 'Pelanggan'),
            email: String(input.customerEmail || 'customer@jungutfreshcendol.id'),
            phone: String(input.customerPhone || '081234567890'),
          },
        };

        const bodyString = JSON.stringify(payload);
        const requestId = crypto.randomUUID();
        const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
        const { signature } = buildDokuSignature({
          clientId: DOKU_CLIENT_ID,
          secretKey: DOKU_SECRET_KEY,
          requestId,
          timestamp,
          requestTarget: REQUEST_TARGET,
          bodyString,
        });

        const dokuRes = await fetch(`${DOKU_BASE_URL}${REQUEST_TARGET}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Client-Id': DOKU_CLIENT_ID,
            'Request-Id': requestId,
            'Request-Timestamp': timestamp,
            Signature: signature,
          },
          body: bodyString,
        });

        const dokuJson = await dokuRes.json();
        const paymentUrl = dokuJson?.response?.payment?.url || '';

        if (!dokuRes.ok || !paymentUrl) {
          sendJson(res, dokuRes.status || 502, {
            ok: false,
            error: dokuJson?.error?.message || dokuJson?.message || 'Gagal membuat transaksi DOKU Sandbox.',
            details: dokuJson,
          });
          return;
        }

        sendJson(res, 200, {
          ok: true,
          invoiceNumber,
          paymentUrl,
          raw: dokuJson,
        });
      } catch (err) {
        sendJson(res, 500, {
          ok: false,
          error: err?.message || 'Terjadi kesalahan pada DOKU proxy.',
        });
      }
    });
    return;
  }

  if (req.method === 'GET' && req.url.startsWith('/api/doku/status/')) {
    if (!DOKU_CLIENT_ID || !DOKU_SECRET_KEY) {
      sendJson(res, 500, { ok: false, error: 'DOKU_CLIENT_ID / DOKU_SECRET_KEY belum dikonfigurasi di server/.env' });
      return;
    }

    const invoiceNumber = decodeURIComponent(req.url.replace('/api/doku/status/', '').split('?')[0] || '');
    if (!invoiceNumber) {
      sendJson(res, 400, { ok: false, error: 'Invoice number wajib diisi.' });
      return;
    }

    try {
      const statusTarget = `/orders/v1/status/${invoiceNumber}`;
      const requestId = crypto.randomUUID();
      const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
      const { signature } = buildDokuSignature({
        clientId: DOKU_CLIENT_ID,
        secretKey: DOKU_SECRET_KEY,
        requestId,
        timestamp,
        requestTarget: statusTarget,
      });

      const dokuRes = await fetch(`${DOKU_BASE_URL}${statusTarget}`, {
        method: 'GET',
        headers: {
          'Client-Id': DOKU_CLIENT_ID,
          'Request-Id': requestId,
          'Request-Timestamp': timestamp,
          Signature: signature,
        },
      });

      const dokuJson = await dokuRes.json();
      console.log('[DOKU STATUS]', invoiceNumber, dokuRes.status, JSON.stringify(dokuJson));
      const txStatus =
        dokuJson?.transaction?.status ||
        dokuJson?.order?.status ||
        dokuJson?.acquirer?.status ||
        'PENDING';
      const paid = ['SUCCESS', 'PAID', 'SETTLED', 'COMPLETED'].includes(
        String(txStatus).toUpperCase()
      );

      sendJson(res, dokuRes.ok ? 200 : dokuRes.status || 502, {
        ok: dokuRes.ok,
        invoiceNumber,
        paid,
        transactionStatus: txStatus,
        raw: dokuJson,
      });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err?.message || 'Gagal mengecek status DOKU Sandbox.',
      });
    }
    return;
  }

  sendJson(res, 404, { ok: false, error: 'Endpoint tidak ditemukan.' });
});

server.listen(PORT, () => {
  console.log(`DOKU Sandbox proxy running on http://localhost:${PORT}`);
});
