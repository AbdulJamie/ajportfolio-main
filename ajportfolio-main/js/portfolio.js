const DEFAULT_WORK = [
  {
    id: "default-1",
    type: "work",
    tag: "fixed",
    category: "Dual-ISP MikroTik network",
    title: "Fixed a routing bug sending 100% of traffic through one ISP",
    description:
      "Diagnosed a mangle rule ordering conflict on a live dual-WAN RouterOS setup that was silently forcing nearly all traffic onto a single ISP link instead of distributing traffic correctly.",
    detail:
      "→ rebuilt connection-mark based routing and verified traffic behaviour under load",
    date: "2026"
  },

  {
    id: "default-2",
    type: "work",
    tag: "optimized",
    category: "Gaming & streaming QoS",
    title: "Built priority traffic tiers for latency-sensitive traffic",
    description:
      "Worked on connection-based traffic classification so latency-sensitive traffic could receive different routing and priority treatment from normal browsing and streaming traffic.",
    detail:
      "→ moved the design toward connection-based marking to reduce unnecessary processing",
    date: "2026"
  },

  {
    id: "default-3",
    type: "work",
    tag: "built",
    category: "Hotspot captive portal",
    title: "Built a cleaner captive portal experience",
    description:
      "Combined a working hotspot login system with a separate visual design into a cleaner portal interface while removing unnecessary pieces from the original setup.",
    detail:
      "→ simplified the interface and kept the important hotspot functions",
    date: "2026"
  },

  {
    id: "default-4",
    type: "achievement",
    tag: "achievement",
    category: "Independent projects",
    title: "Built and maintained real-world network systems",
    description:
      "Designed, configured and troubleshot a MikroTik-based network environment involving multiple internet connections, access points, hotspot services and client traffic.",
    detail:
      "→ learned by testing changes against a live environment",
    date: "Ongoing"
  }
];


const DEFAULT_PROJECTS = [
  {
    id: "moonlink",
    type: "website",
    category: "Network / Web",
    title: "Moonlink WiFi",
    description:
      "A custom hotspot and network management project combining MikroTik configuration, captive portal design and a lightweight user-facing interface.",
    detail:
      "→ designed around a real local network environment",
    tags: ["MikroTik", "Hotspot", "HTML", "CSS", "JavaScript"],
    status: "Active",
    url: "",
    date: "2026"
  },

  {
    id: "portfolio",
    type: "website",
    category: "Web Development",
    title: "Personal Portfolio",
    description:
      "A lightweight portfolio built without a frontend framework, focused on technical work, projects and practical problem solving.",
    detail:
      "→ progressively turning a static website into a manageable web application",
    tags: ["HTML", "CSS", "JavaScript"],
    status: "Active",
    url: "",
    date: "2026"
  }
];


function getSavedData(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}


function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = value ?? "";
  return div.innerHTML;
}


function renderWork() {
  const container = document.getElementById("work-container");

  if (!container) return;

  const saved = getSavedData("portfolio-work");

  const entries = [
    ...saved,
    ...DEFAULT_WORK
  ];

  if (!entries.length) {
    container.innerHTML = `
      <div class="empty-state">
        No work entries published yet.
      </div>
    `;

    return;
  }

  container.innerHTML = entries.map(entry => {

    const tag = escapeHTML(entry.tag || "work");
    const category = escapeHTML(entry.category || "");
    const title = escapeHTML(entry.title || "");
    const description = escapeHTML(entry.description || "");
    const detail = escapeHTML(entry.detail || "");
    const date = escapeHTML(entry.date || "");

    return `
      <article class="work-entry">

        <div class="entry-meta">

          <span class="tag ${tag.toLowerCase()}">
            ${tag}
          </span>

          <span>
            ${category}
          </span>

          ${
            date
              ? `<span class="entry-date">${date}</span>`
              : ""
          }

        </div>

        <h3>
          ${title}
        </h3>

        <p>
          ${description}
        </p>

        ${
          detail
            ? `<div class="entry-detail">${detail}</div>`
            : ""
        }

      </article>
    `;
  }).join("");
}


function renderProjects() {
  const container = document.getElementById("project-container");

  if (!container) return;

  const saved = getSavedData("portfolio-projects");

  const projects = [
    ...saved,
    ...DEFAULT_PROJECTS
  ];

  if (!projects.length) {
    container.innerHTML = `
      <div class="empty-state">
        No projects published yet.
      </div>
    `;

    return;
  }

  container.innerHTML = projects.map(project => {

    const category = escapeHTML(project.category || "Project");
    const title = escapeHTML(project.title || "");
    const description = escapeHTML(project.description || "");
    const detail = escapeHTML(project.detail || "");
    const status = escapeHTML(project.status || "");
    const tags = Array.isArray(project.tags)
      ? project.tags
      : [];

    const safeURL = project.url || "";

    return `
      <article class="project-card">

        <div class="project-top">

          <span class="project-type">
            ${category}
          </span>

          ${
            status
              ? `<span class="project-status">${status}</span>`
              : ""
          }

        </div>

        <h3>
          ${title}
        </h3>

        <p>
          ${description}
        </p>

        ${
          detail
            ? `<div class="entry-detail">${detail}</div>`
            : ""
        }

        ${
          tags.length
            ? `
              <div class="project-tags">

                ${tags.map(tag => `
                  <span class="project-tag">
                    ${escapeHTML(tag)}
                  </span>
                `).join("")}

              </div>
            `
            : ""
        }

        ${
          safeURL
            ? `
              <a
                class="project-link"
                href="${escapeHTML(safeURL)}"
                target="_blank"
                rel="noopener noreferrer">
                open project →
              </a>
            `
            : ""
        }

      </article>
    `;
  }).join("");
}


function setupMobileMenu() {
  const button = document.getElementById("mobile-menu");
  const menu = document.getElementById("mobile-nav");

  if (!button || !menu) return;

  button.addEventListener("click", () => {
    menu.classList.toggle("open");
  });

  menu.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {
      menu.classList.remove("open");
    });

  });
}


function setupYear() {
  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }
}


document.addEventListener("DOMContentLoaded", () => {

  renderWork();

  renderProjects();

  setupMobileMenu();

  setupYear();

});
function displayPublicProjects() {
  // 1. Target the HTML container where projects should appear
  const container = document.getElementById("public-projects");

  if (!container) return; // Stop if container doesn't exist on this page

  // 2. Read projects from Firestore ordered by creation date
  db.collection("projects")
    .orderBy("createdAt", "desc")
    .get()
    .then((querySnapshot) => {
      container.innerHTML = ""; // Clear existing placeholder content

      querySnapshot.forEach((doc) => {
        const project = doc.data();

        // 3. Create a card element for each project
        const projectCard = document.createElement("div");
        projectCard.className = "portfolio-card";
        
        projectCard.innerHTML = `
          <h3>${project.title}</h3>
          <span class="category">${project.category}</span>
          <p>${project.description}</p>
          ${project.url ? `<a href="${project.url}" target="_blank">View Project</a>` : ""}
        `;

        // 4. Append to the public page
        container.appendChild(projectCard);
      });
    })
    .catch((error) => {
      console.error("Error fetching projects: ", error);
    });
}

// Run the function when the page loads
document.addEventListener("DOMContentLoaded", displayPublicProjects);
// Example rendering logic inside modal or card:
const coverImage = project.image || 'images/default-placeholder.png';

modalContainer.innerHTML = `
  <div class="modal-image-wrapper">
    <img src="${coverImage}" alt="${project.title}" />
  </div>
`;