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
  ORDER_STATUS,
  INITIAL_CHATS,
  normalizeOrderStatus,
  getOrderStatusMeta,
  buildNotificationsFromOrders,
} from '../data/orderData';

const NEXT_ORDER_STATUS = {
  [ORDER_STATUS.PENDING]: ORDER_STATUS.DIBAYAR,
  [ORDER_STATUS.DIBAYAR]: ORDER_STATUS.SEDANG_DIKIRIM,
  [ORDER_STATUS.SEDANG_DIKIRIM]: ORDER_STATUS.DIAMBIL,
  [ORDER_STATUS.DIAMBIL]: ORDER_STATUS.SELESAI,
};

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(GUEST_USER);
  const [chatMessagesByOrder, setChatMessagesByOrder] = useState(INITIAL_CHATS);
  const [lastNotifReadAt, setLastNotifReadAt] = useState(0);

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
        return {
          ...order,
          status: meta.canonical,
          statusText: options.statusText || meta.label,
          proofPhotoUrl: options.proofPhotoUrl ?? order.proofPhotoUrl ?? null,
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
        advanceOrderStatus,
        findOrderByInvoice,
        chatMessagesByOrder,
        getOrderChats,
        sendChatMessage,
        notifications,
        unreadNotifCount,
        markNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);

