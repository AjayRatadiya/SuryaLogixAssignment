import messaging from '@react-native-firebase/messaging';
import {PermissionsAndroid, Platform} from 'react-native';

export async function requestUserPermission() {
  try {
    console.log('Checking notification permission...');

    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );

      console.log('Android Permission:', granted);

      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        console.log('Notification permission denied');
        return false;
      }
    }

    const authStatus = await messaging().requestPermission();

    console.log('Firebase Auth Status:', authStatus);

    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    return enabled;
  } catch (e) {
    console.log('Permission Error:', e);
    return false;
  }
}

export async function getFCMToken() {
  try {
    console.log('Getting FCM Token...');

    const token = await messaging().getToken();

    console.log('FCM Token:', token);

    return token;
  } catch (e) {
    console.log('FCM Token Error:', e);
    return null;
  }
}