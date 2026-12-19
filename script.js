document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;

    /* =========================
       1. THEME TOGGLE
    ========================= */
    const themeToggle = document.getElementById("theme-toggle");
    const savedTheme =
        localStorage.getItem("theme") ||
        (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");

    function applyTheme(theme) {
        body.classList.toggle("light-theme", theme === "light");
        if (themeToggle) {
            themeToggle.innerHTML =
                theme === "light"
                    ? '<i class="fas fa-sun" aria-hidden="true"></i>'
                    : '<i class="fas fa-moon" aria-hidden="true"></i>';
        }
    }

    applyTheme(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const nextTheme = body.classList.contains("light-theme") ? "dark" : "light";
            localStorage.setItem("theme", nextTheme);
            applyTheme(nextTheme);
        });
    }

    /* =========================
       2. AMBIENT AUDIO CONTROLLER
    ========================= */
    const bgMusic = document.getElementById("bgMusic");
    const musicToggle = document.getElementById("music-toggle");

    if (bgMusic && musicToggle) {
        bgMusic.volume = 0.45;

        const syncMusicUI = () => {
            const isPlaying = !bgMusic.paused && !bgMusic.muted;
            musicToggle.classList.toggle("playing", isPlaying);
            musicToggle.setAttribute("aria-pressed", String(isPlaying));
        };

        if (sessionStorage.getItem("visitedWelcome") === "true") {
            bgMusic.play().then(syncMusicUI).catch(syncMusicUI);
            sessionStorage.removeItem("visitedWelcome");
        } else {
            syncMusicUI();
        }

        musicToggle.addEventListener("click", () => {
            if (bgMusic.paused) {
                bgMusic.muted = false;
                bgMusic.play().then(syncMusicUI).catch(() => {
                    showToast("Audio blocked by browser");
                });
            } else {
                bgMusic.muted = !bgMusic.muted;
                syncMusicUI();
            }
        });
    }

    /* =========================
       3. SYSTEM TOAST & COPY
    ========================= */
    const toastEl = document.getElementById("systemToast");
    let toastTimer = null;

    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = `[SYSTEM] ${message}`;
        toastEl.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
    }

    document.querySelectorAll(".copy-trigger").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const value = btn.dataset.copy;
            try {
                await navigator.clipboard.writeText(value);
                showToast(`Copied: ${value}`);
            } catch {
                showToast(`Contact: ${value}`);
            }
        });
    });

    /* =========================
       4. MOBILE NAV & HEADER SCROLL
    ========================= */
    const mobileMenu = document.getElementById("mobileMenu");
    const hunterNav = document.getElementById("hunterNav");
    const header = document.getElementById("hunterHeader");
    const scrollProgress = document.getElementById("scrollProgress");
    const navLinks = document.querySelectorAll(".nav-link");

    if (mobileMenu && hunterNav) {
        mobileMenu.addEventListener("click", () => {
            const isOpen = hunterNav.classList.toggle("active");
            mobileMenu.classList.toggle("active", isOpen);
            mobileMenu.setAttribute("aria-expanded", String(isOpen));
        });
    }

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            if (hunterNav && hunterNav.classList.contains("active")) {
                hunterNav.classList.remove("active");
                mobileMenu.classList.remove("active");
                mobileMenu.setAttribute("aria-expanded", "false");
            }
        });
    });

    let lastScrollY = window.scrollY;

    window.addEventListener(
        "scroll",
        () => {
            const currentY = window.scrollY;

            if (scrollProgress) {
                const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
                const pct = maxScroll > 0 ? (currentY / maxScroll) * 100 : 0;
                scrollProgress.style.width = `${pct}%`;
            }

            if (header) {
                header.classList.toggle("scrolled", currentY > 24);
                const navOpen = hunterNav && hunterNav.classList.contains("active");

                if (currentY <= 40 || navOpen) {
                    header.classList.remove("hide");
                } else if (currentY > lastScrollY && currentY > 120) {
                    header.classList.add("hide");
                } else if (currentY < lastScrollY) {
                    header.classList.remove("hide");
                }
            }

            lastScrollY = currentY;
        },
        { passive: true }
    );

    /* =========================
       5. INTERSECTION OBSERVER (REVEALS & SCROLLSPY)
    ========================= */
    const revealEls = document.querySelectorAll(".reveal");
    if (!reducedMotion && "IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("in-view");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
        );
        revealEls.forEach((el) => revealObserver.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add("in-view"));
    }

    const sections = document.querySelectorAll("main section[id]");
    if ("IntersectionObserver" in window && sections.length) {
        const spyObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = entry.target.getAttribute("id");
                        navLinks.forEach((link) => {
                            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
                        });
                    }
                });
            },
            { rootMargin: "-40% 0px -50% 0px" }
        );
        sections.forEach((sec) => spyObserver.observe(sec));
    }

    /* =========================
       6. CURSOR SPOTLIGHT & MAGNETIC SKILL TILES
    ========================= */
    if (!isTouchDevice && !reducedMotion) {
        document.querySelectorAll(".spotlight-card").forEach((card) => {
            card.addEventListener("mousemove", (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
                card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
            });
        });

        // Divert & tilt System Skill tiles toward the mouse pointer
        document.querySelectorAll(".tilt-card").forEach((card) => {
            card.addEventListener("mousemove", (e) => {
                const rect = card.getBoundingClientRect();
                const normX = (e.clientX - rect.left) / rect.width - 0.5;
                const normY = (e.clientY - rect.top) / rect.height - 0.5;

                const pullX = normX * 20;
                const pullY = normY * 20;
                const tiltY = normX * 12;
                const tiltX = -normY * 12;

                card.style.transform = `perspective(900px) translate3d(${pullX}px, ${pullY}px, 0) rotateY(${tiltY}deg) rotateX(${tiltX}deg)`;
            });

            card.addEventListener("mouseleave", () => {
                card.style.transform = "";
            });
        });

        const profileImage = document.querySelector(".profile-image");
        if (profileImage) {
            profileImage.addEventListener("mousemove", (e) => {
                const rect = profileImage.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
                const y = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
                profileImage.style.transform = `translate(${x}px, ${y}px)`;
            });

            profileImage.addEventListener("mouseleave", () => {
                profileImage.style.transform = "";
            });
        }
    }

    /* =========================
       7. QUEST CARD FLIP & MODALS
    ========================= */
    document.querySelectorAll(".flip-button").forEach((button) => {
        button.addEventListener("click", (e) => {
            e.preventDefault();
            button.closest(".quest-card").classList.add("flipped");
        });
    });

    document.querySelectorAll(".flip-back-button").forEach((button) => {
        button.addEventListener("click", (e) => {
            e.preventDefault();
            button.closest(".quest-card").classList.remove("flipped");
        });
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            document.querySelectorAll(".quest-card.flipped").forEach((card) => {
                card.classList.remove("flipped");
            });
        }
    });

    const devArenaDialog = document.getElementById("devArenaComingSoonDialog");
    const devArenaTrigger = document.querySelector(".devarena-coming-soon-trigger");
    if (devArenaDialog && devArenaTrigger) {
        const closeBtn = devArenaDialog.querySelector(".coming-soon-dialog-close");
        devArenaTrigger.addEventListener("click", () => devArenaDialog.showModal());
        closeBtn.addEventListener("click", () => devArenaDialog.close());
        devArenaDialog.addEventListener("click", (e) => {
            if (e.target === devArenaDialog) devArenaDialog.close();
        });
    }

    /* =========================
       8. CONTACT FORM POP-UP (AJAX)
    ========================= */
    const contactForm = document.getElementById("contactForm");
    const questSentDialog = document.getElementById("questSentDialog");

    if (contactForm && questSentDialog) {
        const closeQuestDialog = questSentDialog.querySelector(".coming-soon-dialog-close");
        const submitBtn = contactForm.querySelector(".submit-button");

        closeQuestDialog.addEventListener("click", () => questSentDialog.close());
        questSentDialog.addEventListener("click", (e) => {
            if (e.target === questSentDialog) questSentDialog.close();
        });

        contactForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const originalBtnHTML = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>Sending...</span><i class="fas fa-spinner fa-spin" aria-hidden="true"></i>';

            try {
                const ajaxUrl = contactForm.action.replace("formsubmit.co/", "formsubmit.co/ajax/");
                const response = await fetch(ajaxUrl, {
                    method: "POST",
                    body: new FormData(contactForm),
                    headers: { Accept: "application/json" }
                });

                if (response.ok) {
                    contactForm.reset();
                    questSentDialog.showModal();
                } else {
                    showToast("Transmission failed. Please try again.");
                }
            } catch {
                showToast("Network error. Please try again.");
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHTML;
            }
        });
    }

    /* =========================
       9. AMBIENT SHADOW PARTICLES
    ========================= */
    const canvas = document.getElementById("shadowCanvas");
    if (canvas && !reducedMotion) {
        const ctx = canvas.getContext("2d");
        let w, h, animId;
        const particles = [];

        function resize() {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
        }

        function spawn(randomY = false) {
            return {
                x: Math.random() * w,
                y: randomY ? Math.random() * h : h + 20,
                r: Math.random() * 1.6 + 0.5,
                vy: Math.random() * 0.4 + 0.15,
                vx: (Math.random() - 0.5) * 0.2,
                a: Math.random() * 0.4 + 0.1
            };
        }

        resize();
        const count = Math.min(38, Math.floor(w / 36));
        for (let i = 0; i < count; i++) particles.push(spawn(true));
        window.addEventListener("resize", resize);

        function render() {
            ctx.clearRect(0, 0, w, h);
            for (const p of particles) {
                p.y -= p.vy;
                p.x += p.vx;
                if (p.y < -10) Object.assign(p, spawn(false));
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(182, 92, 255, ${p.a})`;
                ctx.fill();
            }
            animId = requestAnimationFrame(render);
        }

        document.addEventListener("visibilitychange", () => {
            if (document.hidden) cancelAnimationFrame(animId);
            else render();
        });

        render();
    }
});