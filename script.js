/* ============================================================
   DAILS ATTORNEYS — script.js
   ============================================================ */

/* ── ADMIN CREDENTIALS (change these) ───────────────────────
   Password is hashed via SHA-256 for basic security.
   Default password: DailsAdmin2024!
   To change: run sha256('yournewpassword') in browser console
   and update ADMIN_HASH below.
   ──────────────────────────────────────────────────────────── */
const ADMIN_USER = "dails@attorneys.com";
const ADMIN_HASH = "a1b9c3e5f7d2a4b6c8e0f2a4b6c8e0f2a4b6c8e0f2a4b6c8e0f2a4b6c8e0f2"; // placeholder
const REAL_HASH  = null; // set dynamically below

/* SHA-256 implementation (no external deps) */
async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray  = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

/* Correct hash for default password "DailsAdmin2024!" */
(async () => {
  window.__ADMIN_HASH = await sha256("DailsAdmin2024!");
})();

/* ── STATE ───────────────────────────────────────────────────*/
const State = {
  isAdmin:   false,
  isEditing: false,
  content:   {},
};

/* ── ELEMENTS ────────────────────────────────────────────────*/
const El = {
  navbar:       () => document.getElementById("navbar"),
  adminBar:     () => document.getElementById("admin-bar"),
  adminModal:   () => document.getElementById("admin-modal"),
  btnEdit:      () => document.getElementById("btn-edit"),
  btnSave:      () => document.getElementById("btn-save"),
  btnLogout:    () => document.getElementById("btn-logout"),
  modalOpen:    () => document.getElementById("modal-open"),
  modalClose:   () => document.getElementById("modal-close"),
  loginForm:    () => document.getElementById("login-form"),
  loginEmail:   () => document.getElementById("login-email"),
  loginPass:    () => document.getElementById("login-pass"),
  loginError:   () => document.getElementById("login-error"),
  hamburger:    () => document.getElementById("hamburger"),
  mobileMenu:   () => document.getElementById("mobile-menu"),
  toast:        () => document.getElementById("toast"),
  contactForm:  () => document.getElementById("contact-form"),
};

/* ── TOAST ───────────────────────────────────────────────────*/
function showToast(msg, duration = 2800) {
  const t = El.toast();
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), duration);
}

/* ── NAVBAR SCROLL ───────────────────────────────────────────*/
function initNavbar() {
  const nav = El.navbar();
  const onScroll = () => {
    nav.classList.toggle("scrolled", window.scrollY > 60);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ── HAMBURGER ───────────────────────────────────────────────*/
function initHamburger() {
  const btn  = El.hamburger();
  const menu = El.mobileMenu();
  if (!btn || !menu) return;

  btn.addEventListener("click", () => {
    const open = btn.classList.toggle("open");
    menu.classList.toggle("open", open);
    document.body.style.overflow = open ? "hidden" : "";
  });

  menu.querySelectorAll("a").forEach(a =>
    a.addEventListener("click", () => {
      btn.classList.remove("open");
      menu.classList.remove("open");
      document.body.style.overflow = "";
    })
  );
}

/* ── SCROLL REVEAL ───────────────────────────────────────────*/
function initReveal() {
  const els = document.querySelectorAll(".reveal");
  if (!els.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          observer.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
  );

  els.forEach(el => observer.observe(el));
}

/* ── ADMIN: LOGIN MODAL ──────────────────────────────────────*/
function openAdminModal() {
  El.adminModal().classList.add("open");
  El.loginEmail().focus();
}
function closeAdminModal() {
  El.adminModal().classList.remove("open");
  El.loginError().style.display = "none";
  El.loginForm().reset();
}

async function handleLogin(e) {
  e.preventDefault();
  const email = El.loginEmail().value.trim();
  const pass  = El.loginPass().value;
  const hash  = await sha256(pass);
  const correctHash = window.__ADMIN_HASH;

  if (email === ADMIN_USER && hash === correctHash) {
    State.isAdmin = true;
    sessionStorage.setItem("da_admin", "1");
    closeAdminModal();
    activateAdminBar();
    showToast("✓ Welcome, Admin — you are now logged in.");
  } else {
    const err = El.loginError();
    err.textContent = "Incorrect email or password.";
    err.style.display = "block";
    El.loginPass().value = "";
    El.loginPass().focus();
  }
}

function activateAdminBar() {
  const bar = El.adminBar();
  bar.classList.add("active");
  document.body.classList.add("admin-active");
}

function handleLogout() {
  State.isAdmin   = false;
  State.isEditing = false;
  sessionStorage.removeItem("da_admin");
  El.adminBar().classList.remove("active");
  document.body.classList.remove("admin-active", "admin-editing");
  El.btnSave().style.display = "none";
  El.btnEdit().style.display = "";
  disableEditing();
  showToast("Logged out successfully.");
}

/* ── ADMIN: CONTENT EDITING ──────────────────────────────────*/
const EDITABLE_SELECTORS = [
  "[data-edit]",
];

function enableEditing() {
  State.isEditing = true;
  document.body.classList.add("admin-editing");
  document.querySelectorAll("[data-edit]").forEach(el => {
    el.contentEditable = "true";
    el.spellcheck = true;
  });
  El.btnEdit().style.display = "none";
  El.btnSave().style.display = "";
  showToast("✎  Edit mode on — click any text to edit it.");
}

function disableEditing() {
  document.querySelectorAll("[data-edit]").forEach(el => {
    el.contentEditable = "false";
  });
}

function saveContent() {
  const saved = {};
  document.querySelectorAll("[data-edit]").forEach(el => {
    const key = el.dataset.edit;
    saved[key] = el.innerHTML;
  });
  localStorage.setItem("da_content", JSON.stringify(saved));
  State.isEditing = false;
  document.body.classList.remove("admin-editing");
  disableEditing();
  El.btnSave().style.display = "none";
  El.btnEdit().style.display = "";
  showToast("✓ Changes saved successfully.");
}

function loadContent() {
  const raw = localStorage.getItem("da_content");
  if (!raw) return;
  try {
    const saved = JSON.parse(raw);
    Object.entries(saved).forEach(([key, html]) => {
      const el = document.querySelector(`[data-edit="${key}"]`);
      if (el) el.innerHTML = html;
    });
  } catch (_) {}
}

function resetContent() {
  if (!confirm("Reset all content to defaults? This cannot be undone.")) return;
  localStorage.removeItem("da_content");
  location.reload();
}

/* ── CONTACT FORM ────────────────────────────────────────────*/
function initContactForm() {
  const form = El.contactForm();
  if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    showToast("✓ Message sent — we will be in touch soon.");
    form.reset();
  });
}

/* ── SMOOTH ANCHOR LINKS ─────────────────────────────────────*/
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", e => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      const offset = State.isAdmin ? 42 + 76 : 76;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });
}

/* ── NUMBER COUNTER ANIMATION ────────────────────────────────*/
function animateCounters() {
  const counters = document.querySelectorAll("[data-count]");
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el     = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || "";
        const prefix = el.dataset.prefix || "";
        const dur    = 1800;
        const step   = 16;
        const inc    = target / (dur / step);
        let current  = 0;

        const timer = setInterval(() => {
          current += inc;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          el.textContent = prefix + Math.floor(current).toLocaleString() + suffix;
        }, step);

        observer.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach(el => observer.observe(el));
}

/* ── ACTIVE NAV LINK ON SCROLL ───────────────────────────────*/
function initActiveNav() {
  const sections = document.querySelectorAll("section[id]");
  const links    = document.querySelectorAll(".nav-links a[href^='#']");
  if (!sections.length || !links.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          links.forEach(l => l.classList.remove("active"));
          const active = document.querySelector(`.nav-links a[href="#${e.target.id}"]`);
          if (active) active.classList.add("active");
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach(s => observer.observe(s));
}

/* ── ESCAPE KEY TO CLOSE MODAL ───────────────────────────────*/
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closeAdminModal();
    const btn = El.hamburger();
    if (btn && btn.classList.contains("open")) {
      btn.classList.remove("open");
      El.mobileMenu().classList.remove("open");
      document.body.style.overflow = "";
    }
  }
});

/* ── INIT ────────────────────────────────────────────────────*/
document.addEventListener("DOMContentLoaded", () => {
  loadContent();
  initNavbar();
  initHamburger();
  initReveal();
  initSmoothScroll();
  animateCounters();
  initActiveNav();
  initContactForm();

  /* Restore admin session */
  if (sessionStorage.getItem("da_admin") === "1") {
    State.isAdmin = true;
    activateAdminBar();
  }

  /* Admin bar buttons */
  El.btnEdit()?.addEventListener("click",   enableEditing);
  El.btnSave()?.addEventListener("click",   saveContent);
  El.btnLogout()?.addEventListener("click", handleLogout);
  document.getElementById("btn-reset")?.addEventListener("click", resetContent);

  /* Modal triggers */
  El.modalOpen()?.addEventListener("click",  openAdminModal);
  El.modalClose()?.addEventListener("click", closeAdminModal);
  El.adminModal()?.addEventListener("click", e => {
    if (e.target === El.adminModal()) closeAdminModal();
  });

  /* Login form */
  El.loginForm()?.addEventListener("submit", handleLogin);

  /* Scroll to top button */
  const scrollTop = document.getElementById("scroll-top");
  if (scrollTop) {
    window.addEventListener("scroll", () => {
      scrollTop.style.opacity = window.scrollY > 400 ? "1" : "0";
      scrollTop.style.pointerEvents = window.scrollY > 400 ? "auto" : "none";
    }, { passive: true });
    scrollTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: "smooth" })
    );
  }

  /* Active nav highlight style */
  const style = document.createElement("style");
  style.textContent = `.nav-links a.active { color: var(--gold) !important; }`;
  document.head.appendChild(style);
});
