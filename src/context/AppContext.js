import React, { createContext, useState, useContext } from 'react';
import { MENU_DATA } from '../data/menuData';

const AppContext = createContext();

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

export const AppProvider = ({ children }) => {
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
    if (!product || qty <= 0) return;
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

  const addOrder = (orderData) => {
    setOrders((prev) => [orderData, ...prev]);
    clearCart();
  };

  return (
    <AppContext.Provider
      value={{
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

