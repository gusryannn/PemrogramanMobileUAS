export const COLORS = {
  primary: '#2fa855',
  primaryDark: '#134a28',
  primaryLight: '#e8f5ed',
  accent: '#ffd93d',
  brown: '#7b4f2e',
  cream: '#f7f3ee',
  white: '#ffffff',
  gray: '#6b7280',
  grayLight: '#f3f4f6',
  grayBorder: '#e5e7eb',
  red: '#e53935',
  text: '#111827',
  textSecondary: '#4b5563',
};

export const MENU_DATA = [
  {
    id: 1,
    name: 'Cendol Gula Aren',
    category: 'cendol',
    price: 10000,
    desc: 'Cendol pandan segar dengan gula aren asli dipadukan dengan susu segar.',
    image: require('../../assets/images/aren.jpeg'),
    rating: 4.9,
    popular: true,
    available: true,
  },
  {
    id: 2,
    name: 'Cendol Coffee',
    category: 'cendol',
    price: 18000,
    desc: 'Cendol segar dipadukan dengan kopi espresso yang nikmat.',
    image: require('../../assets/images/kopi.jpeg'),
    rating: 4.8,
    popular: true,
    available: true,
  },
  {
    id: 3,
    name: 'Cendol Thai Tea',
    category: 'cendol',
    price: 15000,
    desc: 'Cendol dengan tambahan teh thailand.',
    image: require('../../assets/images/thaitea.jpeg'),
    rating: 4.7,
    popular: true,
    available: true,
  },
  {
    id: 4,
    name: 'Cendol Alpukat',
    category: 'cendol',
    price: 16000,
    desc: 'Cendol segar dengan topping alpukat lembut pilihan.',
    image: require('../../assets/images/alpukat.jpeg'),
    rating: 4.6,
    popular: false,
    available: true,
  },
  {
    id: 5,
    name: 'Es Kelapa Muda',
    category: 'minuman',
    price: 12000,
    desc: 'Kelapa muda segar langsung dipetik, disajikan dingin.',
    image: require('../../assets/images/kelapa-muda.jpeg'),
    rating: 4.5,
    popular: false,
    available: true,
  },
  {
    id: 6,
    name: 'Es Pandan',
    category: 'minuman',
    price: 10000,
    desc: 'Minuman segar berbahan daun pandan asli tanpa pewarna buatan.',
    image: require('../../assets/images/es-pandan.jpeg'),
    rating: 4.4,
    popular: false,
    available: true,
  },
  {
    id: 7,
    name: 'Ketan Hitam',
    category: 'topping',
    price: 5000,
    desc: 'Ketan hitam pulen dimasak dengan santan segar.',
    image: require('../../assets/images/ketan-hitam.jpeg'),
    rating: 4.6,
    popular: false,
    available: true,
  },
  {
    id: 8,
    name: 'Nangka Segar',
    category: 'topping',
    price: 5000,
    desc: 'Potongan nangka matang pilihan yang manis dan harum.',
    image: require('../../assets/images/nangka-segar.jpeg'),
    rating: 4.5,
    popular: false,
    available: true,
  },
];

/**
 * Resolve a menu item's bundled asset or remote URI into an Image source.
 */
export function resolveMenuImageSource(image, menuId) {
  const source =
    image || (menuId != null ? MENU_DATA.find((m) => m.id === menuId)?.image : null);
  if (!source) return null;
  return typeof source === 'string' ? { uri: source } : source;
}

export const isMenuItemAvailable = (item) => item?.available !== false;

export const REVIEWS = [
  { id: 1, name: 'Dewa Ayu', rating: 5, comment: 'Cendolnya enak banget! Segar dan manisnya pas. Recommended!', date: '2 hari lalu' },
  { id: 2, name: 'Kadek Sari', rating: 5, comment: 'Cendol Durian-nya juara, beneran berasa duriannya. Beli lagi pasti!', date: '4 hari lalu' },
  { id: 3, name: 'Made Surya', rating: 4, comment: 'Pelayanan cepat, cendolnya segar. Akan order lagi.', date: '1 minggu lalu' },
  { id: 4, name: 'Ni Wayan Alit', rating: 5, comment: 'Terbaik! Sudah langganan sejak lama. Kualitas selalu terjaga.', date: '1 minggu lalu' },
];

