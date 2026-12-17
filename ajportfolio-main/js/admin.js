import { db, auth } from "./firebase.js";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import {
  collection,
  getDocs,
  doc,
  deleteDoc,
  setDoc,
  query,
  orderBy,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

/* ==========================================================================
1. DOM ELEMENTS (ALWAYS AT THE VERY TOP)
   ========================================================================== */
const loginView = document.getElementById("login-view");
const dashboardView = document.getElementById("dashboard-view");
const loginForm = document.getElementById("login-form");
const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const errorMsg = document.getElementById("error-msg");
const logoutBtn = document.getElementById("logout-btn");

// Projects DOM
const adminProjectsList = document.getElementById("admin-projects-list");
const projectForm = document.getElementById("project-form");
const projectIdInput = document.getElementById("project-id");
const formHeading = document.getElementById("form-heading");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");

const titleInput = document.getElementById("title");
const categoryInput = document.getElementById("category");
const descriptionInput = document.getElementById("description");
const imageInput = document.getElementById("image");
const galleryInput = document.getElementById("gallery");
const websiteInput = document.getElementById("website");
const githubInput = document.getElementById("github");

// Certifications DOM
const adminCertsList = document.getElementById("admin-certs-list");
const certForm = document.getElementById("cert-form");
const certIdInput = document.getElementById("cert-id");
const certFormHeading = document.getElementById("cert-form-heading");
const certSubmitBtn = document.getElementById("cert-submit-btn");
const certCancelBtn = document.getElementById("cert-cancel-btn");

const certTitleInput = document.getElementById("cert-title");
const certIssuerInput = document.getElementById("cert-issuer");
const certYearInput = document.getElementById("cert-year");
const certImageInput = document.getElementById("cert-image");
const certStatusInput = document.getElementById("cert-status");
const certUrlInput = document.getElementById("cert-url");

let currentProjects = [];
let currentCerts = [];

/* ==========================================================================
2. AUTH LISTENERS (LOGIN & LOGOUT)
   ========================================================================== */
onAuthStateChanged(auth, (user) => {
  if (user) {
    loginView.classList.add("hidden");
    dashboardView.classList.remove("hidden");
    loadAdminProjects();
    loadAdminCerts();
  } else {
    loginView.classList.remove("hidden");
    dashboardView.classList.add("hidden");
  }
});

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = loginEmail.value.trim();
    const password = loginPassword.value;
    try {
      errorMsg.style.display = "none";
      await signInWithEmailAndPassword(auth, email, password);
      loginForm.reset();
    } catch (err) {
      errorMsg.style.display = "block";
      errorMsg.textContent = "Error: " + err.message;
    }
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    if (confirm("Are you sure you want to log out?")) {
      await signOut(auth);
    }
  });
}

/* ==========================================================================
3. LOAD PROJECTS & CERTIFICATIONS FROM FIRESTORE
   ========================================================================== */
async function loadAdminProjects() {
  if (!adminProjectsList) return;
  adminProjectsList.innerHTML = `<div class="admin-project-item"><p>Loading projects...</p></div>`;

  try {
    const projectsRef = collection(db, "projects");
    let snapshot;

    try {
      const q = query(projectsRef, orderBy("createdAt", "desc"));
      snapshot = await getDocs(q);
    } catch (orderError) {
      snapshot = await getDocs(projectsRef);
    }

    if (snapshot.empty) {
      adminProjectsList.innerHTML = `<div class="admin-project-item"><p style="color: #8c94a4;">No existing projects found.</p></div>`;
      currentProjects = [];
      return;
    }

    currentProjects = [];
    adminProjectsList.innerHTML = "";

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const id = docSnap.id;
      currentProjects.push({ id, ...data });

      const item = document.createElement("div");
      item.className = "admin-project-item";
      item.innerHTML = `
        <div class="admin-project-info">
          <h3>${escapeHTML(data.title || "Untitled")}</h3>
          <p>Category: ${escapeHTML(data.category || "Uncategorized")} | ID: <code>${id}</code></p>
        </div>
        <div class="action-btns">
          <button class="btn-sm edit-btn" data-id="${id}">Edit</button>
          <button class="btn-sm delete-btn delete" data-id="${id}">Delete</button>
        </div>
      `;
      adminProjectsList.appendChild(item);
    });

    attachProjectListeners();
  } catch (error) {
    adminProjectsList.innerHTML = `<div class="admin-project-item"><p style="color: #ef4444;">Error: ${escapeHTML(error.message)}</p></div>`;
  }
}

async function loadAdminCerts() {
  if (!adminCertsList) return;
  adminCertsList.innerHTML = `<div class="admin-project-item"><p>Loading certifications...</p></div>`;

  try {
    const certsRef = collection(db, "certifications");
    let snapshot;

    try {
      const q = query(certsRef, orderBy("createdAt", "desc"));
      snapshot = await getDocs(q);
    } catch (orderError) {
      snapshot = await getDocs(certsRef);
    }

    if (snapshot.empty) {
      adminCertsList.innerHTML = `<div class="admin-project-item"><p style="color: #8c94a4;">No certifications added yet.</p></div>`;
      currentCerts = [];
      return;
    }

    currentCerts = [];
    adminCertsList.innerHTML = "";

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const id = docSnap.id;
      currentCerts.push({ id, ...data });

      const metaParts = [
        data.issuer || "Unknown Issuer",
        data.year || "",
        data.status || "",
      ].filter(Boolean);

      const item = document.createElement("div");
      item.className = "admin-project-item";
      item.innerHTML = `
        <div class="admin-project-info">
          <h3>${escapeHTML(data.title || "Untitled Certification")}</h3>
          <p>${escapeHTML(metaParts.join(" · "))} | ID: <code>${id}</code></p>
        </div>
        <div class="action-btns">
          <button class="btn-sm edit-cert-btn" data-id="${id}">Edit</button>
          <button class="btn-sm delete-cert-btn delete" data-id="${id}">Delete</button>
        </div>
      `;
      adminCertsList.appendChild(item);
    });

    attachCertListeners();
  } catch (error) {
    adminCertsList.innerHTML = `<div class="admin-project-item"><p style="color: #ef4444;">Error: ${escapeHTML(error.message)}</p></div>`;
  }
}

function attachProjectListeners() {
  document.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", () => populateProjectForEdit(btn.dataset.id));
  });

  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => deleteProject(btn.dataset.id));
  });
}

function attachCertListeners() {
  document.querySelectorAll(".edit-cert-btn").forEach((btn) => {
    btn.addEventListener("click", () => populateCertForEdit(btn.dataset.id));
  });

  document.querySelectorAll(".delete-cert-btn").forEach((btn) => {
    btn.addEventListener("click", () => deleteCert(btn.dataset.id));
  });
}

/* ==========================================================================
4. FORM HELPERS (EDIT & RESET)
   ========================================================================== */
function populateProjectForEdit(docId) {
  const project = currentProjects.find((p) => p.id === docId);
  if (!project) return;

  if (projectIdInput) projectIdInput.value = docId;
  if (titleInput) titleInput.value = project.title || "";
  if (categoryInput) categoryInput.value = project.category || "";
  if (descriptionInput) descriptionInput.value = project.description || "";
  if (imageInput) imageInput.value = project.image || "";
  if (websiteInput) websiteInput.value = project.website || "";
  if (githubInput) githubInput.value = project.github || "";

  if (galleryInput) {
    if (Array.isArray(project.gallery) && project.gallery.length > 0) {
      galleryInput.value = project.gallery.join(", ");
    } else if (typeof project.gallery === "string") {
      galleryInput.value = project.gallery;
    } else {
      galleryInput.value = "";
    }
  }

  if (formHeading) formHeading.textContent = "Edit Project";
  if (submitBtn) submitBtn.textContent = "Update Project";
  if (cancelBtn) cancelBtn.style.display = "inline-block";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetProjectForm() {
  if (projectForm) projectForm.reset();
  if (projectIdInput) projectIdInput.value = "";
  if (formHeading) formHeading.textContent = "Add New Project";
  if (submitBtn) submitBtn.textContent = "Add Project";
  if (cancelBtn) cancelBtn.style.display = "none";
}

if (cancelBtn) cancelBtn.addEventListener("click", resetProjectForm);

function populateCertForEdit(docId) {
  const cert = currentCerts.find((c) => c.id === docId);
  if (!cert) return;

  if (certIdInput) certIdInput.value = docId;
  if (certTitleInput) certTitleInput.value = cert.title || "";
  if (certIssuerInput) certIssuerInput.value = cert.issuer || "";
  if (certYearInput) certYearInput.value = cert.year || "";
  if (certImageInput) certImageInput.value = cert.image || "";
  if (certStatusInput) certStatusInput.value = cert.status || "Verified";
  if (certUrlInput) certUrlInput.value = cert.url || "";

  if (certFormHeading) certFormHeading.textContent = "Edit Certification";
  if (certSubmitBtn) certSubmitBtn.textContent = "Update Certification";
  if (certCancelBtn) certCancelBtn.style.display = "inline-block";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetCertForm() {
  if (certForm) certForm.reset();
  if (certIdInput) certIdInput.value = "";
  if (certFormHeading) certFormHeading.textContent = "Add New Certification";
  if (certSubmitBtn) certSubmitBtn.textContent = "Add Certification";
  if (certCancelBtn) certCancelBtn.style.display = "none";
}

if (certCancelBtn) certCancelBtn.addEventListener("click", resetCertForm);

/* ==========================================================================
5. FORM SUBMISSIONS (PROJECTS & CERTIFICATIONS)
   ========================================================================== */
if (projectForm) {
  projectForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const editId = projectIdInput ? projectIdInput.value.trim() : "";

    const galleryRaw = galleryInput ? galleryInput.value.trim() : "";
    const galleryArray = galleryRaw
      ? galleryRaw.split(",").map((item) => item.trim()).filter((item) => item.length > 0)
      : [];

    const projectData = {
      title: titleInput ? titleInput.value.trim() : "",
      category: categoryInput ? categoryInput.value.trim() : "",
      description: descriptionInput ? descriptionInput.value.trim() : "",
      image: imageInput ? imageInput.value.trim() : "",
      gallery: galleryArray,
      website: websiteInput ? websiteInput.value.trim() : "",
      github: githubInput ? githubInput.value.trim() : "",
      updatedAt: new Date().toISOString(),
    };

    try {
      if (submitBtn) submitBtn.disabled = true;

      if (editId) {
        await setDoc(doc(db, "projects", editId), projectData, { merge: true });
      } else {
        projectData.createdAt = new Date().toISOString();
        await setDoc(doc(collection(db, "projects")), projectData);
      }

      resetProjectForm();
      loadAdminProjects();
    } catch (err) {
      console.error("Error saving project:", err);
      alert("Error saving: " + err.message);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

if (certForm) {
  certForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const editId = certIdInput ? certIdInput.value.trim() : "";

    const certData = {
      title: certTitleInput ? certTitleInput.value.trim() : "",
      issuer: certIssuerInput ? certIssuerInput.value.trim() : "",
      year: certYearInput ? certYearInput.value.trim() : "",
      image: certImageInput ? certImageInput.value.trim() : "",
      status: certStatusInput ? certStatusInput.value : "Verified",
      url: certUrlInput ? certUrlInput.value.trim() : "",
      updatedAt: new Date().toISOString(),
    };

    try {
      if (certSubmitBtn) certSubmitBtn.disabled = true;

      if (editId) {
        await setDoc(doc(db, "certifications", editId), certData, { merge: true });
      } else {
        certData.createdAt = new Date().toISOString();
        await setDoc(doc(collection(db, "certifications")), certData);
      }

      resetCertForm();
      loadAdminCerts();
    } catch (err) {
      console.error("Error saving certification:", err);
      alert("Error saving certification: " + err.message);
    } finally {
      if (certSubmitBtn) certSubmitBtn.disabled = false;
    }
  });
}

/* ==========================================================================
6. DELETE FUNCTIONS & UTILITIES (AT THE BOTTOM)
   ========================================================================== */
async function deleteProject(docId) {
  if (!confirm("Are you sure you want to delete this project?")) return;

  try {
    await deleteDoc(doc(db, "projects", docId));
    loadAdminProjects();
  } catch (err) {
    console.error("Error deleting project:", err);
    alert("Error deleting: " + err.message);
  }
}

async function deleteCert(docId) {
  if (!confirm("Are you sure you want to delete this certification?")) return;

  try {
    await deleteDoc(doc(db, "certifications", docId));
    loadAdminCerts();
  } catch (err) {
    console.error("Error deleting certification:", err);
    alert("Error deleting certification: " + err.message);
  }
}

function escapeHTML(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}