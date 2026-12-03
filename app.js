import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// Your ZaiBrows Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDxkbjp8qhoOPR-pvFYbYqTNDkSuyAJKRY",
  authDomain: "zaibrows-14940.firebaseapp.com",
  projectId: "zaibrows-14940",
  storageBucket: "zaibrows-14940.firebasestorage.app",
  messagingSenderId: "1065446354214",
  appId: "1:1065446354214:web:8e17bd43fbc5c9c022e5e7",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Page elements
const $ = (id) => document.getElementById(id);
const loadingEl = $("loading");
const loginView = $("login-view");
const homeView = $("home-view");
const errorEl = $("error");
const googleBtn = $("google-btn");
const googleLabel = $("google-label");

const ERROR_MESSAGES = {
  "auth/popup-closed-by-user": "The sign-in window was closed before finishing. Try again.",
  "auth/cancelled-popup-request": "Another sign-in window is already open.",
  "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.",
  "auth/unauthorized-domain": "This website address isn't authorized yet. In Firebase, go to Authentication > Settings > Authorized domains and add it.",
  "auth/operation-not-allowed": "Google sign-in is turned off. In Firebase, go to Authentication > Sign-in method and enable Google.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
};

function showError(error) {
  errorEl.textContent =
    ERROR_MESSAGES[error.code] || "Something went wrong. Please try again.";
  errorEl.hidden = false;
  console.error(error);
}

googleBtn.addEventListener("click", async () => {
  errorEl.hidden = true;
  googleBtn.disabled = true;
  googleLabel.textContent = "Opening Google…";

  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithPopup(auth, provider);
  } catch (error) {
    showError(error);
  } finally {
    googleBtn.disabled = false;
    googleLabel.textContent = "Continue with Google";
  }
});

$("logout-btn").addEventListener("click", () => signOut(auth));

function setPhoto(img, url) {
  if (url) {
    img.src = url;
    img.hidden = false;
  } else {
    img.removeAttribute("src");
    img.hidden = true;
  }
}

// Runs on page load and every time someone logs in or out
onAuthStateChanged(auth, (user) => {
  loadingEl.hidden = true;
  loginView.hidden = !!user;
  homeView.hidden = !user;

  if (!user) return;

  const fullName = user.displayName || "friend";
  const firstName = fullName.split(" ")[0];

  $("name").textContent = firstName;
  $("chip-name").textContent = firstName;
  $("detail-name").textContent = fullName;
  $("detail-email").textContent = user.email || "Not shared";
  $("detail-last").textContent = user.metadata.lastSignInTime
    ? new Date(user.metadata.lastSignInTime).toLocaleString()
    : "Just now";

  setPhoto($("photo"), user.photoURL);
  setPhoto($("chip-photo"), user.photoURL);
});
