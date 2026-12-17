const themeToggle = document.getElementById("theme-toggle");
const body = document.body;

const currentTheme =
  localStorage.getItem("theme") ||
  (window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark");

if (currentTheme === "light") {
  body.classList.add("light-theme");
  themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
} else {
  themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
}

function toggleTheme(e) {
  if (e.type === "touchstart") {
    e.preventDefault();
  }

  body.classList.toggle("light-theme");
  const theme = body.classList.contains("light-theme") ? "light" : "dark";
  localStorage.setItem("theme", theme);

  themeToggle.innerHTML =
    theme === "light"
      ? '<i class="fas fa-sun"></i>'
      : '<i class="fas fa-moon"></i>';

  themeToggle.style.transform = "scale(1.1)";
  setTimeout(() => {
    themeToggle.style.transform = "scale(1)";
  }, 200);
}

themeToggle.addEventListener("click", toggleTheme);
themeToggle.addEventListener("touchstart", toggleTheme, { passive: false }); // Changed to passive: false

themeToggle.addEventListener("click", toggleTheme);
themeToggle.addEventListener("touchstart", toggleTheme, { passive: true });

document.addEventListener("DOMContentLoaded", function () {
  const mobileMenu = document.querySelector(".mobile-menu");
  const hunterNav = document.querySelector(".hunter-nav");

  mobileMenu.addEventListener("click", function () {
    this.classList.toggle("active");
    hunterNav.classList.toggle("active");
  });

  let lastScroll = 0;
  const header = document.querySelector(".hunter-header");
  const headerHeight = header.offsetHeight;

  window.addEventListener("scroll", function () {
    const currentScroll = window.pageYOffset;

    if (currentScroll <= 0) {
      header.classList.remove("hide");
      return;
    }

    if (currentScroll > lastScroll && !header.classList.contains("hide")) {
      header.classList.add("hide");
    } else if (
      currentScroll < lastScroll &&
      header.classList.contains("hide")
    ) {
      header.classList.remove("hide");
    }

    lastScroll = currentScroll;
  });

  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href");
      const targetElement = document.querySelector(targetId);
      window.scrollTo({
        top: targetElement.offsetTop - 80,
        behavior: "smooth",
      });

      if (hunterNav.classList.contains("active")) {
        mobileMenu.classList.remove("active");
        hunterNav.classList.remove("active");
      }
    });
  });

  const statsSection = document.querySelector(".status-screen");
  const statBars = document.querySelectorAll(".stat-fill");
  const statValues = document.querySelectorAll(".stat-value");

  function animateStats() {
    const sectionTop = statsSection.getBoundingClientRect().top;
    const windowHeight = window.innerHeight;

    if (sectionTop < windowHeight - 100) {
      statBars.forEach((bar, index) => {
        const width = bar.getAttribute("data-stat");
        bar.style.width = width + "%";

        let start = 0;
        const end = parseInt(width);
        const duration = 1500;
        const increment = end / (duration / 16);

        const timer = setInterval(() => {
          start += increment;
          statValues[index].textContent = Math.round(start) + "%";
          if (start >= end) {
            statValues[index].textContent = end + "%";
            clearInterval(timer);
          }
        }, 16);
      });

      window.removeEventListener("scroll", animateStats);
    }
  }

  animateStats();

  window.addEventListener("scroll", animateStats);

  const contactForm = document.querySelector(".contact-form");

  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const formData = new FormData(this);
      const name = formData.get("name");
      const email = formData.get("email");
      const subject = formData.get("subject");
      const message = formData.get("message");

      this.reset();
    });
  }

  const profileImage = document.querySelector(".profile-image");

  if (profileImage) {
    profileImage.addEventListener("mousemove", function (e) {
      const x = e.offsetX;
      const y = e.offsetY;
      const width = this.offsetWidth;
      const height = this.offsetHeight;

      const moveX = (x - width / 2) / 20;
      const moveY = (y - height / 2) / 20;

      this.style.transform = `translate(${moveX}px, ${moveY}px)`;
    });

    profileImage.addEventListener("mouseleave", function () {
      this.style.transform = "translate(0, 0)";
    });
  }

  const skillCards = document.querySelectorAll(".skill-card");

  skillCards.forEach((card) => {
    card.addEventListener("mousemove", function (e) {
      const x = e.offsetX;
      const y = e.offsetY;
      const width = this.offsetWidth;
      const height = this.offsetHeight;

      const moveX = (x - width / 2) / 10;
      const moveY = (y - height / 2) / 10;

      this.style.transform = `perspective(500px) rotateY(${moveX}deg) rotateX(${-moveY}deg)`;
    });

    card.addEventListener("mouseleave", function () {
      this.style.transform = "perspective(500px) rotateY(0deg) rotateX(0deg)";
    });
  });

  // Add scroll reveal animation
  const sections = document.querySelectorAll("section");

  function checkScroll() {
    sections.forEach((section) => {
      const sectionTop = section.getBoundingClientRect().top;
      const windowHeight = window.innerHeight;

      if (sectionTop < windowHeight - 100) {
        section.style.opacity = "1";
        section.style.transform = "translateY(0)";
      }
    });
  }

  sections.forEach((section) => {
    section.style.opacity = "0";
    section.style.transform = "translateY(50px)";
    section.style.transition = "all 0.5s ease";
  });

  checkScroll();

  window.addEventListener("scroll", checkScroll);

  if ("ontouchstart" in window) {
    skillCards.forEach((card) => {
      card.style.transform = "none";
    });

    if (profileImage) {
      profileImage.style.transform = "none";
    }
  }

  const flipButtons = document.querySelectorAll(".flip-button");
  const flipBackButtons = document.querySelectorAll(".flip-back-button");

  flipButtons.forEach((button) => {
    button.addEventListener("click", function (e) {
      e.preventDefault();

      const questCard = this.closest(".quest-card");
      questCard.classList.add("flipped");
    });
  });

  flipBackButtons.forEach((button) => {
    button.addEventListener("click", function (e) {
      const questCard = this.closest(".quest-card");
      questCard.classList.remove("flipped");
    });
  });

  const devArenaComingSoonDialog = document.getElementById(
    "devArenaComingSoonDialog"
  );
  const devArenaComingSoonTrigger = document.querySelector(
    ".devarena-coming-soon-trigger"
  );
  const devArenaComingSoonClose = devArenaComingSoonDialog.querySelector(
    ".coming-soon-dialog-close"
  );

  devArenaComingSoonTrigger.addEventListener("click", () => {
    devArenaComingSoonDialog.showModal();
  });
  devArenaComingSoonClose.addEventListener("click", () => {
    devArenaComingSoonDialog.close();
  });
  devArenaComingSoonDialog.addEventListener("click", (event) => {
    if (event.target === devArenaComingSoonDialog) {
      devArenaComingSoonDialog.close();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      const flippedCards = document.querySelectorAll(".quest-card.flipped");
      flippedCards.forEach((card) => {
        card.classList.remove("flipped");
      });
    }
  });
});

document.addEventListener("contextmenu", function (e) {
  e.preventDefault();
});
