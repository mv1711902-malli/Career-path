
import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

const API_URL = "http://localhost:5000";

export async function registerStudent(email, password) {
    const result = await createUserWithEmailAndPassword(
        auth, email, password
    );
    return result.user;
}

export async function loginStudent(email, password) {
    const result = await signInWithEmailAndPassword(
        auth, email, password
    );
    return result.user;
}

export async function logoutStudent() {
    await signOut(auth);
}

export function watchAuthentication(callback) {
    return onAuthStateChanged(auth, callback);
}

async function apiRequest(endpoint, method = "GET", data = null) {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("Please login first");
    }

    const token = await user.getIdToken();

    const options = {
        method,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    };

    if (data !== null) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(API_URL + endpoint, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Request failed");
    }

    return result;
}

export async function saveStudentData(data) {
    return apiRequest("/api/student", "PUT", data);
}

export async function loadStudentData() {
    const result = await apiRequest("/api/student");

    if (result.data) {
        return result.data;
    }

    return null;
}
