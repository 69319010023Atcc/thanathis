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
    // ส่วนที่ A: ระบบฟอร์มลงทะเบียน CAMPORA (หน้า register.html)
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

    // ==========================================
    // ส่วนที่ B: ระบบหน้า Login เดิม (เผื่อมีหน้า loginForm)
    // ==========================================
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        const togglePasswordBtn = document.getElementById('togglePassword');
        const submitBtn = document.getElementById('submitBtn');
        const loadingIcon = document.getElementById('loadingIcon');
        const submitText = submitBtn.querySelector('span');

        if (togglePasswordBtn) {
            togglePasswordBtn.addEventListener('click', () => {
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                togglePasswordBtn.innerHTML = type === 'text'
                    ? `<svg class="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.29 3.29m0 0a10.05 10.05 0 015.188-1.583c4.477 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0l-3.29-3.29" /></svg>`
                    : `<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>`;
            });
        }

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = emailInput.value.trim();
            const password = passwordInput.value;

            submitBtn.disabled = true;
            submitText.textContent = 'กำลังตรวจสอบ...';
            if (loadingIcon) loadingIcon.classList.remove('hidden');

            try {
                await new Promise(resolve => setTimeout(resolve, 1000));
                if (email === 'admin@enterprise.com' && password === '12345678') {
                    showToast('เข้าสู่ระบบสำเร็จ!', 'success');
                } else {
                    throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
                }
            } catch (error) {
                showToast(error.message, 'error');
                passwordInput.value = '';
                passwordInput.focus();
            } finally {
                submitBtn.disabled = false;
                submitText.textContent = 'ลงชื่อเข้าใช้';
                if (loadingIcon) loadingIcon.classList.add('hidden');
            }
        });
    }
});

// ==========================================
// ฟังก์ชันเสริม (Utilities)
// ==========================================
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