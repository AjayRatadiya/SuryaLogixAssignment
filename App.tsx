import {useEffect} from 'react';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {NavigationContainer} from '@react-navigation/native';

import messaging from '@react-native-firebase/messaging';

import BottomTabs from './src/navigation/BottomTabs';
import {
  requestUserPermission,
  getFCMToken,
} from './src/services/firebase';
import {displayNotification} from './src/services/notificationService';

export default function App() {
  useEffect(() => {
    const initializeNotifications = async () => {
      try {
        
        await requestUserPermission();

        // Get and print FCM token
        const token = await getFCMToken();
        console.log('==============================');
        console.log('FCM TOKEN:');
        console.log(token);
        console.log('==============================');
      } catch (error) {
        console.log('Notification initialization error:', error);
      }
    };

    initializeNotifications();

    
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('Foreground Message:', remoteMessage);

      await displayNotification(
        remoteMessage.notification?.title || 'Notification',
        remoteMessage.notification?.body || '',
      );
    });

    return unsubscribe;
  }, []);

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <SafeAreaProvider>
        <NavigationContainer>
          <BottomTabs />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}