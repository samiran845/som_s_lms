import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, query, onSnapshot, addDoc, updateDoc, deleteDoc, getDocs } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyBKTJyvG6rQ4EUeqJ_yFZe8qh0OcfVSDQk",
    authDomain: "som-s-lms.firebaseapp.com",
    databaseURL: "https://som-s-lms-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "som-s-lms",
    storageBucket: "som-s-lms.firebasestorage.app",
    messagingSenderId: "1029610886954",
    appId: "1:1029610886954:web:9831911dc2c5deab0df053",
    measurementId: "G-D1XZ77G101"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


// Global State
let currentUser = null;
let userData = null;
let activeView = 'home';
let currentCourseId = null;

let userInfoPath = ['som_s_lms', 'data', 'users'];


// --- Core Authentication (MANDATORY RULE 3 & Error Fixing) ---
const setupAuth = async () => {
    // Rule 3: Set up listener first
    onAuthStateChanged(auth, async (user) => {
        currentUser = user;
        if (user && !user.isAnonymous) {
            try {
                // Rule 1: Strict paths
                const userDocRef = doc(db, ...userInfoPath, user.uid);
                const userDoc = await getDoc(userDocRef);
                userData = userDoc.exists() ? userDoc.data() : { role: 'student' };
            } catch (e) {
                console.error("User Doc Fetch Error", e);
                userData = { role: 'student' };
            }
        } else {
            userData = null;
        }
        updateNav();
        renderView();
    });

    // Handle sign-in with robust token check
    try {
        const initialToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

        // If token exists and looks like a valid JWT (3 parts separated by dots)
        if (initialToken && initialToken.split('.').length === 3) {
            try {
                await signInWithCustomToken(auth, initialToken);
            } catch (tokenErr) {
                console.warn("Custom token invalid or mismatched. Falling back to anonymous/email auth.", tokenErr.message);
                if (!auth.currentUser) await trySafeAnon();
            }
        } else if (!auth.currentUser) {
            await trySafeAnon();
        }
    } catch (err) {
        console.error("Auth Setup failed:", err.message);
    }
};

const trySafeAnon = async () => {
    try {
        await signInAnonymously(auth);
    } catch (err) {
        console.warn("Auth Methods (Anonymous/Email) might not be fully configured yet.");
    }
};

// --- Routing Logic ---
window.navigateTo = (view) => {
    activeView = view;
    renderView();
    window.scrollTo(0, 0);
};

function updateNav() {
    const nav = document.getElementById('auth-nav-links');
    if (!nav) return;

    if (currentUser && !currentUser.isAnonymous && (currentUser.email || userData)) {
        const displayName = userData?.fullName || currentUser.email?.split('@')[0] || "User";
        nav.innerHTML = `
                    ${userData?.role === 'teacher' ? `<button onclick="navigateTo('dashboard')" class="text-blue-600 font-medium">Dashboard</button>` : ''}
                    <div class="flex items-center space-x-3 ml-4 border-l pl-4">
                        <span class="text-sm font-medium text-gray-700">${displayName}</span>
                        <button onclick="handleLogout()" class="text-red-500 hover:text-red-700"><i class="fas fa-sign-out-alt"></i></button>
                    </div>
                `;
    } else {
        nav.innerHTML = `
                    <button onclick="navigateTo('login')" class="text-gray-600 hover:text-blue-600">Login</button>
                    <button onclick="navigateTo('register')" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">Get Started</button>
                `;
    }
}

// --- Views ---
async function renderView() {
    const container = document.getElementById('main-content');
    if (!container) return;

    switch (activeView) {
        case 'home': renderHome(container); break;
        case 'login': renderAuthForm(container, 'login'); break;
        case 'register': renderAuthForm(container, 'register'); break;
        case 'courses': renderLearningCourse(container, courseJasonData); break;
        // case 'courses': renderCourseCatalog(container); break;
        case 'learning': renderLearningCourse(container, courseJasonData); break;
        case 'dashboard':
            if (userData?.role !== 'teacher') { navigateTo('home'); return; }
            renderTeacherDashboard(container);
            break;
        case 'classroom': renderClassroom(container); break;
        default: renderHome(container);
    }
}

function renderHome(container) {
    container.innerHTML = `
                <section class="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-24">
                    <div class="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center">
                        <div class="md:w-1/2 mb-10 md:mb-0">
                            <h1 class="text-5xl font-extrabold mb-6 leading-tight">Master Computer Fundamentals</h1>
                            <p class="text-xl text-blue-100 mb-8 max-w-xl">5+ years of teaching excellence at Webel, Lalani, and Radience.</p>
                            <div class="flex space-x-4">
                                <button onclick="navigateTo('courses')" class="bg-white text-blue-700 px-8 py-4 rounded-xl font-bold shadow-lg hover:bg-gray-100 transition">View Courses</button>
                                ${(!currentUser || currentUser.isAnonymous) ? `<button onclick="navigateTo('register')" class="border-2 border-white px-8 py-4 rounded-xl font-bold hover:bg-white hover:text-blue-700 transition">Join Today</button>` : ''}
                            </div>
                        </div>
                        <div class="md:w-1/2 flex justify-center">
                            <img src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80" alt="Learning" class="rounded-2xl shadow-2xl">
                        </div>
                    </div>
                </section>

                <section class="max-w-7xl mx-auto px-4 py-20 text-center">
                    <h2 class="text-3xl font-bold mb-4">Meet Soma Chitrakar Maity</h2>
                    <p class="text-gray-600 max-w-2xl mx-auto">Computer Graduate with deep expertise in corporate training and academic mentoring.</p>
                </section>
            `;
}

function renderAuthForm(container, type) {
    container.innerHTML = `
                <div class="flex items-center justify-center py-12 px-4">
                    <div class="bg-white p-8 md:p-10 rounded-2xl shadow-2xl w-full max-w-lg border border-gray-100">
                        <div class="text-center mb-8">
                            <h2 class="text-3xl font-bold text-gray-900">${type === 'login' ? 'Welcome Back' : 'Create Student Account'}</h2>
                        </div>
                        <form id="auth-form" class="space-y-4">
                            ${type === 'register' ? `
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label class="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                                        <input type="text" id="reg-fullName" required class="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 transition outline-none" placeholder="John Doe">
                                    </div>
                                    <div>
                                        <label class="block text-sm font-semibold text-gray-700 mb-1">Mobile No</label>
                                        <input type="tel" id="reg-mobile" required class="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 transition outline-none" placeholder="+91 0000000000">
                                    </div>
                                </div>
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label class="block text-sm font-semibold text-gray-700 mb-1">Date of Birth</label>
                                        <input type="date" id="reg-dob" required class="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 transition outline-none">
                                    </div>
                                    <div>
                                        <label class="block text-sm font-semibold text-gray-700 mb-1">Gender</label>
                                        <select id="reg-gender" required class="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 transition outline-none">
                                            <option value="">Select Gender</option>
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>
                                </div>
                            ` : ''}
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
                                <input type="email" id="email" required class="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 transition outline-none" placeholder="name@example.com">
                            </div>
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-1">Password</label>
                                <input type="password" id="password" required class="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 transition outline-none" placeholder="••••••••">
                            </div>
                            <button type="submit" class="w-full btn-primary py-4 rounded-xl shadow-lg shadow-blue-100 text-lg mt-4">
                                ${type === 'login' ? 'Sign In' : 'Create Account'}
                            </button>
                        </form>
                        <div class="mt-8 text-center text-gray-600">
                            ${type === 'login' ? `New Student? <a href="#" onclick="navigateTo('register')" class="text-blue-600 font-bold">Sign Up</a>` : `Already have an account? <a href="#" onclick="navigateTo('login')" class="text-blue-600 font-bold">Sign In</a>`}
                        </div>
                    </div>
                </div>
            `;

    document.getElementById('auth-form').onsubmit = async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        try {
            if (type === 'register') {
                const fullName = document.getElementById('reg-fullName').value;
                const mobile = document.getElementById('reg-mobile').value;
                const dob = document.getElementById('reg-dob').value;
                const gender = document.getElementById('reg-gender').value;

                // addDoc(userInfo, {
                //     fullName: fullName,
                //     mobile: mobile,
                //     dob: dob,
                //     gender: gender,
                //     email: email,
                // }).then(() => {
                //     alert("data added");
                // }).catch(() => {
                //     alert("error")
                // })


                const cred = await createUserWithEmailAndPassword(auth, email, password);
                await setDoc(doc(db, ...userInfoPath, cred.user.uid), {
                    email,
                    fullName,
                    mobile,
                    dob,
                    gender,
                    role: 'student',
                    createdAt: new Date().toISOString()
                });
            } else {
                await signInWithEmailAndPassword(auth, email, password);
            }
            navigateTo('home');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };
}

window.handleLogout = async () => {
    await signOut(auth);
    await trySafeAnon();
    navigateTo('home');
}

// --- Teacher Dashboard ---
async function renderTeacherDashboard(container) {
    container.innerHTML = `
                <div class="max-w-7xl mx-auto px-4 py-12">
                    <div class="flex justify-between items-center mb-12">
                        <h1 class="text-4xl font-extrabold text-gray-900">Teacher Dashboard</h1>
                        <button onclick="openCourseModal()" class="btn-primary">
                            <i class="fas fa-plus mr-2"></i> Create New Course
                        </button>
                    </div>
                    <div id="course-list" class="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <p class="text-gray-400">Loading courses...</p>
                    </div>
                </div>
            `;
    loadTeacherCourses();
}

let coursePath = ['som_s_lms', 'courseData', 'courses'];


async function loadTeacherCourses() {
    if (!currentUser) return;
    try {
        const q = query(collection(db, ...coursePath));
        const snap = await getDocs(q);
        const list = document.getElementById('course-list');
        if (!list) return;

        if (snap.empty) {
            list.innerHTML = `<div class="col-span-3 text-center py-20 border-2 border-dashed rounded-xl text-gray-400">No courses yet.</div>`;
            return;
        }

        list.innerHTML = '';
        snap.forEach(docSnap => {
            const course = docSnap.data();
            list.innerHTML += `
                        <div class="bg-white rounded-2xl shadow-sm border p-6">
                            <h3 class="text-xl font-bold mb-4">${course.title}</h3>
                            <div class="flex space-x-2">
                                <button onclick="manageCourse('${docSnap.id}')" class="flex-1 bg-blue-50 text-blue-600 py-2 rounded-lg font-semibold">Manage</button>
                                <button onclick="deleteCourse('${docSnap.id}')" class="bg-red-50 text-red-500 p-2 rounded-lg"><i class="fas fa-trash"></i></button>
                            </div>
                        </div>
                    `;
        });
    } catch (e) {
        console.error("Load courses error:", e);
    }
}


window.openCourseModal = (id = null) => {
    const modal = document.getElementById('modal-container');
    modal.classList.remove('hidden');
    document.getElementById('modal-content').innerHTML = `
                <h2 class="text-2xl font-bold mb-6">${id ? 'Edit Course' : 'New Course'}</h2>
                <form id="course-form" class="space-y-4">
                    <input type="text" id="course-title" required class="w-full p-3 border rounded-lg" placeholder="Title">
                    <textarea id="course-desc" required class="w-full p-3 border rounded-lg h-32" placeholder="Description"></textarea>
                    <div class="flex justify-end space-x-3">
                        <button type="button" onclick="closeModal()">Cancel</button>
                        <button type="submit" class="btn-primary">Save</button>
                    </div>
                </from>
            `;
    document.getElementById('course-form').onsubmit = async (e) => {
        e.preventDefault();
        const title = document.getElementById('course-title').value;
        const description = document.getElementById('course-desc').value;
        try {
            if (id) {
                await updateDoc(doc(db, ...coursePath, id), { title, description });
            } else {
                await addDoc(collection(db, ...coursePath), {
                    title: title, description: description, instructorId: currentUser.uid, createdAt: new Date().toISOString()
                });
            }
            closeModal();
            loadTeacherCourses();
        } catch (err) {
            showToast("Failed to save course", "error");
        }
    };
};
window.manageCourse = async (id) => {
    console.log(id)
    let currentCouseDetails = await getDocs(query(collection(db, ...coursePath)))
    currentCouseDetails.forEach(c => {
        console.log(c.data())
    })
}

window.deleteCourse = async (id) => {
    if (confirm("Delete this course?")) {
        try {
            await deleteDoc(doc(db, ...coursePath, id));
            loadTeacherCourses();
        } catch (err) {
            showToast("Failed to delete course", "error");
        }
    }
};

// --- Course Catalog ---
async function renderCourseCatalog(container) {
    container.innerHTML = `
                <div class="max-w-7xl mx-auto px-4 py-16">
                    <h1 class="text-3xl font-bold text-center mb-12">Course Catalog</h1>
                    <div id="catalog-list" class="grid grid-cols-1 md:grid-cols-3 gap-8"></div>
                </div>
            `;
    try {
        const snap = await getDocs(collection(db, ...coursePath));
        const list = document.getElementById('catalog-list');
        if (snap.empty) {
            list.innerHTML = `<div class="col-span-3 text-center py-20 text-gray-400">No courses available.</div>`;
            return;
        }
        snap.forEach(d => {
            list.innerHTML += `
                        <div class="bg-white p-6 rounded-2xl border shadow-sm">
                            <h3 class="text-xl font-bold mb-4">${d.data().title}</h3>
                            <button onclick="startCourse('${d.id}')" class="w-full btn-primary">Start Learning</button>
                        </div>
                    `;
        });
    } catch (e) {
        console.error("Catalog fetch error:", e);
    }
}

window.startCourse = (id) => {
    if (!currentUser || currentUser.isAnonymous) { navigateTo('login'); return; }
    currentCourseId = id;
    activeView = 'classroom';
    renderView();
};

async function renderClassroom(container) {
    container.innerHTML = `<div class="p-10 text-center">Classroom view initialized. Connect your course content in the dashboard.</div>`;
}

window.closeModal = () => document.getElementById('modal-container').classList.add('hidden');

function showToast(msg, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `fixed bottom-4 right-4 px-6 py-3 rounded-xl shadow-2xl text-white z-[100] ${type === 'error' ? 'bg-red-500' : 'bg-green-500'}`;
    toast.innerText = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Rule 3: Initialize
setupAuth();

// function readUserInfo() {
//     getDocs(userInfo).then((response) => {
//         console.log(response.docs.map((item) => {
//             return item.data();
//         }))
//     })
// }

// readUserInfo()