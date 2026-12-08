import React, { createContext, useState, useContext } from 'react';
import { MENU_DATA } from '../data/menuData';

const AppContext = createContext();

const INITIAL_SUBMISSIONS = [
  {
    id: 'SUB-20261207-003',
    userId: 'usr-customer-1',
    applicantName: 'Gus Ryan',
    applicantEmail: 'ryanico06@gmail.com',
    applicantPhone: '085875824679',
    subject: 'Pesanan dalam Jumlah Banyak',
    message: 'Katering 60 cup Cendol Durian untuk rapat kantor di Renon.',
    cupCount: '60 cup',
    targetLocation: 'Renon, Denpasar',
    eventDate: '15 Des 2026',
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
    applicantPhone: '085875824679',
    subject: 'Pesanan dalam Jumlah Banyak',
    message: 'Pesan 120 cup Cendol Gula Aren untuk acara keluarga di Kesiman tanggal 20 Des 2026.',
    cupCount: '120 cup',
    targetLocation: 'Kesiman, Denpasar',
    eventDate: '20 Des 2026',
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
    applicantPhone: '085875824679',
    subject: 'Kerjasama / Franchise',
    message: 'Pengajuan kemitraan booth Jungut Fresh Cendol area Sanur.',
    cupCount: '',
    targetLocation: 'Sanur, Denpasar',
    eventDate: '',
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

  const createSubmission = ({
    subject,
    message,
    applicantName,
    applicantEmail,
    applicantPhone = '',
    cupCount = '',
    targetLocation = '',
    eventDate = '',
    userId = 'usr-customer-1',
  }) => {
    const newSubmission = {
      id: `SUB-${Date.now().toString().slice(-8)}`,
      userId,
      applicantName: (applicantName || '').trim(),
      applicantEmail: (applicantEmail || '').trim().toLowerCase(),
      applicantPhone: (applicantPhone || '').trim(),
      subject,
      message: (message || '').trim(),
      cupCount: (cupCount || '').trim(),
      targetLocation: (targetLocation || '').trim(),
      eventDate: (eventDate || '').trim(),
      status: 'PENDING_ADMIN_CHECK',
      createdAt:
        new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) +
        ' WITA',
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

