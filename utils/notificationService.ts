import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { Announcement } from './announcementStorage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function prepareNotification(): Promise<void> {
  if (!Device.isDevice) {
    throw new Error('Notifikasi perlu diuji melalui perangkat fisik.');
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('onboarding', {
      name: 'Notifikasi ONBOARDING',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      sound: 'default',
    });
  }

  let permission = await Notifications.getPermissionsAsync();

  if (!permission.granted) {
    permission = await Notifications.requestPermissionsAsync();
  }

  if (!permission.granted) {
    throw new Error('Izin notifikasi belum diberikan.');
  }
}

export async function sendAnnouncementNotification(
  announcement: Announcement
): Promise<void> {
  await prepareNotification();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: announcement.title,
      body: announcement.message,
      sound: 'default',
      ...(Platform.OS === 'android' ? { channelId: 'onboarding' } : {}),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 2,
    },
  });
}

export async function sendTestNotification(): Promise<void> {
  await prepareNotification();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'ONBOARDING',
      body: 'Notifikasi berhasil diterima. Semangat melanjutkan onboarding-mu!',
      sound: 'default',
      ...(Platform.OS === 'android' ? { channelId: 'onboarding' } : {}),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 2,
    },
  });
}

export async function sendTaskCompletionNotification(
  taskTitle: string
): Promise<void> {
  await prepareNotification();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Checklist Berhasil!',
      body: `Kamu telah menyelesaikan: ${taskTitle}`,
      sound: 'default',
      ...(Platform.OS === 'android' ? { channelId: 'onboarding' } : {}),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 2,
    },
  });
}
