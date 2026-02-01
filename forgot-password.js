import { auth } from "/firebase.js";
import { sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// Wait until DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {
  const resetBtn = document.getElementById("resetBtn");

  if (!resetBtn) return;

  resetBtn.addEventListener("click", async (e) => {
    e.preventDefault();

    const email = document.getElementById("resetEmail").value;
    if (!email) {
      showPopup("Please enter your email 📧", false);
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      showPopup("Password reset link sent! Check your email ✅", true);
    } catch (err) {
      showPopup(err.message, false);
    }
  });
});

// Popup functions
function showPopup(message, success) {
  const popup = document.getElementById("popup");
  const msg = document.getElementById("popupMsg");

  if (!popup || !msg) return;

  msg.textContent = message;
  popup.style.display = "flex";

  // Optional auto-close after 3 seconds if success
  if (success) {
    setTimeout(() => closePopup(), 3000);
  }
}

function closePopup() {
  const popup = document.getElementById("popup");
  if (popup) popup.style.display = "none";
}