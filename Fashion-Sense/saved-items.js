import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getAuth, 
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import { 
    getFirestore, 
    collection, 
    onSnapshot, 
    doc, 
    deleteDoc, 
    getDoc 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = { 
    apiKey: "AIzaSyDmqGtlUNAf4NU754tEvFfZ-ihicGcfwEw",
    authDomain: "fashion-sense-backend.firebaseapp.com",
    projectId: "fashion-sense-backend",
    storageBucket: "fashion-sense-backend.firebasestorage.app",
    messagingSenderId: "916322734839",
    appId: "1:916322734839:web:f2fc772024343977fc39f2"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const gallery = document.getElementById('savedGallery');
const searchInput = document.getElementById('searchInput');
const logoutBtn = document.getElementById('logoutBtn');

if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        try {
            await signOut(auth);
            window.location.href = "index.html";
        } catch (error) {
            console.error(error);
        }
    });
}

if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim().toLowerCase();
        document.querySelectorAll('#savedGallery .style-card').forEach((card) => {
            const title = (card.dataset.name || '').toLowerCase();
            card.style.display = title.includes(query) ? '' : 'none';
        });
    });
}

onAuthStateChanged(auth, (user) => {
    if (user) {
        loadSavedItems(user.uid);
    } else {
        window.location.href = "index.html";
    }
});

function loadSavedItems(uid) {

    const savedRef = collection(db, "users", uid, "savedItems");

    onSnapshot(savedRef, async (snapshot) => {

        gallery.innerHTML = "";

        if (snapshot.empty) {
            gallery.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 54px 24px; background: var(--earth-surface); border: 1px solid var(--earth-border); border-radius: 22px;">
                    <h3 style="color: var(--earth-muted); margin: 0; font-weight: 600;">Your collection is empty.</h3>
                </div>`;
            return;
        }

        for (const savedDoc of snapshot.docs) {

            const itemId = savedDoc.id;

            // 🔥 Get actual styling item data
            const itemRef = doc(db, "stylingItems", itemId);
            const itemSnap = await getDoc(itemRef);

            if (!itemSnap.exists()) continue;

            const data = itemSnap.data();

            const card = document.createElement('div');
            card.className = "style-card";
            card.dataset.name = data.name || "";

            card.innerHTML = `
                <div style="position: relative;">
                    <img src="${data.imageUrl}" 
                         style="width:100%; height:250px; object-fit:cover; border-radius:0;">
                    
                    <button onclick="removeSave('${uid}','${itemId}')" 
                            title="Remove saved item"
                            style="position:absolute; top:10px; right:10px; 
                                   border-radius:50%; border:1px solid var(--earth-border); 
                                   width:32px; height:32px; 
                                   cursor:pointer; background:var(--earth-surface); color:var(--earth-ink);
                                   box-shadow:0 4px 10px rgba(26,25,24,0.16);
                                   display:flex; align-items:center; justify-content:center;">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <div class="style-card-info">
                    <h4>${data.name}</h4>
                </div>
            `;

            gallery.appendChild(card);
        }
    });
}

window.removeSave = async function(uid, itemId) {
    try {
        await deleteDoc(doc(db, "users", uid, "savedItems", itemId));
    } catch (error) {
        console.error(error);
    }
};