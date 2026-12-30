import { initializeApp } from "https://gstatic.com";
import { getAuth, signInWithEmailAndPassword, updatePassword, signOut } from "https://gstatic.com";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, getDocs, deleteDoc, updateDoc } from "https://gstatic.com";

// আপনার Firebase Project Config
const firebaseConfig = {
  apiKey: "AIzaSyDVJU-VWZc3Mj6Qg8-H1qcYk6u_OtpURrg",
  authDomain: "school-7f27b.firebaseapp.com",
  projectId: "school-7f27b",
  storageBucket: "school-7f27b.firebasestorage.app",
  messagingSenderId: "224046268407",
  appId: "1:224046268407:web:b3b392361fd83001fbb8f2",
  measurementId: "G-2E94BTV0PR"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let currentSchoolId = "";
let currentRole = "admin";
let schoolProfile = {
  nameBn: "শ্যারস এডুকেশন সেন্টার এন্ড হাই স্কুল",
  nameEn: "Sharos Education Centre And High School",
  address: "ঠিকানা সেট করা হয়নি",
  eiin: "---",
  phone: "---",
  estd: ""
};

let studentsList = [];
let teachersList = [];
let feesList = [];
let noticesList = [];

// ==========================================
// 1. লগইন ও রোল পরিবর্তন ফাংশন
// ==========================================
window.setLoginRole = (role) => {
  currentRole = role;
  ['admin', 'teacher', 'student'].forEach(r => {
    const tab = document.getElementById(`tab-${r}`);
    if (tab) {
      tab.className = r === role
        ? "py-2 rounded-md bg-blue-600 text-white transition"
        : "py-2 rounded-md text-gray-600 hover:bg-gray-200 transition";
    }
  });

  if (role === 'admin') {
    document.getElementById('admin-login-form').classList.remove('hidden');
    document.getElementById('portal-login-form').classList.add('hidden');
  } else {
    document.getElementById('admin-login-form').classList.add('hidden');
    document.getElementById('portal-login-form').classList.remove('hidden');
    document.getElementById('portal-id-label').innerText =
      role === 'teacher' ? "শিক্ষকের মোবাইল নম্বর" : "শিক্ষার্থীর রোল নম্বর";
  }
};

// অ্যাডমিন লগইন
window.handleAdminLogin = async (e) => {
  e.preventDefault();
  const sId = document.getElementById('admin-school-id').value.trim().toLowerCase();
  const email = document.getElementById('admin-email').value.trim();
  const pass = document.getElementById('admin-password').value;
  const errEl = document.getElementById('login-error');
  errEl.classList.add('hidden');

  try {
    const userCred = await signInWithEmailAndPassword(auth, email, pass);
    const userRef = doc(db, "users", userCred.user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, { schoolId: sId, role: 'admin', email });
    } else if (userSnap.data().schoolId !== sId) {
      await signOut(auth);
      throw new Error("এই ইমেইলটি উক্ত স্কুল কোডের জন্য অনুমোদিত নয়!");
    }

    currentSchoolId = sId;
    currentRole = 'admin';
    await initDashboard();
  } catch (err) {
    errEl.innerText = "লগইন ব্যর্থ হয়েছে: " + err.message;
    errEl.classList.remove('hidden');
  }
};

// শিক্ষক ও শিক্ষার্থী পোর্টাল লগইন
window.handlePortalLogin = async (e) => {
  e.preventDefault();
  const sId = document.getElementById('portal-school-id').value.trim().toLowerCase();
  const userId = document.getElementById('portal-user-id').value.trim();
  const pass = document.getElementById('portal-password').value;
  const errEl = document.getElementById('login-error');
  errEl.classList.add('hidden');

  try {
    const colName = currentRole === 'teacher' ? 'teachers' : 'students';
    const snap = await getDocs(collection(db, `schools/${sId}/${colName}`));
    let foundUser = null;

    snap.forEach(docItem => {
      const data = docItem.data();
      const idMatch = currentRole === 'teacher' ? data.phone === userId : data.roll === userId;
      if (idMatch && data.password === pass) {
        foundUser = { id: docItem.id, ...data };
      }
    });

    if (!foundUser) {
      throw new Error("ভুল স্কুল কোড, আইডি অথবা পাসওয়ার্ড!");
    }

    currentSchoolId = sId;
    await initDashboard();
  } catch (err) {
    errEl.innerText = err.message;
    errEl.classList.remove('hidden');
  }
};

// লগআউট
window.logout = async () => {
  try {
    await signOut(auth);
  } catch (_) {}
  location.reload();
};

// ==========================================
// 2. ড্যাশবোর্ড ইনিশিয়ালাইজেশন ও নেভিগেশন
// ==========================================
async function initDashboard() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app-container').classList.remove('hidden');
  document.getElementById('user-badge').innerText = currentRole.toUpperCase();

  if (currentRole === 'student') {
    document.querySelectorAll('.admin-only, .admin-teacher-only').forEach(el => el.classList.add('hidden'));
  } else if (currentRole === 'teacher') {
    document.querySelectorAll('.admin-only').forEach(el => el.classList.add('hidden'));
  }

  updateClassOptions();
  await loadAllData();
}

window.showSection = (secId, btn) => {
  document.querySelectorAll('.app-section').forEach(sec => sec.classList.add('hidden'));
  const target = document.getElementById(`sec-${secId}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('bg-blue-600', 'font-medium'));
  if (btn) btn.classList.add('bg-blue-600', 'font-medium');
};

async function loadAllData() {
  const profileSnap = await getDoc(doc(db, `schools/${currentSchoolId}/settings/profile`));
  if (profileSnap.exists()) {
    schoolProfile = { ...schoolProfile, ...profileSnap.data() };
  }
  applySchoolProfile();

  const stuSnap = await getDocs(collection(db, `schools/${currentSchoolId}/students`));
  studentsList = stuSnap.docs.map(d => ({ id: d.id, ...d.data() }));

  const noticeSnap = await getDocs(collection(db, `schools/${currentSchoolId}/notices`));
  noticesList = noticeSnap.docs.map(d => ({ id: d.id, ...d.data() }));

  document.getElementById('stat-students').innerText = studentsList.length;
  document.getElementById('stat-notices').innerText = noticesList.length;

  renderStudentsTable();
  populateCardStudentSelect();
  renderDashboardNotices();
}

function applySchoolProfile() {
  ['sidebar-school-bn', 'header-school-bn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerText = schoolProfile.nameBn;
  });

  document.querySelectorAll('.rec-school-bn').forEach(el => el.innerText = schoolProfile.nameBn);
  document.querySelectorAll('.rec-school-en').forEach(el => el.innerText = schoolProfile.nameEn);
  document.querySelectorAll('.rec-school-addr').forEach(el => el.innerText = schoolProfile.address);

  if (document.getElementById('header-school-en')) document.getElementById('header-school-en').innerText = schoolProfile.nameEn;
  if (document.getElementById('header-address')) document.getElementById('header-address').innerText = schoolProfile.address;
  if (document.getElementById('header-eiin')) document.getElementById('header-eiin').innerText = schoolProfile.eiin;
  if (document.getElementById('header-phone')) document.getElementById('header-phone').innerText = schoolProfile.phone;

  if (document.getElementById('set-name-bn')) {
    document.getElementById('set-name-bn').value = schoolProfile.nameBn;
    document.getElementById('set-name-en').value = schoolProfile.nameEn;
    document.getElementById('set-address').value = schoolProfile.address;
    document.getElementById('set-eiin').value = schoolProfile.eiin;
    document.getElementById('set-phone').value = schoolProfile.phone;
    document.getElementById('set-estd').value = schoolProfile.estd;
  }
}

// ==========================================
// 3. শিক্ষার্থী ব্যবস্থাপনা (Student CRUD)
// ==========================================
window.updateClassOptions = () => {
  const medium = document.getElementById('stu-medium')?.value || 'Bangla';
  const classSelect = document.getElementById('stu-class');
  if (!classSelect) return;

  const classes = medium === 'Bangla'
    ? ['প্লে', 'নার্সারি', '১ম শ্রেণি', '২য় শ্রেণি', '৩য় শ্রেণি', '৪র্থ শ্রেণি', '৫ম শ্রেণি', '৬ষ্ঠ শ্রেণি', '৭ম শ্রেণি', '৮ম শ্রেণি', '৯ম শ্রেণি', '১০ম শ্রেণি']
    : ['Play', 'Nursery', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'];

  classSelect.innerHTML = classes.map(c => `<option value="${c}">${c}</option>`).join('');
};

window.saveStudent = async (e) => {
  e.preventDefault();
  const docId = document.getElementById('edit-student-doc-id').value;
  const studentData = {
    name: document.getElementById('stu-name').value.trim(),
    medium: document.getElementById('stu-medium').value,
    className: document.getElementById('stu-class').value,
    roll: document.getElementById('stu-roll').value.trim(),
    father: document.getElementById('stu-father').value.trim(),
    phone: document.getElementById('stu-phone').value.trim(),
    password: document.getElementById('stu-pass').value.trim()
  };

  try {
    if (docId) {
      await updateDoc(doc(db, `schools/${currentSchoolId}/students`, docId), studentData);
    } else {
      await addDoc(collection(db, `schools/${currentSchoolId}/students`), studentData);
    }
    alert("শিক্ষার্থীর তথ্য সফলভাবে সংরক্ষিত হয়েছে!");
    resetStudentForm();
    await loadAllData();
  } catch (err) {
    alert("ত্রুটি: " + err.message);
  }
};

window.resetStudentForm = () => {
  document.getElementById('student-form').reset();
  document.getElementById('edit-student-doc-id').value = "";
  updateClassOptions();
};

window.renderStudentsTable = () => {
  const tbody = document.getElementById('students-table-body');
  if (!tbody) return;

  const query = (document.getElementById('search-student')?.value || "").toLowerCase();


