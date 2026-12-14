import { getApp, getApps, initializeApp } from 'firebase/app';

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyBvBs6EbE-pL6JWLR5ci9-xHLdAZdANhag',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'shareaplate-bb59a.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'shareaplate-bb59a',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'shareaplate-bb59a.appspot.com',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '305118445949',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:305118445949:web:fe2866e2894f541b660c14',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-S1CGG7FSE4',
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
