let Haptics = null;
try {
  Haptics = require('expo-haptics');
} catch {
  Haptics = null;
}

/**
 * Triggers light tactile feedback on button press (safe no-op if unavailable).
 */
export async function triggerTapFeedback() {
  try {
    if (Haptics?.impactAsync) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // Ignore on unsupported devices/web
  }
}

/**
 * Triggers success notification feedback on payment or order completion.
 */
export async function triggerSuccessFeedback() {
  try {
    if (Haptics?.notificationAsync) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  } catch {
    // Ignore on unsupported devices/web
  }
}
