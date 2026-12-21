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
            "C / Java / Python 开发者",
            "Web 可视化探索者",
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

    /* 8. 纯本地二维码生成器（Canvas 直接绘制，无任何外链依赖） */
    function generateQRMatrix(text) {
        const bytes = Array.from(new TextEncoder().encode(text));
        // 纠错级别 M 版本 1-10 参数表
        const spec = [
            null,
            { v: 1, blocks: [16], ecc: 10 },
            { v: 2, blocks: [28], ecc: 16 },
            { v: 3, blocks: [44], ecc: 26 },
            { v: 4, blocks: [32, 32], ecc: 18 },
            { v: 5, blocks: [43, 43], ecc: 24 },
            { v: 6, blocks: [27, 27, 27, 27], ecc: 16 },
            { v: 7, blocks: [31, 31, 31, 31], ecc: 18 },
            { v: 8, blocks: [38, 38, 39, 39], ecc: 22 },
            { v: 9, blocks: [36, 36, 36, 37, 37], ecc: 22 },
            { v: 10, blocks: [43, 43, 43, 43, 44], ecc: 26 }
        ];

        let cfg = null;
        for (let ver = 1; ver <= 10; ver++) {
            const totalData = spec[ver].blocks.reduce((a, b) => a + b, 0);
            const headerBits = ver < 10 ? 4 + 8 : 4 + 16;
            if (bytes.length * 8 + headerBits <= totalData * 8) {
                cfg = spec[ver];
                break;
            }
        }
        if (!cfg) cfg = spec[10];

        const ver = cfg.v;
        const size = 17 + 4 * ver;

        // GF(256) 表
        const EXP = new Uint8Array(512);
        const LOG = new Uint8Array(256);
        let x = 1;
        for (let i = 0; i < 255; i++) {
            EXP[i] = x;
            LOG[x] = i;
            x <<= 1;
            if (x & 0x100) x ^= 0x11d;
        }
        for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
        const mul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

        function rsGen(deg) {
            let poly = [1];
            for (let i = 0; i < deg; i++) {
                const next = new Array(poly.length + 1).fill(0);
                for (let j = 0; j < poly.length; j++) {
                    next[j] ^= poly[j];
                    next[j + 1] ^= mul(poly[j], EXP[i]);
                }
                poly = next;
            }
            return poly;
        }

        function rsEcc(data, eccLen) {
            const gen = rsGen(eccLen);
            const res = new Uint8Array(data.length + eccLen);
            res.set(data);
            for (let i = 0; i < data.length; i++) {
                const f = res[i];
                if (f !== 0) {
                    for (let j = 0; j < gen.length; j++) {
                        res[i + j] ^= mul(gen[j], f);
                    }
                }
            }
            return Array.from(res.slice(data.length));
        }

        // 数据比特流
        const bits = [];
        const pushBits = (val, len) => {
            for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
        };

        pushBits(4, 4); // Byte mode
        pushBits(bytes.length, ver < 10 ? 8 : 16);
        bytes.forEach(b => pushBits(b, 8));

        const totalDataCW = cfg.blocks.reduce((a, b) => a + b, 0);
        const maxBits = totalDataCW * 8;
        for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
        while (bits.length % 8 !== 0) bits.push(0);

        const dataCW = [];
        for (let i = 0; i < bits.length; i += 8) {
            let b = 0;
            for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
            dataCW.push(b);
        }
        const pads = [0xec, 0x11];
        let padIdx = 0;
        while (dataCW.length < totalDataCW) {
            dataCW.push(pads[padIdx % 2]);
            padIdx++;
        }

        // 分块 + RS
        const dataBlocks = [];
        const eccBlocks = [];
        let offset = 0;
        cfg.blocks.forEach(len => {
            const blk = dataCW.slice(offset, offset + len);
            offset += len;
            dataBlocks.push(blk);
            eccBlocks.push(rsEcc(blk, cfg.ecc));
        });

        const finalCW = [];
        const maxBlkLen = Math.max(...cfg.blocks);
        for (let i = 0; i < maxBlkLen; i++) {
            dataBlocks.forEach(blk => {
                if (i < blk.length) finalCW.push(blk[i]);
            });
        }
        for (let i = 0; i < cfg.ecc; i++) {
            eccBlocks.forEach(blk => finalCW.push(blk[i]));
        }

        // 最终比特流
        const stream = [];
        finalCW.forEach(b => {
            for (let i = 7; i >= 0; i--) stream.push((b >> i) & 1);
        });
        const remBits = size * size - (17 * 17 + 0);
        // 补余量
        while (stream.length < 4000) stream.push(0);

        // 矩阵与功能模块标记
        const matrix = Array.from({ length: size }, () => new Array(size).fill(0));
        const func = Array.from({ length: size }, () => new Array(size).fill(false));

        function setFunc(r, c, val) {
            if (r >= 0 && r < size && c >= 0 && c < size) {
                matrix[r][c] = val;
                func[r][c] = true;
            }
        }

        function placeFinder(r, c) {
            for (let i = -1; i <= 7; i++) {
                for (let j = -1; j <= 7; j++) {
                    const rr = r + i, cc = c + j;
                    if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
                    const inOuter = i >= 0 && i <= 6 && j >= 0 && j <= 6;
                    const dark =
                        inOuter &&
                        (i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4));
                    setFunc(rr, cc, dark ? 1 : 0);
                }
            }
        }

        placeFinder(0, 0);
        placeFinder(size - 7, 0);
        placeFinder(0, size - 7);

        // 对齐图案
        const alignTable = {
            1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30],
            6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50]
        };
        const aligns = alignTable[ver] || [];
        aligns.forEach(ar => {
            aligns.forEach(ac => {
                if ((ar === 6 && ac === 6) ||
                    (ar === 6 && ac === size - 7) ||
                    (ar === size - 7 && ac === 6)) return;
                for (let i = -2; i <= 2; i++) {
                    for (let j = -2; j <= 2; j++) {
                        const dark = Math.max(Math.abs(i), Math.abs(j)) !== 1;
                        setFunc(ar + i, ac + j, dark ? 1 : 0);
                    }
                }
            });
        });

        // 定时图案
        for (let i = 8; i < size - 8; i++) {
            const val = i % 2 === 0 ? 1 : 0;
            if (!func[6][i]) setFunc(6, i, val);
            if (!func[i][6]) setFunc(i, 6, val);
        }

        // 暗模块
        setFunc(size - 8, 8, 1);

        // 预留格式信息区
        for (let i = 0; i < 9; i++) {
            if (!func[8][i]) setFunc(8, i, 0);
            if (!func[i][8]) setFunc(i, 8, 0);
        }
        for (let i = 0; i < 8; i++) {
            if (!func[8][size - 1 - i]) setFunc(8, size - 1 - i, 0);
            if (!func[size - 1 - i][8]) setFunc(size - 1 - i, 8, 0);
        }

        // 版本信息（v>=7）
        if (ver >= 7) {
            const verInfoMap = { 7: 0x07c94, 8: 0x085bc, 9: 0x09a99, 10: 0x0a4d3 };
            const vBits = verInfoMap[ver] || 0;
            for (let i = 0; i < 18; i++) {
                const bit = (vBits >> i) & 1;
                const r = Math.floor(i / 3);
                const c = size - 11 + (i % 3);
                setFunc(r, c, bit);
                setFunc(c, r, bit);
            }
        }

        // 放置数据
        let dataIdx = 0;
        let upward = true;
        for (let col = size - 1; col > 0; col -= 2) {
            if (col === 6) col--;
            for (let rowStep = 0; rowStep < size; rowStep++) {
                const row = upward ? size - 1 - rowStep : rowStep;
                for (let k = 0; k < 2; k++) {
                    const c = col - k;
                    if (!func[row][c]) {
                        matrix[row][c] = stream[dataIdx] || 0;
                        dataIdx++;
                    }
                }
            }
            upward = !upward;
        }

        // 掩码 & 评分（用掩码 0 最简单稳定）
        const maskFn = [
            (r, c) => (r + c) % 2 === 0,
            (r, c) => r % 2 === 0,
            (r, c) => c % 3 === 0,
            (r, c) => (r + c) % 3 === 0,
            (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
            (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
            (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
            (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
        ];

        function cloneAndMask(maskIndex) {
            const m = matrix.map(row => row.slice());
            const fn = maskFn[maskIndex];
            for (let r = 0; r < size; r++) {
                for (let c = 0; c < size; c++) {
                    if (!func[r][c] && fn(r, c)) {
                        m[r][c] ^= 1;
                    }
                }
            }
            // 写入格式信息（纠错级别 M = 00）
            const data5 = (0 << 3) | maskIndex;
            let d = data5 << 10;
            const g = 0x537;
            for (let i = 14; i >= 10; i--) {
                if ((d >> i) & 1) d ^= g << (i - 10);
            }
            const fmt = ((data5 << 10) | d) ^ 0x5412;

            // 放置格式位
            const coords1 = [
                [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
                [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
            ];
            const coords2 = [
                [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8],
                [size - 5, 8], [size - 6, 8], [size - 7, 8],
                [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5],
                [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]
            ];
            for (let i = 0; i < 15; i++) {
                const bit = (fmt >> i) & 1;
                const [r1, c1] = coords1[14 - i];
                const [r2, c2] = coords2[14 - i];
                m[r1][c1] = bit;
                m[r2][c2] = bit;
            }
            m[size - 8][8] = 1;
            return m;
        }

        // 简单评分选最优掩码
        function penalty(m) {
            let score = 0;
            for (let r = 0; r < size; r++) {
                let run = 1;
                for (let c = 1; c < size; c++) {
                    if (m[r][c] === m[r][c - 1]) run++;
                    else {
                        if (run >= 5) score += 3 + (run - 5);
                        run = 1;
                    }
                }
                if (run >= 5) score += 3 + (run - 5);
            }
            for (let c = 0; c < size; c++) {
                let run = 1;
                for (let r = 1; r < size; r++) {
                    if (m[r][c] === m[r - 1][c]) run++;
                    else {
                        if (run >= 5) score += 3 + (run - 5);
                        run = 1;
                    }
                }
                if (run >= 5) score += 3 + (run - 5);
            }
            for (let r = 0; r < size - 1; r++) {
                for (let c = 0; c < size - 1; c++) {
                    const v = m[r][c];
                    if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3;
                }
            }
            let dark = 0;
            for (let r = 0; r < size; r++) {
                for (let c = 0; c < size; c++) dark += m[r][c];
            }
            const ratio = (dark * 100) / (size * size);
            score += Math.floor(Math.abs(ratio - 50) / 5) * 10;
            return score;
        }

        let best = null;
        let bestScore = Infinity;
        for (let mask = 0; mask < 8; mask++) {
            const candidate = cloneAndMask(mask);
            const s = penalty(candidate);
            if (s < bestScore) {
                bestScore = s;
                best = candidate;
            }
        }
        return best;
    }

    function renderLocalQR(url) {
        const container = document.getElementById("qr-container");
        if (!container) return;
        container.innerHTML = "";

        const matrix = generateQRMatrix(url);
        const modules = matrix.length;
        const quiet = 4;
        const total = modules + quiet * 2;
        const canvas = document.createElement("canvas");
        canvas.width = 220;
        canvas.height = 220;

        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 220, 220);

        const cell = 220 / total;
        ctx.fillStyle = "#000000";
        for (let r = 0; r < modules; r++) {
            for (let c = 0; c < modules; c++) {
                if (matrix[r][c]) {
                    ctx.fillRect(
                        Math.floor((c + quiet) * cell),
                        Math.floor((r + quiet) * cell),
                        Math.ceil(cell),
                        Math.ceil(cell)
                    );
                }
            }
        }
        container.appendChild(canvas);
    }

    const qrUrlInput = document.getElementById("qr-url-input");
    const qrUpdateBtn = document.getElementById("qr-update-btn");
    const qrTip = document.getElementById("qr-tip");
    const qrContainer = document.getElementById("qr-container");

    if (qrContainer) {
        let defaultUrl = "https://meteor-lv999.github.io/Meteor007/resume-website/";
        if (location.protocol === "http:" || location.protocol === "https:") {
            defaultUrl = location.href;
            if (qrTip) qrTip.textContent = "已根据当前网址本地生成二维码，可直接截图附入实验报告。";
        } else {
            if (qrTip) qrTip.textContent = "本地预览已生成 GitHub Pages 地址二维码，部署后手机扫码可访问。";
        }

        if (qrUrlInput) qrUrlInput.value = defaultUrl;
        renderLocalQR(defaultUrl);

        if (qrUpdateBtn && qrUrlInput) {
            qrUpdateBtn.addEventListener("click", () => {
                const url = qrUrlInput.value.trim();
                if (!url) {
                    if (qrTip) qrTip.textContent = "请先输入公网网址";
                    return;
                }
                renderLocalQR(url);
                if (qrTip) qrTip.textContent = "已重新生成本地二维码，手机扫码可测试";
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