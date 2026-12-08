/**
 * Order lifecycle status definitions, timeline steps, and chat/notification helpers
 * ported from Jungut Fresh Cendol CodeIgniter web application.
 */
export const ORDER_STATUS = {
  PENDING: 'PENDING',
  DIBAYAR: 'DIBAYAR',
  SEDANG_DIKIRIM: 'SEDANG_DIKIRIM',
  DIAMBIL: 'DIAMBIL',
  SELESAI: 'SELESAI',
};

const STATUS_ALIASES = {
  MENUNGGU_PEMBAYARAN: ORDER_STATUS.PENDING,
  PEMBAYARAN_DIKONFIRMASI: ORDER_STATUS.DIBAYAR,
  DIPROSES: ORDER_STATUS.DIBAYAR,
  PESANAN_TIBA: ORDER_STATUS.DIAMBIL,
};

export const ORDER_STATUS_META = {
  [ORDER_STATUS.PENDING]: {
    step: 1,
    label: 'Menunggu Bayar',
    bg: '#FEF3C7',
    text: '#D97706',
    notifMessage: (invoice) => `Pesanan ${invoice} menunggu pembayaran.`,
    systemChat: null,
  },
  [ORDER_STATUS.DIBAYAR]: {
    step: 2,
    label: 'Pembayaran Dikonfirmasi 🍵',
    bg: '#E0F2FE',
    text: '#0284C7',
    notifMessage: (invoice) => `Pesanan ${invoice} telah dibayar dan sedang disiapkan.`,
    systemChat: '🍵 Pembayaran dikonfirmasi. Pesanan sedang disiapkan di dapur Kesiman.',
  },
  [ORDER_STATUS.SEDANG_DIKIRIM]: {
    step: 3,
    label: 'Sedang Dikirim 🛵',
    bg: '#DBEAFE',
    text: '#1D4ED8',
    notifMessage: (invoice) => `Pesanan ${invoice} sedang dikirim oleh kurir.`,
    systemChat: '🚴 Pesanan sedang dikirim oleh kurir.',
  },
  [ORDER_STATUS.DIAMBIL]: {
    step: 4,
    label: 'Pesanan Telah Tiba 📦',
    bg: '#D1FAE5',
    text: '#047857',
    notifMessage: (invoice) => `Pesanan ${invoice} telah tiba & diserahkan kepada penerima.`,
    systemChat: '📦 Pesanan telah tiba & diserahkan kepada penerima.',
  },
  [ORDER_STATUS.SELESAI]: {
    step: 5,
    label: 'Selesai ✓',
    bg: '#D1FAE5',
    text: '#059669',
    notifMessage: (invoice) => `Pesanan ${invoice} telah selesai. Terima kasih!`,
    systemChat: '✅ Pesanan selesai. Terima kasih sudah memesan!',
  },
};

export const ORDER_TIMELINE_STEPS = [
  {
    step: 1,
    status: ORDER_STATUS.PENDING,
    title: 'Menunggu Pembayaran',
    desc: 'Pesanan dibuat, sistem menunggu konfirmasi pembayaran.',
    emoji: '⏰',
  },
  {
    step: 2,
    status: ORDER_STATUS.DIBAYAR,
    title: 'Pembayaran Berhasil',
    desc: 'Pembayaran telah dikonfirmasi & pesanan disiapkan di dapur Kesiman.',
    emoji: '🍵',
  },
  {
    step: 3,
    status: ORDER_STATUS.SEDANG_DIKIRIM,
    title: 'Sedang Dikirim',
    desc: 'Kurir sedang menuju ke lokasi pengiriman Anda.',
    emoji: '🛵',
  },
  {
    step: 4,
    status: ORDER_STATUS.DIAMBIL,
    title: 'Pesanan Telah Diambil / Tiba',
    desc: 'Kurir telah menyerahkan pesanan kepada penerima.',
    emoji: '📦',
  },
  {
    step: 5,
    status: ORDER_STATUS.SELESAI,
    title: 'Selesai',
    desc: 'Transaksi selesai. Selamat menikmati cendol segar!',
    emoji: '✅',
  },
];

/**
 * Normalize legacy mobile or web status strings to canonical 5-stage web status codes.
 */
export function normalizeOrderStatus(status) {
  if (!status) return ORDER_STATUS.PENDING;
  const upper = String(status).trim().toUpperCase();
  return STATUS_ALIASES[upper] || (ORDER_STATUS_META[upper] ? upper : ORDER_STATUS.PENDING);
}

/**
 * Get badge colors, step index, and label metadata for any order status.
 */
export function getOrderStatusMeta(status) {
  const canonical = normalizeOrderStatus(status);
  return {
    canonical,
    ...ORDER_STATUS_META[canonical],
  };
}

/**
 * Resolve numeric timeline step (1..5) for a given order status.
 */
export function getOrderStepIndex(status) {
  return getOrderStatusMeta(status).step;
}

/**
 * Derive newest-first notifications from orders list for Notification Bell UX.
 */
export function buildNotificationsFromOrders(orders = [], lastReadTimestamp = 0) {
  return orders
    .map((order) => {
      const meta = getOrderStatusMeta(order.status);
      const timeMs = Date.parse(order.updatedAt || order.createdAt || '') || 0;
      return {
        invoiceNumber: order.id,
        status: meta.canonical,
        message: meta.notifMessage(order.id),
        dateLabel: order.date || '',
        timeMs,
        unread: timeMs > lastReadTimestamp,
      };
    })
    .sort((a, b) => b.timeMs - a.timeMs);
}

export const SUBMISSION_STATUS = {
  PENDING_ADMIN_CHECK: 'PENDING_ADMIN_CHECK',
  VERIFIED_BY_ADMIN: 'VERIFIED_BY_ADMIN',
  RETURNED_BY_ADMIN: 'RETURNED_BY_ADMIN',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
};

export const SUBMISSION_STATUS_META = {
  [SUBMISSION_STATUS.PENDING_ADMIN_CHECK]: {
    label: 'Menunggu Cek Admin',
    variant: 'warning',
  },
  [SUBMISSION_STATUS.VERIFIED_BY_ADMIN]: {
    label: 'Dicek Admin • Menunggu Owner',
    variant: 'info',
  },
  [SUBMISSION_STATUS.RETURNED_BY_ADMIN]: {
    label: 'Dikembalikan Admin',
    variant: 'danger',
  },
  [SUBMISSION_STATUS.APPROVED]: {
    label: 'Disetujui Owner ✓',
    variant: 'success',
  },
  [SUBMISSION_STATUS.REJECTED]: {
    label: 'Ditolak Owner',
    variant: 'danger',
  },
};

export function getSubmissionStatusMeta(status) {
  return SUBMISSION_STATUS_META[status] || SUBMISSION_STATUS_META[SUBMISSION_STATUS.PENDING_ADMIN_CHECK];
}

export const INITIAL_CHATS = {
  'INV-20261026-001': [
    {
      id: 'msg-1',
      senderType: 'system',
      senderName: 'Sistem',
      message: '🍵 Pembayaran dikonfirmasi. Pesanan sedang disiapkan di dapur Kesiman.',
      imageUri: null,
      createdAt: '2026-10-26T14:15:00+08:00',
    },
    {
      id: 'msg-2',
      senderType: 'system',
      senderName: 'Sistem',
      message: '🚴 Pesanan sedang dikirim oleh kurir.',
      imageUri: null,
      createdAt: '2026-10-26T14:25:00+08:00',
    },
    {
      id: 'msg-3',
      senderType: 'kurir',
      senderName: 'Gus Ryan (Kurir)',
      message: 'Halo kak, pesanan cendol sudah saya ambil dari outlet Kesiman ya.',
      imageUri: null,
      createdAt: '2026-10-26T14:26:00+08:00',
    },
    {
      id: 'msg-4',
      senderType: 'customer',
      senderName: 'Ryan Gus',
      message: 'Baik mas Gus Ryan, hati-hati di jalan ya.',
      imageUri: null,
      createdAt: '2026-10-26T14:28:00+08:00',
    },
  ],
  'INV-20261020-008': [
    {
      id: 'msg-5',
      senderType: 'system',
      senderName: 'Sistem',
      message: '✅ Pesanan selesai. Terima kasih sudah memesan!',
      imageUri: null,
      createdAt: '2026-10-20T12:00:00+08:00',
    },
  ],
};
