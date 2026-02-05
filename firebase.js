// firebase.js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database'; // Realtime Database (optional)

const firebaseConfig = {
  apiKey: 'AIzaSyAGbjQLv-7jFsawp9vM3GDu2gvTaXoF9Mo',
  authDomain: 'fairdispatch.firebaseapp.com',
  databaseURL:
    'https://fairdispatch-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'fairdispatch',
  storageBucket: 'fairdispatch.firebasestorage.app',
  messagingSenderId: '170891334109',
  appId: '1:170891334109:web:9ffb5cbb452e48a93aa634',
  measurementId: 'G-E0SB7XP6Q8',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firestore and Realtime Database exports
export const db = getFirestore(app);       // Cloud Firestore
export const rtdb = getDatabase(app);      // Realtime Database (if you use it)

export default app;
