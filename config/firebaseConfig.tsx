// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDJyNbgUjMmjumjYewK-k_GjnI0uKaVHjk",
  authDomain: "caza-insecto.firebaseapp.com",
  projectId: "caza-insecto",
  storageBucket: "caza-insecto.firebasestorage.app",
  messagingSenderId: "640881832548",
  appId: "1:640881832548:web:b052400bc8793ba9dd6571"
};

// Initialize Firebase
const cazaInsectos = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = initializeAuth(cazaInsectos, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

// Initialize Firebase Firestore
export const db = getFirestore(cazaInsectos);

// Initialize Firebase Storage
export const storage = getStorage(cazaInsectos);