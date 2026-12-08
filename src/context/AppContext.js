import React, { createContext, useState, useContext } from 'react';
import { MENU_DATA } from '../data/menuData';
import {
  ROLES,
  GUEST_USER,
  INITIAL_USERS,
  sanitizeUser,
  canAccessRolePermission,
  validateRegistrationForm,
} from '../data/authData';
import {
  INITIAL_CHATS,
  SUBMISSION_STATUS,
  normalizeOrderStatus,
  getOrderStatusMeta,
  buildNotificationsFromOrders,
} from '../data/orderData';

const AppContext = createContext();

export const INITIAL_VOUCHERS = [
  {
    id: 'vcr-1',
    code: 'CENDOL10',
    discountPercent: 10,
    description: 'Diskon 10% untuk semua menu cendol',
    active: true,
    approved: true,
    approvedBy: 'Sintya Dewi',
  },
  {
    id: 'vcr-2',
    code: 'BALI20',
    discountPercent: 20,
    description: 'Promo spesial wilayah Bali diskon 20%',
    active: true,
    approved: true,
    approvedBy: 'Sintya Dewi',
  },
  {
    id: 'vcr-3',
    code: 'JUNGUT15',
    discountPercent: 15,
    description: 'Draft promo akhir pekan (menunggu approval Owner)',
    active: false,
    approved: false,
    approvedBy: null,
  },
];

/**
 * Returns true when a voucher has been approved by Super Admin and is currently active.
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

export const AppProvider = ({ children }) => {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(GUEST_USER);
  const [chatMessagesByOrder, setChatMessagesByOrder] = useState(INITIAL_CHATS);
  const [lastNotifReadAt, setLastNotifReadAt] = useState(0);
  const [submissions, setSubmissions] = useState([]);
  const [vouchers, setVouchers] = useState(INITIAL_VOUCHERS);

  const [cart, setCart] = useState([
    {
      ...MENU_DATA[0],
      qty: 2,
      note: 'Sedikit es',
      selectedTopping: 'Ketan Hitam',
    },
    {
      ...MENU_DATA[1],
      qty: 1,
      note: 'Gula dipisah',
      selectedTopping: 'Nangka Segar',
    },
  ]);

  const [orders, setOrders] = useState([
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

  const addToCart = (product, qty = 1, note = '', selectedTopping = '') => {
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex].qty += qty;
        return updated;
      } else {
        return [...prevCart, { ...product, qty, note, selectedTopping }];
      }
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id === id) {
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (id) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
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
    const meta = getOrderStatusMeta(newStatus);
    const nowIso = new Date().toISOString();
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== invoiceNumber) return order;
        return {
          ...order,
          status: meta.canonical,
          statusText: options.statusText || meta.label,
          proofPhotoUrl: options.proofPhotoUrl ?? order.proofPhotoUrl ?? null,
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
  };

  const sendChatMessage = (invoiceNumber, { message = '', imageUri = null }) => {
    const trimmed = (message || '').trim();
    if (!invoiceNumber || (!trimmed && !imageUri)) {
      return { ok: false, error: 'Pesan atau gambar wajib diisi.' };
    }
    const isStaff = role === ROLES.ADMIN || role === ROLES.SUPER_ADMIN;
    const entry = {
      id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      senderType: isStaff ? 'kurir' : 'customer',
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

  const verifySubmissionByAdmin = (submissionId, { approved = true, adminNotes = '' } = {}) => {
    const nextStatus = approved
      ? SUBMISSION_STATUS.VERIFIED_BY_ADMIN
      : SUBMISSION_STATUS.RETURNED_BY_ADMIN;
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === submissionId
          ? { ...s, status: nextStatus, adminNotes, updatedAt: new Date().toISOString() }
          : s
      )
    );
  };

  const approveSubmissionByOwner = (submissionId, { approved = true, ownerNotes = '' } = {}) => {
    const nextStatus = approved ? SUBMISSION_STATUS.APPROVED : SUBMISSION_STATUS.REJECTED;
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === submissionId
          ? { ...s, status: nextStatus, ownerNotes, updatedAt: new Date().toISOString() }
          : s
      )
    );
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
        error: 'Voucher belum disetujui Super Admin atau sedang tidak aktif.',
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

  const createVoucher = ({ code, discountPercent, description = '' }) => {
    const normalizedCode = String(code || '').trim().toUpperCase();
    const percent = Number(discountPercent);
    if (!normalizedCode || Number.isNaN(percent) || percent <= 0 || percent > 100) {
      return { ok: false, error: 'Kode voucher dan persentase diskon (1-100%) wajib valid.' };
    }
    if (findVoucher(normalizedCode)) {
      return { ok: false, error: 'Kode voucher sudah terdaftar.' };
    }
    const isOwner = role === ROLES.SUPER_ADMIN;
    const newVoucher = {
      id: `vcr-${Date.now()}`,
      code: normalizedCode,
      discountPercent: percent,
      description: String(description || '').trim() || `Diskon ${percent}%`,
      active: isOwner,
      approved: isOwner,
      approvedBy: isOwner ? currentUser?.name || 'Owner' : null,
    };
    setVouchers((prev) => [newVoucher, ...prev]);
    return { ok: true, voucher: newVoucher };
  };

  const approveVoucher = (codeOrId, approved = true) => {
    const target = findVoucher(codeOrId);
    if (!target) {
      return { ok: false, error: 'Voucher tidak ditemukan.' };
    }
    setVouchers((prev) =>
      prev.map((v) =>
        v.id === target.id
          ? {
              ...v,
              approved,
              active: approved,
              approvedBy: approved ? currentUser?.name || 'Owner' : null,
            }
          : v
      )
    );
    return { ok: true };
  };

  const toggleVoucherActive = (codeOrId) => {
    const target = findVoucher(codeOrId);
    if (!target) {
      return { ok: false, error: 'Voucher tidak ditemukan.' };
    }
    if (!target.approved) {
      return { ok: false, error: 'Voucher harus disetujui Super Admin sebelum diaktifkan.' };
    }
    setVouchers((prev) =>
      prev.map((v) => (v.id === target.id ? { ...v, active: !v.active } : v))
    );
    return { ok: true };
  };

  const hasPermission = (permission) => canAccessRolePermission(role, permission);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        role,
        isGuest,
        users: users.map(sanitizeUser),
        loginAsGuest,
        loginWithRole,
        loginWithCredentials,
        registerCustomer,
        logout,
        hasPermission,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        orders,
        addOrder,
        updateOrderStatus,
        findOrderByInvoice,
        chatMessagesByOrder,
        getOrderChats,
        sendChatMessage,
        notifications,
        unreadNotifCount,
        markNotificationsRead,
        submissions,
        createOrderRefundSubmission,
        verifySubmissionByAdmin,
        approveSubmissionByOwner,
        vouchers,
        activeVouchers,
        validateVoucher,
        createVoucher,
        approveVoucher,
        toggleVoucherActive,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);

