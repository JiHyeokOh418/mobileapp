/**
 * 앱 푸시 (expo-notifications + Expo 푸시 서버).
 * - 서버(backapp notification_service)가 새 알림을 이 기기의 Expo 푸시 토큰으로 보낸다.
 * - 원격 푸시는 개발용 빌드(EAS dev build)·배포 앱에서만 된다. (Android Expo Go 는 SDK 53 부터 지원하지 않는다)
 * - 푸시는 알림 목록을 보조하는 기능이라, 토큰 등록·삭제가 실패해도 경고만 남기고 앱 사용을 막지 않는다.
 */
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
// AndroidImportance 는 eslint(import/namespace)가 Notifications.* 로 찾지 못해 따로 가져온다
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { notificationApi } from '@/apis/notification.api';

// 앱을 보고 있을 때 온 푸시도 배너로 보여 준다
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** 이번 실행에서 서버에 등록한 토큰 (로그아웃할 때 지운다) */
let registeredToken: string | null = null;

/** 알림 권한 요청 → Expo 푸시 토큰 받기 → 서버 등록 (권한을 거절하면 등록하지 않는다) */
export async function registerPushToken() {
  try {
    // Android 13+ 는 알림 채널이 있어야 권한 팝업이 뜬다
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: '기본 알림',
        importance: AndroidImportance.MAX,
      });
    }
    const { granted } = await Notifications.requestPermissionsAsync();
    if (!granted) return;

    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    await notificationApi.registerPushToken(token);
    registeredToken = token;
  } catch (error) {
    console.warn('[push] register failed', error);
  }
}

/** 로그아웃: 이 기기 토큰을 서버에서 지운다 (로그아웃한 계정의 알림이 오지 않게) */
export async function unregisterPushToken() {
  if (!registeredToken) return;
  try {
    await notificationApi.deletePushToken(registeredToken);
    registeredToken = null;
  } catch (error) {
    console.warn('[push] unregister failed', error);
  }
}
