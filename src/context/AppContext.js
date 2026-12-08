import React, { createContext, useState, useContext } from 'react';
import { MENU_DATA } from '../data/menuData';
import {
  ROLES,
  GUEST_USER,
  INITIAL_USERS,
  sanitizeUser,
  canAccessRolePermission,
} from '../data/authData';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(GUEST_USER);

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
      date: '26 Okt 2026, 14:30 WITA',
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
    },
    {
      id: 'INV-20261020-008',
      date: '20 Okt 2026, 11:15 WITA',
      items: [
        { name: 'Cendol Campur', qty: 3, price: 15000 },
      ],
      total: 45000,
      status: 'SELESAI',
      statusText: 'Pesanan Telah Diterima',
      zone: 'Kab. Badung',
      address: 'Jl. Sunset Road No. 88, Kuta',
      paymentMethod: 'Transfer Bank (BCA)',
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

  const addOrder = (orderData) => {
    setOrders((prev) => [orderData, ...prev]);
    clearCart();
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

  const registerCustomer = ({ name, email, phone, password }) => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!name?.trim() || !normalizedEmail || !phone?.trim() || !password) {
      return { ok: false, error: 'Semua field wajib diisi.' };
    }
    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      return { ok: false, error: 'Email sudah terdaftar.' };
    }
    const newUser = {
      id: `usr-customer-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password,
      role: ROLES.CUSTOMER,
      badge: 'Pelanggan Baru',
    };
    setUsers((prev) => [...prev, newUser]);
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
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);

