import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyApkZQwXwJf43mWcbqRB8dcp9OeRvVGhQs",
    authDomain: "fir-spinning-sagan.firebaseapp.com",
    projectId: "firebase-spinning-sagan",
    storageBucket: "firebase-spinning-sagan.firebasestorage.app",
    messagingSenderId: "672001515710",
    appId: "1:672001515710:web:30102c0704fb6a5a247eef",
    measurementId: "G-05LZRVJGK1"
};

// Initialize Firebase
let app;
let auth;
let db;
let provider;

const isConfigured = firebaseConfig.apiKey !== "YOUR_API_KEY";

if (isConfigured) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    provider = new GoogleAuthProvider();
}

export { auth, db, provider, isConfigured, signInWithPopup, signOut, onAuthStateChanged, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp };
