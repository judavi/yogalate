import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

export async function hapticImpact(style: ImpactStyle = ImpactStyle.Light): Promise<void> {
  try {
    await Haptics.impact({ style });
  } catch {
    // Haptics are unavailable in some browsers and test environments.
  }
}

export async function hapticNotification(type: NotificationType): Promise<void> {
  try {
    await Haptics.notification({ type });
  } catch {
    // Ignore unsupported environments.
  }
}
