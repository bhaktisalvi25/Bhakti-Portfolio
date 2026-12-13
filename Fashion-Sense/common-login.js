import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, doc, setDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDmqGtlUNAf4NU754tEvFfZ-ihicGcfwEw",
  authDomain: "fashion-sense-backend.firebaseapp.com",
  projectId: "fashion-sense-backend",
  storageBucket: "fashion-sense-backend.firebasestorage.app",
  messagingSenderId: "916322734839",
  appId: "1:916322734839:web:f2fc772024343977fc39f2",
  measurementId: "G-ST2FRBG0SX"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let isLoginMode = true;

// Toggle between Login and Sign Up
document.getElementById('toggleAuth').addEventListener('click', (e) => {
    e.preventDefault();
    isLoginMode = !isLoginMode;
    
    const extraFields = document.getElementById('extraFields');
    const usernameInput = document.getElementById('username');
    const birthdateInput = document.getElementById('birthdate');

    // UI Updates
    document.getElementById('authTitle').innerText = isLoginMode ? "Fashion Sense Login" : "Fashion Sense Sign Up";
    document.getElementById('authBtn').innerText = isLoginMode ? "Login" : "Register";
    document.getElementById('toggleText').innerText = isLoginMode ? "New user?" : "Already have an account?";
    document.getElementById('toggleAuth').innerText = isLoginMode ? "Create an account" : "Login here";

    // Show or Hide Username and Birthdate
    if (isLoginMode) {
        extraFields.style.display = "none";
        usernameInput.required = false;
        birthdateInput.required = false;
    } else {
        extraFields.style.display = "block";
        usernameInput.required = true;
        birthdateInput.required = true;
    }
});

document.getElementById('authForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (isLoginMode) {
        // LOGIN LOGIC
        signInWithEmailAndPassword(auth, email, password)
            .then((userCredential) => {
                const user = userCredential.user;
                if (user.email === "admin@fashionsense.com") {
                    window.location.href = "dashboard.html"; 
                } else {
                    window.location.href = "user-dashboard.html";
                }
            })
            .catch((err) => document.getElementById('errorMessage').innerText = err.message);
    } else {
        // SIGN UP LOGIC
        const username = document.getElementById('username').value;
        const birthdate = document.getElementById('birthdate').value;

        createUserWithEmailAndPassword(auth, email, password)
            .then(async (userCredential) => {
                const user = userCredential.user;
                
                // Save extra data to Firestore
                await setDoc(doc(db, "users", user.uid), {
                    username: username,
                    birthdate: birthdate,
                    email: email,
                    role: "user"
                });

                alert("Account created successfully! Now logging you in...");
                window.location.href = "user-dashboard.html";
            })
            .catch((err) => document.getElementById('errorMessage').innerText = err.message);
    }
});