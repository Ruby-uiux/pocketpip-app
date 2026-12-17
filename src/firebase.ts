import { initializeApp } from "firebase/app";
import {
  initializeFirestore,
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey: "AIzaSyBQG9T8TQs5ioj46ZLQ0BxqJpfPRAY0lvQ",
  authDomain: "pocket-pip.firebaseapp.com",
  projectId: "pocket-pip",
  storageBucket: "pocket-pip.firebasestorage.app",
  messagingSenderId: "354911468589",
  appId: "1:354911468589:web:2fc0344c373a264b1c0ca4",
};

export const app = initializeApp(firebaseConfig);

// React Native дээр real-time холболт найдвартай ажиллахын тулд long polling
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});

// Апп нээгдэх бүрт Firebase-д бичлэг нэмнэ
addDoc(collection(db, "appOpens"), {
  openedAt: serverTimestamp(),
  platform: Platform.OS,
})
  .then(() => console.log("✅ Firebase-д бичлэг нэмэгдлээ"))
  .catch(e => console.log("❌ Firebase-д бичиж чадсангүй:", e.message));