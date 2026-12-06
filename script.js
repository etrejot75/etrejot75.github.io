const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
const navLinks = document.querySelectorAll(".nav a");

menuToggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", open);
});

navLinks.forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

// Fade content in as it enters the viewport.
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

// Highlight the current section in the navigation.
const sections = document.querySelectorAll("main section[id]");
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    navLinks.forEach(link => link.classList.remove("active"));
    const current = document.querySelector(`.nav a[href="#${entry.target.id}"]`);
    current?.classList.add("active");
  });
}, { rootMargin: "-35% 0px -55% 0px" });

sections.forEach(section => sectionObserver.observe(section));

// Small parallax effect on the hero glow.
const hero = document.querySelector(".hero");
const glow = document.querySelector(".hero-glow");

window.addEventListener("pointermove", (event) => {
  if (!hero || !glow || window.innerWidth < 850) return;

  const x = (event.clientX / window.innerWidth - 0.5) * 16;
  const y = (event.clientY / window.innerHeight - 0.5) * 16;
  glow.style.transform = `translate(${x}px, ${y}px)`;
});

// Project categories: keep numbering and counts in sync, and filter by category.
const filterButtons = document.querySelectorAll(".filter-chip");
const projectGroups = document.querySelectorAll(".project-group");
const pad = (n) => String(n).padStart(2, "0");
let projectTotal = 0;

projectGroups.forEach(group => {
  const cards = group.querySelectorAll(".project-card");
  projectTotal += cards.length;

  cards.forEach((card, i) => {
    const number = card.querySelector(".project-meta span");
    if (number) number.textContent = `${pad(i + 1)} / ${pad(cards.length)}`;
  });

  const count = group.querySelector(".group-count");
  if (count) count.textContent = `${pad(cards.length)} ${cards.length === 1 ? "project" : "projects"}`;

  const chipCount = document.querySelector(`.filter-chip[data-filter="${group.dataset.category}"] sup`);
  if (chipCount) chipCount.textContent = cards.length;
});

const allCount = document.querySelector('.filter-chip[data-filter="all"] sup');
if (allCount) allCount.textContent = projectTotal;

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach(chip => {
      const active = chip === button;
      chip.classList.toggle("active", active);
      chip.setAttribute("aria-pressed", active);
    });

    projectGroups.forEach(group => {
      const show = filter === "all" || group.dataset.category === filter;
      group.hidden = !show;
      if (show) {
        group.classList.remove("is-entering");
        void group.offsetWidth; // restart the entrance animation
        group.classList.add("is-entering");
      }
    });
  });
});



// Project detail windows. Each project can have its own dialog and trigger.
document.querySelectorAll("[data-project-open]").forEach(trigger => {
  trigger.addEventListener("click", () => {
    const projectId = trigger.dataset.projectOpen;
    const dialog = document.getElementById(`project-${projectId}-dialog`);
    if (dialog && typeof dialog.showModal === "function") dialog.showModal();
  });
});

document.querySelectorAll("[data-project-close]").forEach(button => {
  button.addEventListener("click", () => button.closest("dialog")?.close());
});

document.querySelectorAll(".project-dialog").forEach(dialog => {
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
});

// Resume: if assets/resume.pdf isn't uploaded yet, swap the download
// buttons for a "Request my resume" email link so nothing leads to a 404.
const resumeActions = document.querySelector("[data-resume-actions]");
const resumeFallback = document.querySelector("[data-resume-fallback]");
const resumeLinks = document.querySelectorAll("[data-resume-link]");

function useResumeFallback() {
  if (resumeActions) resumeActions.hidden = true;
  if (resumeFallback) resumeFallback.hidden = false;
  resumeLinks.forEach(link => {
    link.href = "mailto:etrejo75@gmail.com?subject=Resume%20request";
    link.removeAttribute("target");
  });
}

if (resumeActions && location.protocol.startsWith("http")) {
  fetch("assets/resume.pdf", { method: "HEAD" })
    .then(response => { if (!response.ok) useResumeFallback(); })
    .catch(useResumeFallback);
}
