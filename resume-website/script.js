document.addEventListener("DOMContentLoaded", () => {
    const htmlEl = document.documentElement;

    /* 1. 深色 / 浅色主题切换 */
    const themeToggle = document.getElementById("theme-toggle");
    const savedTheme = localStorage.getItem("resume-theme") || "dark";
    htmlEl.setAttribute("data-theme", savedTheme);

    function updateThemeIcon(theme) {
        if (!themeToggle) return;
        const icon = themeToggle.querySelector("i");
        if (icon) icon.className = theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    }
    updateThemeIcon(savedTheme);

    function applyTheme(next) {
        htmlEl.setAttribute("data-theme", next);
        localStorage.setItem("resume-theme", next);
        updateThemeIcon(next);
    }

    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const current = htmlEl.getAttribute("data-theme") === "dark" ? "dark" : "light";
            const next = current === "dark" ? "light" : "dark";
            const rect = themeToggle.getBoundingClientRect();
            const clickX = rect.left + rect.width / 2;
            const clickY = rect.top + rect.height / 2;
            htmlEl.style.setProperty("--click-x", `${clickX}px`);
            htmlEl.style.setProperty("--click-y", `${clickY}px`);

            if (document.startViewTransition) {
                document.startViewTransition(() => applyTheme(next));
            } else {
                const ripple = document.createElement("span");
                ripple.className = "theme-ripple";
                const size = Math.max(window.innerWidth, window.innerHeight) * 2;
                ripple.style.width = `${size}px`;
                ripple.style.height = `${size}px`;
                ripple.style.left = `${clickX - size / 2}px`;
                ripple.style.top = `${clickY - size / 2}px`;
                document.body.appendChild(ripple);
                setTimeout(() => ripple.remove(), 650);
                applyTheme(next);
            }
        });
    }

    /* 2. 移动端导航菜单 */
    const menuToggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("open");
            const icon = menuToggle.querySelector("i");
            if (icon) icon.className = isOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars";
        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("open");
                const icon = menuToggle.querySelector("i");
                if (icon) icon.className = "fa-solid fa-bars";
            });
        });
    }

    /* 3. 打字机特效 */
    const typingText = document.getElementById("typing-text");
    if (typingText) {
        const words = [
            "Data Science & Big Data",
            "Web 可视化开发者",
            "AI / 数据分析探索者",
            "Meteor · 2025级2班"
        ];
        let wordIndex = 0;
        let charIndex = 0;
        let isDeleting = false;

        function typeEffect() {
            const currentWord = words[wordIndex];
            charIndex += isDeleting ? -1 : 1;
            typingText.textContent = currentWord.substring(0, charIndex);

            let speed = isDeleting ? 45 : 95;
            if (!isDeleting && charIndex === currentWord.length) {
                speed = 1600;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                speed = 320;
            }
            setTimeout(typeEffect, speed);
        }
        typeEffect();
    }

    /* 4. 滚动进度 + 导航高亮 + 返回顶部 */
    const progressBar = document.getElementById("scroll-progress");
    const sections = document.querySelectorAll("section[id]");
    const navItems = document.querySelectorAll(".nav-links a");
    const backToTop = document.getElementById("back-to-top");

    function onScroll() {
        const scrollY = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const percent = maxScroll > 0 ? (scrollY / maxScroll) * 100 : 0;

        if (progressBar) progressBar.style.width = `${percent}%`;

        if (backToTop) {
            backToTop.classList.toggle("show", scrollY > 420);
        }

        let currentId = "";
        sections.forEach(sec => {
            if (scrollY >= sec.offsetTop - 130) currentId = sec.id;
        });

        navItems.forEach(link => {
            link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
        });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (backToTop) {
        backToTop.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    /* 5. 滚动显现 + 技能条 + 数字计数 */
    const revealElements = document.querySelectorAll(".reveal");
    const skillBars = document.querySelectorAll(".skill-progress");
    const statNums = document.querySelectorAll(".stat-num");

    function animateNumber(el) {
        if (el.dataset.done) return;
        el.dataset.done = "1";
        const target = Number(el.getAttribute("data-count")) || 0;
        const duration = 1200;
        const start = performance.now();

        function tick(now) {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.floor(target * eased);
            if (p < 1) requestAnimationFrame(tick);
            else el.textContent = target;
        }
        requestAnimationFrame(tick);
    }

    if ("IntersectionObserver" in window && revealElements.length > 0) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("active");

                if (entry.target.classList.contains("about-skills")) {
                    skillBars.forEach(bar => {
                        bar.style.width = `${bar.getAttribute("data-level")}%`;
                    });
                }

                if (entry.target.classList.contains("stats-grid")) {
                    statNums.forEach(animateNumber);
                }

                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12 });

        revealElements.forEach(el => observer.observe(el));
        document.body.classList.add("reveal-ready");

        requestAnimationFrame(() => {
            revealElements.forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight * 0.92) {
                    el.classList.add("active");
                }
            });
            skillBars.forEach(bar => {
                bar.style.width = `${bar.getAttribute("data-level")}%`;
            });
            statNums.forEach(animateNumber);
        });
    }

    /* 6. 实习与项目筛选 */
    const filterBtns = document.querySelectorAll(".filter-btn");
    const expCards = document.querySelectorAll(".exp-card");

    filterBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            filterBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const filter = btn.getAttribute("data-filter");
            let idx = 0;

            expCards.forEach(card => {
                card.classList.remove("pop-in");
                const cat = card.getAttribute("data-category");
                if (filter === "all" || cat === filter) {
                    card.classList.remove("hidden");
                    void card.offsetWidth;
                    card.style.animationDelay = `${idx * 70}ms`;
                    card.classList.add("pop-in");
                    idx++;
                } else {
                    card.classList.add("hidden");
                }
            });
        });
    });

    /* 7. 联系表单校验 */
    const form = document.getElementById("contact-form");
    if (form) {
        const nameInput = document.getElementById("name");
        const emailInput = document.getElementById("email");
        const messageInput = document.getElementById("message");
        const successMsg = document.getElementById("form-success");
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        function showError(input, errEl, msg) {
            if (input) input.classList.add("invalid");
            if (errEl) errEl.textContent = msg;
        }

        function clearError(input, errEl) {
            if (input) input.classList.remove("invalid");
            if (errEl) errEl.textContent = "";
        }

        form.addEventListener("submit", e => {
            e.preventDefault();
            let ok = true;
            if (successMsg) successMsg.textContent = "";

            const nameErr = document.getElementById("name-error");
            if (!nameInput || nameInput.value.trim().length < 2) {
                showError(nameInput, nameErr, "姓名至少 2 个字符");
                ok = false;
            } else clearError(nameInput, nameErr);

            const emailErr = document.getElementById("email-error");
            if (!emailInput || !emailRegex.test(emailInput.value.trim())) {
                showError(emailInput, emailErr, "请输入有效邮箱");
                ok = false;
            } else clearError(emailInput, emailErr);

            const msgErr = document.getElementById("message-error");
            if (!messageInput || messageInput.value.trim().length < 5) {
                showError(messageInput, msgErr, "留言至少 5 个字符");
                ok = false;
            } else clearError(messageInput, msgErr);

            if (ok) {
                if (successMsg) successMsg.textContent = "✅ 信号发送成功（演示）！";
                form.reset();
            }
        });
    }

    /* 8. 访问二维码动态生成 */
    const qrImg = document.getElementById("qr-img");
    const qrUrlInput = document.getElementById("qr-url-input");
    const qrUpdateBtn = document.getElementById("qr-update-btn");
    const qrTip = document.getElementById("qr-tip");

    function renderQR(url) {
        if (!qrImg) return;
        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(url)}`;
    }

    if (qrImg) {
        let defaultUrl = "https://your-resume-site.vercel.app";
        if (location.protocol === "http:" || location.protocol === "https:") {
            defaultUrl = location.href;
            if (qrTip) qrTip.textContent = "已根据当前公网网址生成二维码，可截图附入实验报告。";
        } else {
            if (qrTip) qrTip.textContent = "本地预览显示示例二维码；部署公网后自动生成真实网址二维码。";
        }

        if (qrUrlInput) qrUrlInput.value = defaultUrl;
        renderQR(defaultUrl);

        if (qrUpdateBtn && qrUrlInput) {
            qrUpdateBtn.addEventListener("click", () => {
                const url = qrUrlInput.value.trim();
                if (!url) {
                    if (qrTip) qrTip.textContent = "请先输入公网网址";
                    return;
                }
                renderQR(url);
                if (qrTip) qrTip.textContent = "已重新生成二维码，手机扫码可测试";
            });
        }
    }

    /* 9. 卡片鼠标聚光灯 + 3D 倾斜 */
    document.querySelectorAll(".card").forEach(card => {
        card.addEventListener("mousemove", e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const px = x / rect.width;
            const py = y / rect.height;

            card.style.setProperty("--mouse-x", `${x}px`);
            card.style.setProperty("--mouse-y", `${y}px`);
            card.style.setProperty("--rx", `${(0.5 - py) * 5}deg`);
            card.style.setProperty("--ry", `${(px - 0.5) * 5}deg`);
        });

        card.addEventListener("mouseleave", () => {
            card.style.setProperty("--rx", "0deg");
            card.style.setProperty("--ry", "0deg");
        });
    });

    /* 10. 鼠标光晕 */
    const glow = document.getElementById("cursor-glow");
    if (glow) {
        window.addEventListener("mousemove", e => {
            glow.style.left = `${e.clientX}px`;
            glow.style.top = `${e.clientY}px`;
        });
    }

    /* 11. 流星 / 粒子 Canvas 背景 */
    const canvas = document.getElementById("meteor-canvas");
    if (canvas && canvas.getContext) {
        const ctx = canvas.getContext("2d");
        let stars = [];
        let meteors = [];

        function resizeCanvas() {
            const dpr = window.devicePixelRatio || 1;
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            canvas.style.width = `${window.innerWidth}px`;
            canvas.style.height = `${window.innerHeight}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            initStars();
        }

        function initStars() {
            stars = [];
            const count = Math.min(120, Math.floor(window.innerWidth / 12));
            for (let i = 0; i < count; i++) {
                stars.push({
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight,
                    r: Math.random() * 1.6 + 0.4,
                    vx: (Math.random() - 0.5) * 0.25,
                    vy: (Math.random() - 0.5) * 0.25,
                    alpha: Math.random() * 0.6 + 0.25
                });
            }
        }

        function spawnMeteor() {
            meteors.push({
                x: Math.random() * window.innerWidth * 0.8 + window.innerWidth * 0.2,
                y: -40,
                len: Math.random() * 120 + 90,
                speed: Math.random() * 7 + 7,
                angle: Math.PI * 0.75,
                life: 1
            });
        }

        function draw() {
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            const isLight = htmlEl.getAttribute("data-theme") === "light";
            const starColor = isLight ? "2, 132, 199" : "0, 240, 255";

            stars.forEach(s => {
                s.x += s.vx;
                s.y += s.vy;
                if (s.x < 0) s.x = window.innerWidth;
                if (s.x > window.innerWidth) s.x = 0;
                if (s.y < 0) s.y = window.innerHeight;
                if (s.y > window.innerHeight) s.y = 0;

                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${starColor}, ${s.alpha})`;
                ctx.fill();
            });

            for (let i = meteors.length - 1; i >= 0; i--) {
                const m = meteors[i];
                const dx = Math.cos(m.angle) * m.len;
                const dy = Math.sin(m.angle) * m.len;
                const grad = ctx.createLinearGradient(m.x, m.y, m.x - dx, m.y - dy);
                grad.addColorStop(0, isLight ? "rgba(124,58,237,0.95)" : "rgba(255,255,255,0.95)");
                grad.addColorStop(0.4, isLight ? "rgba(219,39,119,0.55)" : "rgba(0,240,255,0.6)");
                grad.addColorStop(1, "rgba(0,0,0,0)");

                ctx.strokeStyle = grad;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(m.x, m.y);
                ctx.lineTo(m.x - dx, m.y - dy);
                ctx.stroke();

                m.x += Math.cos(m.angle) * m.speed;
                m.y += Math.sin(m.angle) * m.speed;
                m.life -= 0.008;

                if (m.y > window.innerHeight + 150 || m.x < -150 || m.life <= 0) {
                    meteors.splice(i, 1);
                }
            }

            if (Math.random() < 0.018) spawnMeteor();
            requestAnimationFrame(draw);
        }

        window.addEventListener("resize", resizeCanvas);
        resizeCanvas();
        draw();
    }
});