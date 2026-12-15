import React from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS } from '../data/menuData';
import { ROLES } from '../data/authData';
import { ORDER_STATUS, SUBMISSION_STATUS, normalizeOrderStatus } from '../data/orderData';
import { useApp } from '../context/AppContext';

import SplashScreen from '../screens/auth/SplashScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

import HomeScreen from '../screens/customer/HomeScreen';
import MenuScreen from '../screens/customer/MenuScreen';
import CartScreen from '../screens/customer/CartScreen';
import OrderHistoryScreen from '../screens/customer/OrderHistoryScreen';
import ProfileScreen from '../screens/customer/ProfileScreen';

import ProductDetailScreen from '../screens/customer/ProductDetailScreen';
import CheckoutScreen from '../screens/customer/CheckoutScreen';
import OrderSuccessScreen from '../screens/customer/OrderSuccessScreen';
import OrderTrackScreen from '../screens/customer/OrderTrackScreen';
import AboutScreen from '../screens/customer/AboutScreen';
import ContactScreen from '../screens/customer/ContactScreen';

import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import AdminOrdersScreen from '../screens/admin/AdminOrdersScreen';
import AdminMenuManageScreen from '../screens/admin/AdminMenuManageScreen';
import AdminSubmissionsScreen from '../screens/admin/AdminSubmissionsScreen';
import OwnerDashboardScreen from '../screens/superadmin/OwnerDashboardScreen';
import OwnerApprovalScreen from '../screens/superadmin/OwnerApprovalScreen';
import OwnerUsersVoucherScreen from '../screens/superadmin/OwnerUsersVoucherScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const AdminTab = createBottomTabNavigator();
const SuperAdminTab = createBottomTabNavigator();

const ADMIN_TABS = [
  {
    name: 'AdminDashboard',
    title: 'Dashboard',
    headerTitle: 'Dashboard Admin',
    icon: '📊',
    taskId: 'M06-admin-T02',
    component: AdminDashboardScreen,
    summary: 'Ringkasan metrik pesanan harian, antrean verifikasi, dan pintasan operasional.',
  },
  {
    name: 'AdminOrders',
    title: 'Pesanan',
    headerTitle: 'Verifikasi Pesanan',
    icon: '📦',
    taskId: 'M06-admin-T03',
    component: AdminOrdersScreen,
    summary: 'Pengecekan pembayaran masuk, pembaruan status pengiriman 5 tahap, dan chat kurir.',
  },
  {
    name: 'AdminSubmissions',
    title: 'Pengajuan',
    headerTitle: 'Cek Pengajuan',
    icon: '🛡️',
    taskId: 'M06-admin-T04',
    component: AdminSubmissionsScreen,
    summary: 'Pemeriksaan awal pengajuan katering, kemitraan/franchise, dan permintaan refund.',
  },
  {
    name: 'AdminMenuManage',
    title: 'Menu & Stok',
    headerTitle: 'Kelola Menu & Stok',
    icon: '📋',
    taskId: 'M06-admin-T05',
    component: AdminMenuManageScreen,
    summary: 'Pengelolaan ketersediaan menu (Tersedia/Habis) serta pembaruan harga dasar produk.',
  },
];

export const SUPER_ADMIN_TABS = [
  {
    name: 'OwnerDashboard',
    title: 'Dashboard',
    headerTitle: 'Dashboard Owner',
    icon: '📊',
    taskId: 'M07-superadmin-T02',
    component: OwnerDashboardScreen,
    summary:
      'Ringkasan omzet penjualan, total transaksi berhasil, rata-rata nilai pesanan, dan KPI outlet.',
  },
  {
    name: 'OwnerApproval',
    title: 'Approval',
    headerTitle: 'Approval Final',
    icon: '👑',
    taskId: 'M07-superadmin-T03',
    component: OwnerApprovalScreen,
    summary:
      'Approval final pengajuan franchise/kemitraan, pesanan katering besar, dan refund yang telah dicek Admin.',
  },
  {
    name: 'OwnerUsersVoucher',
    title: 'User & Promo',
    headerTitle: 'Role & Voucher',
    icon: '🎟️',
    taskId: 'M07-superadmin-T04',
    component: OwnerUsersVoucherScreen,
    summary:
      'Manajemen role pengguna (Customer/Admin) serta aktivasi kode voucher promo outlet.',
  },
];

/**
 * Resolves the active user's role across both M02 (`currentUser`/`role`) and
 * legacy `user.role` shapes, defaulting to `ROLES.GUEST`.
 */
export function resolveUserRole(appContext) {
  const user = appContext?.currentUser || appContext?.user;
  return user?.role || appContext?.role || ROLES.GUEST;
}

function getSharedTabBarOptions(insets, activeTintColor = COLORS.primary) {
  const bottomInset = insets.bottom > 0 ? insets.bottom : (Platform.OS === 'ios' ? 24 : 12);
  const barHeight = 56 + bottomInset;
  return {
    tabBarActiveTintColor: activeTintColor,
    tabBarInactiveTintColor: COLORS.gray,
    tabBarStyle: {
      backgroundColor: '#FFFFFF',
      borderTopColor: COLORS.grayBorder,
      height: barHeight,
      paddingBottom: bottomInset,
      paddingTop: 8,
      elevation: 8,
      shadowColor: '#000',
      shadowOpacity: 0.08,
      shadowOffset: { width: 0, height: -2 },
      shadowRadius: 6,
    },
    tabBarLabelStyle: {
      fontSize: 11,
      fontWeight: '700',
      marginTop: 2,
    },
  };
}

function renderTabIcon(icon, focused, badge) {
  return (
    <View style={styles.iconWrapper}>
      <Text style={{ fontSize: focused ? 22 : 19 }}>{icon}</Text>
      {badge ? (
        <View style={styles.badgeContainer}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
    </View>
  );
}

/**
 * Shared placeholder screen for Admin / Super Admin tabs whose dedicated screen is not yet built.
 */
function RoleModulePlaceholder({
  tabConfig,
  navigation,
  roleLabel,
  badgeBg = COLORS.primaryLight,
  metaColor = COLORS.primary,
}) {
  const appContext = useApp() || {};
  const activeUser = appContext.currentUser || appContext.user;

  const handleLogout = () => {
    if (typeof appContext.logout === 'function') {
      appContext.logout();
    }
    navigation.replace('Login');
  };

  return (
    <View style={styles.rolePlaceholderContainer}>
      <View style={styles.rolePlaceholderCard}>
        <View style={[styles.roleBadge, { backgroundColor: badgeBg }]}>
          <Text style={styles.roleBadgeText}>{roleLabel}</Text>
        </View>
        <Text style={styles.rolePlaceholderEmoji}>{tabConfig.icon}</Text>
        <Text style={styles.rolePlaceholderTitle}>{tabConfig.headerTitle}</Text>
        <Text style={[styles.rolePlaceholderMeta, { color: metaColor }]}>
          {activeUser?.name ? `Masuk sebagai ${activeUser.name} • ` : ''}
          Target modul: {tabConfig.taskId}
        </Text>
        <Text style={styles.rolePlaceholderSummary}>{tabConfig.summary}</Text>
        <TouchableOpacity
          style={styles.roleLogoutBtn}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Text style={styles.roleLogoutBtnText}>Keluar ke Halaman Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/**
 * Bottom tab navigator for the `admin` role (`M06-admin-operations`).
 */
export function AdminTabNavigator() {
  const appContext = useApp() || {};
  const orders = appContext.orders || [];
  const insets = useSafeAreaInsets();
  const pendingOrdersCount = orders.filter(
    (order) => normalizeOrderStatus(order.status) === ORDER_STATUS.PENDING
  ).length;
  const tabBarOptions = getSharedTabBarOptions(insets, COLORS.primary);

  return (
    <AdminTab.Navigator
      screenOptions={({ route }) => ({
        ...tabBarOptions,
        headerStyle: {
          backgroundColor: COLORS.primaryDark,
          elevation: 2,
          shadowOpacity: 0.08,
        },
        headerTitleStyle: {
          fontWeight: '800',
          color: COLORS.white,
          fontSize: 17,
        },
        headerTitleAlign: 'left',
        headerRight: () => (
          <View style={styles.adminHeaderBadge}>
            <Text style={styles.adminHeaderBadgeText}>ADMIN OPERASIONAL</Text>
          </View>
        ),
        tabBarIcon: ({ focused }) => {
          const tab = ADMIN_TABS.find((t) => t.name === route.name);
          const badge =
            route.name === 'AdminOrders' && pendingOrdersCount > 0
              ? pendingOrdersCount
              : null;
          return renderTabIcon(tab?.icon || '🛡️', focused, badge);
        },
      })}
    >
      {ADMIN_TABS.map((tab) =>
        tab.component ? (
          <AdminTab.Screen
            key={tab.name}
            name={tab.name}
            component={tab.component}
            options={{ title: tab.title, headerTitle: tab.headerTitle }}
          />
        ) : (
          <AdminTab.Screen
            key={tab.name}
            name={tab.name}
            options={{ title: tab.title, headerTitle: tab.headerTitle }}
          >
            {(props) => (
              <RoleModulePlaceholder
                {...props}
                tabConfig={tab}
                roleLabel="ADMIN OPERASIONAL"
              />
            )}
          </AdminTab.Screen>
        )
      )}
    </AdminTab.Navigator>
  );
}

/**
 * Bottom tab navigator for the `super_admin` (Owner) role (`M07-superadmin-approval`).
 */
export function SuperAdminTabNavigator() {
  const appContext = useApp() || {};
  const submissions = Array.isArray(appContext.submissions) ? appContext.submissions : [];
  const insets = useSafeAreaInsets();
  const pendingApprovalCount = submissions.filter(
    (s) => s.status === SUBMISSION_STATUS.VERIFIED_BY_ADMIN
  ).length;
  const tabBarOptions = getSharedTabBarOptions(insets, COLORS.brown);

  return (
    <SuperAdminTab.Navigator
      screenOptions={({ route }) => ({
        ...tabBarOptions,
        headerStyle: {
          backgroundColor: COLORS.brown,
          elevation: 2,
          shadowOpacity: 0.08,
        },
        headerTitleStyle: {
          fontWeight: '800',
          color: COLORS.white,
          fontSize: 17,
        },
        headerTitleAlign: 'left',
        headerRight: () => (
          <View style={styles.ownerHeaderBadge}>
            <Text style={styles.ownerHeaderBadgeText}>OWNER / SUPER ADMIN</Text>
          </View>
        ),
        tabBarIcon: ({ focused }) => {
          const tab = SUPER_ADMIN_TABS.find((t) => t.name === route.name);
          const badge =
            route.name === 'OwnerApproval' && pendingApprovalCount > 0
              ? pendingApprovalCount
              : null;
          return renderTabIcon(tab?.icon || '👑', focused, badge);
        },
      })}
    >
      {SUPER_ADMIN_TABS.map((tab) =>
        tab.component ? (
          <SuperAdminTab.Screen
            key={tab.name}
            name={tab.name}
            component={tab.component}
            options={{ title: tab.title, headerTitle: tab.headerTitle }}
          />
        ) : (
          <SuperAdminTab.Screen
            key={tab.name}
            name={tab.name}
            options={{ title: tab.title, headerTitle: tab.headerTitle }}
          >
            {(props) => (
              <RoleModulePlaceholder
                {...props}
                tabConfig={tab}
                roleLabel="OWNER / SUPER ADMIN"
                badgeBg={COLORS.accent}
                metaColor={COLORS.brown}
              />
            )}
          </SuperAdminTab.Screen>
        )
      )}
    </SuperAdminTab.Navigator>
  );
}

function MainTabNavigator() {
  const { cart = [] } = useApp() || {};
  const insets = useSafeAreaInsets();
  const totalCartCount = cart.reduce((acc, item) => acc + item.qty, 0);
  const tabBarOptions = getSharedTabBarOptions(insets, COLORS.primary);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...tabBarOptions,
        headerStyle: {
          backgroundColor: '#FFFFFF',
          elevation: 1,
          shadowOpacity: 0.05,
        },
        headerTitleStyle: {
          fontWeight: '800',
          color: COLORS.primaryDark,
          fontSize: 17,
        },
        headerTitleAlign: 'center',
        tabBarIcon: ({ focused }) => {
          let icon = '🏠';
          let badge = null;

          if (route.name === 'Home') icon = '🏠';
          else if (route.name === 'Menu') icon = '📋';
          else if (route.name === 'Cart') {
            icon = '🛒';
            if (totalCartCount > 0) {
              badge = totalCartCount;
            }
          } else if (route.name === 'Orders') icon = '📦';
          else if (route.name === 'Profile') icon = '👤';

          return renderTabIcon(icon, focused, badge);
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Beranda', headerTitle: 'Jungut Fresh Cendol' }}
      />
      <Tab.Screen
        name="Menu"
        component={MenuScreen}
        options={{ title: 'Menu', headerTitle: 'Daftar Menu Cendol' }}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{ title: 'Keranjang', headerTitle: 'Keranjang Pesanan' }}
      />
      <Tab.Screen
        name="Orders"
        component={OrderHistoryScreen}
        options={{ title: 'Pesanan', headerTitle: 'Riwayat Pesanan' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profil', headerTitle: 'Profil Saya' }}
      />
    </Tab.Navigator>
  );
}

export function RoleBasedMainNavigator() {
  const appContext = useApp();
  const userRole = resolveUserRole(appContext);

  if (userRole === ROLES.SUPER_ADMIN) {
    return <SuperAdminTabNavigator />;
  }
  if (userRole === ROLES.ADMIN) {
    return <AdminTabNavigator />;
  }
  return <MainTabNavigator />;
}

function RoleAccessDenied({ message, navigation }) {
  return (
    <View style={styles.rolePlaceholderContainer}>
      <View style={styles.rolePlaceholderCard}>
        <Text style={styles.rolePlaceholderEmoji}>🔒</Text>
        <Text style={styles.rolePlaceholderTitle}>Akses Dibatasi</Text>
        <Text style={styles.rolePlaceholderSummary}>{message}</Text>
        <TouchableOpacity
          style={styles.roleLogoutBtn}
          onPress={() => navigation.replace('Login')}
          activeOpacity={0.85}
        >
          <Text style={styles.roleLogoutBtnText}>Kembali ke Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export function AdminAppGuard({ navigation }) {
  const appContext = useApp();
  const userRole = resolveUserRole(appContext);

  if (userRole === ROLES.ADMIN || userRole === ROLES.SUPER_ADMIN) {
    return <AdminTabNavigator />;
  }

  return (
    <RoleAccessDenied
      navigation={navigation}
      message="Halaman ini hanya dapat diakses oleh pengguna dengan role Admin Operasional."
    />
  );
}

export function SuperAdminAppGuard({ navigation }) {
  const appContext = useApp();
  const userRole = resolveUserRole(appContext);

  if (userRole === ROLES.SUPER_ADMIN) {
    return <SuperAdminTabNavigator />;
  }

  return (
    <RoleAccessDenied
      navigation={navigation}
      message="Halaman ini hanya dapat diakses oleh pengguna dengan role Owner / Super Admin."
    />
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerStyle: { backgroundColor: '#FFFFFF' },
        headerTitleStyle: { fontWeight: '800', color: COLORS.text, fontSize: 16 },
        headerTintColor: COLORS.primary,
        headerTitleAlign: 'center',
      }}
    >
      <Stack.Screen
        name="Splash"
        component={SplashScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ title: 'Daftar Akun Baru' }}
      />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
        options={{ title: 'Lupa Password' }}
      />
      <Stack.Screen
        name="MainApp"
        component={RoleBasedMainNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AdminApp"
        component={AdminAppGuard}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SuperAdminApp"
        component={SuperAdminAppGuard}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{ title: 'Checkout & Pengiriman' }}
      />
      <Stack.Screen
        name="OrderSuccess"
        component={OrderSuccessScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="OrderTrack"
        component={OrderTrackScreen}
        options={{ title: 'Lacak Pengiriman' }}
      />
      <Stack.Screen
        name="About"
        component={AboutScreen}
        options={{ title: 'Tentang Kami' }}
      />
      <Stack.Screen
        name="Contact"
        component={ContactScreen}
        options={{ title: 'Kontak Outlet' }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  iconWrapper: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeContainer: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: COLORS.red,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  adminHeaderBadge: {
    marginRight: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  adminHeaderBadgeText: {
    color: '#A7F3D0',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  ownerHeaderBadge: {
    marginRight: 14,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ownerHeaderBadgeText: {
    color: COLORS.primaryDark,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  rolePlaceholderContainer: {
    flex: 1,
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  rolePlaceholderCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 14,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  rolePlaceholderEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  rolePlaceholderTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 6,
    textAlign: 'center',
  },
  rolePlaceholderMeta: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
    textAlign: 'center',
  },
  rolePlaceholderSummary: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  roleLogoutBtn: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  roleLogoutBtnText: {
    color: '#DC2626',
    fontWeight: '700',
    fontSize: 14,
  },
});
