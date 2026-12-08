import React, { createContext, useState, useContext } from 'react';
import { MENU_DATA } from '../data/menuData';

const AppContext = createContext();

export const USER_ROLE_LABELS = {
  guest: 'Tamu',
  customer: 'Pelanggan',
  admin: 'Admin Operasional',
  super_admin: 'Owner / Super Admin',
};

const DEFAULT_USER = {
  id: 'usr-customer-1',
  name: 'Gus Ryan',
  email: 'ryanico06@gmail.com',
  phone: '085875824679',
  role: 'customer',
  badge: 'Pelanggan Setia Jungut',
};

const INITIAL_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Rumah Utama',
    recipient: 'Gus Ryan',
    phone: '085875824679',
    zone: 'Kota Denpasar (Pusat)',
    address: 'Jl. Hayam Wuruk No. 45, Kesiman, Denpasar',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Kantor',
    recipient: 'Gus Ryan',
    phone: '085875824679',
    zone: 'Kab. Badung (Kuta, Canggu, Seminyak)',
    address: 'Jl. Sunset Road No. 88, Kuta',
    isDefault: false,
  },
];

const INITIAL_VOUCHERS = [
  { code: 'CENDOL10', discountPercent: 10, active: true },
  { code: 'BALI20', discountPercent: 20, active: true },
];

const INITIAL_SUBMISSIONS = [
  {
    id: 'SUB-20261207-003',
    userId: 'usr-customer-1',
    applicantName: 'Gus Ryan',
    applicantEmail: 'ryanico06@gmail.com',
    subject: 'Pesanan dalam Jumlah Banyak',
    message: 'Katering 60 cup Cendol Durian untuk rapat kantor di Renon.',
    status: 'PENDING_ADMIN_CHECK',
    createdAt: '07 Des 2026, 16:40 WITA',
    checkedBy: '',
    adminNotes: '',
    checkedAt: '',
    ownerNotes: '',
    approvedAt: '',
  },
  {
    id: 'SUB-20261205-001',
    userId: 'usr-customer-1',
    applicantName: 'Gus Ryan',
    applicantEmail: 'ryanico06@gmail.com',
    subject: 'Pesanan dalam Jumlah Banyak',
    message: 'Pesan 120 cup Cendol Gula Aren untuk acara keluarga di Kesiman tanggal 20 Des 2026.',
    status: 'VERIFIED_BY_ADMIN',
    createdAt: '05 Des 2026, 10:15 WITA',
    checkedBy: 'Ni Kadek Suniari',
    adminNotes: 'Stok bahan dan jadwal pengiriman area Kesiman tersedia.',
    checkedAt: '05 Des 2026, 13:20 WITA',
    ownerNotes: '',
    approvedAt: '',
  },
  {
    id: 'SUB-20261128-002',
    userId: 'usr-customer-1',
    applicantName: 'Gus Ryan',
    applicantEmail: 'ryanico06@gmail.com',
    subject: 'Kerjasama / Franchise',
    message: 'Pengajuan kemitraan booth Jungut Fresh Cendol area Sanur.',
    status: 'APPROVED',
    createdAt: '28 Nov 2026, 09:00 WITA',
    checkedBy: 'Ni Kadek Suniari',
    adminNotes: 'Lokasi strategis dan data pemohon lengkap.',
    checkedAt: '28 Nov 2026, 14:10 WITA',
    ownerNotes: 'Disetujui untuk tahap survei lokasi minggu depan.',
    approvedAt: '29 Nov 2026, 11:00 WITA',
  },
];

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(DEFAULT_USER);
  const [addresses, setAddresses] = useState(INITIAL_ADDRESSES);
  const [vouchers] = useState(INITIAL_VOUCHERS);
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

  const role = currentUser?.role || 'guest';
  const isGuest = role === 'guest';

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

    const updatedUser = {
      ...currentUser,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
    };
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

  const updateAddress = (id, updates) => {
    setAddresses((prev) => {
      const makeDefault = Boolean(updates?.isDefault);
      return prev.map((item) => {
        if (item.id === id) {
          return { ...item, ...updates };
        }
        return makeDefault ? { ...item, isDefault: false } : item;
      });
    });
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

  const createSubmission = ({ subject, message, applicantName, applicantEmail }) => {
    const newSubmission = {
      id: `SUB-${Date.now().toString().slice(-8)}`,
      userId: currentUser?.id || 'guest',
      applicantName: (applicantName || currentUser?.name || '').trim(),
      applicantEmail: (applicantEmail || currentUser?.email || '').trim().toLowerCase(),
      subject,
      message: (message || '').trim(),
      status: 'PENDING_ADMIN_CHECK',
      createdAt: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) + ' WITA',
      checkedBy: '',
      adminNotes: '',
      checkedAt: '',
      ownerNotes: '',
      approvedAt: '',
    };
    setSubmissions((prev) => [newSubmission, ...prev]);
    return newSubmission;
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        role,
        isGuest,
        updateProfile,
        addresses,
        addAddress,
        updateAddress,
        removeAddress,
        setDefaultAddress,
        vouchers,
        submissions,
        createSubmission,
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

