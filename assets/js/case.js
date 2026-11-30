(function () {
  const tocLinks = document.querySelectorAll(".toc-link");
  const sections = document.querySelectorAll("section[id]");
  const progressBar = document.getElementById("progress-bar");

  // --- TOC Active State (IntersectionObserver) ---
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        tocLinks.forEach(link => {
          const active = link.getAttribute('href') === '#' + id;
          link.classList.toggle('is-active', active);
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));

  // --- Progress Bar ---
  function updateProgress() {
    const scrolled = window.scrollY || document.documentElement.scrollTop;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const width = total > 0 ? (scrolled / total) * 100 : 0;
    if (progressBar) progressBar.style.width = width + "%";
  }

  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Accordion Logic
  document.querySelectorAll(".section-toggle").forEach((toggle) => {
    const bodyId = toggle.getAttribute("aria-controls");
    const body = document.getElementById(bodyId);
    
    // Set initial state based on aria-expanded
    if (toggle.getAttribute("aria-expanded") === "true") {
      body.style.maxHeight = "none";
      body.style.opacity = "1";
    }

    toggle.addEventListener("click", () => {
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";
      if (isExpanded) {
        body.style.maxHeight = body.scrollHeight + "px";
        body.offsetHeight; // Force reflow
        body.style.maxHeight = "0";
        body.style.opacity = "0";
        toggle.setAttribute("aria-expanded", "false");
      } else {
        body.style.maxHeight = body.scrollHeight + "px";
        body.style.opacity = "1";
        toggle.setAttribute("aria-expanded", "true");
        body.addEventListener("transitionend", () => {
          if (toggle.getAttribute("aria-expanded") === "true") {
            body.style.maxHeight = "none";
          }
        }, { once: true });
      }
    });
  });

  // Lightbox
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.innerHTML = `<div class="lightbox-close"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></div><img class="lightbox-img" src="" alt="Zoomed view">`;
  document.body.appendChild(lightbox);
  const lightboxImg = lightbox.querySelector(".lightbox-img");

  document.querySelectorAll("img").forEach((img) => {
    if (img.closest(".lightbox")) return;
    img.style.cursor = "zoom-in";
    img.addEventListener("click", () => {
      lightboxImg.src = img.src;
      lightbox.classList.add("active");
    });
  });

  lightbox.addEventListener("click", () => lightbox.classList.remove("active"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") lightbox.classList.remove("active");
  });
  // --- Email Copy Logic ---
  function copyEmail() {
    navigator.clipboard.writeText("herllon.alves@gmail.com").then(() => {
      const toast = document.getElementById("toast");
      if (toast) {
        toast.style.opacity = "1";
        toast.style.transform = "translateX(-50%) translateY(0)";
        setTimeout(() => {
          toast.style.opacity = "0";
          toast.style.transform = "translateX(-50%) translateY(12px)";
        }, 2500);
      }
    });
  }
  document.getElementById("footer-email-btn")?.addEventListener("click", copyEmail);
  document.getElementById("cta-email-btn")?.addEventListener("click", copyEmail);
})();
