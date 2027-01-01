
```javascript
// নতুন Firebase কনফিগারেশন (sharo-web-app)
const firebaseConfig = {
  apiKey: "AIzaSyCdpwAsz99LEtr72RKJ7VPnnhJl73U78oI",
  authDomain: "sharo-web-app.firebaseapp.com",
  projectId: "sharo-web-app",
  storageBucket: "sharo-web-app.firebasestorage.app",
  messagingSenderId: "189405247444",
  appId: "1:189405247444:web:642d66dab2c5a7f16c0841"
};

// Firebase চালু করা
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// লগইন অবস্থা পর্যবেক্ষণ
auth.onAuthStateChanged((user) => {
    const loginScreen = document.getElementById('login-screen');
    const appContainer = document.getElementById('app-container');
    if (user) {
        loginScreen.classList.add('hidden');
        loginScreen.style.display = 'none';
        appContainer.classList.remove('hidden');
        appContainer.style.display = 'flex';
        loadAllData();
    } else {
        loginScreen.classList.remove('hidden');
        loginScreen.style.display = 'flex';
        appContainer.classList.add('hidden');
        appContainer.style.display = 'none';
    }
});

// লগইন ফাংশন
function login() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const errorEl = document.getElementById('login-error');
    const btn = document.getElementById('login-btn');

    if (!email || !password) {
        errorEl.innerText = "দয়া করে ইমেইল এবং পাসওয়ার্ড দিন।";
        return;
    }

    btn.innerText = "লগইন হচ্ছে...";
    errorEl.innerText = "";

    auth.signInWithEmailAndPassword(email, password)
        .then(() => {
            btn.innerText = "লগইন করুন";
        })
        .catch((error) => {
            btn.innerText = "লগইন করুন";
            errorEl.innerText = "লগইন ব্যর্থ হয়েছে: " + error.message;
        });
}

// লগআউট ফাংশন
function logout() {
    auth.signOut();
}

// ট্যাব পরিবর্তন
function showTab(tabId, btnElement) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    if (btnElement) btnElement.classList.add('active');
}

// সব ডাটা লোড করা
function loadAllData() {
    loadStudents();
    loadFees();
    loadResults();
    loadSettings();
}

// ১. শিক্ষার্থী যুক্ত করা ও তালিকা
function addStudent() {
    const name = document.getElementById('stu-name').value;
    const roll = document.getElementById('stu-roll').value;
    const medium = document.getElementById('stu-medium').value;
    const stuClass = document.getElementById('stu-class').value;
    const group = document.getElementById('stu-group').value;
    const phone = document.getElementById('stu-phone').value;

    if (!name || !roll) return alert("শিক্ষার্থীর নাম ও রোল অবশ্যই দিতে হবে!");

    db.collection('students').add({
        name, roll, medium, stuClass, group, phone,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
        document.getElementById('stu-name').value = '';
        document.getElementById('stu-roll').value = '';
        document.getElementById('stu-phone').value = '';
        alert("শিক্ষার্থী সফলভাবে যুক্ত হয়েছে!");
    });
}

function loadStudents() {
    db.collection('students').orderBy('createdAt', 'desc').onSnapshot(snapshot => {
        const tbody = document.getElementById('student-table-body');
        tbody.innerHTML = '';
        document.getElementById('total-students').innerText = snapshot.size;

        snapshot.forEach(doc => {
            const s = doc.data();
            tbody.innerHTML += `
                <tr>
                    <td>${s.roll}</td>
                    <td>${s.name}</td>
                    <td>${s.medium}</td>
                    <td>${s.stuClass} (${s.group})</td>
                    <td>${s.phone || '-'}</td>
                    <td class="no-print"><button onclick="deleteDoc('students', '${doc.id}')" style="color:red;border:none;background:none;cursor:pointer;">মুছুন</button></td>
                </tr>
            `;
        });
    });
}

// ২. বেতন ও ফি আদায়
function addFee() {
    const stuName = document.getElementById('fee-stu-name').value;
    const stuClass = document.getElementById('fee-class').value;
    const feeType = document.getElementById('fee-type').value;
    const amount = Number(document.getElementById('fee-amount').value);
    const date = new Date().toLocaleDateString('bn-BD');

    if (!stuName || !amount) return alert("শিক্ষার্থীর নাম ও টাকার পরিমাণ দিন!");

    db.collection('fees').add({
        date, stuName, stuClass, feeType, amount,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
        document.getElementById('fee-stu-name').value = '';
        document.getElementById('fee-class').value = '';
        document.getElementById('fee-amount').value = '';
        alert("রিসিট সেভ হয়েছে!");
    });
}

function loadFees() {
    db.collection('fees').orderBy('createdAt', 'desc').onSnapshot(snapshot => {
        const tbody = document.getElementById('fee-table-body');
        tbody.innerHTML = '';
        let total = 0;

        snapshot.forEach(doc => {
            const f = doc.data();
            total += Number(f.amount || 0);
            tbody.innerHTML += `
                <tr>
                    <td>${f.date}</td>
                    <td>${f.stuName}</td>
                    <td>${f.stuClass}</td>
                    <td>${f.feeType}</td>
                    <td>${f.amount} ৳</td>
                    <td class="no-print"><button onclick="deleteDoc('fees', '${doc.id}')" style="color:red;border:none;background:none;cursor:pointer;">মুছুন</button></td>
                </tr>
            `;
        });
        document.getElementById('total-fees').innerText = total + " ৳";
    });
}

// ৩. রেজাল্ট ও মার্কশিট
function addResult() {
    const name = document.getElementById('res-name').value;
    const stuClass = document.getElementById('res-class').value;
    const bangla = Number(document.getElementById('res-bangla').value || 0);
    const english = Number(document.getElementById('res-english').value || 0);
    const math = Number(document.getElementById('res-math').value || 0);

    if (!name) return alert("শিক্ষার্থীর নাম দিন!");

    const total = bangla + english + math;
    const avg = total / 3;
    let grade = 'F';
    if (avg >= 80) grade = 'A+';
    else if (avg >= 70) grade = 'A';
    else if (avg >= 60) grade = 'A-';
    else if (avg >= 50) grade = 'B';
    else if (avg >= 40) grade = 'C';
    else if (avg >= 33) grade = 'D';

    db.collection('results').add({
        name, stuClass, bangla, english, math, total, grade,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
        document.getElementById('res-name').value = '';
        document.getElementById('res-class').value = '';
        document.getElementById('res-bangla').value = '';
        document.getElementById('res-english').value = '';
        document.getElementById('res-math').value = '';
        alert("ফলাফল সেভ হয়েছে!");
    });
}

function loadResults() {
    db.collection('results').orderBy('createdAt', 'desc').onSnapshot(snapshot => {
        const tbody = document.getElementById('result-table-body');
        tbody.innerHTML = '';

        snapshot.forEach(doc => {
            const r = doc.data();
            tbody.innerHTML += `
                <tr>
                    <td>${r.name}</td>
                    <td>${r.stuClass}</td>
                    <td>${r.bangla}</td>
                    <td>${r.english}</td>
                    <td>${r.math}</td>
                    <td><strong>${r.total}</strong></td>
                    <td><strong>${r.grade}</strong></td>
                    <td class="no-print"><button onclick="deleteDoc('results', '${doc.id}')" style="color:red;border:none;background:none;cursor:pointer;">মুছুন</button></td>
                </tr>
            `;
        });
    });
}

// ৪. স্কুল সেটিংস এডিট
function saveSettings() {
    const schoolName = document.getElementById('set-school-name').value;
    const schoolAddress = document.getElementById('set-school-address').value;
    const headmaster = document.getElementById('set-headmaster').value;

    db.collection('settings').doc('schoolInfo').set({
        schoolName, schoolAddress, headmaster
    }, { merge: true }).then(() => {
        alert("প্রতিষ্ঠানের তথ্য সফলভাবে আপডেট হয়েছে!");
    });
}

function loadSettings() {
    db.collection('settings').doc('schoolInfo').onSnapshot(doc => {
        if (doc.exists) {
            const d = doc.data();
            if (d.schoolName) {
                document.getElementById('header-school-name').innerText = d.schoolName;
                document.getElementById('login-school-name').innerText = d.schoolName;
                document.getElementById('set-school-name').value = d.schoolName;
            }
            if (d.schoolAddress) {
                document.getElementById('header-school-address').innerText = d.schoolAddress;
                document.getElementById('set-school-address').value = d.schoolAddress;
            }
            if (d.headmaster) {
                document.getElementById('footer-headmaster').innerText = d.headmaster;
                document.getElementById('set-headmaster').value = d.headmaster;
            }
        }
    });
}

// ডাটা মুছে ফেলার সাধারণ ফাংশন
function deleteDoc(collectionName, id) {
    if (confirm("আপনি কি নিশ্চিতভাবে এটি মুছে ফেলতে চান?")) {
        db.collection(collectionName).doc(id).delete();
    }
}
