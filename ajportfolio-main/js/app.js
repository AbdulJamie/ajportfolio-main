import { db } from "./firebase.js";
import {
  collection,
  getDocs,
  query,
  orderBy,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

// DOM Elements
const projectsContainer = document.getElementById("projects-container");
const certsSection = document.getElementById("certifications");
const certsContainer = document.getElementById("certs-container");
const modal = document.getElementById("project-modal");
const modalCloseBtn = document.getElementById("modal-close");
const modalCategory = document.getElementById("modal-category");
const modalTitle = document.getElementById("modal-title");
const modalDescription = document.getElementById("modal-description");
const modalGallery = document.getElementById("modal-gallery");
const modalLinks = document.getElementById("modal-links");

// Fetch and render projects
async function renderProjects() {
  if (!projectsContainer) {
    console.error("Error: #projects-container not found in HTML.");
    return;
  }

  try {
    const projectsRef = collection(db, "projects");
    let snapshot;

    try {
      const q = query(projectsRef, orderBy("createdAt", "desc"));
      snapshot = await getDocs(q);
    } catch (orderError) {
      console.warn("Sorting failed, fetching documents directly:", orderError);
      snapshot = await getDocs(projectsRef);
    }

    if (snapshot.empty) {
      projectsContainer.innerHTML = `
        <div class="loading-state">
          <p>No published projects found.</p>
        </div>
      `;
      return;
    }

    projectsContainer.innerHTML = "";

    snapshot.forEach((doc) => {
      const data = doc.data();

      const category = data.category || data.tag || "";
      const title = data.title || data.name || "Untitled Project";
      const description = data.description || data.desc || "";
      const imageUrl = data.image || data.imageUrl || data.img || "";
      const gallery = Array.isArray(data.gallery) ? data.gallery : [];
      const liveLink = data.website || data.link || data.demo || "";
      const githubLink = data.github || data.repo || "";

      const card = document.createElement("article");
      card.className = "project-card";

      // Card overview (Images hidden on grid via CSS)
      card.innerHTML = `
        <div class="card-body">
          ${category ? `<div class="category">${escapeHTML(category)}</div>` : ""}
          <h3>${escapeHTML(title)}</h3>
          ${description ? `<p>${escapeHTML(description)}</p>` : ""}
          <div class="click-prompt">View Details &rarr;</div>
        </div>
      `;

      // Click card -> Open enlarged Modal
      card.addEventListener("click", () => {
        openModal({ category, title, description, imageUrl, gallery, liveLink, githubLink });
      });

      projectsContainer.appendChild(card);
    });
  } catch (error) {
    console.error("Error fetching projects from Firestore:", error);
    projectsContainer.innerHTML = `
      <div class="loading-state" style="border-color: #ef4444; color: #ef4444;">
        <p><strong>Error loading projects:</strong> ${escapeHTML(error?.message || error)}</p>
      </div>
    `;
  }
}

// Fetch and render certifications (hidden if empty or blank)
async function renderCertifications() {
  if (!certsContainer || !certsSection) return;

  try {
    const certsRef = collection(db, "certifications");
    let snapshot;

    try {
      const q = query(certsRef, orderBy("createdAt", "desc"));
      snapshot = await getDocs(q);
    } catch (orderError) {
      snapshot = await getDocs(certsRef);
    }

    const validCerts = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.title && data.title.trim() !== "") {
        validCerts.push(data);
      }
    });

    // Keep section hidden if there are no valid certifications
    if (validCerts.length === 0) {
      certsSection.style.display = "none";
      return;
    }

    certsSection.style.display = "";
    certsContainer.innerHTML = "";

    validCerts.forEach((data) => {
      const title = data.title.trim();
      const issuer = data.issuer || "";
      const year = data.year || "";
      const status = data.status || "Completed";
      const imageUrl = data.image || "";
      const url = data.url || "";

      const metaText = [issuer, year].filter(Boolean).join(" · ");
      const statusClass = status === "Verified" ? "tag highlight" : "tag";

      const card = document.createElement("div");
      card.className = "skill-category-card";

      const credentialLinkHTML = url
        ? `<a href="${escapeHTML(url)}" class="tag" target="_blank" rel="noopener noreferrer">View Credential &rarr;</a>`
        : "";

      const previewBtnHTML = imageUrl
        ? `<button type="button" class="tag cert-preview-btn" style="background: transparent; cursor: pointer;">Preview Cert</button>`
        : "";

      card.innerHTML = `
        <h3>${escapeHTML(title)}</h3>
        ${metaText ? `<p class="cert-meta">${escapeHTML(metaText)}</p>` : ""}
        <div class="skill-tags" style="margin-top: 12px;">
          <span class="${statusClass}">${escapeHTML(status)}</span>
          ${credentialLinkHTML}
          ${previewBtnHTML}
        </div>
      `;

      const previewBtn = card.querySelector(".cert-preview-btn");
      if (previewBtn && imageUrl) {
        previewBtn.addEventListener("click", () => {
          openModal({
            category: "Certification",
            title,
            description: metaText,
            imageUrl,
            gallery: [],
            liveLink: url,
            githubLink: "",
          });
        });
      }

      certsContainer.appendChild(card);
    });
  } catch (error) {
    console.error("Error fetching certifications from Firestore:", error);
    certsSection.style.display = "none";
  }
}

// Open modal with detailed information
function openModal(project) {
  if (!modal) return;

  if (modalCategory) modalCategory.textContent = project.category || "Project";
  if (modalTitle) modalTitle.textContent = project.title || "Untitled";
  if (modalDescription) modalDescription.textContent = project.description || "";

  // Combine cover image and additional gallery images into one unified array
  const allImages = [];
  if (project.imageUrl && project.imageUrl.trim() !== "") {
    allImages.push(project.imageUrl.trim());
  }
  if (Array.isArray(project.gallery)) {
    project.gallery.forEach((url) => {
      if (
        url &&
        typeof url === "string" &&
        url.trim() !== "" &&
        !allImages.includes(url.trim())
      ) {
        allImages.push(url.trim());
      }
    });
  }

  // Handle Multi-Image Gallery Rendering
  if (modalGallery) {
    if (allImages.length > 0) {
      modalGallery.innerHTML = allImages
        .map(
          (src) => `
          <div class="modal-image-wrapper">
            <img src="${escapeHTML(src)}" 
                 alt="${escapeHTML(project.title)}" 
                 onerror="this.src='images/placeholder.png';" />
          </div>
        `
        )
        .join("");
    } else {
      modalGallery.innerHTML = `<p style="color: var(--text-muted);">No images available.</p>`;
    }
  }

  // Handle Links Display
  if (modalLinks) {
    let linksHTML = "";
    if (project.liveLink) {
      linksHTML += `<a href="${escapeHTML(project.liveLink)}" target="_blank" rel="noopener">Live Website ↗</a>`;
    }
    if (project.githubLink) {
      linksHTML += `<a href="${escapeHTML(project.githubLink)}" target="_blank" rel="noopener">Source Code ↗</a>`;
    }

    modalLinks.innerHTML = linksHTML;
    modalLinks.style.display = linksHTML ? "flex" : "none";
  }

  // Show Modal & lock background scrolling
  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

// Close Modal
function closeModal() {
  if (!modal) return;
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

// Modal Event Listeners
if (modalCloseBtn) {
  modalCloseBtn.addEventListener("click", closeModal);
}

if (modal) {
  // Close when clicking outside the modal box
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });
}

// Close when pressing the 'Escape' key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal?.classList.contains("active")) {
    closeModal();
  }
});

// Helper to escape HTML characters
function escapeHTML(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// Initial fetch
renderProjects();
renderCertifications();