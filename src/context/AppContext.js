import React, { createContext, useState, useContext, useEffect } from 'react';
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
import { readStoredJson, writeStoredJson, STORAGE_KEYS } from '../utils/storage';

const AppContext = createContext();

export const INITIAL_SUBMISSIONS = [
  {
    id: 'SUB-20261207-003',
    type: 'CATERING',
    userId: 'usr-customer-1',
    applicantName: 'Gus Ryan',
    applicantEmail: 'ryanico06@gmail.com',
    applicantPhone: '085875824679',
    subject: 'Pesanan dalam Jumlah Banyak',
    message: 'Katering 60 cup Cendol Durian untuk rapat kantor di Renon.',
    cupCount: '60 cup',
    targetLocation: 'Renon, Denpasar',
    eventDate: '15 Des 2026',
    status: SUBMISSION_STATUS.PENDING_ADMIN_CHECK,
    checkedBy: '',
    adminNotes: '',
    checkedAt: '',
    ownerNotes: '',
    createdAt: '2026-12-07T08:40:00.000Z',
    updatedAt: '2026-12-07T08:40:00.000Z',
  },
  {
    id: 'SUB-20261206-002',
    type: 'FRANCHISE',
    userId: 'usr-customer-1',
    applicantName: 'Made Wijaya',
    applicantEmail: 'made.wijaya@bali.id',
    applicantPhone: '081999112233',
    subject: 'Kerjasama / Franchise',
    message: 'Minat membuka outlet kemitraan Jungut Fresh Cendol di area Ubud.',
    cupCount: '',
    targetLocation: 'Ubud, Kab. Gianyar',
    eventDate: '',
    status: SUBMISSION_STATUS.PENDING_ADMIN_CHECK,
    checkedBy: '',
    adminNotes: '',
    checkedAt: '',
    ownerNotes: '',
    createdAt: '2026-12-06T10:15:00.000Z',
    updatedAt: '2026-12-06T10:15:00.000Z',
  },
];

export const AppProvider = ({ children }) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(GUEST_USER);
  const [chatMessagesByOrder, setChatMessagesByOrder] = useState(INITIAL_CHATS);
  const [lastNotifReadAt, setLastNotifReadAt] = useState(0);
  const [submissions, setSubmissions] = useState(INITIAL_SUBMISSIONS);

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
    const trimmedNotes = String(adminNotes || '').trim();
    if (!approved && !trimmedNotes) {
      return {
        ok: false,
        error: 'Catatan pemeriksaan wajib diisi saat meminta revisi atau menolak awal.',
      };
    }
    const target = submissions.find((s) => s.id === submissionId);
    if (!target) {
      return { ok: false, error: 'Pengajuan tidak ditemukan.' };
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
              adminNotes: trimmedNotes,
              checkedBy: currentUser?.name || 'Admin Operasional',
              checkedAt: nowIso,
              updatedAt: nowIso,
            }
          : s
      )
    );
    return { ok: true, status: nextStatus };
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

  const hasPermission = (permission) => canAccessRolePermission(role, permission);

  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await readStoredJson(STORAGE_KEYS.APP_STATE, null);
      if (active && saved) {
        if (Array.isArray(saved.users) && saved.users.length > 0) setUsers(saved.users);
        if (saved.currentUser) setCurrentUser(saved.currentUser);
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
      users,
      currentUser,
      cart,
      orders,
      chatMessagesByOrder,
      submissions,
      lastNotifReadAt,
    });
  }, [
    isHydrated,
    users,
    currentUser,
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
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);

