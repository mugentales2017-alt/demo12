document.addEventListener('DOMContentLoaded', () => {
    // Slider Logic
    const sliderTrack = document.querySelector('.slider');
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.querySelector('.prev-slide');
    const nextBtn = document.querySelector('.next-slide');

    if (sliderTrack && slides.length > 0) {
        let currentSlide = 0;
        const slideCount = slides.length;
        let slideInterval;

        function goToSlide(n) {
            currentSlide = (n + slideCount) % slideCount;
            sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
            dots.forEach(dot => dot.classList.remove('active'));
            if (dots[currentSlide]) dots[currentSlide].classList.add('active');
            slides.forEach(slide => slide.classList.remove('active'));
            slides[currentSlide].classList.add('active');
        }

        function nextSlide() { goToSlide(currentSlide + 1); }
        function prevSlide() { goToSlide(currentSlide - 1); }

        if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); resetTimer(); });
        if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); resetTimer(); });

        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                const index = parseInt(dot.getAttribute('data-index'));
                goToSlide(index);
                resetTimer();
            });
        });

        function startTimer() { slideInterval = setInterval(nextSlide, 5000); }
        function resetTimer() { clearInterval(slideInterval); startTimer(); }
        startTimer();
    }

    // Side Menu Toggle & Rocket Logic
    const menuBtn = document.querySelector('.side-menu-btn');
    const navWrapper = document.querySelector('.side-nav-wrapper');
    const rocketArrow = document.querySelector('.side-nav-wrapper .btn-arrow');
    const navItems = document.querySelectorAll('.side-nav-item');

    if (menuBtn && navWrapper) {
        menuBtn.addEventListener('click', () => {
            navWrapper.classList.toggle('active');
            // Text toggling removed; CSS handles visibility.
        });

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!navWrapper.contains(e.target) && navWrapper.classList.contains('active')) {
                navWrapper.classList.remove('active');
            }
        });
    }

    // Rocket Rotation
    if (rocketArrow && navItems.length > 0) {
        navItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                const angle = item.getAttribute('data-angle');
                if (angle) rocketArrow.style.transform = `rotate(${angle}deg)`;
            });
            item.addEventListener('mouseleave', () => {
                rocketArrow.style.transform = 'rotate(45deg)';
            });
        });
    }

    // Theme Toggle Logic (Bulb Pull)
    const cord = document.getElementById('themeCord');
    const storedTheme = localStorage.getItem('theme');

    // Apply stored theme on load
    if (storedTheme) {
        document.documentElement.setAttribute('data-theme', storedTheme);
        const hint = document.getElementById('bulbHint');
        if (hint && storedTheme === 'light') {
            hint.textContent = 'Use me for Dark Mode';
        }
    }

    if (cord) {
        cord.addEventListener('click', () => {
            // Add a little audio effect if we had one, for now just logic
            const currentTheme = document.documentElement.getAttribute('data-theme');
            let newTheme = 'dark'; // default

            if (currentTheme === 'light') {
                newTheme = 'dark';
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('theme', 'dark');
                // Update Hint
                const hint = document.getElementById('bulbHint');
                if (hint) hint.textContent = 'Use me for Light Mode';
            } else {
                newTheme = 'light';
                document.documentElement.setAttribute('data-theme', 'light');
                localStorage.setItem('theme', 'light');
                // Update Hint
                const hint = document.getElementById('bulbHint');
                if (hint) hint.textContent = 'Use me for Dark Mode';
            }

            // Re-trigger swing animation on pull for feedback
            const container = document.querySelector('.bulb-container');
            container.style.animation = 'none';
            container.offsetHeight; /* trigger reflow */
            container.style.animation = 'swing 3s infinite ease-in-out alternate';

            // Reset hint animation to show it again briefly?
            if (hint) {
                // Show hint immediately on toggle
                hint.classList.add('show');
                clearTimeout(hintTimeout);
                hintTimeout = setTimeout(() => {
                    hint.classList.remove('show');
                }, 4000);
            }
        });
    }

    // Hint Interval Logic
    const hint = document.getElementById('bulbHint');
    let hintTimeout;

    if (hint) {
        // Function to show hint temporarily
        function showHintBriefly() {
            hint.classList.add('show');
            clearTimeout(hintTimeout); // Clear any existing close timer
            hintTimeout = setTimeout(() => {
                hint.classList.remove('show');
            }, 4000); // Visible for 4 seconds
        }

        // Show initially after 2 seconds
        setTimeout(showHintBriefly, 2000);

        // Then every 30 seconds
        setInterval(showHintBriefly, 30000);
    }

    // --- Pagination Logic ---
    const cardsPerPage = 24;
    const movieGrid = document.querySelector('.movie-grid');
    const paginationControlsTop = document.getElementById('paginationControls');
    const paginationControlsBottom = document.getElementById('paginationControlsBottom');

    let allMovies = [];
    let filteredMovies = [];
    let currentPage = 1;

    // Fetch and Initialize Data
    async function loadIndexData() {
        if (!movieGrid) return; // Only on pages with a grid

        try {
            const response = await fetch('posts.json');
            if (!response.ok) throw new Error('Failed to load posts');
            const posts = await response.json();

            // Render Platform Buttons (Browse by Platform)
            loadPlatformButtons(posts);

            allMovies = posts.map((post, index) => {
                // Extract useful data safely
                let rating = "N/A";
                let year = "2024";
                let format = "TV Series";

                if (post.seasons && post.seasons.length > 0) {
                    // Try to find the best rating among seasons or just take the first valid one
                    // For now taking the first one or iterating if needed.
                    // A simple approach: take the max rating found in any season.
                    let maxRating = 0;
                    let hasRating = false;
                    post.seasons.forEach(s => {
                        if (s.overview && s.overview.rating && s.overview.rating !== "--" && s.overview.rating !== "N/A") {
                            const r = parseFloat(s.overview.rating);
                            if (!isNaN(r) && r > maxRating) {
                                maxRating = r;
                                hasRating = true;
                            }
                        }
                    });
                    if (hasRating) rating = maxRating.toString();

                    if (post.seasons[0].overview) {
                        year = post.seasons[0].overview.episodes || "2024"; // Fallback to episodes if year not found (logic from old code)
                        format = post.seasons[0].overview.format || "TV Series";
                    }
                }

                return {
                    id: post.id || index.toString(),
                    serial: index + 1,
                    title: post.title,
                    image: post.hero.poster,
                    backdrop: post.hero.backdrop, // Added backdrop
                    rating: rating,
                    quality: "HD",
                    year: year,
                    format: format,
                    ppt: post.ppt,
                    platforms: post.platforms
                };
            });

            // check if we are on IMDb page
            if (document.body.classList.contains('imdb-page')) {
                // Sort by Rating Descending
                allMovies.sort((a, b) => {
                    const rA = parseFloat(a.rating) || 0;
                    const rB = parseFloat(b.rating) || 0;
                    return rB - rA;
                });

                // Re-assign serials based on rank
                allMovies.forEach((m, i) => m.serial = i + 1);
            } else {
                // Default View: Sort by ID descending (Latest First)
                allMovies.sort((a, b) => parseInt(b.id) - parseInt(a.id));
            }

            // Initial Filter & Render
            filteredMovies = [...allMovies];
            renderPage(1);

        } catch (error) {
            console.error('Error loading index data:', error);
            // Optionally show error in grid
            movieGrid.innerHTML = '<p style="color:var(--text-grey); width:100%; text-align:center;">Failed to load content.</p>';
        }
    }

    // Call init
    loadIndexData();

    // Load Platform Buttons Logic
    function loadPlatformButtons(posts) {
        const platformGrid = document.getElementById('platformGrid');
        if (!platformGrid) return;

        const counts = {};
        const platformDisplayNames = {
            'crunchyroll': 'Crunchyroll',
            'netflix': 'Netflix',
            'prime': 'Prime Video', // User prefers 'Prime Video' label
            'primevideo': 'Prime Video',
            'hulu': 'Hulu',
            'hotstar': 'Disney+ Hotstar',
            'sonyliv': 'Sony LIV',
            'jiocinema': 'Jio Cinema',
            'zee5': 'Zee5',
            'aha': 'Aha',
            'sunnxt': 'Sun NXT'
        };

        posts.forEach(post => {
            const uniquePlatforms = new Set();

            // 1. Check ppt
            if (post.ppt) uniquePlatforms.add(post.ppt.toLowerCase().trim());

            // 2. Check platforms array
            if (post.platforms && Array.isArray(post.platforms)) {
                post.platforms.forEach(p => {
                    if (p.class) uniquePlatforms.add(p.class.toLowerCase().trim());
                    else if (p.name) uniquePlatforms.add(p.name.toLowerCase().replace(/\s+/g, ''));
                });
            }

            uniquePlatforms.forEach(key => {
                let normalized = key;
                // Normalization mappings
                if (key === 'primevideo') normalized = 'prime';
                if (key === 'disney+hotstar') normalized = 'hotstar';

                counts[normalized] = (counts[normalized] || 0) + 1;
            });
        });

        platformGrid.innerHTML = '';

        // Sort keys to have major platforms first if needed, or just alphabetical/count based
        // For now, Object.keys iteration.
        Object.keys(counts).forEach(key => {
            let displayName = platformDisplayNames[key];
            if (!displayName) {
                // Capitalize fallback
                displayName = key.charAt(0).toUpperCase() + key.slice(1);
            }

            const count = counts[key].toString().padStart(2, '0');

            const pill = document.createElement('div');
            pill.className = 'platform-pill';
            pill.innerHTML = `
                <span class="platform-name">${displayName}</span>
                <span class="platform-count-badge">${count}</span>
            `;

            pill.addEventListener('click', () => {
                // Toggle Logic
                if (pill.classList.contains('active')) {
                    // Deactivate
                    pill.classList.remove('active');
                    filteredMovies = [...allMovies];
                } else {
                    // Remove active from others
                    document.querySelectorAll('.platform-pill').forEach(p => p.classList.remove('active'));
                    pill.classList.add('active');

                    // Filter
                    const filterKey = key; // The normalized key from loop
                    filteredMovies = allMovies.filter(m => {
                        // Check ppt
                        if (m.ppt && m.ppt.toLowerCase().trim() === filterKey) return true;

                        // Check platforms array
                        if (m.platforms && Array.isArray(m.platforms)) {
                            return m.platforms.some(p => {
                                let pKey = '';
                                if (p.class) pKey = p.class.toLowerCase().trim();
                                else if (p.name) pKey = p.name.toLowerCase().replace(/\s+/g, '');

                                // Normalize pKey
                                if (pKey === 'primevideo') pKey = 'prime';
                                if (pKey === 'disney+hotstar') pKey = 'hotstar';

                                return pKey === filterKey;
                            });
                        }
                        return false;
                    });
                }
                currentPage = 1;
                renderPage(1);

                // Scroll to results
                const featuredSection = document.getElementById('featured');
                if (featuredSection) featuredSection.scrollIntoView({ behavior: 'smooth' });
            });
            platformGrid.appendChild(pill);
        });
    }


    // Search Elements
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');

    function filterMovies(query) {
        if (!query) {
            filteredMovies = [...allMovies];
        } else {
            const lowerQuery = query.toLowerCase();
            filteredMovies = allMovies.filter(movie =>
                movie.title.toLowerCase().includes(lowerQuery)
            );
        }
        currentPage = 1; // Reset to first page
        renderPage(currentPage);
    }

    // Search Event Listeners
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            filterMovies(e.target.value);
        });

        // Also handle Enter key
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                filterMovies(searchInput.value);
            }
        });
    }

    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', () => {
            filterMovies(searchInput.value);
        });
    }

    function renderPage(page) {
        if (!movieGrid) return;
        movieGrid.innerHTML = '';

        const start = (page - 1) * cardsPerPage;
        const end = start + cardsPerPage;
        const pageItems = filteredMovies.slice(start, end);

        if (pageItems.length === 0) {
            movieGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-grey);">No results found</div>';
            updatePaginationUI(paginationControlsTop);
            updatePaginationUI(paginationControlsBottom);
            return;
        }

        // Check if IMDb Page
        const isImdbPage = document.body.classList.contains('imdb-page');

        if (isImdbPage) {
            // Add list view class to container
            movieGrid.classList.add('imdb-list-view');
            movieGrid.classList.remove('movie-grid'); // Remove grid layout styles if they conflict (or just override)
            // Note: removing movie-grid might break some selectors if they depend on it. 
            // In CSS we might have .movie-grid { display: grid; ... }
            // Let's Just keep .movie-grid but override display with .imdb-list-view from CSS
        }

        pageItems.forEach(movie => {
            if (isImdbPage) {
                // Render List Item
                const item = document.createElement('a');
                item.href = `post.html?id=${movie.id}`;
                item.className = 'imdb-item';

                // Format Rank: 01, 02...
                const rank = movie.serial < 10 ? `0${movie.serial}` : movie.serial;

                item.innerHTML = `
                    <div class="img-wrapper" style="position: absolute; top:0; left:0; width:100%; height:100%; z-index:0;">
                         <img class="imdb-bg-image" src="${movie.backdrop || movie.image}" alt="${movie.title}" loading="lazy">
                    </div>
                    <div class="imdb-overlay"></div>
                    
                    <div class="rank-circle-wrapper">
                        <div class="rank-circle">${rank}</div>
                    </div>
                    
                    <div class="imdb-content">
                        <h3 class="imdb-title">${movie.title}</h3>
                    </div>

                    <div class="rating-badge-wrapper">
                        <div class="rating-pill">
                            <span class="rating-score">${movie.rating}</span>
                            <div class="rating-sub">
                                <span class="imdb-logo">IMDb</span>
                                <span>/10</span>
                            </div>
                        </div>
                    </div>
                `;
                movieGrid.appendChild(item);

            } else {
                // Render Standard Grid Card
                const card = document.createElement('article');
                card.className = 'movie-card';
                // Connect to post page
                card.style.cursor = 'pointer';
                card.onclick = () => window.location.href = `post.html?id=${movie.id}`;

                card.innerHTML = `
                    <div class="poster-wrapper">
                        <img src="${movie.image}" alt="${movie.title}" loading="lazy">
                        <div class="card-overlay">
                            <button class="play-btn"><i class="fas fa-play"></i></button>
                        </div>
                        <span class="rating-badge"><i class="fas fa-star"></i> ${movie.rating}</span>
                        <span class="serial-badge">#${movie.serial}</span>
                    </div>
                    <div class="card-info">
                        <h3>${movie.title}</h3>
                        <div class="meta">
                            <span>${movie.year}</span>
                            <span class="dot"></span>
                            <span>${movie.format}</span>
                        </div>
                    </div>
                `;
                movieGrid.appendChild(card);
            }
        });

        // Trigger Face Detection if on IMDb Page
        if (isImdbPage) {
            setTimeout(detectFaces, 500);
        }

        // Update BOTH controls
        updatePaginationUI(paginationControlsTop);
        updatePaginationUI(paginationControlsBottom);
    }

    /* --- SmartCrop Face Detection Logic --- */
    function detectFaces() {
        if (typeof SmartCrop === 'undefined') return;

        const images = document.querySelectorAll('img.imdb-bg-image');
        images.forEach(img => {
            // Processing
            if (img.complete && img.naturalWidth > 0) {
                runSmartCrop(img);
            } else {
                img.onload = () => runSmartCrop(img);
            }
        });
    }

    function runSmartCrop(img) {
        // We crop to the dimensions of the container (e.g. 900x120 roughly)
        const width = 900;
        const height = 120;

        // Create a new image for analysis to attempt CORS fetch without affecting UI
        const analyzeImg = new Image();
        analyzeImg.crossOrigin = "Anonymous";
        analyzeImg.src = img.src;

        analyzeImg.onload = function () {
            SmartCrop.crop(analyzeImg, { width: width, height: height }).then(function (result) {
                if (result && result.topCrop) {
                    const crop = result.topCrop;
                    const centerX = crop.x + (crop.width / 2);
                    const centerY = crop.y + (crop.height / 2);

                    const percentX = (centerX / analyzeImg.naturalWidth) * 100;
                    const percentY = (centerY / analyzeImg.naturalHeight) * 100;

                    img.style.objectPosition = `${percentX.toFixed(1)}% ${percentY.toFixed(1)}%`;
                }
            }).catch(err => {
                // CORS or other error, ignore
                console.log("SmartCrop analysis skipped (CORS/Error)");
            });
        };

        analyzeImg.onerror = function () {
            // CORS might be blocked completely
        };
    }

    function updatePaginationUI(container) {
        if (!container) return;
        container.innerHTML = '';

        const totalPages = Math.ceil(filteredMovies.length / cardsPerPage);

        if (totalPages <= 1) return; // Hide pagination if 1 or 0 pages

        const isNewDesign = document.body.classList.contains('imdb-page');
        const btnClass = isNewDesign ? 'page-btn-new' : 'page-btn';

        // Prev Button
        const prevBtn = document.createElement('button');
        prevBtn.className = btnClass;
        prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
        prevBtn.disabled = currentPage === 1;
        prevBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderPage(currentPage);
                const targetId = isNewDesign ? 'paginationControls' : 'featured';
                // If top controls exist, scroll there, else top of section
                const target = document.getElementById(targetId) || document.querySelector('.featured-section');
                if (target) target.scrollIntoView({ behavior: 'smooth' });
            }
        });
        container.appendChild(prevBtn);

        // Page Numbers
        for (let i = 1; i <= totalPages; i++) {
            const btn = document.createElement('button');
            btn.className = `${btnClass} ${i === currentPage ? 'active' : ''}`;
            btn.textContent = i;
            btn.addEventListener('click', () => {
                currentPage = i;
                renderPage(currentPage);
                const targetId = isNewDesign ? 'paginationControls' : 'featured';
                const target = document.getElementById(targetId) || document.querySelector('.featured-section');
                if (target) target.scrollIntoView({ behavior: 'smooth' });
            });
            container.appendChild(btn);
        }

        // Next Button
        const nextBtn = document.createElement('button');
        nextBtn.className = btnClass;
        nextBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';
        nextBtn.disabled = currentPage === totalPages;
        nextBtn.addEventListener('click', () => {
            if (currentPage < totalPages) {
                currentPage++;
                renderPage(currentPage);
                const targetId = isNewDesign ? 'paginationControls' : 'featured';
                const target = document.getElementById(targetId) || document.querySelector('.featured-section');
                if (target) target.scrollIntoView({ behavior: 'smooth' });
            }
        });
        container.appendChild(nextBtn);
    }

    // Initial Render
    if (movieGrid) {
        renderPage(currentPage);
    }

    /* --- Media Tab Logic --- */
    window.switchMedia = function (event, targetId) {
        // 1. Remove active class from all tabs
        const tabs = document.querySelectorAll('.media-tab');
        tabs.forEach(tab => tab.classList.remove('active'));

        // 2. Add active class to clicked tab
        if (event && event.currentTarget) {
            event.currentTarget.classList.add('active');
        }

        // 3. Hide all media galleries
        const galleries = document.querySelectorAll('.media-gallery');
        galleries.forEach(gallery => {
            gallery.style.display = 'none';
            gallery.classList.remove('active');
        });

        // 4. Show the target gallery
        const target = document.getElementById(targetId);
        if (target) {
            target.style.display = 'grid'; // Ensure grid display is restored
            setTimeout(() => target.classList.add('active'), 10);
        }
    };

    /* --- Season Selector Logic --- */
    window.switchSeason = function (event, seasonId) {
        // Update Tabs
        const tabs = document.querySelectorAll('.season-tab');
        tabs.forEach(tab => tab.classList.remove('active'));
        if (event && event.currentTarget) {
            event.currentTarget.classList.add('active');
        }

        // Update Panels
        const panels = document.querySelectorAll('.season-panel');
        panels.forEach(panel => {
            panel.classList.remove('active'); // Hide all
            panel.style.display = 'none'; // Ensure display none

            if (panel.id === seasonId) {
                panel.style.display = 'block';
                // Small timeout to allow display:block to apply before opacity transition
                setTimeout(() => panel.classList.add('active'), 10);
            }
        });
    };

    // Initialize first season active state correctly ensuring display block
    const firstSeason = document.getElementById('season-1');
    if (firstSeason) {
        firstSeason.style.display = 'block';
        setTimeout(() => firstSeason.classList.add('active'), 10);
    }

    /* --- Cast Modal Logic --- */
    window.openCastModal = function (element) {
        const modal = document.getElementById('castModal');

        // Data Extraction
        const artist = element.getAttribute('data-artist');
        const role = element.getAttribute('data-role');
        const artistImg = element.getAttribute('data-artist-img');
        const charName = element.getAttribute('data-char');
        const seasons = element.getAttribute('data-seasons');
        const year = element.getAttribute('data-year');
        const platform = element.getAttribute('data-platform');

        // Get Anime Title (Dynamic)
        const animeTitle = document.title.split('-')[0].trim();

        // Population
        document.getElementById('m_artistName').textContent = artist;
        document.getElementById('m_role').textContent = role;
        document.getElementById('m_artistImg').src = artistImg;
        document.getElementById('m_charName').textContent = charName;
        document.getElementById('m_animeTitle').textContent = animeTitle;
        document.getElementById('m_seasons').textContent = seasons;
        document.getElementById('m_year').textContent = year;
        document.getElementById('m_platform').textContent = platform;

        // Show
        modal.style.display = 'flex';
        // Small timeout for opacity transition
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);

        // Stop body scroll
        document.body.style.overflow = 'hidden';
    };

    window.closeCastModal = function (event) {
        // If event is provided (click on overlay), check target
        if (event && event.target !== event.currentTarget && !event.target.classList.contains('modal-close')) return;

        const modal = document.getElementById('castModal');
        modal.classList.remove('active');

        setTimeout(() => {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }, 300);
    };
});


/* --- 3D Manga Book Logic --- */
document.addEventListener('DOMContentLoaded', () => {
    const book = document.getElementById('mangaBook');
    const pages = document.querySelectorAll('.manga-page');
    const dots = document.querySelectorAll('.prog-dot');
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');

    if (!book) return;

    let currentPage = 1;
    const totalPages = pages.length;

    function updateBook(targetPage) {
        if (targetPage < 1 || targetPage > totalPages) return;

        // Update Pages
        pages.forEach((page, index) => {
            const pageNum = index + 1;
            page.classList.remove('active', 'flipped');

            if (pageNum < targetPage) {
                page.classList.add('flipped');
            } else if (pageNum === targetPage) {
                page.classList.add('active');
            }
        });

        // Update Dots
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', (index + 1) === targetPage);
        });

        currentPage = targetPage;
    }

    nextBtn?.addEventListener('click', () => {
        if (currentPage < totalPages) updateBook(currentPage + 1);
    });

    prevBtn?.addEventListener('click', () => {
        if (currentPage > 1) updateBook(currentPage - 1);
    });

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const target = parseInt(dot.getAttribute('data-go'));
            updateBook(target);
        });
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') nextBtn.click();
        if (e.key === 'ArrowLeft') prevBtn.click();
    });
});


/* --- Countdown Timer Logic (Season 2) --- */
function startCountdown() {
    // ... existing season 2 logic ...
    // NOTE: In a real refactor, we would make this function reusable with parameters.
    const now = new Date();
    const countDownDate = new Date(now.getTime() + (2 * 24 * 60 * 60 * 1000) + (5 * 60 * 60 * 1000) + (13 * 60 * 1000)).getTime();

    const timerInterval = setInterval(function () {
        const now = new Date().getTime();
        const distance = countDownDate - now;

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        const dEl = document.getElementById("d");
        const hEl = document.getElementById("h");
        const mEl = document.getElementById("m");
        const sEl = document.getElementById("s");

        if (dEl) dEl.innerText = days < 10 ? "0" + days : days;
        if (hEl) hEl.innerText = hours < 10 ? "0" + hours : hours;
        if (mEl) mEl.innerText = minutes < 10 ? "0" + minutes : minutes;
        if (sEl) sEl.innerText = seconds < 10 ? "0" + seconds : seconds;

        if (distance < 0) {
            clearInterval(timerInterval);
            if (dEl) document.querySelector("#season2-timer").innerHTML = "<div class='episode-info'>EPISODE RELEASED!</div>";
        }
    }, 1000);
}

/* --- Countdown Timer Logic (Season 3 Ongoing) --- */
function startCountdownSeason3() {
    // Next episode in 6 days
    const now = new Date();
    const countDownDate = new Date(now.getTime() + (6 * 24 * 60 * 60 * 1000) + (12 * 60 * 60 * 1000) + (45 * 60 * 1000)).getTime();

    const timerInterval = setInterval(function () {
        const now = new Date().getTime();
        const distance = countDownDate - now;

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        const dEl = document.getElementById("d3");
        const hEl = document.getElementById("h3");
        const mEl = document.getElementById("m3");
        const sEl = document.getElementById("s3");

        if (dEl) dEl.innerText = days < 10 ? "0" + days : days;
        if (hEl) hEl.innerText = hours < 10 ? "0" + hours : hours;
        if (mEl) mEl.innerText = minutes < 10 ? "0" + minutes : minutes;
        if (sEl) sEl.innerText = seconds < 10 ? "0" + seconds : seconds;

        if (distance < 0) {
            clearInterval(timerInterval);
            if (dEl) document.querySelector("#season3-timer-display").innerHTML = "<div class='episode-info'>EPISODE RELEASED!</div>";
        }
    }, 1000);
}

// Start the countdowns when page loads
document.addEventListener('DOMContentLoaded', () => {
    startCountdown();
    startCountdownSeason3();
});

/* --- Spoiler Reveal Logic --- */
window.revealSpoiler = function () {
    const spoiler = document.getElementById('storySpoiler');
    if (spoiler) {
        spoiler.classList.add('revealed');
    }
};

// --- Modal Logic (Trailers) ---
function openTrailerModal(videoId) {
    const modal = document.getElementById('trailerModal');
    const iframe = document.getElementById('trailerFrame');
    if (!videoId) videoId = '3NUizzImhig'; // Default as requested

    if (modal && iframe) {
        iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeTrailerModal(event) {
    if (event && event.target !== event.currentTarget && event.target.tagName !== 'BUTTON') return; // Close only on overlay or X click

    const modal = document.getElementById('trailerModal');
    const iframe = document.getElementById('trailerFrame');

    if (modal) {
        modal.classList.remove('active');
        if (iframe) iframe.src = ''; // Stop video
        document.body.style.overflow = '';
    }
}

/* --- JSON Data Loading Logic --- */
document.addEventListener('DOMContentLoaded', () => {
    loadPostData();
});

async function loadPostData() {
    // Only run on post page
    if (!document.body.classList.contains('post-page')) return;

    try {
        const response = await fetch('posts.json');
        if (!response.ok) throw new Error('Failed to load posts data');
        const posts = await response.json();

        // Get ID from URL or default to first
        const urlParams = new URLSearchParams(window.location.search);
        let postId = urlParams.get('id');

        let post;
        if (postId) {
            post = posts.find(p => p.id === postId);
        }
        // Default to first if not found or no ID
        if (!post && posts.length > 0) {
            post = posts[0];
        }

        if (post) {
            renderPost(post);
        }

    } catch (error) {
        console.error('Error loading post data:', error);
    }
}

function renderPost(post) {
    // Title
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) pageTitle.textContent = `${post.title} - TADB`;

    // Hero
    const heroPoster = document.getElementById('heroPoster');
    if (heroPoster) heroPoster.src = post.hero.poster;

    const heroLogo = document.getElementById('heroLogo');
    const heroTitleText = document.getElementById('heroTitleText');

    if (heroLogo && post.hero.logo) {
        heroLogo.src = post.hero.logo;
        heroLogo.style.display = 'block';
        if (heroTitleText) heroTitleText.style.display = 'none';
    } else if (heroTitleText) {
        heroTitleText.textContent = post.title;
        heroTitleText.style.display = 'block';
        if (heroLogo) heroLogo.style.display = 'none';
    }

    const heroBackdrop = document.querySelector('.hero-backdrop');
    if (heroBackdrop && post.hero.backdrop) {
        heroBackdrop.style.backgroundImage = `url('${post.hero.backdrop}')`;
        heroBackdrop.style.backgroundSize = 'cover';
        heroBackdrop.style.backgroundPosition = 'center';
    }

    // Tags
    const heroTags = document.getElementById('heroTags');
    if (heroTags && post.hero.tags) {
        heroTags.innerHTML = post.hero.tags.map(tag => `<span class="tag-pill">${tag}</span>`).join('');
    }

    // Hero Actions (Trailer)
    const heroActions = document.querySelector('.hero-actions');
    if (heroActions) {
        heroActions.innerHTML = `
            <button class="btn btn-primary btn-lg" onclick="openTrailerModal('3NUizzImhig')"><i class="fas fa-play"></i> Watch Trailer</button>
            <button class="btn btn-secondary btn-lg"><i class="fas fa-bookmark"></i> Add to List</button>
        `;
    }

    // Overview (Now Seasons)
    const seasonsContainer = document.getElementById('seasonsContainer');
    if (seasonsContainer && post.seasons) {
        let tabsHtml = '<div class="seasons-tabs">';
        let panelsHtml = '';

        post.seasons.forEach((season, index) => {
            const isActive = index === 0 ? 'active' : '';
            const displayStyle = index === 0 ? 'block' : 'none';

            // Tab
            tabsHtml += `<button class="season-tab ${isActive}" onclick="switchSeason(event, '${season.id}')">${season.name}</button>`;

            // -- Logic: Auto-Calculate Next Episode if Schedule Exists --
            let autoData = null;
            if (season.schedule) {
                autoData = getNextEpisodeRelease(season.schedule);
                // Override/Set countdown properties dynamically
                if (autoData) {
                    if (!season.countdown) season.countdown = {};
                    season.countdown.date = autoData.date;
                    season.countdown.episodeTag = `NEXT EPISODE: EP ${autoData.episode}`;
                    // Keep original title or footer if they exist, or generate generic ones
                    if (!season.countdown.title) season.countdown.title = `Episode ${autoData.episode}`;

                    // Update "Episodes Released" count in Overview
                    // Expects format like "4 / 12 Released" in JSON
                    if (season.overview && season.overview.episodes && season.overview.episodes.includes('/')) {
                        const parts = season.overview.episodes.split('/');
                        if (parts.length === 2) {
                            const totalStr = parts[1].trim(); // e.g. "12 Released" or "12"
                            // Extract numeric total if possible
                            const totalEpisodesMatch = totalStr.match(/(\d+)/);
                            const totalEpisodes = totalEpisodesMatch ? parseInt(totalEpisodesMatch[0]) : 9999;

                            const releasedCount = autoData.episode - (season.schedule.episodesPerRelease || 1);

                            // Check if Season is Finished
                            if (releasedCount >= totalEpisodes) {
                                // Hide Countdown
                                season.countdown = null;
                                season.overview.status = "Finished Airing";
                                season.overview.statusClass = ""; // Remove green color
                                season.overview.episodes = `${totalEpisodes} / ${totalStr}`;
                            } else {
                                season.overview.episodes = `${releasedCount} / ${totalStr}`;
                            }
                        }
                    }
                }
            }

            // Panel Content
            let panelContent = '';

            // Countdown
            if (season.countdown) {
                panelContent += `
                    <div class="countdown-wrapper" ${season.type === 'mixed' ? 'style="margin-bottom: 30px; border: none; box-shadow: none; background: transparent; padding: 0;"' : ''}>
                        <div class="countdown-header">
                            <span class="episode-tag">${season.countdown.episodeTag || 'NEXT EPISODE'}</span>
                            <span class="episode-info">${season.countdown.title}</span>
                        </div>
                        <div class="timer-display" id="timer-${season.id}" data-date="${season.countdown.date}">
                             <div class="time-unit"><span class="time-val d">00</span><span class="time-lbl">DAYS</span></div>
                             <div class="time-separator">:</div>
                             <div class="time-unit"><span class="time-val h">00</span><span class="time-lbl">HOURS</span></div>
                             <div class="time-separator">:</div>
                             <div class="time-unit"><span class="time-val m">00</span><span class="time-lbl">MINS</span></div>
                             <div class="time-separator">:</div>
                             <div class="time-unit"><span class="time-val s">00</span><span class="time-lbl">SECS</span></div>
                        </div>
                        ${season.countdown.footer ? `<div class="countdown-footer">${season.countdown.footer}</div>` : ''}
                    </div>
                `;
            }

            // Overview
            if (season.overview) {
                panelContent += `
                    <div class="info-grid user-requested-order">
                        <div class="info-card"><span class="info-label"><i class="fas fa-building"></i> Studio</span><span class="info-value">${season.overview.studio || '--'}</span></div>
                        <div class="info-card"><span class="info-label"><i class="fas fa-microphone-alt"></i> Dubbing Studio</span><span class="info-value">${season.overview.dubbingStudio || 'N/A'}</span></div>
                        <div class="info-card"><span class="info-label"><i class="fas fa-clock"></i> Status</span><span class="info-value ${season.overview.statusClass || ''}" ${season.overview.statusClass === 'status-airing' ? 'style="color: #4cd137;"' : ''}>${season.overview.status || '--'}</span></div>
                        <div class="info-card"><span class="info-label"><i class="fas fa-film"></i> Format</span><span class="info-value">${season.overview.format || '--'}</span></div>
                        <div class="info-card"><span class="info-label"><i class="fas fa-list-ol"></i> Episodes</span><span class="info-value">${season.overview.episodes || '--'}</span></div>
                        <div class="info-card"><span class="info-label"><i class="fas fa-hourglass-half"></i> Duration</span><span class="info-value">${season.overview.duration || '--'}</span></div>
                        <div class="info-card"><span class="info-label"><i class="fas fa-language"></i> Languages</span><span class="info-value">${season.overview.languages || '--'}</span></div>
                        <div class="info-card rating-card"><span class="info-label"><i class="fas fa-star"></i> IMDb Rating</span><span class="info-value rating-value highlight">${season.overview.rating || '--'}<span class="rating-max">/10</span></span></div>
                    </div>
                 `;
            }

            if (season.type === 'mixed') panelContent = `<div class="ongoing-season-wrapper">${panelContent}</div>`;
            panelsHtml += `<div class="season-panel ${isActive}" id="${season.id}" style="display:${displayStyle};">${panelContent}</div>`;
        });

        tabsHtml += '</div>';
        seasonsContainer.innerHTML = tabsHtml + panelsHtml;

        // Initialize Timers
        post.seasons.forEach(season => {
            if (season.countdown) initDynamicTimer(`timer-${season.id}`, season.countdown.date);
        });
    }

    // Story
    const storyText = document.getElementById('storyText');
    if (storyText && post.story) {
        storyText.innerHTML = post.story.split('\\n\\n').map(p => `<p>${p}</p>`).join('');
    }

    // Cast
    const castList = document.getElementById('castList');
    if (castList && post.cast) {
        castList.innerHTML = post.cast.map(c => `
            <div class="cast-row-card" onclick="openCastModal(this)" 
                data-artist="${c.name}"
                data-role="${c.role}"
                data-artist-img="${c.image}"
                data-char="${c.characterName}"
                data-char-img="${c.characterImage}"
                data-seasons="${c.seasons || '1 Season'}" 
                data-year="${c.year || '2024'}" 
                data-platform="${c.platform || 'Crunchyroll'}">

             <div class="actor-side">
                  <img src="${c.image}" alt="${c.name}" class="actor-img">
                  <div class="performer-info">
                      <span class="performer-name">${c.name}</span>
                      <span class="performer-role">${c.role}</span>
                  </div>
              </div>
              <div class="character-side">
                  <div class="char-info">
                      <span class="char-name">${c.characterName}</span>
                      <span class="media-source">Crunchyroll</span>
                  </div>
                  <img src="${c.characterImage}" alt="${c.characterName}" class="char-img">
              </div>
            </div>
        `).join('');
    }

    // Crew
    const crewList = document.getElementById('crewList');
    if (crewList && post.crew) {
        crewList.innerHTML = post.crew.map(c => `
            <div class="cast-row-card crew-card" onclick="openCastModal(this)"
                data-artist="${c.name}"
                data-role="${c.role}"
                data-artist-img="${c.image}"
                data-char="${c.role}"
                data-char-img=""
                data-seasons="-"
                data-year="-"
                data-platform="${c.mediaSource}">
                 <div class="actor-side">
                    <img src="${c.image}" alt="${c.name}" class="actor-img">
                    <div class="performer-info">
                        <span class="performer-name">${c.name}</span>
                        <span class="performer-role">${c.role}</span>
                    </div>
                 </div>
                 <div class="character-side">
                    <span class="media-source">${c.mediaSource}</span>
                 </div>
            </div>
         `).join('');
    }

    // Platforms
    const platforms = document.getElementById('platformGrid');
    if (platforms && post.platforms) {
        platforms.innerHTML = post.platforms.map(p => `
             <a href="${p.url}" class="platform-card ${p.class || ''}">
                <span class="platform-name">${p.name}</span>
                <i class="fas fa-external-link-alt"></i>
            </a>
        `).join('');
    }

    // Media Content Distributer (Trailers, Clips, Openings, Endings)
    const mediaObj = post.media || {};
    const allMedia = mediaObj.trailers || [];

    const containers = {
        'Trailer': document.getElementById('media-trailers'),
        'Teaser': document.getElementById('media-trailers'),
        'Official Trailer': document.getElementById('media-trailers'),
        'Final Trailer': document.getElementById('media-trailers'),
        'Clip': document.getElementById('media-clips'),
        'Opening': document.getElementById('media-openings'),
        'Ending': document.getElementById('media-endings'),
        'Extra': document.getElementById('media-gallery') // Using Gallery as a fallback for Extras/Images for now
    };

    // Clear all
    Object.values(containers).forEach(c => { if (c) c.innerHTML = ''; });

    allMedia.forEach(m => {
        const container = containers[m.type] || containers['Trailer'];
        if (container) {
            container.innerHTML += `
                <div class="media-card-premium">
                    <div class="video-wrapper">
                        <iframe src="${m.url}" title="${m.title}" frameborder="0" allowfullscreen></iframe>
                    </div>
                    <div class="media-info">
                        <span class="media-type-badge">${m.type}</span>
                        <h4 class="media-title">${m.title}</h4>
                    </div>
                </div>
            `;
        }
    });

    // Render Gallery Images
    const galleryContainer = document.getElementById('media-gallery');
    if (galleryContainer && mediaObj.gallery) {
        mediaObj.gallery.forEach(url => {
            galleryContainer.innerHTML += `
                <div class="media-card-premium" style="aspect-ratio: 16/9; cursor: pointer;" onclick="window.open('${url}', '_blank')">
                    <img src="${url}" alt="Gallery Image" style="width: 100%; height: 100%; object-fit: cover;">
                </div>
            `;
        });
    }

    // Hide empty tabs logic
    const tabs = document.querySelectorAll('.media-tab');
    tabs.forEach(tab => {
        const onclickAttr = tab.getAttribute('onclick');
        if (onclickAttr) {
            const match = onclickAttr.match(/'([^']+)'/);
            if (match) {
                const targetId = match[1];
                const container = document.getElementById(targetId);
                if (container && container.children.length === 0) {
                    tab.style.display = 'none'; // Auto-hide tabs with no content
                } else {
                    tab.style.display = 'inline-block';
                }
            }
        }
    });
}

function setText(id, text) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = text || '--';
    }
}

function initDynamicTimer(elementId, targetDateStr) {
    const timerDisplay = document.getElementById(elementId);
    if (!timerDisplay) return;

    const countDownDate = new Date(targetDateStr).getTime();

    const dEl = timerDisplay.querySelector('.d');
    const hEl = timerDisplay.querySelector('.h');
    const mEl = timerDisplay.querySelector('.m');
    const sEl = timerDisplay.querySelector('.s');

    const interval = setInterval(() => {
        const now = new Date().getTime();
        const distance = countDownDate - now;

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        if (dEl) dEl.innerText = days < 10 ? "0" + days : days;
        if (hEl) hEl.innerText = hours < 10 ? "0" + hours : hours;
        if (mEl) mEl.innerText = minutes < 10 ? "0" + minutes : minutes;
        if (sEl) sEl.innerText = seconds < 10 ? "0" + seconds : seconds;

        if (distance < 0) {
            clearInterval(interval);
            timerDisplay.innerHTML = "<div class='episode-info'>EPISODE RELEASED!</div>";
        }
    }, 1000);
}

function getNextEpisodeRelease(schedule) {
    if (!schedule || !schedule.startDate) return null;

    let targetDate = new Date(schedule.startDate);
    let episode = schedule.startEpisode || 1;
    const now = new Date();
    const interval = (schedule.intervalDays || 7) * 24 * 60 * 60 * 1000;

    while (targetDate.getTime() <= now.getTime()) {
        targetDate = new Date(targetDate.getTime() + interval);
        episode += (schedule.episodesPerRelease || 1);
    }

    return {
        date: targetDate,
        episode: episode
    };
}

/* --- Upcoming Anime Slider Logic --- */
async function initUpcomingSlider() {
    const slider = document.getElementById('upcomingSlider');
    if (!slider) return;

    try {
        const response = await fetch('posts.json');
        const posts = await response.json();

        const now = new Date();
        const upcomingPosts = [];

        posts.forEach(post => {
            if (post.seasons) {
                post.seasons.forEach(season => {
                    let countdownDate = null;

                    // Upcoming is for EXPLICIT countdown dates (major events/season starts)
                    // We skip 'mixed' or 'scheduled' here because they go to Latest Episodes
                    if (season.type === 'countdown' && season.countdown && season.countdown.date) {
                        countdownDate = new Date(season.countdown.date);
                    }

                    if (countdownDate && countdownDate > now) {
                        upcomingPosts.push({
                            id: post.id,
                            title: post.title,
                            image: post.hero.poster,
                            countdownDate: countdownDate,
                            seasonName: season.name,
                            episodeTitle: (season.countdown && season.countdown.title) || 'New Episode'
                        });
                    }
                });
            }
        });

        // Filter unique by post ID
        const uniqueUpcoming = Array.from(new Set(upcomingPosts.map(a => a.id)))
            .map(id => upcomingPosts.find(a => a.id === id));

        if (uniqueUpcoming.length === 0) {
            const section = document.querySelector('.upcoming-section');
            if (section) section.style.display = 'none';
            return;
        }

        slider.innerHTML = uniqueUpcoming.map((item, idx) => `
            <div class="upcoming-card" onclick="window.location.href='post.html?id=${item.id}'">
                <div class="up-poster">
                    <img src="${item.image}" alt="${item.title}" loading="lazy">
                    <div class="up-badge">Upcoming</div>
                    <div class="up-timer" id="up-timer-${item.id}" data-date="${item.countdownDate}">
                        <div class="timer-unit"><span class="val d">00</span><span class="lbl">d</span></div>
                        <div class="timer-unit"><span class="val h">00</span><span class="lbl">h</span></div>
                        <div class="timer-unit"><span class="val m">00</span><span class="lbl">m</span></div>
                        <div class="timer-unit"><span class="val s">00</span><span class="lbl">s</span></div>
                    </div>
                </div>
                <div class="up-info">
                    <h3>${item.title}</h3>
                    <p class="up-meta">${item.episodeTitle.includes(item.seasonName) ? item.episodeTitle : item.seasonName + ' • ' + item.episodeTitle}</p>
                </div>
            </div>
        `).join('');

        // Init Timers
        uniqueUpcoming.forEach((item) => {
            initDynamicTimer(`up-timer-${item.id}`, item.countdownDate);
        });



    } catch (e) {
        console.error('Error init upcoming:', e);
    }
}

/* --- Latest Episodes Slider Logic --- */
async function initLatestEpisodesSlider() {
    const slider = document.getElementById('latestEpisodesSlider');
    if (!slider) return;

    try {
        const response = await fetch('posts.json');
        const posts = await response.json();

        const now = new Date();
        const latestEps = [];

        posts.forEach(post => {
            if (post.seasons) {
                post.seasons.forEach(season => {
                    // Check for schedule in 'mixed' or specifically scheduled seasons
                    if (season.schedule && season.schedule.startDate) {
                        const nextEp = getNextEpisodeRelease(season.schedule);

                        if (nextEp) {
                            latestEps.push({
                                id: post.id,
                                title: post.title,
                                image: post.hero.poster,
                                countdownDate: nextEp.date,
                                seasonName: season.name,
                                episodeNumber: nextEp.episode,
                                // If it's mixed, it might have a title in countdown object
                                episodeTitle: (season.countdown && season.countdown.title) || `Episode ${nextEp.episode}`
                            });
                        }
                    }
                });
            }
        });

        if (latestEps.length === 0) {
            const section = document.querySelector('.latest-episodes-section');
            if (section) section.style.display = 'none';
            return;
        }

        slider.innerHTML = latestEps.map((item, idx) => `
            <div class="upcoming-card" onclick="window.location.href='post.html?id=${item.id}'">
                <div class="up-poster">
                    <img src="${item.image}" alt="${item.title}" loading="lazy">
                    <div class="up-badge" style="background:var(--accent-color); color:#000;">New Episode</div>
                    <div class="up-timer" id="latest-timer-${item.id}-${idx}" data-date="${item.countdownDate}">
                        <div class="timer-unit"><span class="val d">00</span><span class="lbl">d</span></div>
                        <div class="timer-unit"><span class="val h">00</span><span class="lbl">h</span></div>
                        <div class="timer-unit"><span class="val m">00</span><span class="lbl">m</span></div>
                        <div class="timer-unit"><span class="val s">00</span><span class="lbl">s</span></div>
                    </div>
                </div>
                <div class="up-info">
                    <h3>${item.title}</h3>
                    <p class="up-meta">${item.seasonName} • Episode ${item.episodeNumber}</p>
                </div>
            </div>
        `).join('');

        // Init Timers
        latestEps.forEach((item, idx) => {
            initDynamicTimer(`latest-timer-${item.id}-${idx}`, item.countdownDate);
        });

    } catch (e) {
        console.error('Error init latest episodes:', e);
    }
}

// Ensure it runs on load
document.addEventListener('DOMContentLoaded', () => {
    initUpcomingSlider();
    initLatestEpisodesSlider();
});
