// Web: Firebase keeps the signed-in user in the browser's IndexedDB by default.
import { getAuth } from 'firebase/auth';
import { app } from './firebase';

export const auth = getAuth(app);
