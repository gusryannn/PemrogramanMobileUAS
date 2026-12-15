const DEFAULT_PROXY_URL = 'https://jungutfreshcendol-doku.vercel.app/api/doku/checkout';

export function getDokuProxyUrl() {
  return process.env.EXPO_PUBLIC_DOKU_PROXY_URL || DEFAULT_PROXY_URL;
}

export function getDokuStatusUrl(invoiceNumber) {
  const checkoutUrl = getDokuProxyUrl();
  const baseUrl = checkoutUrl.replace(/\/api\/doku\/checkout\/?$/, '');
  return `${baseUrl}/api/doku/status/${encodeURIComponent(invoiceNumber)}`;
}

/**
 * Requests a DOKU Sandbox Checkout payment URL from the local/hosted backend proxy.
 */
export async function createDokuCheckoutPayment({
  invoiceNumber,
  amount,
  customerName,
  customerEmail,
  customerPhone,
  items,
}) {
  const response = await fetch(getDokuProxyUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      invoiceNumber,
      amount,
      customerName,
      customerEmail,
      customerPhone,
      items,
    }),
  });

  const data = await response.json();
  if (!response.ok || !data?.ok || !data?.paymentUrl) {
    throw new Error(data?.error || 'Gagal terhubung ke DOKU Sandbox proxy.');
  }

  return data;
}

/**
 * Checks DOKU Sandbox transaction status for an invoice number via the proxy.
 */
export async function checkDokuPaymentStatus(invoiceNumber) {
  const response = await fetch(getDokuStatusUrl(invoiceNumber), {
    method: 'GET',
  });
  const data = await response.json();
  if (!response.ok || !data?.ok) {
    throw new Error(data?.error || 'Gagal mengecek status pembayaran DOKU.');
  }
  return data;
}
