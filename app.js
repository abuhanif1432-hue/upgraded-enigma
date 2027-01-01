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

function setText(elementId, text) {
    document.getElementById(elementId).textContent = text;
}

function createCell(text, strong = false) {
    const cell = document.createElement('td');
    const content = strong ? document.createElement('strong') : cell;
    content.textContent = text;
    if (strong) cell.appendChild(content);
    return cell;
}

function createDeleteButton(collectionName, id) {
    const cell = document.createElement('td');
    cell.className = 'no-print';

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'মুছুন';
    button.style.color = 'red';
    button.style.border = 'none';
    button.style.background = 'none';
    button.style.cursor = 'pointer';
    button.addEventListener('click', () => deleteDoc(collectionName, id));
    cell.appendChild(button);
    return cell;
}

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
    auth.signOut().catch((error) => {
        alert("লগআউট করা যায়নি: " + error.message);
    });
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
    const name = document.getElementById('stu-name').value.trim();
    const roll = document.getElementById('stu-roll').value.trim();
    const medium = document.getElementById('stu-medium').value;
    const stuClass = document.getElementById('stu-class').value;
    const group = document.getElementById('stu-group').value;
    const phone = document.getElementById('stu-phone').value.trim();

    if (!name || !roll) return alert("শিক্ষার্থীর নাম ও রোল অবশ্যই দিতে হবে!");

    db.collection('students').add({
        name, roll, medium, stuClass, group, phone,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
        document.getElementById('stu-name').value = '';
        document.getElementById('stu-roll').value = '';
        document.getElementById('stu-phone').value = '';
        alert("শিক্ষার্থী সফলভাবে যুক্ত হয়েছে!");
    }).catch((error) => {
        alert("শিক্ষার্থী সংরক্ষণ করা যায়নি: " + error.message);
    });
}

function loadStudents() {
    db.collection('students').orderBy('createdAt', 'desc').onSnapshot(
        snapshot => {
            const tbody = document.getElementById('student-table-body');
            tbody.replaceChildren();
            setText('total-students', snapshot.size);

            snapshot.forEach(doc => {
                const s = doc.data();
                const row = document.createElement('tr');
                row.append(
                    createCell(s.roll),
                    createCell(s.name),
                    createCell(s.medium),
                    createCell(`${s.stuClass || ''} (${s.group || ''})`),
                    createCell(s.phone || '-'),
                    createDeleteButton('students', doc.id)
                );
                tbody.appendChild(row);
            });
        },
        error => alert("শিক্ষার্থীর তালিকা লোড করা যায়নি: " + error.message)
    );
}

// ২. বেতন ও ফি আদায়
function addFee() {
    const stuName = document.getElementById('fee-stu-name').value.trim();
    const stuClass = document.getElementById('fee-class').value.trim();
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
    }).catch((error) => {
        alert("রিসিট সংরক্ষণ করা যায়নি: " + error.message);
    });
}

function loadFees() {
    db.collection('fees').orderBy('createdAt', 'desc').onSnapshot(
        snapshot => {
            const tbody = document.getElementById('fee-table-body');
            tbody.replaceChildren();
            let total = 0;

            snapshot.forEach(doc => {
                const f = doc.data();
                const amount = Number(f.amount || 0);
                total += amount;
                const row = document.createElement('tr');
                row.append(
                    createCell(f.date),
                    createCell(f.stuName),
                    createCell(f.stuClass),
                    createCell(f.feeType),
                    createCell(amount + " ৳"),
                    createDeleteButton('fees', doc.id)
                );
                tbody.appendChild(row);
            });
            setText('total-fees', total + " ৳");
        },
        error => alert("ফি তালিকা লোড করা যায়নি: " + error.message)
    );
}

// ৩. রেজাল্ট ও মার্কশিট
function addResult() {
    const name = document.getElementById('res-name').value.trim();
    const stuClass = document.getElementById('res-class').value.trim();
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
    }).catch((error) => {
        alert("ফলাফল সংরক্ষণ করা যায়নি: " + error.message);
    });
}

function loadResults() {
    db.collection('results').orderBy('createdAt', 'desc').onSnapshot(
        snapshot => {
            const tbody = document.getElementById('result-table-body');
            tbody.replaceChildren();

            snapshot.forEach(doc => {
                const r = doc.data();
                const row = document.createElement('tr');
                row.append(
                    createCell(r.name),
                    createCell(r.stuClass),
                    createCell(r.bangla),
                    createCell(r.english),
                    createCell(r.math),
                    createCell(r.total, true),
                    createCell(r.grade, true),
                    createDeleteButton('results', doc.id)
                );
                tbody.appendChild(row);
            });
        },
        error => alert("ফলাফলের তালিকা লোড করা যায়নি: " + error.message)
    );
}

// ৪. স্কুল সেটিংস এডিট
function saveSettings() {
    const schoolName = document.getElementById('set-school-name').value.trim();
    const schoolAddress = document.getElementById('set-school-address').value.trim();
    const headmaster = document.getElementById('set-headmaster').value.trim();

    db.collection('settings').doc('schoolInfo').set({
        schoolName, schoolAddress, headmaster
    }, { merge: true }).then(() => {
        alert("প্রতিষ্ঠানের তথ্য সফলভাবে আপডেট হয়েছে!");
    }).catch((error) => {
        alert("প্রতিষ্ঠানের তথ্য আপডেট করা যায়নি: " + error.message);
    });
}

function loadSettings() {
    db.collection('settings').doc('schoolInfo').onSnapshot(
        doc => {
            if (doc.exists) {
                const d = doc.data();
                if (d.schoolName) {
                    setText('header-school-name', d.schoolName);
                    setText('login-school-name', d.schoolName);
                    setText('sidebar-school-name', d.schoolName);
                    document.getElementById('set-school-name').value = d.schoolName;
                }
                if (d.schoolAddress) {
                    setText('header-school-address', d.schoolAddress);
                    document.getElementById('set-school-address').value = d.schoolAddress;
                }
                if (d.headmaster) {
                    setText('footer-headmaster', d.headmaster);
                    document.getElementById('set-headmaster').value = d.headmaster;
                }
            }
        },
        error => alert("স্কুলের তথ্য লোড করা যায়নি: " + error.message)
    );
}

// ডাটা মুছে ফেলার সাধারণ ফাংশন
function deleteDoc(collectionName, id) {
    if (confirm("আপনি কি নিশ্চিতভাবে এটি মুছে ফেলতে চান?")) {
        db.collection(collectionName).doc(id).delete()
            .catch((error) => alert("ডেটা মুছে ফেলা যায়নি: " + error.message));
    }
}
