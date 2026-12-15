import React, { createContext, useState, useContext, useEffect } from 'react';
import { MENU_DATA, REVIEWS, isMenuItemAvailable } from '../data/menuData';
import {
  ROLES,
  GUEST_USER,
  INITIAL_USERS,
  sanitizeUser,
  canAccessRolePermission,
  validateRegistrationForm,
} from '../data/authData';
import {
  ORDER_STATUS,
  INITIAL_CHATS,
  SUBMISSION_STATUS,
  normalizeOrderStatus,
  getOrderStatusMeta,
  buildNotificationsFromOrders,
} from '../data/orderData';
import { readStoredJson, writeStoredJson, STORAGE_KEYS } from '../utils/storage';

const NEXT_ORDER_STATUS = {
  [ORDER_STATUS.PENDING]: ORDER_STATUS.DIBAYAR,
  [ORDER_STATUS.DIBAYAR]: ORDER_STATUS.SEDANG_DIKIRIM,
  [ORDER_STATUS.SEDANG_DIKIRIM]: ORDER_STATUS.DIAMBIL,
  [ORDER_STATUS.DIAMBIL]: ORDER_STATUS.SELESAI,
};

const AppContext = createContext();

const INITIAL_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Rumah Utama',
    recipient: 'Ryan Gus',
    phone: '085875824679',
    zone: 'Kota Denpasar (Pusat)',
    address: 'Jl. Hayam Wuruk No. 45, Kesiman, Denpasar',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Kantor',
    recipient: 'Ryan Gus',
    phone: '085875824679',
    zone: 'Kab. Badung (Kuta, Canggu, Seminyak)',
    address: 'Jl. Sunset Road No. 88, Kuta',
    isDefault: false,
  },
];

export const INITIAL_VOUCHERS = [
  {
    id: 'vcr-1',
    code: 'CENDOL10',
    discountPercent: 10,
    description: 'Diskon 10% untuk semua menu cendol',
    approved: true,
    active: true,
    status: 'APPROVED',
    approvedBy: 'Sintya Dewi',
    approvedAt: '2026-10-01T09:00:00+08:00',
  },
  {
    id: 'vcr-2',
    code: 'BALI20',
    discountPercent: 20,
    description: 'Diskon 20% spesial pelanggan Bali',
    approved: true,
    active: true,
    status: 'APPROVED',
    approvedBy: 'Sintya Dewi',
    approvedAt: '2026-10-01T09:00:00+08:00',
  },
  {
    id: 'vcr-3',
    code: 'JUNGUT15',
    discountPercent: 15,
    description: 'Promo akhir pekan diskon 15% (menunggu approval Owner)',
    approved: false,
    active: false,
    status: 'PENDING_APPROVAL',
    approvedBy: null,
    approvedAt: null,
  },
];

/**
 * Return true when a voucher is approved by Owner and currently active.
 */
export const isVoucherUsable = (voucher) => {
  if (!voucher || !voucher.code) return false;
  if (voucher.active === false) return false;
  if (voucher.approved === false) return false;
  if (voucher.status) {
    const upper = String(voucher.status).trim().toUpperCase();
    if (upper !== 'APPROVED' && upper !== 'ACTIVE') return false;
  }
  return Number(voucher.discountPercent) > 0;
};

const INITIAL_SUBMISSIONS = [
  {
    id: 'SUB-20261207-003',
    type: 'CATERING',
    customerId: 'usr-customer-1',
    customerName: 'Ryan Gus',
    customerEmail: 'ryanico06@gmail.com',
    customerPhone: '085875824679',
    subject: 'Pesanan dalam Jumlah Banyak',
    message: 'Katering 60 cup Cendol Durian untuk rapat kantor di Renon.',
    status: SUBMISSION_STATUS.PENDING_ADMIN_CHECK,
    checkedBy: '',
    adminNotes: '',
    checkedAt: '',
    ownerNotes: '',
    approvedAt: '',
    createdAt: '2026-12-07T16:40:00+08:00',
    updatedAt: '2026-12-07T16:40:00+08:00',
  },
  {
    id: 'SUB-20261205-001',
    type: 'CATERING',
    customerId: 'usr-customer-1',
    customerName: 'Ryan Gus',
    customerEmail: 'ryanico06@gmail.com',
    customerPhone: '085875824679',
    subject: 'Pesanan dalam Jumlah Banyak',
    message: 'Pesan 120 cup Cendol Gula Aren untuk acara keluarga di Kesiman tanggal 20 Des 2026.',
    status: SUBMISSION_STATUS.VERIFIED_BY_ADMIN,
    checkedBy: 'Ni Kadek Suniari',
    adminNotes: 'Stok bahan dan jadwal pengiriman area Kesiman tersedia.',
    checkedAt: '05 Des 2026, 13:20 WITA',
    ownerNotes: '',
    approvedAt: '',
    createdAt: '2026-12-05T10:15:00+08:00',
    updatedAt: '2026-12-05T13:20:00+08:00',
  },
  {
    id: 'SUB-20261128-002',
    type: 'FRANCHISE',
    customerId: 'usr-customer-1',
    customerName: 'Ryan Gus',
    customerEmail: 'ryanico06@gmail.com',
    customerPhone: '085875824679',
    subject: 'Kerjasama / Franchise',
    message: 'Pengajuan kemitraan booth Jungut Fresh Cendol area Sanur.',
    status: SUBMISSION_STATUS.APPROVED,
    checkedBy: 'Ni Kadek Suniari',
    adminNotes: 'Lokasi strategis dan data pemohon lengkap.',
    checkedAt: '28 Nov 2026, 14:10 WITA',
    ownerNotes: 'Disetujui untuk tahap survei lokasi minggu depan.',
    approvedAt: '29 Nov 2026, 11:00 WITA',
    createdAt: '2026-11-28T09:00:00+08:00',
    updatedAt: '2026-11-29T11:00:00+08:00',
  },
];

/**
 * Builds a collision-free uniqueness key for a cart line item from product ID,
 * selected topping, and order note so distinct customizations never merge.
 */
export const buildCartItemKey = (productId, selectedTopping = '', note = '') => {
  const normalizedTopping = String(selectedTopping ?? '').trim();
  const normalizedNote = String(note ?? '').trim();
  return JSON.stringify([productId ?? '', normalizedTopping, normalizedNote]);
};

/**
 * Returns the uniqueness key for an existing cart item, falling back to
 * computing it if the item predates `cartKey`.
 */
export const getCartItemKey = (item) => {
  if (!item) return '';
  return item.cartKey || buildCartItemKey(item.id, item.selectedTopping, item.note);
};

const isTargetCartItem = (item, keyOrId, selectedTopping, note, hasExactKeyMatch) => {
  if (selectedTopping !== undefined || note !== undefined) {
    return getCartItemKey(item) === buildCartItemKey(keyOrId, selectedTopping ?? '', note ?? '');
  }
  if (hasExactKeyMatch) {
    return getCartItemKey(item) === keyOrId;
  }
  return item.id === keyOrId;
};

const buildInitialMenuItems = () =>
  MENU_DATA.map((item) => ({
    ...item,
    available: isMenuItemAvailable(item),
  }));

const hydrateMenuItems = (savedMenuItems) => {
  if (!Array.isArray(savedMenuItems) || savedMenuItems.length === 0) {
    return buildInitialMenuItems();
  }
  const savedById = new Map(savedMenuItems.map((item) => [item.id, item]));
  const baseIds = new Set(MENU_DATA.map((item) => item.id));
  const mergedBase = MENU_DATA.map((baseItem) => {
    const saved = savedById.get(baseItem.id);
    if (!saved) {
      return { ...baseItem, available: isMenuItemAvailable(baseItem) };
    }
    return {
      ...baseItem,
      ...saved,
      image: baseItem.image || saved.image || '',
      available: isMenuItemAvailable(saved),
    };
  });
  const extraItems = savedMenuItems
    .filter((item) => !baseIds.has(item.id))
    .map((item) => ({ ...item, available: isMenuItemAvailable(item) }));
  return [...mergedBase, ...extraItems];
};

export const AppProvider = ({ children }) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [menuItems, setMenuItems] = useState(buildInitialMenuItems);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(GUEST_USER);
  const [addresses, setAddresses] = useState(INITIAL_ADDRESSES);
  const [vouchers, setVouchers] = useState(INITIAL_VOUCHERS);
  const [chatMessagesByOrder, setChatMessagesByOrder] = useState(INITIAL_CHATS);
  const [lastNotifReadAt, setLastNotifReadAt] = useState(0);
  const [submissions, setSubmissions] = useState(INITIAL_SUBMISSIONS);
  const [reviews, setReviews] = useState(REVIEWS);
  const [pointsByUser, setPointsByUser] = useState({ 'usr-customer-1': 120 });

  const [cart, setCart] = useState([
    {
      ...MENU_DATA[0],
      qty: 2,
      note: 'Sedikit es',
      selectedTopping: 'Ketan Hitam',
      cartKey: buildCartItemKey(MENU_DATA[0].id, 'Ketan Hitam', 'Sedikit es'),
    },
    {
      ...MENU_DATA[1],
      qty: 1,
      note: 'Gula dipisah',
      selectedTopping: 'Nangka Segar',
      cartKey: buildCartItemKey(MENU_DATA[1].id, 'Nangka Segar', 'Gula dipisah'),
    },
  ]);

  const [orders, setOrders] = useState([
    {
      id: 'INV-20261027-002',
      customerId: 'usr-customer-1',
      customerName: 'Ryan Gus',
      customerPhone: '085875824679',
      date: '27 Okt 2026, 09:15 WITA',
      updatedAt: '2026-10-27T09:15:00+08:00',
      items: [
        { name: 'Cendol Gula Aren', qty: 2, price: 15000 },
        { name: 'Es Kelapa Muda', qty: 1, price: 12000 },
      ],
      total: 47000,
      status: ORDER_STATUS.PENDING,
      statusText: 'Menunggu Verifikasi Pembayaran',
      zone: 'Kota Denpasar (Pusat)',
      address: 'Jl. Turi No. 21, Kesiman, Denpasar',
      paymentMethod: 'QRIS (Gopay, OVO, Dana, ShopeePay)',
      proofPhotoUrl: null,
    },
    {
      id: 'INV-20261026-001',
      customerId: 'usr-customer-1',
      customerName: 'Ryan Gus',
      customerPhone: '085875824679',
      date: '26 Okt 2026, 14:30 WITA',
      updatedAt: '2026-10-26T14:30:00+08:00',
      items: [
        { name: 'Cendol Durian', qty: 2, price: 18000 },
        { name: 'Cendol Original', qty: 1, price: 10000 },
      ],
      total: 46000,
      status: 'SEDANG_DIKIRIM',
      statusText: 'Sedang Dikirim oleh Kurir Gus Ryan',
      zone: 'Kota Denpasar',
      address: 'Jl. Hayam Wuruk No. 45, Denpasar',
      paymentMethod: 'QRIS',
      proofPhotoUrl: null,
    },
    {
      id: 'INV-20261020-008',
      customerId: 'usr-customer-1',
      customerName: 'Ryan Gus',
      customerPhone: '085875824679',
      date: '20 Okt 2026, 11:15 WITA',
      updatedAt: '2026-10-20T12:00:00+08:00',
      items: [
        { name: 'Cendol Campur', qty: 3, price: 15000 },
      ],
      total: 45000,
      status: 'SELESAI',
      statusText: 'Pesanan Telah Diterima',
      zone: 'Kab. Badung',
      address: 'Jl. Sunset Road No. 88, Kuta',
      paymentMethod: 'Transfer Bank (BCA)',
      proofPhotoUrl: null,
    },
  ]);

  const toggleMenuAvailability = (menuId) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === menuId ? { ...item, available: !isMenuItemAvailable(item) } : item
      )
    );
  };

  const setMenuAvailability = (menuId, available) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === menuId ? { ...item, available: Boolean(available) } : item))
    );
  };

  const updateMenuItem = (menuId, updates) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === menuId ? { ...item, ...updates } : item))
    );
  };

  const addToCart = (product, qty = 1, note = '', selectedTopping = '') => {
    if (!product) {
      return { ok: false, error: 'Menu tidak ditemukan.' };
    }
    if (qty <= 0) {
      return { ok: false, error: 'Jumlah pesanan minimal 1.' };
    }
    const liveItem = menuItems.find((item) => item.id === product.id);
    if (!isMenuItemAvailable(liveItem || product) || !isMenuItemAvailable(product)) {
      return { ok: false, error: 'Menu sedang habis dan tidak dapat dipesan.' };
    }
    const normalizedNote = String(note ?? '').trim();
    const normalizedTopping = String(selectedTopping ?? '').trim();
    const cartKey = buildCartItemKey(product.id, normalizedTopping, normalizedNote);
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) => getCartItemKey(item) === cartKey
      );
      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex] = {
          ...updated[existingIndex],
          qty: updated[existingIndex].qty + qty,
          cartKey,
        };
        return updated;
      }
      return [
        ...prevCart,
        {
          ...product,
          qty,
          note: normalizedNote,
          selectedTopping: normalizedTopping,
          cartKey,
        },
      ];
    });
    return { ok: true };
  };

  const updateCartQty = (keyOrId, delta, selectedTopping, note) => {
    setCart((prevCart) => {
      const hasExactKeyMatch =
        selectedTopping === undefined &&
        note === undefined &&
        prevCart.some((item) => getCartItemKey(item) === keyOrId);

      return prevCart
        .map((item) => {
          if (isTargetCartItem(item, keyOrId, selectedTopping, note, hasExactKeyMatch)) {
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const removeFromCart = (keyOrId, selectedTopping, note) => {
    setCart((prevCart) => {
      const hasExactKeyMatch =
        selectedTopping === undefined &&
        note === undefined &&
        prevCart.some((item) => getCartItemKey(item) === keyOrId);

      return prevCart.filter(
        (item) => !isTargetCartItem(item, keyOrId, selectedTopping, note, hasExactKeyMatch)
      );
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const appendChatEntry = (invoiceNumber, entry) => {
    setChatMessagesByOrder((prev) => ({
      ...prev,
      [invoiceNumber]: [...(prev[invoiceNumber] || []), entry],
    }));
  };

  const addOrder = (orderData) => {
    const nowIso = new Date().toISOString();
    const normalizedStatus = normalizeOrderStatus(orderData.status);
    const enrichedOrder = {
      ...orderData,
      customerId: orderData.customerId || currentUser?.id || null,
      status: normalizedStatus,
      updatedAt: nowIso,
      proofPhotoUrl: orderData.proofPhotoUrl || null,
    };
    setOrders((prev) => [enrichedOrder, ...prev]);
    appendChatEntry(enrichedOrder.id, {
      id: `msg-sys-${Date.now()}`,
      senderType: 'system',
      senderName: 'Sistem',
      message: `Pesanan ${enrichedOrder.id} berhasil dibuat dan menunggu konfirmasi.`,
      imageUri: null,
      createdAt: nowIso,
    });
    clearCart();
  };

  const updateOrderStatus = (invoiceNumber, newStatus, options = {}) => {
    if (!invoiceNumber) {
      return { ok: false, error: 'Nomor invoice wajib diisi.' };
    }
    const meta = getOrderStatusMeta(newStatus);
    const nowIso = new Date().toISOString();
    let matched = false;
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== invoiceNumber) return order;
        matched = true;
        const shouldAwardPoints =
          meta.canonical === ORDER_STATUS.SELESAI && !order.pointsAwarded;
        if (shouldAwardPoints) {
          const targetUserId = order.customerId || 'usr-customer-1';
          const earned = Math.max(1, Math.floor((Number(order.total) || 0) / 1000));
          setPointsByUser((p) => ({
            ...p,
            [targetUserId]: (p[targetUserId] || 0) + earned,
          }));
        }
        return {
          ...order,
          status: meta.canonical,
          statusText: options.statusText || meta.label,
          proofPhotoUrl: options.proofPhotoUrl ?? order.proofPhotoUrl ?? null,
          pointsAwarded: order.pointsAwarded || meta.canonical === ORDER_STATUS.SELESAI,
          verifiedBy:
            meta.canonical === ORDER_STATUS.DIBAYAR
              ? options.verifiedBy || currentUser?.name || 'Admin Operasional'
              : order.verifiedBy,
          updatedAt: nowIso,
        };
      })
    );
    if (meta.systemChat) {
      appendChatEntry(invoiceNumber, {
        id: `msg-sys-${Date.now()}`,
        senderType: 'system',
        senderName: 'Sistem',
        message: meta.systemChat,
        imageUri: null,
        createdAt: nowIso,
      });
    }
    return { ok: true, matched, status: meta.canonical };
  };

  const advanceOrderStatus = (invoiceNumber, options = {}) => {
    const target = orders.find((o) => o.id === invoiceNumber);
    if (!target) {
      return { ok: false, error: 'Pesanan tidak ditemukan.' };
    }
    const currentCanonical = normalizeOrderStatus(target.status);
    const nextStatus = NEXT_ORDER_STATUS[currentCanonical];
    if (!nextStatus) {
      return { ok: false, error: 'Pesanan sudah berstatus Selesai.' };
    }
    return updateOrderStatus(invoiceNumber, nextStatus, options);
  };

  const sendChatMessage = (invoiceNumber, { message = '', imageUri = null, senderType = null }) => {
    const trimmed = (message || '').trim();
    if (!invoiceNumber || (!trimmed && !imageUri)) {
      return { ok: false, error: 'Pesan atau gambar wajib diisi.' };
    }
    const isStaff =
      senderType === 'kurir' || role === ROLES.ADMIN || role === ROLES.SUPER_ADMIN;
    const entry = {
      id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      senderType: senderType || (isStaff ? 'kurir' : 'customer'),
      senderName: currentUser?.name || (isStaff ? 'Kurir' : 'Pelanggan'),
      message: trimmed,
      imageUri,
      createdAt: new Date().toISOString(),
    };
    appendChatEntry(invoiceNumber, entry);
    return { ok: true, entry };
  };

  const getOrderChats = (invoiceNumber) => chatMessagesByOrder[invoiceNumber] || [];

  const findOrderByInvoice = (invoiceQuery) => {
    const target = (invoiceQuery || '').trim().toLowerCase();
    if (!target) return null;
    return orders.find((o) => o.id.toLowerCase() === target) || null;
  };

  const notifications = buildNotificationsFromOrders(orders, lastNotifReadAt);
  const unreadNotifCount = notifications.filter((n) => n.unread).length;

  const markNotificationsRead = () => {
    const latestMs = notifications.reduce((max, n) => Math.max(max, n.timeMs), Date.now());
    setLastNotifReadAt(latestMs);
  };

  const createOrderRefundSubmission = ({ invoiceNumber, reason }) => {
    const trimmedReason = (reason || '').trim();
    if (!invoiceNumber || trimmedReason.length < 5) {
      return { ok: false, error: 'Alasan pembatalan/refund minimal 5 karakter.' };
    }
    const existing = submissions.find(
      (s) => s.type === 'REFUND_CANCEL' && s.invoiceNumber === invoiceNumber
    );
    if (existing) {
      return { ok: false, error: 'Pengajuan pembatalan/refund untuk invoice ini sudah ada.' };
    }
    const targetOrder = orders.find((o) => o.id === invoiceNumber);
    const nowIso = new Date().toISOString();
    const record = {
      id: `SUB-${Date.now()}`,
      type: 'REFUND_CANCEL',
      invoiceNumber,
      customerId: currentUser?.id || null,
      customerName: currentUser?.name || targetOrder?.customerName || 'Pelanggan',
      customerPhone: currentUser?.phone || targetOrder?.customerPhone || '',
      amount: targetOrder?.total || 0,
      reason: trimmedReason,
      status: SUBMISSION_STATUS.PENDING_ADMIN_CHECK,
      adminNotes: '',
      ownerNotes: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setSubmissions((prev) => [record, ...prev]);
    appendChatEntry(invoiceNumber, {
      id: `msg-sys-${Date.now()}`,
      senderType: 'system',
      senderName: 'Sistem',
      message: 'Pengajuan pembatalan/refund dikirim ke antrean pengecekan Admin.',
      imageUri: null,
      createdAt: nowIso,
    });
    return { ok: true, submission: record };
  };

  const createSubmission = ({
    subject,
    message,
    applicantName,
    applicantEmail,
    applicantPhone = '',
    cupCount = '',
    targetLocation = '',
    eventDate = '',
    userId,
  }) => {
    const nowIso = new Date().toISOString();
    const isFranchise = subject === 'Kerjasama / Franchise';
    const record = {
      id: `SUB-${Date.now()}`,
      type: isFranchise ? 'FRANCHISE' : 'CATERING',
      subject,
      customerId: userId ?? currentUser?.id ?? null,
      customerName: (applicantName || currentUser?.name || '').trim(),
      customerEmail: (applicantEmail || currentUser?.email || '').trim().toLowerCase(),
      customerPhone: (applicantPhone || currentUser?.phone || '').trim(),
      message: (message || '').trim(),
      reason: (message || '').trim(),
      cupCount: (cupCount || '').trim(),
      targetLocation: (targetLocation || '').trim(),
      eventDate: (eventDate || '').trim(),
      status: SUBMISSION_STATUS.PENDING_ADMIN_CHECK,
      adminNotes: '',
      ownerNotes: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setSubmissions((prev) => [record, ...prev]);
    return record;
  };

  const verifySubmissionByAdmin = (submissionId, { approved = true, adminNotes = '' } = {}) => {
    const target = submissions.find((s) => s.id === submissionId);
    if (!target) {
      return { ok: false, error: 'Pengajuan tidak ditemukan.' };
    }
    if (target.status !== SUBMISSION_STATUS.PENDING_ADMIN_CHECK) {
      return {
        ok: false,
        error: 'Hanya pengajuan berstatus PENDING_ADMIN_CHECK yang dapat diperiksa Admin.',
      };
    }

    const trimmedNotes = String(adminNotes || '').trim();
    if (!approved && !trimmedNotes) {
      return {
        ok: false,
        error: 'Catatan pemeriksaan wajib diisi saat mengembalikan pengajuan (RETURNED_BY_ADMIN).',
      };
    }

    const nowIso = new Date().toISOString();
    const nextStatus = approved
      ? SUBMISSION_STATUS.VERIFIED_BY_ADMIN
      : SUBMISSION_STATUS.RETURNED_BY_ADMIN;
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === submissionId
          ? {
              ...s,
              status: nextStatus,
              adminNotes: (adminNotes || '').trim(),
              checkedBy: currentUser?.name || s.checkedBy || 'Admin Operasional',
              checkedAt: nowIso,
              updatedAt: nowIso,
            }
          : s
      )
    );

    if (target.invoiceNumber) {
      appendChatEntry(target.invoiceNumber, {
        id: `msg-sys-${Date.now()}`,
        senderType: 'system',
        senderName: 'Sistem',
        message: approved
          ? `🛡️ Pengajuan ${target.invoiceNumber} telah diverifikasi Admin dan diteruskan ke Owner.`
          : `🛡️ Pengajuan ${target.invoiceNumber} dikembalikan Admin untuk revisi (${trimmedNotes}).`,
        imageUri: null,
        createdAt: nowIso,
      });
    }

    return { ok: true, status: nextStatus };
  };

  const approveSubmissionByOwner = (submissionId, { approved = true, ownerNotes = '' } = {}) => {
    const target = submissions.find((s) => s.id === submissionId);
    if (!target) {
      return { ok: false, error: 'Pengajuan tidak ditemukan.' };
    }
    if (target.status !== SUBMISSION_STATUS.VERIFIED_BY_ADMIN) {
      return {
        ok: false,
        error: 'Hanya pengajuan berstatus VERIFIED_BY_ADMIN yang dapat diputuskan Owner.',
      };
    }

    const trimmedNotes = (ownerNotes || '').trim();
    if (!approved && !trimmedNotes) {
      return {
        ok: false,
        error: 'Alasan penolakan (ownerNotes) wajib diisi saat menolak pengajuan.',
      };
    }

    const nextStatus = approved ? SUBMISSION_STATUS.APPROVED : SUBMISSION_STATUS.REJECTED;
    const nowIso = new Date().toISOString();

    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === submissionId
          ? {
              ...s,
              status: nextStatus,
              ownerNotes: trimmedNotes,
              approvedBy: currentUser?.name || 'Owner / Super Admin',
              approvedAt: nowIso,
              updatedAt: nowIso,
            }
          : s
      )
    );

    if (target.invoiceNumber) {
      appendChatEntry(target.invoiceNumber, {
        id: `msg-sys-${Date.now()}`,
        senderType: 'system',
        senderName: 'Sistem',
        message: approved
          ? `👑 Pengajuan untuk ${target.invoiceNumber} telah DISETUJUI oleh Owner.`
          : `👑 Pengajuan untuk ${target.invoiceNumber} DITOLAK oleh Owner (${trimmedNotes}).`,
        imageUri: null,
        createdAt: nowIso,
      });
    }

    return { ok: true, status: nextStatus };
  };

  const role = currentUser?.role || ROLES.GUEST;
  const isGuest = role === ROLES.GUEST;

  const applyAuthenticatedUser = (user) => {
    const safeUser = sanitizeUser(user);
    setCurrentUser(safeUser);
    return { ok: true, user: safeUser };
  };

  const loginAsGuest = () => applyAuthenticatedUser(GUEST_USER);

  const loginWithRole = (targetRole) => {
    if (targetRole === ROLES.GUEST) {
      return loginAsGuest();
    }
    const matched = users.find((u) => u.role === targetRole);
    if (!matched) {
      return { ok: false, error: 'Role tidak ditemukan.' };
    }
    return applyAuthenticatedUser(matched);
  };

  const loginWithCredentials = (identifier, password) => {
    const normalized = (identifier || '').trim().toLowerCase();
    if (!normalized || !password) {
      return { ok: false, error: 'Email/username dan password wajib diisi.' };
    }
    const matched = users.find(
      (u) =>
        (u.email.toLowerCase() === normalized || u.name.toLowerCase() === normalized) &&
        u.password === password
    );
    if (!matched) {
      return { ok: false, error: 'Email atau password tidak sesuai.' };
    }
    if (matched.isActive === false) {
      return { ok: false, error: 'Akun Anda sedang dinonaktifkan oleh Owner.' };
    }
    return applyAuthenticatedUser(matched);
  };

  const registerCustomer = ({ name, email, phone, password, confirmPass, autoLogin = true }) => {
    const check = validateRegistrationForm({ name, email, phone, password, confirmPass });
    if (!check.valid) {
      return { ok: false, error: check.error };
    }
    const { values } = check;
    const exists = users.some((u) => u.email.toLowerCase() === values.email);
    if (exists) {
      return { ok: false, error: 'Email sudah terdaftar. Silakan login.' };
    }
    const newUser = {
      id: `usr-customer-${Date.now()}`,
      name: values.name,
      email: values.email,
      phone: values.phone,
      password: values.password,
      role: ROLES.CUSTOMER,
      badge: 'Pelanggan Baru',
    };
    setUsers((prev) => [...prev, newUser]);
    if (autoLogin) {
      return applyAuthenticatedUser(newUser);
    }
    return { ok: true, user: sanitizeUser(newUser) };
  };

  const logout = () => {
    setCurrentUser(GUEST_USER);
  };

  const updateProfile = ({ name, email, phone }) => {
    if (isGuest) {
      return { ok: false, error: 'Silakan masuk terlebih dahulu untuk mengubah profil.' };
    }
    const trimmedName = (name || '').trim();
    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedPhone = (phone || '').trim();

    if (!trimmedName || !trimmedEmail) {
      return { ok: false, error: 'Nama lengkap dan email wajib diisi.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return { ok: false, error: 'Format email tidak valid.' };
    }
    const duplicate = users.some(
      (u) => u.id !== currentUser?.id && u.email.toLowerCase() === trimmedEmail
    );
    if (duplicate) {
      return { ok: false, error: 'Email sudah digunakan oleh akun lain.' };
    }

    const updatedUser = sanitizeUser({
      ...currentUser,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
    });

    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser?.id
          ? { ...u, name: trimmedName, email: trimmedEmail, phone: trimmedPhone }
          : u
      )
    );
    setCurrentUser(updatedUser);
    return { ok: true, user: updatedUser };
  };

  const addAddress = ({ label, recipient, phone, zone, address, isDefault = false }) => {
    const trimmedLabel = (label || '').trim() || 'Alamat Baru';
    const trimmedRecipient = (recipient || '').trim();
    const trimmedPhone = (phone || '').trim();
    const trimmedAddress = (address || '').trim();

    if (!trimmedRecipient || !trimmedPhone || !trimmedAddress) {
      return { ok: false, error: 'Nama penerima, nomor HP, dan alamat lengkap wajib diisi.' };
    }

    const newItem = {
      id: `addr-${Date.now()}`,
      label: trimmedLabel,
      recipient: trimmedRecipient,
      phone: trimmedPhone,
      zone: zone || 'Kota Denpasar (Pusat)',
      address: trimmedAddress,
      isDefault: Boolean(isDefault),
    };

    setAddresses((prev) => {
      const shouldBeDefault = newItem.isDefault || prev.length === 0;
      const normalized = shouldBeDefault
        ? prev.map((item) => ({ ...item, isDefault: false }))
        : prev;
      return [{ ...newItem, isDefault: shouldBeDefault }, ...normalized];
    });
    return { ok: true, address: newItem };
  };

  const removeAddress = (id) => {
    setAddresses((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      if (filtered.length > 0 && !filtered.some((item) => item.isDefault)) {
        filtered[0] = { ...filtered[0], isDefault: true };
      }
      return filtered;
    });
  };

  const setDefaultAddress = (id) => {
    setAddresses((prev) =>
      prev.map((item) => ({
        ...item,
        isDefault: item.id === id,
      }))
    );
  };

  const userPoints = isGuest ? 0 : pointsByUser[currentUser?.id] || 0;
  const membershipTier =
    userPoints >= 500 ? 'Gold' : userPoints >= 200 ? 'Silver' : 'Bronze';

  const redeemPoints = (pointsToUse = 100) => {
    if (isGuest) {
      return { ok: false, error: 'Silakan login untuk menukar poin.' };
    }
    if (userPoints < pointsToUse) {
      return { ok: false, error: `Poin belum cukup (butuh ${pointsToUse} poin).` };
    }
    setPointsByUser((prev) => ({
      ...prev,
      [currentUser.id]: Math.max(0, (prev[currentUser.id] || 0) - pointsToUse),
    }));
    return { ok: true, discountAmount: pointsToUse * 100 };
  };

  const hasPermission = (permission) => canAccessRolePermission(role, permission);

  const updateUserRole = (userId, nextRole) => {
    if (nextRole !== ROLES.CUSTOMER && nextRole !== ROLES.ADMIN) {
      return { ok: false, error: 'Role tujuan hanya boleh customer atau admin.' };
    }
    const target = users.find((u) => u.id === userId);
    if (!target) {
      return { ok: false, error: 'Pengguna tidak ditemukan.' };
    }
    if (target.role === ROLES.SUPER_ADMIN) {
      return { ok: false, error: 'Role Owner / Super Admin tidak dapat diubah.' };
    }
    if (target.role === nextRole) {
      return { ok: true, user: sanitizeUser(target) };
    }
    const nextBadge =
      nextRole === ROLES.ADMIN ? 'Admin Operasional' : 'Pelanggan Setia Jungut';
    const updatedRaw = { ...target, role: nextRole, badge: nextBadge };

    setUsers((prev) => prev.map((u) => (u.id === userId ? updatedRaw : u)));
    if (currentUser?.id === userId) {
      setCurrentUser(sanitizeUser(updatedRaw));
    }
    return { ok: true, user: sanitizeUser(updatedRaw) };
  };

  const toggleUserActive = (userId) => {
    const target = users.find((u) => u.id === userId);
    if (!target) {
      return { ok: false, error: 'Pengguna tidak ditemukan.' };
    }
    if (target.role === ROLES.SUPER_ADMIN || target.id === currentUser?.id) {
      return { ok: false, error: 'Akun Owner / akun aktif saat ini tidak dapat dinonaktifkan.' };
    }
    const nextActive = target.isActive === false;
    const updatedRaw = { ...target, isActive: nextActive };
    setUsers((prev) => prev.map((u) => (u.id === userId ? updatedRaw : u)));
    return { ok: true, user: sanitizeUser(updatedRaw), isActive: nextActive };
  };

  const activeVouchers = vouchers.filter(isVoucherUsable);

  const findVoucher = (codeOrId) => {
    const normalized = String(codeOrId || '').trim().toUpperCase();
    if (!normalized) return null;
    return (
      vouchers.find(
        (v) =>
          String(v.id || '').trim().toUpperCase() === normalized ||
          String(v.code || '').trim().toUpperCase() === normalized
      ) || null
    );
  };

  const validateVoucher = (code, subtotal = 0) => {
    const normalizedCode = String(code || '').trim().toUpperCase();
    if (!normalizedCode) {
      return { valid: false, discount: 0, error: 'Masukkan kode voucher terlebih dahulu.' };
    }
    const found = findVoucher(normalizedCode);
    if (!found) {
      return { valid: false, discount: 0, error: 'Kode voucher tidak ditemukan.' };
    }
    if (!isVoucherUsable(found)) {
      return {
        valid: false,
        discount: 0,
        error: 'Voucher belum disetujui Owner atau sedang tidak aktif.',
      };
    }
    const percent = Number(found.discountPercent) || 0;
    const discount = Math.round(Math.max(0, subtotal) * (percent / 100));
    return {
      valid: true,
      voucher: found,
      discount,
      label: `${found.code} (Diskon ${percent}%)`,
    };
  };

  const createVoucher = ({ code, discountPercent, description = '', autoApprove = false }) => {
    const normalizedCode = String(code || '')
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '');
    const percent = Number(discountPercent);
    if (!normalizedCode || normalizedCode.length < 3) {
      return { ok: false, error: 'Kode voucher minimal 3 karakter.' };
    }
    if (Number.isNaN(percent) || percent <= 0 || percent > 100) {
      return { ok: false, error: 'Persentase diskon harus antara 1% hingga 100%.' };
    }
    if (findVoucher(normalizedCode)) {
      return { ok: false, error: `Kode voucher ${normalizedCode} sudah terdaftar.` };
    }
    const shouldApprove = Boolean(autoApprove);
    const nowIso = new Date().toISOString();
    const newVoucher = {
      id: `vcr-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      code: normalizedCode,
      discountPercent: Math.round(percent),
      description: String(description || '').trim() || `Diskon ${Math.round(percent)}%`,
      approved: shouldApprove,
      active: shouldApprove,
      status: shouldApprove ? 'APPROVED' : 'PENDING_APPROVAL',
      approvedBy: shouldApprove ? currentUser?.name || 'Owner / Super Admin' : null,
      approvedAt: shouldApprove ? nowIso : null,
    };
    setVouchers((prev) => [newVoucher, ...prev]);
    return { ok: true, voucher: newVoucher };
  };

  const approveVoucher = (codeOrId, approved = true) => {
    const target = findVoucher(codeOrId);
    if (!target) {
      return { ok: false, error: 'Voucher tidak ditemukan.' };
    }
    const nowIso = new Date().toISOString();
    const isApproved = Boolean(approved);
    setVouchers((prev) =>
      prev.map((v) =>
        v.id === target.id || v.code === target.code
          ? {
              ...v,
              approved: isApproved,
              active: isApproved,
              status: isApproved ? 'APPROVED' : 'REJECTED',
              approvedBy: currentUser?.name || 'Owner / Super Admin',
              approvedAt: nowIso,
            }
          : v
      )
    );
    return { ok: true, approved: isApproved };
  };

  const toggleVoucherActive = (codeOrId) => {
    const target = findVoucher(codeOrId);
    if (!target) {
      return { ok: false, error: 'Voucher tidak ditemukan.' };
    }
    if (target.approved === false || target.status === 'PENDING_APPROVAL' || target.status === 'REJECTED') {
      return { ok: false, error: 'Voucher harus disetujui Owner sebelum dapat diaktifkan.' };
    }
    const nextActive = target.active === false;
    setVouchers((prev) =>
      prev.map((v) =>
        v.id === target.id || v.code === target.code
          ? { ...v, active: nextActive }
          : v
      )
    );
    return { ok: true, active: nextActive };
  };

  const addReview = ({ rating, comment }) => {
    if (isGuest) {
      return { ok: false, error: 'Silakan login terlebih dahulu untuk memberikan ulasan.' };
    }
    const hasPurchased = orders.some((o) =>
      o.customerId ? o.customerId === currentUser?.id : currentUser?.id === 'usr-customer-1'
    );
    if (!hasPurchased) {
      return { ok: false, error: 'Anda harus berbelanja minimal 1 kali sebelum memberikan rating & ulasan.' };
    }
    const numericRating = Math.min(5, Math.max(1, Number(rating || 5)));
    const trimmedComment = (comment || '').trim();
    if (!trimmedComment) {
      return { ok: false, error: 'Komentar ulasan wajib diisi.' };
    }
    const newReview = {
      id: Date.now(),
      customerId: currentUser?.id || '',
      name: currentUser?.name || 'Pelanggan',
      rating: numericRating,
      comment: trimmedComment,
      date: 'Baru saja',
    };
    setReviews((prev) => [newReview, ...prev]);
    return { ok: true, review: newReview };
  };

  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await readStoredJson(STORAGE_KEYS.APP_STATE, null);
      if (active && saved) {
        if (Array.isArray(saved.menuItems) && saved.menuItems.length > 0) {
          setMenuItems(hydrateMenuItems(saved.menuItems));
        }
        if (Array.isArray(saved.users) && saved.users.length > 0) setUsers(saved.users);
        if (saved.currentUser) setCurrentUser(saved.currentUser);
        if (Array.isArray(saved.addresses)) setAddresses(saved.addresses);
        if (Array.isArray(saved.vouchers) && saved.vouchers.length > 0) {
          setVouchers(saved.vouchers);
        }
        if (Array.isArray(saved.cart)) setCart(saved.cart);
        if (Array.isArray(saved.orders)) setOrders(saved.orders);
        if (saved.chatMessagesByOrder) setChatMessagesByOrder(saved.chatMessagesByOrder);
        if (Array.isArray(saved.submissions)) setSubmissions(saved.submissions);
        if (typeof saved.lastNotifReadAt === 'number') setLastNotifReadAt(saved.lastNotifReadAt);
      }
      if (active) setIsHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    writeStoredJson(STORAGE_KEYS.APP_STATE, {
      menuItems,
      users,
      currentUser,
      addresses,
      vouchers,
      cart,
      orders,
      chatMessagesByOrder,
      submissions,
      lastNotifReadAt,
    });
  }, [
    isHydrated,
    menuItems,
    users,
    currentUser,
    addresses,
    vouchers,
    cart,
    orders,
    chatMessagesByOrder,
    submissions,
    lastNotifReadAt,
  ]);

  return (
    <AppContext.Provider
      value={{
        isHydrated,
        currentUser,
        role,
        isGuest,
        users: users.map(sanitizeUser),
        loginAsGuest,
        loginWithRole,
        loginWithCredentials,
        registerCustomer,
        logout,
        updateProfile,
        addresses,
        addAddress,
        removeAddress,
        setDefaultAddress,
        vouchers,
        activeVouchers,
        validateVoucher,
        createVoucher,
        approveVoucher,
        toggleVoucherActive,
        updateUserRole,
        toggleUserActive,
        hasPermission,
        menuItems,
        toggleMenuAvailability,
        setMenuAvailability,
        updateMenuItem,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        orders,
        addOrder,
        updateOrderStatus,
        advanceOrderStatus,
        findOrderByInvoice,
        chatMessagesByOrder,
        getOrderChats,
        sendChatMessage,
        notifications,
        unreadNotifCount,
        markNotificationsRead,
        submissions,
        createSubmission,
        reviews,
        addReview,
        userPoints,
        membershipTier,
        redeemPoints,
        createOrderRefundSubmission,
        verifySubmissionByAdmin,
        approveSubmissionByOwner,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);

