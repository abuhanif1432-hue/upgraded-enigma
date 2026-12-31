```javascript
const firebaseConfig = {
    apiKey: "AIzaSyDVJU-VWZc3Mj6Qg8-H1qcYk6u_OtpURrg",
    authDomain: "school-7f27b.firebaseapp.com",
    projectId: "school-7f27b",
    storageBucket: "school-7f27b.firebasestorage.app",
    messagingSenderId: "224046268407",
    appId: "1:224046268407:web:b3b392361fd83001fbb8f2",
    measurementId: "G-2E94BTV0PR"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

let students = [];
let fees = [];
let results = [];

auth.onAuthStateChanged((user) => {
    if (user) {
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('app-container').classList.remove('hidden');
        loadAllData();
    } else {
        document.getElementById('app-container').classList.add('hidden');
        document.getElementById('login-screen').classList.remove('hidden');
    }
});

function login() {
    const email = document.getElementById('email').value.trim();
    const pass = document.getElementById('password').value;
    const errorEl = document.getElementById('login-error');
    const btn = document.getElementById('login-btn');

    if (!email || !pass) {
        errorEl.innerText = "অনুগ্রহ করে ইমেইল এবং পাসওয়ার্ড দিন!";
        return;
    }

    btn.innerText = "লগইন হচ্ছে...";
    errorEl.innerText = "";

    auth.signInWithEmailAndPassword(email, pass)
        .then(() => {
            btn.innerText = "লগইন করুন";
        })
        .catch((error) => {
            btn.innerText = "লগইন করুন";
            errorEl.innerText = "লগইন ব্যর্থ হয়েছে! (" + error.message + ")";
        });
}

function logout() {
    if (confirm("আপনি কি লগআউট করতে চান?")) {
        auth.signOut();
    }
}

function showTab(tabId, btnElement) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabId).classList.add('active');
    if (btnElement) btnElement.classList.add('active');
}

function loadAllData() {
    db.collection('settings').doc('school_info').onSnapshot((doc) => {
        if (doc.exists) {
            const data = doc.data();
            document.getElementById('login-school-name').innerText = data.name;
            document.getElementById('header-school-name').innerText = data.name;
            document.getElementById('header-school-address').innerText = data.address;
            document.getElementById('footer-headmaster').innerText = data.headmaster;

            document.getElementById('edit-school-name').value = data.name;
            document.getElementById('edit-school-address').value = data.address;
            document.getElementById('edit-headmaster').value = data.headmaster;
        }
    });

    db.collection('students').orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
        students = [];
        snapshot.forEach((doc) => {
            students.push({ id: doc.id, ...doc.data() });
        });
        renderStudents();
        updateDashboard();
    });

    db.collection('fees').orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
        fees = [];
        snapshot.forEach((doc) => {
            fees.push({ id: doc.id, ...doc.data() });
        });
        renderFees();
        updateDashboard();
    });

    db.collection('results').orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
        results = [];
        snapshot.forEach((doc) => {
            results.push({ id: doc.id, ...doc.data() });
        });
        renderResults();
    });
}

function addStudent() {
    const name = document.getElementById('stu-name').value.trim();
    const roll = document.getElementById('stu-roll').value.trim();
    const medium = document.getElementById('stu-medium').value;
    const stuClass = document.getElementById('stu-class').value;
    const group = document.getElementById('stu-group').value;
    const phone = document.getElementById('stu-phone').value.trim();

    if (!name || !roll) return alert("অনুগ্রহ করে নাম এবং রোল নম্বর দিন!");

    db.collection('students').add({
        name, roll, medium, stuClass, group, phone,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
        document.getElementById('stu-name').value = '';
        document.getElementById('stu-roll').value = '';
        document.getElementById('stu-phone').value = '';
    }).catch((err) => alert("ডাটা সেভ হয়নি: " + err.message));
}

function renderStudents() {
    const tbody = document.getElementById('student-table-body');
    tbody.innerHTML = '';
    students.forEach((stu) => {
        tbody.innerHTML += `
            <tr>
                <td>${stu.roll}</td>
                <td>${stu.name}</td>
                <td>${stu.medium}</td>
                <td>${stu.stuClass} (${stu.group})</td>
                <td>${stu.phone || '-'}</td>
                <td class="no-print"><button class="btn-danger" onclick="deleteDoc('students', '${stu.id}')">মুছুন</button></td>
            </tr>
        `;
    });
}

function addFee() {
    const name = document.getElementById('fee-stu-name').value.trim();
    const stuClass = document.getElementById('fee-class').value.trim();
    const type = document.getElementById('fee-type').value;
    const amount = Number(document.getElementById('fee-amount').value);
    const date = new Date().toLocaleDateString('bn-BD');

    if (!name || !amount) return alert("শিক্ষার্থীর নাম এবং টাকার পরিমাণ দিন!");

    db.collection('fees').add({
        date, name, stuClass, type, amount,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
        document.getElementById('fee-stu-name').value = '';
        document.getElementById('fee-amount').value = '';
    }).catch((err) => alert("ডাটা সেভ হয়নি: " + err.message));
}

function renderFees() {
    const tbody = document.getElementById('fee-table-body');
    tbody.innerHTML = '';
    fees.forEach((fee) => {
        tbody.innerHTML += `
            <tr>
                <td>${fee.date}</td>
                <td>${fee.name}</td>
                <td>${fee.stuClass}</td>
                <td>${fee.type}</td>
                <td>${fee.amount} ৳</td>
                <td class="no-print"><button class="btn-danger" onclick="deleteDoc('fees', '${fee.id}')">মুছুন</button></td>
            </tr>
        `;
    });
}

function addResult() {
    const name = document.getElementById('res-name').value.trim();
    const stuClass = document.getElementById('res-class').value.trim();
    const bangla = Number(document.getElementById('res-bangla').value);
    const english = Number(document.getElementById('res-english').value);
    const math = Number(document.getElementById('res-math').value);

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
        document.getElementById('res-bangla').value = '';
        document.getElementById('res-english').value = '';
        document.getElementById('res-math').value = '';
    }).catch((err) => alert("ডাটা সেভ হয়নি: " + err.message));
}

function renderResults() {
    const tbody = document.getElementById('result-table-body');
    tbody.innerHTML = '';
    results.forEach((res) => {
        tbody.innerHTML += `
            <tr>
                <td>${res.name}</td>
                <td>${res.stuClass}</td>
                <td>${res.bangla}</td>
                <td>${res.english}</td>
                <td>${res.math}</td>
                <td><strong>${res.total}</strong></td>
                <td><strong>${res.grade}</strong></td>
                <td class="no-print"><button class="btn-danger" onclick="deleteDoc('results', '${res.id}')">মুছুন</button></td>
            </tr>
        `;
    });
}

function deleteDoc(collectionName, docId) {
    if (confirm("আপনি কি নিশ্চিতভাবে এই তথ্যটি মুছে ফেলতে চান?")) {
        db.collection(collectionName).doc(docId).delete();
    }
}

function updateDashboard() {
    document.getElementById('total-students').innerText = students.length;
    const totalFeeSum = fees.reduce((sum, item) => sum + item.amount, 0);
    document.getElementById('total-fees').innerText = totalFeeSum + " ৳";
}

function saveSettings() {
    const name = document.getElementById('edit-school-name').value;
    const address = document.getElementById('edit-school-address').value;
    const headmaster = document.getElementById('edit-headmaster').value;

    db.collection('settings').doc('school_info').set({
        name, address, headmaster
    }).then(() => {
        alert("প্রতিষ্ঠানের তথ্য স্থায়ীভাবে ক্লাউডে আপডেট হয়েছে!");
    }).catch((err) => alert("সমস্যা হয়েছে: " + err.message));
}
