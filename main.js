import {
    auth, db, provider, isConfigured,
    signInWithPopup, signOut, onAuthStateChanged,
    collection, addDoc, query, orderBy, onSnapshot, serverTimestamp
} from './firebase.js';

const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const userProfile = document.getElementById('userProfile');
const userAvatar = document.getElementById('userAvatar');
const userName = document.getElementById('userName');
const messageForm = document.getElementById('messageForm');
const messageInput = document.getElementById('messageInput');
const messagesList = document.getElementById('messagesList');
const setupOverlay = document.getElementById('setupOverlay');
const closeOverlay = document.getElementById('closeOverlay');

// Show setup overlay if not configured
if (!isConfigured) {
    setupOverlay.classList.remove('hidden');
}

closeOverlay.addEventListener('click', () => {
    setupOverlay.classList.add('hidden');
});

// Auth Logic
if (isConfigured) {
    loginBtn.addEventListener('click', async () => {
        try {
            await signInWithPopup(auth, provider);
        } catch (error) {
            console.error("Login failed:", error);
            alert("Login failed. Check console for details.");
        }
    });

    logoutBtn.addEventListener('click', () => signOut(auth));

    onAuthStateChanged(auth, (user) => {
        if (user) {
            loginBtn.classList.add('hidden');
            userProfile.classList.remove('hidden');
            userAvatar.src = user.photoURL || 'https://via.placeholder.com/40';
            userName.textContent = user.displayName;
        } else {
            loginBtn.classList.remove('hidden');
            userProfile.classList.add('hidden');
        }
    });

    // Firestore Logic
    messageForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = messageInput.value.trim();
        if (!text) return;

        try {
            if (!auth.currentUser) {
                alert("Please login to post messages!");
                return;
            }

            await addDoc(collection(db, "messages"), {
                text,
                uid: auth.currentUser.uid,
                displayName: auth.currentUser.displayName,
                photoURL: auth.currentUser.photoURL,
                createdAt: serverTimestamp()
            });

            messageInput.value = '';
        } catch (error) {
            console.error("Error adding document: ", error);
            alert("Error posting message. Make sure Firestore rules allow writes.");
        }
    });

    // Listen for messages
    const q = query(collection(db, "messages"), orderBy("createdAt", "desc"));
    onSnapshot(q, (snapshot) => {
        messagesList.innerHTML = '';
        if (snapshot.empty) {
            messagesList.innerHTML = '<div class="loading-state"><p>No messages yet. Be the first!</p></div>';
            return;
        }

        snapshot.forEach((doc) => {
            const data = doc.data();
            const time = data.createdAt ? new Date(data.createdAt.seconds * 1000).toLocaleTimeString() : 'Just now';

            const messageEl = document.createElement('div');
            messageEl.className = 'message-item';
            messageEl.innerHTML = `
                <div class="message-header">
                    <img class="message-avatar" src="${data.photoURL || 'https://via.placeholder.com/24'}" alt="Avatar">
                    <span class="message-user">${data.displayName || 'Anonymous'}</span>
                    <span class="message-time">${time}</span>
                </div>
                <div class="message-content">${escapeHTML(data.text)}</div>
            `;
            messagesList.appendChild(messageEl);
        });
    });
} else {
    messagesList.innerHTML = '<div class="loading-state"><p>Firebase is not configured. Please see instructions.</p></div>';
}

function escapeHTML(str) {
    const p = document.createElement('p');
    p.textContent = str;
    return p.innerHTML;
}
