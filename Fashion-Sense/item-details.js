import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDmqGtlUNAf4NU754tEvFfZ-ihicGcfwEw",
    authDomain: "fashion-sense-backend.firebaseapp.com",
    projectId: "fashion-sense-backend",
    storageBucket: "fashion-sense-backend.firebasestorage.app",
    messagingSenderId: "916322734839",
    appId: "1:916322734839:web:f2fc772024343977fc39f2"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const params = new URLSearchParams(window.location.search);
const itemId = params.get('id');

if (itemId) {

    const docRef = doc(db, "stylingItems", itemId);

    getDoc(docRef).then((docSnap) => {

        if (docSnap.exists()) {

            const data = docSnap.data();

            const finalImageUrl = data.imageUrl || data.image || data.img || data.url;

            if (finalImageUrl) {
                document.getElementById('detailImg').src = finalImageUrl;
            }

            document.getElementById('detailTitle').innerText = data.name || "Style Item";
            document.getElementById('detailDesc').innerText = data.description || "No description available.";

            setupButtons(itemId, data);

        } else {
            document.getElementById('detailTitle').innerText = "Item Not Found";
        }

    }).catch(err => {
        console.error(err);
    });

} else {
    console.error("No ID found in URL");
}

function setupButtons(id, data) {

    const likeBtn = document.getElementById('likeBtn');
    const saveBtn = document.getElementById('saveBtn');

    const img = data.imageUrl || data.image || data.img || data.url;

    /* -------- LIKE BUTTON -------- */
    likeBtn.addEventListener("click", () => {

        likeBtn.classList.toggle('active');

        let liked = JSON.parse(localStorage.getItem('likedItems') || '[]');

        const exists = liked.find(item => item.id === id);

        if (!exists) {
            liked.push({
                id: id,
                url: img,
                title: data.name
            });
        } else {
            liked = liked.filter(item => item.id !== id);
        }

        localStorage.setItem('likedItems', JSON.stringify(liked));
    });

    /* -------- SAVE BUTTON -------- */
    saveBtn.addEventListener("click", () => {

        let savedItems = JSON.parse(localStorage.getItem('savedItems') || '[]');

        const exists = savedItems.find(item => item.id === id);

        if (!exists) {
            savedItems.push({
                id: id,
                url: img,
                title: data.name
            });
            alert("Item Saved ❤️");
        } else {
            savedItems = savedItems.filter(item => item.id !== id);
            alert("Removed from Saved");
        }

        localStorage.setItem('savedItems', JSON.stringify(savedItems));
    });

    /* -------- SHARE -------- */
    document.getElementById('shareBtn').addEventListener("click", () => {
        if (navigator.share) {
            navigator.share({
                title: data.name,
                url: window.location.href
            });
        }
    });
}