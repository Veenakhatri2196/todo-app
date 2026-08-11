import { initializeApp } from "firebase/app";

import { getAuth } from "firebase/auth";

import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyArpk9D7SO6D7eoiuhiDjeoTlSH4JGPYMs",
  authDomain: "to-do-app-684c0.firebaseapp.com",
  projectId: "to-do-app-684c0",
  storageBucket: "to-do-app-684c0.firebasestorage.app",
  messagingSenderId: "992414698760",
  appId: "1:992414698760:web:c6395b4140e5d2b03470bd",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);

export default app;