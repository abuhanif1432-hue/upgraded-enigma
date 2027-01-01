// Firebase SDK Imports (Modular v10)
import { initializeApp } from "https://gstatic.com";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://gstatic.com";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, serverTimestamp } from "https://gstatic.com";

// নতুন Firebase কনফিগারেশন (sharo-web-app)
const firebaseConfig = {
  apiKey: "AIzaSyCdpwAsz99LEtr72RKJ7VPnnhJl73U78oI",
  authDomain: "https://firebaseapp.com",
  projectId: "sharo-web-app",
  storageBucket: "sharo-web-app.firebasestorage.app",
  messagingSenderId: "189405247444",
  appId: "1:189405247444:web:642d66dab2c5a7f16c0841"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// DOM Elements
const loginForm = document.getElementById('login-form');
const adminSection = document.getElementById('admin-section');
const loginSection = document.getElementById('login-section');
const logoutBtn = document.getElementById('logout-btn');
const noticeForm = document.getElementById('notice-form');
const noticeList = document.getElementById('notice-list');
const adminNoticeList = document.getElementById('admin-notice-list');

// Authentication State Observer
onAuthStateChanged(auth, (user) => {
  if (user) {
    if (loginSection) loginSection.style.display = 'none';
    if (adminSection) adminSection.style.display = 'block';
    loadAdminNotices();
  } else {
    if (loginSection) loginSection.style.display = 'block';
    if (adminSection) adminSection.style.display = 'none';
  }
});

// Admin Login
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('admin-email').value;
    const password = document.getElementById('admin-password').value;
    try {
      await signInWithEmailAndPassword(auth, email, password);
      loginForm.reset();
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

// Add New Notice
if (noticeForm) {
  noticeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('notice-title').value;
    const content = document.getElementById('notice-content').value;
    const date = new Date().toLocaleDateString('bn-BD');

    try {
      await addDoc(collection(db, "notices"), {
        title: title,
        content: content,
        date: date,
        createdAt: serverTimestamp()
      });
      noticeForm.reset();
      alert("নোটিশ সফলভাবে প্রকাশিত হয়েছে!");
      loadNotices();
      loadAdminNotices();
    } catch (error) {
      alert("নোটিশ যোগ করতে সমস্যা হয়েছে: " + error.message);
    }
  });
}

// Load Notices for Public View
async function loadNotices() {
  if (!noticeList) return;
  noticeList.innerHTML = '<p>নোটিশ লোড হচ্ছে...</p>';
  try {
    const q = query(collection(db, "notices"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    noticeList.innerHTML = '';

    if (querySnapshot.empty) {
      noticeList.innerHTML = '<p>বর্তমানে কোনো নোটিশ নেই।</p>';
      return;
    }

    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const item = document.createElement('div');
      item.className = 'notice-card';
      item.innerHTML = `
        <h3>${data.title}</h3>
        <small>প্রকাশের তারিখ: ${data.date || ''}</small>
        <p>${data.content}</p>
      `;
      noticeList.appendChild(item);
    });
  } catch (error) {
    noticeList.innerHTML = '<p>নোটিশ লোড করতে সমস্যা হয়েছে।</p>';
    console.error(error);
  }
}

// Load Notices for Admin Panel (with Delete option)
async function loadAdminNotices() {
  if (!adminNoticeList) return;
  adminNoticeList.innerHTML = '<p>লোড হচ্ছে...</p>';
  try {
    const q = query(collection(db, "notices"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    adminNoticeList.innerHTML = '';

    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const item = document.createElement('div');
      item.className = 'admin-notice-item';
      item.innerHTML = `
        <div>
          <strong>${data.title}</strong> <small>(${data.date || ''})</small>
        </div>
        <button class="delete-btn" data-id="${docSnap.id}">মুছুন</button>
      `;
      adminNoticeList.appendChild(item);
    });

    // Attach Delete Events
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = e.target.getAttribute('data-id');
        if (confirm("আপনি কি নিশ্চিতভাবে এই নোটিশটি মুছে ফেলতে চান?")) {
          await deleteDoc(doc(db, "notices", id));
          loadNotices();
          loadAdminNotices();
        }
      });
    });
  } catch (error) {
    console.error(error);
  }
}

// Initial Load
document.addEventListener('DOMContentLoaded', loadNotices);
