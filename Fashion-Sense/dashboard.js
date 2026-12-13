import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import {
    getFirestore,
    collection,
    addDoc,
    onSnapshot,
    doc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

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

const categoryMap = {
    "Women": ["Classy Outfits", "Casual Outfits", "Traditional", "Sarees", "Kurtis", "Lehngas", "Party Wear"],
    "Men": ["Classy Outfits", "Casual Outfits", "Traditional", "Formals Outfits", "Suits"],
    "Hair Care": ["General"],
    "Body Care": ["General"],
    "Makeup": ["General"],
    "Accessories": [
        "Women's Earrings", "Women's Rings", "Women's Bangles", "Women's Anklets",
        "Women's Necklaces", "Women's Nosering", "Women's Waist Chain", "Women's Belt",
        "Men's Chains", "Men's Bracelets", "Men's Rings", "Men's Belt"
    ],
    "Bags": ["Handbags", "Clutches", "Totes", "Sling bags", "Backpacks", "Messenger bags", "Laptop bags", "Travel duffle"],
    "Sunglasses": ["Aviators", "Oversized", "Square", "Round", "Sport style"],
    "Watch": ["Women's Watches", "Men's Watches"],
    "Footwear": ["Women Heels", "Women Flats", "Women Sandals", "Women Boots", "Women Shoes", "Men Sneakers", "Men Formal", "Men Loafers", "Men Boots"],
    "Jackets": ["Denim Jackets", "Leather Jackets", "Bomber Jackets", "Blazers", "trench / Winter Coats"],
    "Swimwear": ["Bikinis", "One-Piece", "Resort Cover-Ups", "Swim Shorts"]
};

// --- MODE SWITCHER (ADD vs DELETE) ---
const showAddBtn = document.getElementById("showAddBtn");
const showDeleteBtn = document.getElementById("showDeleteBtn");
const addPanel = document.getElementById("addPanel");
const deletePanel = document.getElementById("deletePanel");
const adminSearchInput = document.getElementById("adminSearchInput");
const adminItemCount = document.getElementById("adminItemCount");

if (showAddBtn && showDeleteBtn && addPanel && deletePanel) {
    showAddBtn.addEventListener("click", () => {
        showAddBtn.classList.add("active");
        showDeleteBtn.classList.remove("active");
        addPanel.classList.remove("hidden-panel");
        deletePanel.classList.add("hidden-panel");
    });

    showDeleteBtn.addEventListener("click", () => {
        showDeleteBtn.classList.add("active");
        showAddBtn.classList.remove("active");
        deletePanel.classList.remove("hidden-panel");
        addPanel.classList.add("hidden-panel");
        drawFilteredAdminItems();
    });
}

onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.href = "index.html";
    } else {
        renderAdminItems();
    }
});

// --- LIVE PREVIEW LOGIC ---
const imageInput = document.getElementById('itemImageUrl');
if (imageInput) {
    imageInput.addEventListener('input', (e) => {
        const url = e.target.value.trim();
        const previewImg = document.getElementById('imagePreview');
        if (previewImg) {
            if (url) {
                previewImg.src = url;
                previewImg.style.display = "block";
            } else {
                previewImg.src = "";
                previewImg.style.display = "none";
            }
        }
    });
}

// --- DYNAMIC DROPDOWN LOGIC ---
const categorySelect = document.getElementById('category');
if (categorySelect) {
    categorySelect.addEventListener('change', (e) => {
        const selectedCat = e.target.value;
        const subCatSelect = document.getElementById('subCategory');

        if (subCatSelect) {
            const subs = categoryMap[selectedCat] || ["General"];
            if (subs.length === 1 && subs[0] === "General") {
                subCatSelect.innerHTML = `<option value="General" selected>General (${selectedCat})</option>`;
                subCatSelect.disabled = true;
            } else {
                subCatSelect.disabled = false;
                subCatSelect.innerHTML = '<option value="" disabled selected>-- Select Sub-Category --</option>';
                subs.forEach(sub => {
                    const option = document.createElement('option');
                    option.value = sub;
                    option.textContent = sub;
                    subCatSelect.appendChild(option);
                });
            }
        }
    });
}

// --- FORM SUBMISSION ---
const addItemForm = document.getElementById('addItemForm');
if (addItemForm) {
    addItemForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const imageUrl = document.getElementById('itemImageUrl').value.trim();
        const category = document.getElementById('category').value;
        const subCategory = document.getElementById('subCategory').value || "General";
        const itemName = document.getElementById('itemName').value.trim();
        const itemDescription = document.getElementById('itemDescription').value.trim();

        if (!itemName || !category || !imageUrl) {
            alert("Please fill in the title, category, and image URL.");
            return;
        }

        try {
            const itemData = {
                name: itemName,
                category: category,
                subCategory: subCategory,
                description: itemDescription,
                imageUrl: imageUrl,
                createdAt: serverTimestamp()
            };

            await addDoc(collection(db, "stylingItems"), itemData);
            alert(`Success! Saved to ${category} ${subCategory !== 'General' ? '> ' + subCategory : ''}`);

            addItemForm.reset();

            const previewImg = document.getElementById('imagePreview');
            if (previewImg) {
                previewImg.style.display = "none";
                previewImg.src = "";
            }

            const subCatSelect = document.getElementById('subCategory');
            if (subCatSelect) {
                subCatSelect.disabled = false;
                subCatSelect.innerHTML = '<option value="" disabled selected>Select Category First</option>';
            }
        } catch (err) {
            alert("Error: " + err.message);
        }
    });
}

// --- SHOW ALL & DELETE STYLING ITEMS ---
const adminItemsList = document.getElementById("adminItemsList");
let allAdminItems = [];

function drawFilteredAdminItems() {
    if (!adminItemsList) return;

    const query = (adminSearchInput?.value || "").trim().toLowerCase();
    const filtered = allAdminItems.filter(({ data }) => {
        if (!query) return true;
        const text = `${data.name || ""} ${data.category || ""} ${data.subCategory || ""} ${data.description || ""}`.toLowerCase();
        return text.includes(query);
    });

    if (adminItemCount) {
        adminItemCount.textContent = `Showing ${filtered.length} of ${allAdminItems.length} items`;
    }

    adminItemsList.innerHTML = "";

    if (allAdminItems.length === 0) {
        adminItemsList.innerHTML = `<p style="color: var(--earth-muted); margin: 0;">No styling items in database yet.</p>`;
        return;
    }

    if (filtered.length === 0) {
        adminItemsList.innerHTML = `<p style="color: var(--earth-muted); margin: 0;">No items match "${adminSearchInput.value}".</p>`;
        return;
    }

    filtered.forEach(({ id, data: item }) => {
        const row = document.createElement("div");
        row.style.cssText = `
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            padding: 10px 12px;
            margin-bottom: 10px;
            background: var(--earth-card);
            border: 1px solid var(--earth-border);
            border-radius: 12px;
        `;

        row.innerHTML = `
            <div style="display: flex; align-items: center; gap: 12px;">
                <img src="${item.imageUrl || ""}" alt="${item.name || "Item"}"
                     style="width: 48px; height: 48px; object-fit: cover; border-radius: 8px; background: var(--earth-bg);">
                <div>
                    <div style="font-weight: 700; font-size: 14px; color: var(--earth-ink);">${item.name || "Untitled"}</div>
                    <div style="font-size: 12px; color: var(--earth-muted);">${item.category || ""}${item.subCategory && item.subCategory !== "General" ? " > " + item.subCategory : ""}</div>
                </div>
            </div>
            <button type="button" data-id="${id}" class="delete-item-btn"
                    style="background: #8C2D2B; color: #F5F2EB; border: none; border-radius: 10px; padding: 8px 12px; font-weight: 700; font-size: 12px; cursor: pointer;">
                Delete
            </button>
        `;

        adminItemsList.appendChild(row);
    });

    document.querySelectorAll(".delete-item-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const id = btn.getAttribute("data-id");
            if (!id) return;
            if (!confirm("Delete this styling item permanently?")) return;

            try {
                await deleteDoc(doc(db, "stylingItems", id));
            } catch (err) {
                alert("Delete failed: " + err.message);
            }
        });
    });
}

function renderAdminItems() {
    if (!adminItemsList) return;

    onSnapshot(collection(db, "stylingItems"), (snapshot) => {
        allAdminItems = [];
        snapshot.forEach((docSnap) => {
            allAdminItems.push({ id: docSnap.id, data: docSnap.data() });
        });
        drawFilteredAdminItems();
    });
}

if (adminSearchInput) {
    adminSearchInput.addEventListener("input", drawFilteredAdminItems);
}

document.getElementById('logoutBtn').addEventListener('click', () => {
    signOut(auth).then(() => window.location.href = "index.html");
});