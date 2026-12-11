// นำเข้า Firebase SDK ผ่าน CDN (ไม่ต้องรัน Build Step ก็ Deploy บน Vercel ได้ทันที)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    onSnapshot, 
    query, 
    orderBy, 
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
// ==========================================
// 1. ตั้งค่า FIREBASE CONFIG
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyAM3-m_d5Dizah7hkUISOYAr9EEX_prhI4",
    authDomain: "db-eduvex.firebaseapp.com",
    projectId: "db-eduvex",
    storageBucket: "db-eduvex.firebasestorage.app",
    messagingSenderId: "1026025268829",
    appId: "1:1026025268829:web:fc86cbbbfcb414e61f0fb4",
    measurementId: "G-7EC6CR8FSM"
};

// เริ่มต้นการทำงานของ Firebase
let db = null;
const isConfigured = firebaseConfig.apiKey !== "YOUR_API_KEY";

if (isConfigured) {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
}

// ==========================================
// 2. ระบบจัดการฟอร์มลงทะเบียนเข้าอบรม
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const regForm = document.getElementById('registrationForm');
    const registrantList = document.getElementById('registrantList');
    const totalCount = document.getElementById('totalCount');

    // ตรวจสอบว่าอยู่ในหน้า register.html หรือไม่
    if (regForm) {
        regForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = document.getElementById('submitBtn');
            const submitText = document.getElementById('submitText');
            const loadingSpinner = document.getElementById('loadingSpinner');

            // ดึงค่าจากฟอร์ม
            const formData = {
                role: document.getElementById('role').value,
                userIdCode: document.getElementById('userIdCode').value.trim(),
                fullName: document.getElementById('fullName').value.trim(),
                department: document.getElementById('department').value.trim() || '-',
                phone: document.getElementById('phone').value.trim(),
                session: document.getElementById('session').value,
                createdAt: isConfigured ? serverTimestamp() : new Date().toISOString()
            };

            // สถานะกำลังบันทึก
            submitBtn.disabled = true;
            submitText.textContent = 'กำลังบันทึกข้อมูล...';
            loadingSpinner.classList.remove('hidden');

            try {
                if (isConfigured && db) {
                    // บันทึกลง Firebase Firestore Collection ชื่อ "campora_registrations"
                    await addDoc(collection(db, "campora_registrations"), formData);
                    showToast('ลงทะเบียนสำเร็จ! ข้อมูลถูกบันทึกเข้าสู่ระบบแล้ว', 'success');
                } else {
                    // โหมดทดสอบ (กรณีผู้ใช้ยังไม่ได้ใส่ Firebase Config)
                    saveToLocalDemo(formData);
                    showToast('บันทึกสำเร็จ (โหมดทดสอบ Local - กรุณาใส่ Firebase Config)', 'success');
                }
                regForm.reset();
            } catch (error) {
                console.error("Error adding document: ", error);
                showToast('เกิดข้อผิดพลาด: ' + error.message, 'error');
            } finally {
                submitBtn.disabled = false;
                submitText.textContent = 'ยืนยันการลงทะเบียน';
                loadingSpinner.classList.add('hidden');
            }
        });
    }

    // ==========================================
    // 3. ดึงข้อมูลผู้ลงทะเบียนแบบ Real-time
    // ==========================================
    if (registrantList) {
        if (isConfigured && db) {
            const q = query(collection(db, "campora_registrations"), orderBy("createdAt", "desc"));
            onSnapshot(q, (snapshot) => {
                const items = [];
                snapshot.forEach((doc) => items.push(doc.data()));
                renderRegistrantList(items);
            }, (error) => {
                registrantList.innerHTML = `<div class="text-center py-6 text-red-500 text-sm">ไม่สามารถโหลดข้อมูลได้: ${error.message}</div>`;
            });
        } else {
            // โหลดข้อมูลตัวอย่างจาก LocalStorage หากยังไม่ต่อ Firebase
            renderLocalDemo();
        }
    }

    function renderRegistrantList(items) {
        if (!registrantList) return;
        totalCount.textContent = `${items.length} คน`;

        if (items.length === 0) {
            registrantList.innerHTML = `<div class="text-center py-10 text-slate-400 text-sm">ยังไม่มีผู้ลงทะเบียน เป็นคนแรกเลย!</div>`;
            return;
        }

        registrantList.innerHTML = items.map(item => `
            <div class="p-4 rounded-xl border border-slate-100 bg-slate-50 flex justify-between items-center">
                <div>
                    <div class="flex items-center gap-2">
                        <span class="font-semibold text-slate-900 text-sm">${escapeHTML(item.fullName)}</span>
                        <span class="text-[11px] px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 font-medium">${escapeHTML(item.role)}</span>
                    </div>
                    <p class="text-xs text-slate-500 mt-1">รหัส/ร้าน: ${escapeHTML(item.userIdCode)} | แผนก: ${escapeHTML(item.department)}</p>
                    <p class="text-xs text-slate-400 mt-0.5">${escapeHTML(item.session)}</p>
                </div>
                <span class="text-emerald-600 bg-emerald-50 text-xs font-semibold px-2.5 py-1 rounded-lg">ลงทะเบียนแล้ว</span>
            </div>
        `).join('');
    }

    // ฟังก์ชันสำรองสำหรับทดสอบก่อนใส่ Firebase Config
    function saveToLocalDemo(data) {
        const existing = JSON.parse(localStorage.getItem('campora_demo_reg') || '[]');
        existing.unshift(data);
        localStorage.setItem('campora_demo_reg', JSON.stringify(existing));
        renderLocalDemo();
    }

    function renderLocalDemo() {
        const existing = JSON.parse(localStorage.getItem('campora_demo_reg') || '[]');
        renderRegistrantList(existing);
    }
});

// ฟังก์ชันป้องกัน XSS
function escapeHTML(str) {
    return String(str).replace(/[&<>'"]/g, tag => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[tag]));
}

// ฟังก์ชันแจ้งเตือน Toast
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    const isSuccess = type === 'success';
    toast.className = `toast-enter pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
        isSuccess ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
    }`;
    toast.innerHTML = `
        <span>${isSuccess ? '✅' : '❌'}</span>
        <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}
