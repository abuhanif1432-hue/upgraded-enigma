
// Firebase SDK Imports (সঠিক লিংক)
import { initializeApp } from "https://gstatic.com";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://gstatic.com";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, serverTimestamp } from "https://gstatic.com";

// নতুন Firebase কনফিগারেশন (sharo-web-app)
const firebaseConfig = {
  apiKey: "AIzaSyCdpwAsz99LEtr72RKJ7VPnnhJl73U78oI",
  authDomain: "sharo-web-app.firebaseapp.com",
  projectId: "sharo-web-app",
  storageBucket: "sharo-web-app.firebasestorage.app",
  messagingSenderId: "189405247444",
  appId: "1:189405247444:web:642d66dab2c5a7f16c0841"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// DOM Elements (আপনার index.html এর আইডি অনুযায়ী)
const loginForm = document.getElementById('login-form') || document.querySelector('form');
const adminSection = document.getElementById('admin-section') || document.getElementById('dashboard');
const loginSection = document.getElementById('login-section') || document.getElementById('login-box');
const logoutBtn = document.getElementById('logout-btn');

// Authentication State Observer
onAuthStateChanged(auth, (user) => {
  if (user) {
    if (loginSection) loginSection.style.display = 'none';
    if (adminSection) adminSection.style.display = 'block';
  } else {
    if (loginSection) loginSection.style.display = 'block';
    if (adminSection) adminSection.style.display = 'none';
  }
});

// Admin Login
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('admin-email') || document.querySelector('input[type="email"]');
    const passInput = document.getElementById('admin-password') || document.querySelector('input[type="password"]');
    
    const email = emailInput ? emailInput.value : '';
    const password = passInput ? passInput.value : '';

    try {
      await signInWithEmailAndPassword(auth, email, password);
      alert("সফলভাবে লগইন হয়েছে!");
    } catch (error) {
      alert("লগইন ব্যর্থ হয়েছে: " + error.message);
    }
  });
}

// Admin Logout
if (logoutBtn) {
  logoutBtn.addEventListener('click', async () => {
    try {
      await signOut(auth);
    } catch (error) {
      alert("লগআউট সমস্যা: " + error.message);
    }
  });
}
