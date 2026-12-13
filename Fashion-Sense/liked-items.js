import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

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
const gallery = document.getElementById('likedGallery');

onAuthStateChanged(auth, (user) => {
    if (user) {
        loadLikedItems();
    } else {
        window.location.href = "index.html";
    }
});

function loadLikedItems() {
    if (!gallery) return;

    const likedItems = JSON.parse(localStorage.getItem('likedItems') || '[]');

    if (likedItems.length === 0) {
        gallery.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 54px 24px; background: var(--earth-surface); border: 1px solid var(--earth-border); border-radius: 22px; color: var(--earth-muted); font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif;">
                <i class="fa-regular fa-heart" style="font-size: 48px; margin-bottom: 18px; color: var(--earth-olive);"></i>
                <h3 style="color: var(--earth-ink); margin: 0 0 6px 0; font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif; font-weight: 700;">You haven't liked any items yet. ❤</h3>
                <p style="margin: 0; font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif;">Go to the dashboard to find some styles!</p>
            </div>`;
        return;
    }

    gallery.innerHTML = "";

    likedItems.forEach(item => {
        renderCard(item);
    });
}

function renderCard(item) {

    if (!item || !item.id) return;   // ✅ safety check

    const card = document.createElement('div');
    card.className = "style-card";

    card.innerHTML = `
        <div style="position: relative;">
            <img src="${item.url}" 
                 style="width:100%; height:280px; object-fit:cover; border-radius:0; cursor:pointer;"
                 onclick="window.location.href='item-details.html?id=${item.id}'">

            <button onclick="removeLike('${item.id}')"
                title="Unlike item"
                style="position:absolute; top:10px; right:10px; background:var(--earth-surface);
                border:1px solid var(--earth-border); border-radius:50%; width:32px; height:32px;
                color:#8C2D2B; cursor:pointer; box-shadow:0 4px 10px rgba(26,25,24,0.16);
                display:flex; align-items:center; justify-content:center;">
                <i class="fas fa-heart"></i>
            </button>
        </div>

        <div class="style-card-info" style="padding:12px 14px; font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif;">
            <h4 style="margin:0; font-size:15px; font-weight:700; font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif; color:var(--earth-ink);">${item.title || "Fashion Item"}</h4>
            <p style="color:#3F4B31; font-size:12px; font-weight:600; font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif; margin:5px 0 0 0;">Liked Style</p>
        </div>
    `;

    gallery.appendChild(card);
}

window.removeLike = function(itemId) {

    let likedItems = JSON.parse(localStorage.getItem('likedItems') || '[]');

    likedItems = likedItems.filter(item => item.id !== itemId);

    localStorage.setItem('likedItems', JSON.stringify(likedItems));

    loadLikedItems();
};

// Logout
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        signOut(auth).then(() => {
            window.location.href = "index.html";
        }).catch((error) => console.error(error));
    });
}

// Search
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const allItems = JSON.parse(localStorage.getItem('likedItems') || '[]');

        const filtered = allItems.filter(item =>
            item.title && item.title.toLowerCase().includes(term)
        );

        gallery.innerHTML = "";

        if (filtered.length === 0) {
            gallery.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 54px 24px; background: var(--earth-surface); border: 1px solid var(--earth-border); border-radius: 22px; font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif;">
                    <h3 style="color: var(--earth-muted); margin: 0; font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif; font-weight: 600;">No matching liked items found.</h3>
                </div>`;
            return;
        }

        filtered.forEach(item => renderCard(item));
    });
}