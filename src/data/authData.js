/**
 * Role constants and RBAC definitions for Jungut Fresh Cendol (4-role architecture).
 */
export const ROLES = {
  GUEST: 'guest',
  CUSTOMER: 'customer',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
};

export const ROLE_LABELS = {
  [ROLES.GUEST]: 'Tamu',
  [ROLES.CUSTOMER]: 'Pelanggan',
  [ROLES.ADMIN]: 'Admin Operasional',
  [ROLES.SUPER_ADMIN]: 'Owner / Super Admin',
};

export const ROLE_PERMISSIONS = {
  [ROLES.GUEST]: ['view_catalog', 'view_info'],
  [ROLES.CUSTOMER]: [
    'view_catalog',
    'view_info',
    'checkout_order',
    'track_own_order',
    'submit_request',
    'manage_profile',
  ],
  [ROLES.ADMIN]: [
    'view_catalog',
    'view_info',
    'verify_payment',
    'update_delivery_status',
    'reply_customer_chat',
    'manage_menu_stock',
    'check_submissions',
  ],
  [ROLES.SUPER_ADMIN]: [
    'view_catalog',
    'view_info',
    'approve_submissions',
    'manage_vouchers',
    'manage_user_roles',
    'view_revenue_reports',
  ],
};

export const GUEST_USER = {
  id: 'guest',
  name: 'Tamu Jungut',
  email: '',
  phone: '',
  role: ROLES.GUEST,
  badge: 'Mode Tamu',
};

export const INITIAL_USERS = [
  {
    id: 'usr-customer-1',
    name: 'Ryan Gus',
    email: 'ryanico06@gmail.com',
    phone: '085875824679',
    password: 'password123',
    role: ROLES.CUSTOMER,
    badge: 'Pelanggan Setia Jungut',
  },
  {
    id: 'usr-admin-1',
    name: 'Ni Kadek Suniari',
    email: 'admin@jungutcendol.id',
    phone: '081234567890',
    password: 'admin123',
    role: ROLES.ADMIN,
    badge: 'Admin Operasional',
  },
  {
    id: 'usr-owner-1',
    name: 'Sintya Dewi',
    email: 'owner@jungutcendol.id',
    phone: '085875824679',
    password: 'owner123',
    role: ROLES.SUPER_ADMIN,
    badge: 'Owner / Super Admin',
  },
];

/**
 * Strip sensitive credential fields before storing a user object in session state.
 */
export function sanitizeUser(user) {
  if (!user) return GUEST_USER;
  const { password, ...safeUser } = user;
  return safeUser;
}

/**
 * Check whether a given role grants the requested permission key.
 */
export function canAccessRolePermission(role, permission) {
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes(permission);
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validate standard email format.
 */
export function validateEmailFormat(email) {
  return EMAIL_PATTERN.test(String(email || '').trim().toLowerCase());
}

/**
 * Validate customer registration inputs matching web CustomerAuth rules.
 */
export function validateRegistrationForm({ name, email, phone, password, confirmPass }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPhone = String(phone || '').trim();

  if (!cleanName || !cleanEmail || !cleanPhone || !password) {
    return { valid: false, error: 'Semua field wajib diisi.' };
  }
  if (!validateEmailFormat(cleanEmail)) {
    return { valid: false, error: 'Format email tidak valid.' };
  }
  if (String(password).length < 6) {
    return { valid: false, error: 'Password minimal 6 karakter.' };
  }
  if (confirmPass !== undefined && password !== confirmPass) {
    return { valid: false, error: 'Password dan konfirmasi password tidak cocok.' };
  }

  return {
    valid: true,
    values: { name: cleanName, email: cleanEmail, phone: cleanPhone, password },
  };
}
