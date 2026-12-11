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
// 1. ตั้งค่า FIREBASE CONFIG (โปรเจกต์ db-eduvex)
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

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 2. ระบบฟอร์มลงทะเบียน CAMPORA (หน้า register.html)
    // ==========================================
    const regForm = document.getElementById('registrationForm');
    const registrantList = document.getElementById('registrantList');
    const totalCount = document.getElementById('totalCount');

    if (regForm) {
        regForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = document.getElementById('submitBtn');
            const submitText = document.getElementById('submitText');
            const loadingSpinner = document.getElementById('loadingSpinner');

            const formData = {
                role: document.getElementById('role').value,
                userIdCode: document.getElementById('userIdCode').value.trim(),
                fullName: document.getElementById('fullName').value.trim(),
                department: document.getElementById('department').value.trim() || '-',
                phone: document.getElementById('phone').value.trim(),
                session: document.getElementById('session').value,
                createdAt: serverTimestamp()
            };

            submitBtn.disabled = true;
            submitText.textContent = 'กำลังบันทึกข้อมูล...';
            loadingSpinner.classList.remove('hidden');

            try {
                await addDoc(collection(db, "campora_registrations"), formData);
                showToast('ลงทะเบียนสำเร็จ! ข้อมูลถูกบันทึกเข้าสู่ระบบแล้ว', 'success');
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
        const q = query(collection(db, "campora_registrations"), orderBy("createdAt", "desc"));
        onSnapshot(q, (snapshot) => {
            const items = [];
            snapshot.forEach((doc) => items.push(doc.data()));
            renderRegistrantList(items);
        }, (error) => {
            registrantList.innerHTML = `<div class="text-center py-6 text-red-500 text-sm">ไม่สามารถโหลดข้อมูลได้: ${error.message}</div>`;
        });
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
});

function escapeHTML(str) {
    return String(str).replace(/[&<>'"]/g, tag => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[tag]));
}

function showToast(message, type = 'error') {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    const isError = type === 'error';
    const bgColor = isError ? 'bg-red-50' : 'bg-emerald-50';
    const borderColor = isError ? 'border-red-200' : 'border-emerald-200';
    const textColor = isError ? 'text-red-800' : 'text-emerald-800';
    const iconColor = isError ? 'text-red-500' : 'text-emerald-500';

    const iconSvg = isError
        ? `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />`
        : `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />`;

    toast.className = `flex items-center w-full max-w-sm p-4 rounded-xl border shadow-lg ${bgColor} ${borderColor} toast-enter pointer-events-auto`;
    toast.innerHTML = `
        <div class="inline-flex items-center justify-center flex-shrink-0 w-8 h-8 rounded-lg ${iconColor}">
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">${iconSvg}</svg>
        </div>
        <div class="ml-3 text-sm font-medium ${textColor}">${message}</div>
        <button type="button" class="ml-auto -mx-1.5 -my-1.5 p-1.5 inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-black/5 ${textColor}" onclick="this.parentElement.remove()">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
        </button>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.replace('toast-enter', 'toast-exit');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}