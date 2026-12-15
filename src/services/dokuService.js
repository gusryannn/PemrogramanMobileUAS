const DEFAULT_PROXY_URL = 'http://localhost:3001/api/doku/checkout';

export function getDokuProxyUrl() {
  return process.env.EXPO_PUBLIC_DOKU_PROXY_URL || DEFAULT_PROXY_URL;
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
