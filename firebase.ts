import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  Auth,
  // @ts-ignore
  getReactNativePersistence
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  CollectionReference,
  DocumentData,
  Firestore
} from "firebase/firestore";
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyA4tCHwAyUEfD261Rf5GNVaGQYCsMtV9Kw",
  authDomain: "chatgoapp.firebaseapp.com",
  projectId: "chatgoapp",
  storageBucket: "chatgoapp.firebasestorage.app",
  messagingSenderId: "829528642890",
  appId: "1:829528642890:web:6ab8b6981227f050a45db3",
  measurementId: "G-KTHGSPKQMS"
};

const app = initializeApp(firebaseConfig);

// @ts-ignore
const auth: Auth = initializeAuth(app, {
  // @ts-ignore
  persistence: getReactNativePersistence(AsyncStorage)
});

const db: Firestore = getFirestore(app);

export const messagesCollection = collection(db, "messages") as CollectionReference<DocumentData>;

export {
  auth,
  db,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
};