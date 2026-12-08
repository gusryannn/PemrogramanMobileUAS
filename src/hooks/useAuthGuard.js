import { Alert } from 'react-native';
import { useApp } from '../context/AppContext';

/**
 * Navigate to the requested post-auth route (or MainApp) cleanly after login/register.
 */
export function navigateAfterLogin(navigation, redirectTo = 'MainApp', redirectParams) {
  if (redirectTo && redirectTo !== 'MainApp') {
    navigation.replace('MainApp');
    navigation.navigate(redirectTo, redirectParams);
    return;
  }
  navigation.replace('MainApp');
}

/**
 * Reusable guest-guard hook matching web checkCustomerLogin() UX.
 * Blocks protected actions for Guest users and redirects to Login with target route.
 */
export function useAuthGuard() {
  const { isGuest, currentUser, role } = useApp();

  const requireCustomerAuth = (
    navigation,
    { actionLabel = 'melanjutkan fitur ini', redirectTo = 'MainApp', redirectParams } = {}
  ) => {
    if (!isGuest) {
      return true;
    }

    Alert.alert(
      'Masuk Diperlukan 🔒',
      `Silakan login atau daftar terlebih dahulu untuk ${actionLabel}.`,
      [
        { text: 'Nanti', style: 'cancel' },
        {
          text: 'Masuk / Daftar',
          onPress: () => navigation.navigate('Login', { redirectTo, redirectParams }),
        },
      ]
    );
    return false;
  };

  return {
    isGuest,
    currentUser,
    role,
    requireCustomerAuth,
  };
}
