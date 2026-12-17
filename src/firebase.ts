import { initializeApp } from "firebase/app";
import {
  initializeFirestore,
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey: "AIzaSyBkOV3e09q5uLtlqkRB264z3SWnDTxFNvQ",
  authDomain: "pocketpip-eacaf.firebaseapp.com",
  projectId: "pocketpip-eacaf",
  storageBucket: "pocketpip-eacaf.firebasestorage.app",
  messagingSenderId: "925851150854",
  appId: "1:925851150854:web:72be4a8c8b4ec41cbd7187",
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