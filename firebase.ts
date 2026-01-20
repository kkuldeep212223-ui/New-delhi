
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDTsHyXjYsF5sU4SsXVnct2HqgxpiGSgHk",
  authDomain: "new-delhi-53e11.firebaseapp.com",
  projectId: "new-delhi-53e11",
  storageBucket: "new-delhi-53e11.firebasestorage.app",
  messagingSenderId: "372178941194",
  appId: "1:372178941194:web:dc13465878ce82f19bb6f3"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
