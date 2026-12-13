import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, onSnapshot, query, orderBy, where, doc, setDoc, deleteDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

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

// --- Theme and Profile Logic ---
function applyTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}

function syncProfile() {
    const savedName = localStorage.getItem('userName');
    const savedAvatar = localStorage.getItem('userAvatar');
    
    // Update Name
    const nameDisplays = document.querySelectorAll('.user-name-text'); 
    if (savedName) {
        nameDisplays.forEach(el => el.innerText = savedName);
    }

    // Update Avatar
    const avatarCircles = document.querySelectorAll('.user-profile-circle');
    if (savedAvatar) {
        avatarCircles.forEach(circle => {
            circle.innerHTML = `<img src="${savedAvatar}" alt="Profile">`;
        });
    }
}
applyTheme();
syncProfile();

window.addEventListener('storage', (e) => {
    if (e.key === 'theme') applyTheme();
    if (e.key === 'userName' || e.key === 'userAvatar') syncProfile();
});
window.addEventListener('focus', syncProfile);

// --- Category Data ---
const categoryMap = {
    "Women": [{ name: "Classy Outfits", img: "classy.jpg" }, { name: "Casual Outfits", img: "casual-bg.jpg" }, { name: "Traditional", img:"traditional.jpg" }, { name: "Sarees", img: "saree.jpg" }, { name: "Kurtis", img: "kurtis.jpg" }, { name: "Lehngas", img: "lehngas.jpg" }, { name: "Party Wear", img: "partywear.jpg" }],
    "Men": [{ name: "Classy Outfits", img: "men-classy.jpg" }, { name: "Casual Outfits", img: "men-casual.jpg" }, { name: "Traditional", img: "men-traditional.jpg" }, { name: "Formals Outfits", img: "men-formals.jpg" }, { name: "Suits", img: "men-suits.jpg" }],
    "Hair": [], "Body": [], "Accessories": [{ name: "Women's Earrings", img: "w-earrings.jpg" }, { name: "Women's Rings", img: "w-rings.jpg" }, { name: "Women's Bangles", img: "w-bangles.jpg" }, { name: "Women's Anklets", img: "w-anklets.jpg" }, { name: "Women's Necklaces", img: "w-necklaces.jpg" }, { name: "Women's Nosering", img: "w-nosering.jpg" }, { name: "Women's Waist Chain", img: "w-waistchain.jpg" }, { name: "Women's Belt", img: "w-belt.jpg" }, { name: "Men's Chains", img: "m-chains.jpg" }, { name: "Men's Bracelets", img: "m-bracelets.jpg" }, { name: "Men's Rings", img: "m-rings.jpg" }, { name: "Men's Belt", img: "m-belt.jpg" }],
    "Bags": [{ name: "Handbags", img: "handbags.jpg" }, { name: "Clutches", img: "clutches.jpg" }, { name: "Totes", img: "totes.jpg" }, { name: "Sling bags", img: "slingbags.jpg" }, { name: "Backpacks", img: "backpacks.jpg" }, { name: "Messenger bags", img: "messenger.jpg" }, { name: "Laptop bags", img: "laptopbags.jpg" }, { name: "Travel duffle", img: "duffle.jpg" }],
    "Sunglasses": [{ name: "Aviators", img: "aviators.jpg" }, { name: "Oversized", img: "oversized.jpg" }, { name: "Square", img: "square.jpg" }, { name: "Round", img: "round.jpg" }, { name: "Sport style", img: "sport.jpg" }],
    "Makeup": [], "Watch":[{ name: "Women's Watches", img: "w-watch.jpg" }, { name: "Men's Watches", img: "m-watch.jpg" }],
    "Footwear":[{ name: "Women Heels", img: "w-heels.jpg" }, { name: "Women Flats", img: "w-flats.jpg" }, { name: "Women Sandals", img: "w-sandals.jpg" }, { name: "Women Boots", img: "w-boots.jpg" }, { name: "Women Shoes", img: "w-shoes.jpg" }, { name: "Men Sneakers", img: "m-sneaks.jpg" }, { name: "Men Formal", img: "m-formal.jpg" }, { name: "Men Loafers", img: "m-loafers.jpg" }, { name: "Men Boots", img: "m-boots.jpg" }],
    "Jackets":[], "Swimwear":[]
};

onAuthStateChanged(auth, (user) => {
    if (!user) window.location.href = "index.html";
});

const gallery = document.getElementById('styleGallery');
const heroBanner = document.getElementById('heroBanner');
const urlParams = new URLSearchParams(window.location.search);
const selectedCategory = urlParams.get('category');
const selectedSub = urlParams.get('sub') ? decodeURIComponent(urlParams.get('sub')) : "";
const subBar = document.getElementById('subCategoryBar');
const subContainer = document.getElementById('subCatContainer');

// --- FIXED BANNER LOGIC ---
if (selectedCategory) {
    if (heroBanner) heroBanner.style.display = "none"; 
    if (categoryMap[selectedCategory] && categoryMap[selectedCategory].length > 0) {
        if(subBar) subBar.style.display = "block";
        if(subContainer) {
            subContainer.innerHTML = ""; 
            categoryMap[selectedCategory].forEach(item => {
                const isActive = selectedSub === item.name ? 'active' : '';
                const pill = document.createElement('div');
                pill.className = `visual-sub-pill ${isActive}`;
                pill.style.backgroundImage = `url('${item.img}')`;
                pill.innerHTML = `<span>${item.display || item.name}</span>`;
                pill.addEventListener('click', () => filterSub(item.name));
                subContainer.appendChild(pill);
            });
        }
    } else {
        if(subBar) subBar.style.display = "none";
    }
} else {
    if (heroBanner && window.location.pathname.includes('user-dashboard.html')) {
        heroBanner.style.display = "flex";
    } else if (heroBanner) {
        heroBanner.style.display = "none";
    }
    if (subBar) subBar.style.display = "none";
}

// --- Firestore Query Logic ---
let baseQuery;
if (selectedCategory && selectedSub && selectedSub !== "") {
    baseQuery = query(collection(db, "stylingItems"), where("category", "==", selectedCategory), where("subCategory", "==", selectedSub.trim()), orderBy("createdAt", "desc"));
} else if (selectedCategory) {
    baseQuery = query(collection(db, "stylingItems"), where("category", "==", selectedCategory), orderBy("createdAt", "desc"));
} else {
    baseQuery = query(collection(db, "stylingItems"), orderBy("createdAt", "desc"));
}

onSnapshot(baseQuery, (snapshot) => {
    if (gallery) {
        gallery.innerHTML = "";
        if (snapshot.empty) {
            gallery.innerHTML = `<h3 style="text-align:center; width:100%;">No items found.</h3>`;
            return;
        }
        snapshot.forEach(async (docSnap) => {
            const data = docSnap.data();
            const itemId = docSnap.id;
            let flagColor = "rgba(26,25,24,0.65)";
            let heartColor = "rgba(26,25,24,0.65)";

            if (auth.currentUser) {
                const saveRef = doc(db, "users", auth.currentUser.uid, "savedItems", itemId);
                const saveDoc = await getDoc(saveRef);
                if (saveDoc.exists()) flagColor = "#4E5B3E"; 

                const likeRef = doc(db, "users", auth.currentUser.uid, "likedItems", itemId);
                const likeDoc = await getDoc(likeRef);
                if (likeDoc.exists()) heartColor = "#8C2D2B"; 
            }

            const card = document.createElement('div');
            card.className = "style-card";
            card.style.position = "relative";
            card.innerHTML = `
                <img src="${data.imageUrl}" alt="${data.name}" onclick="window.location.href='item-details.html?id=${itemId}'" style="width:100%; border-radius: 10px; cursor: pointer;">
                <div style="position: absolute; top: 10px; right: 10px; display: flex; gap: 8px; z-index: 10;">
                    <div class="action-btn" onclick="event.stopPropagation(); toggleLikeItem('${itemId}', this)">
                        <span class="heart-icon" style="color: ${heartColor}; font-size: 18px; line-height: 1;">❤</span>
                    </div>
                    <div class="action-btn" onclick="event.stopPropagation(); toggleSaveItem('${itemId}', this)">
                        <svg id="svg-${itemId}" width="16" height="16" viewBox="0 0 24 24" fill="${flagColor}" xmlns="http://www.w3.org/2000/svg">
                            <path d="M5 3H19C20.1 3 21 3.9 21 5V21L12 17.25L3 21V5C3 3.9 3.9 3 5 3Z" />
                        </svg>
                    </div>
                </div>
                <div class="style-card-info" style="padding: 10px;">
                    <h4 style="margin: 5px 0;">${data.name}</h4>
                    <p style="color: #4E5B3E; font-weight: bold; font-size: 11px;">
                        ${data.category} ${data.subCategory && data.subCategory !== 'General' ? '• ' + data.subCategory : ''}
                    </p>
                </div>`;
            gallery.appendChild(card);
        });
    }
});

window.filterSub = (sub) => { 
    const encodedSub = encodeURIComponent(sub);
    window.location.href = `user-dashboard.html?category=${selectedCategory}&sub=${encodedSub}`;
};

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) { 
    logoutBtn.addEventListener('click', (e) => { 
        e.preventDefault();
        signOut(auth).then(() => window.location.href = "index.html"); 
    }); 
}

const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase().trim();
        const allCards = document.querySelectorAll('.style-card');
        allCards.forEach(card => {
            const title = card.querySelector('h4').innerText.toLowerCase();
            const tags = card.querySelector('p').innerText.toLowerCase();
            if (title.includes(searchTerm) || tags.includes(searchTerm)) {
                card.style.display = "inline-block";
            } else {
                card.style.display = "none";
            }
        });
    });
}

window.toggleSaveItem = async (itemId, element) => {
    const user = auth.currentUser;
    if (!user) return;

    const svgPath = document.querySelector(`#svg-${itemId} path`);
    const saveRef = doc(db, "users", user.uid, "savedItems", itemId);

    try {
        const docSnap = await getDoc(saveRef);

        const itemDoc = await getDoc(doc(db, "stylingItems", itemId));
        const itemData = itemDoc.exists() ? itemDoc.data() : null;

        let savedItems = JSON.parse(localStorage.getItem('savedItems') || '[]');

        if (docSnap.exists()) {
            await deleteDoc(saveRef);
            if (svgPath) svgPath.setAttribute('fill', 'rgba(26,25,24,0.65)');

            savedItems = savedItems.filter(item => item.id !== itemId);
            localStorage.setItem('savedItems', JSON.stringify(savedItems));

        } else {
            await setDoc(saveRef, { savedAt: new Date(), itemId: itemId });
            if (svgPath) svgPath.setAttribute('fill', '#4E5B3E');

            if (itemData) {
                const newItem = {
                    id: itemId,
                    url: itemData.imageUrl,
                    title: itemData.name
                };

                const alreadyExists = savedItems.some(item => item.id === itemId);

                if (!alreadyExists) {
                    savedItems.push(newItem);
                    localStorage.setItem('savedItems', JSON.stringify(savedItems));
                }
            }
        }

    } catch (error) {
        console.error(error);
    }
};

window.toggleLikeItem = async (itemId, element) => {
    const user = auth.currentUser;
    if (!user) return;

    const icon = element.querySelector('.heart-icon');
    const likeRef = doc(db, "users", user.uid, "likedItems", itemId);

    try {
        const docSnap = await getDoc(likeRef);

        const itemDoc = await getDoc(doc(db, "stylingItems", itemId));
        const itemData = itemDoc.exists() ? itemDoc.data() : null;

        let likedItems = JSON.parse(localStorage.getItem('likedItems') || '[]');

        if (docSnap.exists()) {
            await deleteDoc(likeRef);
            if (icon) icon.style.color = "rgba(26,25,24,0.65)";

            likedItems = likedItems.filter(item => item.id !== itemId);
            localStorage.setItem('likedItems', JSON.stringify(likedItems));

        } else {
            await setDoc(likeRef, { likedAt: new Date(), itemId: itemId });
            if (icon) icon.style.color = "#8C2D2B";

            if (itemData) {
                const newItem = {
                    id: itemId,
                    url: itemData.imageUrl,
                    title: itemData.name
                };

                const alreadyExists = likedItems.some(item => item.id === itemId);

                if (!alreadyExists) {
                    likedItems.push(newItem);
                    localStorage.setItem('likedItems', JSON.stringify(likedItems));
                }
            }
        }

    } catch (error) {
        console.error(error);
    }
};

window.addEventListener('DOMContentLoaded', () => {
    const userName = localStorage.getItem('userName');
    const userAvatar = localStorage.getItem('userAvatar');
    const profileCircle = document.querySelector('.nav-right .user-profile-circle');

    if (userName && profileCircle) {
        profileCircle.textContent = userName.charAt(0).toUpperCase();
    }
    
    if (userAvatar && profileCircle) {
        profileCircle.innerHTML = `<img src="${userAvatar}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
    }
});

function saveItem(imageUrl, title) {

    let savedItems = JSON.parse(localStorage.getItem('savedItems') || '[]');

    const newItem = {
        id: Date.now().toString(),
        image: imageUrl,
        title: title
    };

    const alreadySaved = savedItems.some(item => item.image === imageUrl);

    if (!alreadySaved) {
        savedItems.push(newItem);
        localStorage.setItem('savedItems', JSON.stringify(savedItems));
        alert("Item Saved ❤️");
    } else {
        alert("Already Saved!");
    }
}