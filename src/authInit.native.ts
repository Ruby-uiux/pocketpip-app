// iOS / Android: keep the signed-in user in AsyncStorage so they stay logged in after closing the app.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as firebaseAuth from 'firebase/auth';
import type { Persistence } from 'firebase/auth';
import { app } from './firebase';

// getReactNativePersistence only exists in the React Native build of firebase/auth,
// so the shared type definitions don't list it.
const { getReactNativePersistence } = firebaseAuth as unknown as {
  getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
};

export const auth = firebaseAuth.initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
