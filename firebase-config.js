import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getFirestore, collection, getDocs, addDoc, updateDoc, deleteDoc, doc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-analytics.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCdah1Xe-wx7mFtqJ624pBZLqSzF2DJ5Ao",
  authDomain: "afya-hms-db823.firebaseapp.com",
  projectId: "afya-hms-db823",
  storageBucket: "afya-hms-db823.firebasestorage.app",
  messagingSenderId: "59470872693",
  appId: "1:59470872693:web:d5fb3a86ceda0276f8383c",
  measurementId: "G-6GTXT4MM38"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const analytics = getAnalytics(app);
const auth = getAuth(app);

export { db, auth, collection, getDocs, addDoc, updateDoc, deleteDoc, doc, setDoc, onSnapshot, signInWithEmailAndPassword, onAuthStateChanged, signOut };
