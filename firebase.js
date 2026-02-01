console.log("Firebase file loaded")
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAQD_b6rxNOpOQF6FZ9FcSYlOh6Ufo7AQ0",
  authDomain: "tod-attendance-84c67.firebaseapp.com",
  projectId: "tod-attendance-84c67",
  storageBucket: "tod-attendance-84c67.firebasestorage.app",
  messagingSenderId: "57909425262",
  appId: "1:57909425262:web:afaf93168d07a6927b227f"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

