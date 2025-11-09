
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-analytics.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import {
  getDatabase,
  ref,
  push,
  onChildAdded,
  onChildChanged,
  onChildRemoved,
  update,
  remove,
  query,
  orderByChild,
  get,
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDsIzPI10170zH2P1yIlM3todqUIxqTweY",
  authDomain: "realtime-chatapp-ea36d.firebaseapp.com",
  databaseURL: "https://realtime-chatapp-ea36d-default-rtdb.firebaseio.com",
  projectId: "realtime-chatapp-ea36d",
  storageBucket: "realtime-chatapp-ea36d.appspot.com",
  messagingSenderId: "481533798889",
  appId: "1:481533798889:web:7deb6a476d4c4d414a4378",
  measurementId: "G-3Z8XFFWWQ2",
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const analytics = getAnalytics(app);
const provider = new GoogleAuthProvider();
const db = getDatabase(app);

// ✅ Global variables
let listenersInitialized = false;
const loadedMessages = new Set();

/* -------------------- AUTH SECTION -------------------- */

// ✅ Sign Up
document.getElementById("signup-btn")?.addEventListener("click", () => {
  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value.trim();
  const confirmPassword = document.getElementById("confirm-password").value.trim();

  if (password !== confirmPassword)
    return Swal.fire("Oops!", "Passwords don't match!", "warning");

  if (password.length < 6)
    return Swal.fire("Weak Password", "Password must be at least 6 characters.", "info");

  Swal.fire({
    title: "Creating your account...",
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
  });

  createUserWithEmailAndPassword(auth, email, password)
    .then(() => {
      Swal.fire({
        icon: "success",
        title: "Account Created!",
        text: "Welcome to the chat app 🎉",
        showConfirmButton: false,
        timer: 2000,
      }).then(() => {
        window.location.href = "welcome.html";
      });
    })
    .catch((e) => Swal.fire("Signup Failed", e.message, "error"));
});

// ✅ Login
document.getElementById("login-btn")?.addEventListener("click", () => {
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value.trim();

  if (!email || !password)
    return Swal.fire("Missing Info", "Please enter both email and password.", "warning");

  Swal.fire({
    title: "Signing you in...",
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
  });

  signInWithEmailAndPassword(auth, email, password)
    .then(() => {
      Swal.fire({
        icon: "success",
        title: "Login Successful!",
        showConfirmButton: false,
        timer: 1500,
      }).then(() => {
        window.location.href = "welcome.html";
      });
    })
    .catch((e) => Swal.fire("Login Failed", e.message, "error"));
});

// ✅ Google Login
document.getElementById("google-btn")?.addEventListener("click", () => {
  Swal.fire({
    title: "Connecting to Google...",
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
  });

  signInWithPopup(auth, provider)
    .then(() => {
      Swal.fire({
        icon: "success",
        title: "Welcome!",
        text: "Logged in with Google successfully.",
        showConfirmButton: false,
        timer: 1500,
      }).then(() => {
        window.location.href = "welcome.html";
      });
    })
    .catch((e) => Swal.fire("Google Sign-In Failed", e.message, "error"));
});

// ✅ Logout
document.getElementById("logout-btn")?.addEventListener("click", () => {
  Swal.fire({
    title: "Are you sure you want to logout?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Yes, logout",
    cancelButtonText: "Cancel",
  }).then((result) => {
    if (result.isConfirmed) {
      Swal.fire({
        title: "Logging out...",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      signOut(auth)
        .then(() => {
          Swal.fire({
            icon: "success",
            title: "Logged out successfully!",
            showConfirmButton: false,
            timer: 1500,
          }).then(() => {
            window.location.href = "index.html";
          });
        })
        .catch((e) => Swal.fire("Error", e.message, "error"));
    }
  });
});

// ✅ Password Reset
document.getElementById("reset-password-link")
  ?.addEventListener("click", (e) => {
    e.preventDefault();

    Swal.fire({
      title: "Reset Password",
      text: "Enter your email to receive a reset link:",
      input: "email",
      inputPlaceholder: "yourname@example.com",
      showCancelButton: true,
      confirmButtonText: "Send",
      cancelButtonText: "Cancel",
      inputValidator: (value) => {
        if (!value.trim()) return "Please enter your email!";
      },
    }).then((result) => {
      if (result.isConfirmed) {
        sendPasswordResetEmail(auth, result.value)
          .then(() => Swal.fire("Sent!", "Check your inbox.", "success"))
          .catch((e) => Swal.fire("Error", e.message, "error"));
      }
    });
  });

/* -------------------- USER + THEME -------------------- */

// ✅ Show user email
onAuthStateChanged(auth, (user) => {
  if (user && window.location.pathname.includes("welcome.html")) {
    document.getElementById("user-email").textContent = user.email;
  } else if (!user && window.location.pathname.includes("welcome.html")) {
    window.location.href = "index.html";
  }
});

// ✅ Username save
document.getElementById("save-username")?.addEventListener("click", () => {
  const username = document.getElementById("username").value.trim();
  if (!username) return Swal.fire("Oops!", "Please enter a username.", "warning");
  localStorage.setItem("chatUsername", username);
  window.location.href = "chat.html";
});

document.getElementById("skip-btn")?.addEventListener("click", () => {
  localStorage.setItem("chatUsername", "Anonymous");
  window.location.href = "chat.html";
});

// ✅ Theme toggle
document.getElementById("theme-toggle")?.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");
  const icon = document.querySelector("#theme-toggle i");
  if (document.body.classList.contains("dark-theme")) {
    icon.className = "fas fa-sun";
    localStorage.setItem("theme", "dark");
  } else {
    icon.className = "fas fa-moon";
    localStorage.setItem("theme", "light");
  }
});
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-theme");
  const icon = document.querySelector("#theme-toggle i");
  if (icon) icon.className = "fas fa-sun";
}

/* -------------------- CHAT SECTION -------------------- */

// ✅ Auth check for chat page
onAuthStateChanged(auth, (user) => {
  if (window.location.pathname.includes("chat.html")) {
    if (!user) {
      window.location.href = "index.html";
    } else {
      if (!localStorage.getItem("chatUsername")) {
        window.location.href = "user.html";
      } else if (!listenersInitialized) {
        initializeChatListeners();
        listenersInitialized = true;
      }
    }
  }

  if (window.location.pathname.includes("user.html") && !user) {
    window.location.href = "index.html";
  }
});

// ✅ Send message
window.sendMessage = function () {
  const messageInput = document.getElementById("message");
  const message = messageInput.value.trim();
  const username = localStorage.getItem("chatUsername") || "Anonymous";
  if (message === "") return;

  push(ref(db, "messages"), {
    name: username,
    text: message,
    uid: auth.currentUser.uid,
    timestamp: Date.now(),
  })
    .then(() => {
      messageInput.value = "";
    })
    .catch((e) => Swal.fire("Error", "Failed to send: " + e.message, "error"));
};

// ✅ Edit message
function editMessage(key, currentText) {
  Swal.fire({
    title: "Edit Message",
    input: "text",
    inputValue: currentText,
    showCancelButton: true,
    confirmButtonText: "Save",
    cancelButtonText: "Cancel",
    inputValidator: (value) => {
      if (!value.trim()) return "Message cannot be empty!";
    },
  }).then((result) => {
    if (result.isConfirmed && result.value !== currentText) {
      update(ref(db, `messages/${key}`), {
        text: result.value,
        edited: true,
      }).catch((e) => Swal.fire("Error", "Edit failed: " + e.message, "error"));
    }
  });
}

// ✅ Delete message
function deleteMessage(key) {
  Swal.fire({
    title: "Are you sure?",
    text: "This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel",
  }).then((result) => {
    if (result.isConfirmed) {
      remove(ref(db, `messages/${key}`))
        .then(() => Swal.fire("Deleted!", "Message has been deleted.", "success"))
        .catch((e) => Swal.fire("Error", "Delete failed: " + e.message, "error"));
    }
  });
}

// ✅ Escape HTML
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ✅ Create message element
function createMessageElement(snapshot, data) {
  const el = document.createElement("div");
  const isOwn = data.uid === auth.currentUser?.uid;
  el.className = `message ${isOwn ? "own" : "other"}`;
  el.setAttribute("data-message-id", snapshot.key);

  const time = new Date(data.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  const escaped = escapeHtml(data.text).replace(/\n/g, "<br>");

  el.innerHTML = `
    <div class="message-header">${escapeHtml(data.name)}</div>
    <div class="message-text">${escaped}${
    data.edited ? ' <span class="edited-badge">(edited)</span>' : ""
  }</div>
    <div class="message-time">${time}</div>
    ${
      isOwn
        ? `<div class="message-actions">
            <button class="edit-btn" data-key="${snapshot.key}" data-text="${escapeHtml(data.text)}"><i class="fas fa-edit"></i></button>
            <button class="delete-btn" data-key="${snapshot.key}"><i class="fas fa-trash"></i></button>
          </div>`
        : ""
    }`;

  if (isOwn) {
    el.querySelector(".edit-btn").addEventListener("click", (e) =>
      editMessage(
        e.target.closest("button").dataset.key,
        e.target.closest("button").dataset.text
      )
    );
    el.querySelector(".delete-btn").addEventListener("click", (e) =>
      deleteMessage(e.target.closest("button").dataset.key)
    );
  }

  return el;
}

// ✅ Initialize chat listeners
function initializeChatListeners() {
  if (listenersInitialized) return;
  listenersInitialized = true;

  const box = document.getElementById("messages");
  if (!box) return;
  const q = query(ref(db, "messages"), orderByChild("timestamp"));

  get(q).then((snap) => {
    if (snap.exists()) {
      const msgs = [];
      snap.forEach((c) => msgs.push({ key: c.key, data: c.val() }));
      msgs.sort((a, b) => a.data.timestamp - b.data.timestamp);
      msgs.forEach((m) => {
        box.appendChild(createMessageElement({ key: m.key }, m.data));
        loadedMessages.add(m.key);
      });
      box.scrollTop = box.scrollHeight;
    }
  });

  onChildAdded(q, (snap) => {
    if (loadedMessages.has(snap.key)) return;
    loadedMessages.add(snap.key);
    box.appendChild(createMessageElement(snap, snap.val()));
    box.scrollTop = box.scrollHeight;
  });

  onChildChanged(q, (snap) => {
    const ex = document.querySelector(`[data-message-id="${snap.key}"]`);
    if (ex) ex.replaceWith(createMessageElement(snap, snap.val()));
  });

  onChildRemoved(q, (snap) => {
    const el = document.querySelector(`[data-message-id="${snap.key}"]`);
    if (el) {
      el.style.animation = "message-remove 0.3s ease";
      setTimeout(() => el.remove(), 300);
    }
  });
}

// ✅ Send message on Enter key
document.getElementById("message")?.addEventListener("keypress", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

// ✅ Send message on button click
document.addEventListener("DOMContentLoaded", () => {
  const sendBtn = document.getElementById("send-btn");
  if (sendBtn) {
    sendBtn.addEventListener("click", () => {
      if (typeof sendMessage === "function") sendMessage();
    });
  }
});
