import { auth, db } from "./firebase.js";

import {
  signOut,
  deleteUser,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

import {
  doc,
  getDoc,
  addDoc,
  collection,
  getDocs,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

/* =====================
   ELEMENTS
===================== */
const teacherNameEl = document.getElementById("teacherName");
const dutyDate = document.getElementById("dutyDate");
const dayName = document.getElementById("dayName");

const presentInput = document.getElementById("presentInput");
const absentInput = document.getElementById("absentInput");
const totalInput = document.getElementById("totalInput");

const classSelect = document.getElementById("classSelect");
const absentNamesInput = document.getElementById("absentNamesInput");
const addClassBtn = document.getElementById("addClassBtn");
const tableBody = document.getElementById("tableBody");

const saveBtn = document.getElementById("saveBtn");
const exportBtn = document.getElementById("exportBtn");
const deleteBtn = document.getElementById("deleteBtn");
const logoutBtn = document.getElementById("logoutBtn");

/* =====================
   AUTH STATE
===================== */
onAuthStateChanged(auth, async (user) => {
  if (!user && teacherNameEl) {
    window.location.href = "index.html";
  }

  if (user && teacherNameEl) {
    const snap = await getDoc(doc(db, "teachers", user.uid));
    teacherNameEl.textContent = snap.data().name;
  }
});

/* =====================
   DATE → DAY
===================== */
if (dutyDate && dayName) {
  dutyDate.onchange = () => {
    const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const d = new Date(dutyDate.value);
    dayName.textContent = days[d.getDay()];
  };
}

/* =====================
   AUTO TOTAL
===================== */
function calcTotal() {
  if (!presentInput || !absentInput || !totalInput) return;
  const p = Number(presentInput.value) || 0;
  const a = Number(absentInput.value) || 0;
  totalInput.value = p + a;
}

presentInput?.addEventListener("input", calcTotal);
absentInput?.addEventListener("input", calcTotal);

/* =====================
   ADD CLASS ROW
===================== */
if (addClassBtn && tableBody) {
  addClassBtn.onclick = () => {
    const cls = classSelect.value;
    const present = Number(presentInput.value);
    const absent = Number(absentInput.value);
    const total = present + absent;
    const names = absentNamesInput.value;

    if (!cls || present < 0 || absent < 0) {
      alert("Fill class, present & absent correctly");
      return;
    }

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${cls}</td>
      <td>${present}</td>
      <td>${absent}</td>
      <td>${total}</td>
      <td>${names}</td>
      <td>
        <button class="edit">Edit</button>
        <button class="remove">Remove</button>
      </td>
    `;

    tableBody.appendChild(tr);

    presentInput.value = "";
    absentInput.value = "";
    totalInput.value = "";
    absentNamesInput.value = "";
  };
}

/* =====================
   EDIT & REMOVE
===================== */
tableBody?.addEventListener("click", (e) => {
  const row = e.target.closest("tr");
  if (!row) return;

  if (e.target.classList.contains("remove")) row.remove();

  if (e.target.classList.contains("edit")) {
    classSelect.value = row.children[0].textContent;
    presentInput.value = row.children[1].textContent;
    absentInput.value = row.children[2].textContent;
    absentNamesInput.value = row.children[4].textContent;
    calcTotal();
    row.remove();
  }
});

/* =====================
   SAVE TO FIRESTORE
===================== */
if (saveBtn) {
  saveBtn.onclick = async () => {
    if (!tableBody || tableBody.children.length === 0) {
      alert("No data to save");
      return;
    }

    const rows = [...tableBody.children].map(row => ({
      class: row.children[0].textContent,
      present: row.children[1].textContent,
      absent: row.children[2].textContent,
      total: row.children[3].textContent,
      absentNames: row.children[4].textContent
    }));

    await addDoc(collection(db, "todRecords"), {
      teacherId: auth.currentUser.uid,
      teacherName: teacherNameEl.textContent,
      date: dutyDate.value,
      day: dayName.textContent,
      records: rows,
      time: Date.now()
    });

    alert("Saved successfully ✅");
  };
}

exportBtn?.addEventListener("click", () => {
  if (!tableBody || tableBody.children.length === 0) {
    alert("No data to export");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // --- Add Logo ---
  const img = new Image();
  img.src = "Screenshot_20260201_085443.jpg"; // your logo path
  img.onload = () => {

    // Draw logo (x, y, width, height)
    doc.addImage(img, "JPEG", 14, 10, 25, 25);

    // --- Add School Name ---
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Lower Niger River Basin Staff College", 105, 20, { align: "center" });

    // --- Add Teacher & Date ---
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Teacher: ${teacherNameEl.textContent}`, 14, 40);
    doc.text(`Date: ${dutyDate.value} (${dayName.textContent})`, 14, 46);

    // --- Add Table ---
    doc.autoTable({
      startY: 55,
      theme: 'grid',
      head: [["Class", "Present", "Absent", "Total", "Absent Names"]],
      body: [...tableBody.rows].map(row => [
        row.cells[0].textContent,
        row.cells[1].textContent,
        row.cells[2].textContent,
        row.cells[3].textContent,
        row.cells[4].textContent
      ]),
      headStyles: { fillColor: [34, 197, 94] },
      styles: { fontSize: 10 }
    });

    // --- Save PDF ---
    doc.save(`TOD_${teacherNameEl.textContent}_${dutyDate.value}.pdf`);
  };
});
/* =====================
   DELETE ACCOUNT
===================== */
if (deleteBtn) {
  deleteBtn.onclick = async () => {
    if (!confirm("Delete account and all records?")) return;

    const q = await getDocs(collection(db, "todRecords"));
    q.forEach(d => deleteDoc(d.ref));

    await deleteUser(auth.currentUser);
    window.location.href = "index.html";
  };
}

/* =====================
   LOGOUT
===================== */
logoutBtn?.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});