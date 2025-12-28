/* ============================================
   ADMIN DASHBOARD - COMPLETE SCRIPT
   All functionality in one file
   ============================================ */

// ============================================
// AUTHENTICATION CHECK
// ============================================

// ============================================
// AUTHENTICATION CHECK (Bypassed for Local)
// ============================================

const currentUser = { email: 'admin@tadb.com' };
console.log('✅ Admin authenticated:', currentUser.email);

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = 'index.html';
    }
}

// ============================================
// GLOBAL VARIABLES
// ============================================

let currentEditingId = null;
let currentSection = 'overview';

// Data storage (will be synced with Firebase)
let postsData = [];
let artistsData = [];
let creatorsData = [];
let scheduleData = [];
let theatersData = [];

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initializeUI();
    initializeTheme();
    loadAllData();
});

// ============================================
// UI INITIALIZATION
// ============================================

function initializeUI() {
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menuToggle');
    const closeSidebar = document.getElementById('closeSidebar');
    const navItems = document.querySelectorAll('.nav-item');

    // Display admin email
    // Display admin email (static)
    const adminEmailEl = document.getElementById('adminEmail');
    if (adminEmailEl) {
        adminEmailEl.textContent = 'admin@tadb.com';
    }

    // Menu toggle
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }

    if (closeSidebar) {
        closeSidebar.addEventListener('click', () => {
            sidebar.classList.remove('active');
        });
    }

    // Navigation
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            navigateToSection(section);
        });
    });
}

// ============================================
// THEME MANAGEMENT
// ============================================

function initializeTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');

    // Load saved theme (default dark)
    const savedTheme = localStorage.getItem('adminTheme') || 'dark';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        if (themeIcon) themeIcon.className = 'fas fa-sun';
    } else {
        document.body.classList.remove('dark-theme');
        if (themeIcon) themeIcon.className = 'fas fa-moon';
    }

    // Toggle theme
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-theme');
            const isDark = document.body.classList.contains('dark-theme');

            if (themeIcon) {
                themeIcon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
            }

            localStorage.setItem('adminTheme', isDark ? 'dark' : 'light');
        });
    }
}

// ============================================
// NAVIGATION
// ============================================

function navigateToSection(sectionName) {
    currentSection = sectionName;

    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.section === sectionName) {
            item.classList.add('active');
        }
    });

    // Update content sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });

    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Update page title
    const titles = {
        'overview': 'Dashboard Overview',
        'posts': 'Posts Management',
        'artists': 'Voice Artists Management',
        'creators': 'Content Creators Management',
        'creatorsRatings': 'Creators Ratings Data Management',
        'schedule': 'Anime Schedule Management',
        'theaters': 'Theater Releases Management',
        'platforms': 'Platforms Management',
        'about': 'About Page Management',
        'pngDownload': 'PNG Download Tool',
        'bgRemoval': 'Background Removal Tool'
    };

    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) {
        pageTitle.textContent = titles[sectionName] || 'Dashboard';
    }

    // Close sidebar on mobile
    if (window.innerWidth <= 768) {
        document.getElementById('sidebar').classList.remove('active');
    }

    // Load section data
    loadSectionData(sectionName);
}

async function loadTheatersFromFirebase() {
    console.log('Loading theater releases (Local)...');
    try {
        const response = await fetch('theater-releases.json');
        if (!response.ok) throw new Error('Failed to load theater-releases.json');
        const data = await response.json();
        theatersData = data;
        console.log('Theater releases loaded:', theatersData.length);
    } catch (error) {
        console.error('Error loading theater releases:', error);
        theatersData = [];
    }
}

async function loadSectionData(section) {
    switch (section) {
        case 'overview':
            updateStats();
            break;
        case 'posts':
            await loadPostsFromFirebase();
            loadPostsTable();
            break;
        case 'artists':
            await loadArtistsFromFirebase();
            loadArtistsTable();
            break;
        case 'creators':
            await loadCreatorsFromFirebase();
            loadCreatorsTable();
            break;
        case 'creatorsRatings':
            // await loadCreatorsRatingsFromFirebase();
            // loadCreatorsRatingsTable();
            console.log('Creators Ratings not implemented locally');
            break;
        case 'schedule':
            await loadScheduleFromFirebase();
            loadScheduleTable();
            break;
        case 'platforms':
            await loadPlatformsFromFirebase();
            loadPlatformsTable();
            break;
        case 'theaters':
            await loadTheatersFromFirebase();
            loadTheatersTable();
            break;
    }
}

// ============================================
// DATA LOADING
// ============================================

async function loadAllData() {
    try {
        // Load from Firebase
        await loadPostsFromFirebase();
        await loadArtistsFromFirebase();
        await loadCreatorsFromFirebase();
        await loadCreatorsRatingsFromFirebase();
        await loadScheduleFromFirebase();
        await loadTheatersFromFirebase();

        updateStats();
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

async function loadPostsFromFirebase() {
    try {
        const response = await fetch('posts.json');
        if (!response.ok) throw new Error('Failed to load posts.json');
        const data = await response.json();
        // Map JSON format to internal format if needed
        // The JSON file has "id": "1", etc. Internal uses docId too.
        // We will maintain the structure.
        postsData = data.map(post => ({ docId: post.id, ...post }));
        console.log('Posts loaded:', postsData.length);
    } catch (error) {
        console.error('Error loading posts:', error);
        postsData = [];
    }
}

async function loadArtistsFromFirebase() {
    console.log('Loading artists (Local)...');
    try {
        const response = await fetch('artists.json');
        if (!response.ok) throw new Error('Failed to load artists.json');
        const data = await response.json();
        artistsData = data;
        console.log('Artists loaded:', artistsData.length);
    } catch (error) {
        console.error('Error loading artists:', error);
        artistsData = [];
    }
}

// Load Creators from Local JSON
async function loadCreatorsFromFirebase() {
    console.log('Loading creators (Local)...');
    try {
        const response = await fetch('creators.json');
        if (!response.ok) throw new Error('Failed to load creators.json');
        const data = await response.json();
        creatorsData = data;
        console.log('Creators loaded:', creatorsData.length);
    } catch (error) {
        console.error('Error loading creators:', error);
        creatorsData = [];
    }
}

async function showActorSuggestions(input) {
    const searchValue = input.value.trim().toLowerCase();
    const suggestionsDiv = input.nextElementSibling;

    if (!suggestionsDiv || !suggestionsDiv.classList.contains('actor-suggestions')) {
        console.warn('Suggestions div not found');
        return;
    }

    // Hide if empty
    if (searchValue.length < 1) {
        suggestionsDiv.style.display = 'none';
        return;
    }

    // Load artists if not loaded
    if (artistsData.length === 0) {
        await loadArtistsFromFirebase();
    }

    // Filter artists by name
    const matches = artistsData.filter(artist =>
        artist.name && artist.name.toLowerCase().includes(searchValue)
    );

    if (matches.length === 0) {
        suggestionsDiv.style.display = 'none';
        return;
    }

    // Show suggestions
    suggestionsDiv.innerHTML = matches.map(artist => `
        <div class="suggestion-item" onclick="selectActor(this, '${artist.name.replace(/'/g, "\\'")}', '${artist.id}')" style="padding: 0.75rem; cursor: pointer; border-bottom: 1px solid var(--border-color); transition: background 0.2s;">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
                <img src="${artist.image || 'https://via.placeholder.com/40'}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
                <div>
                    <div style="font-weight: 600; color: var(--text-primary);">${artist.name}</div>
                    <div style="font-size: 0.8rem; color: var(--text-secondary);">${artist.role || 'Artist'} | ID: ${artist.id}</div>
                </div>
            </div>
        </div>
    `).join('');

    // Add hover effect
    suggestionsDiv.querySelectorAll('.suggestion-item').forEach(item => {
        item.addEventListener('mouseenter', function () {
            this.style.background = 'var(--bg-hover)';
        });
        item.addEventListener('mouseleave', function () {
            this.style.background = '';
        });
    });

    suggestionsDiv.style.display = 'block';
}

// Select Actor from suggestions
function selectActor(element, name, id) {
    const suggestionsDiv = element.parentElement;
    const actorNameInput = suggestionsDiv.previousElementSibling;
    const formGrid = actorNameInput.closest('.form-grid');

    // Find artist data
    const artist = artistsData.find(a => a.id === id);
    if (!artist) return;

    // Fill actor name
    actorNameInput.value = artist.name;

    // Fill role if empty or if needed
    // Note: We use querySelector within the sibling form-grid to find the right inputs
    const roleInput = formGrid.querySelector('.cast-role') || formGrid.querySelector('.crew-role');
    if (roleInput) {
        roleInput.value = artist.role || '';
    }

    // Fill actor image URL
    const imageInput = formGrid.querySelector('.cast-actorImage') || formGrid.querySelector('.crew-image');
    if (imageInput) {
        imageInput.value = artist.image || '';
    }

    // Hide suggestions
    suggestionsDiv.style.display = 'none';

    console.log('✅ Selected artist:', name);
}

// Load Schedule from Local JSON
async function loadScheduleFromFirebase() {
    console.log('Loading schedule (Local)...');
    try {
        const response = await fetch('schedule.json');
        if (!response.ok) throw new Error('Failed to load schedule.json');
        const data = await response.json();
        scheduleData = data;
        console.log('Schedule loaded categories:', scheduleData.length);
    } catch (error) {
        console.error('Error loading schedule:', error);
        // Initialize default structure if empty
        scheduleData = [
            { category: "upcoming", items: [] },
            { category: "weekly", items: [] },
            { category: "tv_shows", items: [] }
        ];
    }
}

// ============================================
// STATS UPDATE
// ============================================

function updateStats() {
    const totalPostsEl = document.getElementById('totalPosts');
    const totalArtistsEl = document.getElementById('totalArtists');
    const totalCreatorsEl = document.getElementById('totalCreators');
    const totalSchedulesEl = document.getElementById('totalSchedules');
    const totalTheatersEl = document.getElementById('totalTheaters');

    if (totalPostsEl) totalPostsEl.textContent = postsData.length;
    if (totalArtistsEl) totalArtistsEl.textContent = artistsData.length;
    if (totalCreatorsEl) totalCreatorsEl.textContent = creatorsData.length;
    if (totalSchedulesEl) totalSchedulesEl.textContent = scheduleData.length;
    if (totalTheatersEl) totalTheatersEl.textContent = theatersData.length;
}

// ============================================
// POSTS MANAGEMENT
// ============================================

function showPostForm() {
    document.getElementById('postForm').style.display = 'block';
    clearPostForm();
    updateStatistics();
}

function hidePostForm() {
    document.getElementById('postForm').style.display = 'none';
    clearPostForm();
}

function clearPostForm() {
    // Clear basic fields
    document.getElementById('postId').value = '';
    document.getElementById('postTitle').value = '';
    document.getElementById('postPpt').value = '';
    document.getElementById('postYear').value = '';
    document.getElementById('postRating').value = '';
    document.getElementById('postAgeRating').value = '';
    document.getElementById('postDuration').value = '';
    document.getElementById('postGenres').value = '';
    document.getElementById('postFormat').value = '';
    document.getElementById('postLanguage').value = '';

    // Clear image fields
    document.getElementById('postPoster').value = '';
    document.getElementById('postBackdrop').value = '';
    document.getElementById('postBgr').value = '';
    document.getElementById('postLogo').value = '';

    // Clear visibility options
    document.getElementById('postMrp').value = 'Visible';
    document.getElementById('postCrunchyroll').value = 'Visible';

    // Clear Crunchyroll HTML extractor
    document.getElementById('crunchyrollHtml').value = '';

    // Clear ratings calculator
    document.getElementById('malRatingsContainer').innerHTML = `
        <div class="form-group">
            <label>Season 1 / Overall Rating</label>
            <input type="number" class="mal-rating-input" step="0.01" min="0" max="10" placeholder="8.5" oninput="autoCalculateRating()">
        </div>
    `;
    document.getElementById('crunchyrollRating').value = '';
    document.getElementById('ratingResult').style.display = 'none';
    malSeasonCount = 1;

    // Clear dynamic containers
    document.getElementById('tickerContainer').innerHTML = '';
    document.getElementById('castContainer').innerHTML = '';
    document.getElementById('crewContainer').innerHTML = '';
    document.getElementById('dubbingContainer').innerHTML = '';
    document.getElementById('seasonsContainer').innerHTML = '';
    document.getElementById('platformsContainer').innerHTML = '';
    document.getElementById('trailersContainer').innerHTML = '';

    // Reset counters
    tickerCounter = 0;
    castCounter = 0;
    crewCounter = 0;
    dubbingCounter = 0;
    seasonCounter = 0;
    platformCounter = 0;
    trailerCounter = 0;

    document.getElementById('galleryContainer').innerHTML = '';

    currentEditingId = null;

    // Update statistics
    updateStatistics();
}

// Removed duplicate savePost wrapper
// Collect data from form
function collectPostData() {
    // Basic Info
    const basicInfo = {
        id: document.getElementById('postId').value || '',
        title: document.getElementById('postTitle').value || '',
        ppt: document.getElementById('postPpt').value || '',
        description: document.getElementById('postDescription').value || '',
        story: document.getElementById('postStory').value || ''
    };

    // Hero Section
    const hero = {
        backdrop: document.getElementById('postBackdrop').value || '',
        poster: document.getElementById('postPoster').value || '',
        logo: document.getElementById('postLogo').value || '',
        tags: (document.getElementById('postTags').value || '').split(',').map(t => t.trim()).filter(t => t)
    };

    // Seasons
    const seasons = [];
    document.querySelectorAll('#seasonsContainer .dynamic-item').forEach(item => {
        const type = item.querySelector('.season-type')?.value || 'info';

        const seasonObj = {
            id: item.dataset.id || 'season-' + Date.now(),
            name: item.querySelector('.season-name')?.value || '',
            type: type
        };

        // Overview
        if (type === 'info' || type === 'mixed') {
            seasonObj.overview = {
                studio: item.querySelector('.season-studio')?.value || '',
                dubbingStudio: item.querySelector('.season-dubbingStudio')?.value || '',
                status: item.querySelector('.season-status')?.value || '',
                format: item.querySelector('.season-format')?.value || '',
                episodes: item.querySelector('.season-episodes')?.value || '',
                duration: item.querySelector('.season-duration')?.value || '',
                languages: item.querySelector('.season-languages')?.value || '',
                rating: item.querySelector('.season-rating')?.value || '',
                statusClass: item.querySelector('.season-statusClass')?.value || ''
            };
        }

        // Countdown
        if (type === 'countdown' || type === 'mixed') {
            seasonObj.countdown = {
                title: item.querySelector('.season-countdown-title')?.value || '',
                date: item.querySelector('.season-countdown-date')?.value || '',
                footer: item.querySelector('.season-countdown-footer')?.value || ''
            };
        }

        // Schedule
        if (type === 'mixed') {
            seasonObj.schedule = {
                startDate: item.querySelector('.season-schedule-startDate')?.value || '',
                intervalDays: parseInt(item.querySelector('.season-schedule-intervalDays')?.value) || 0,
                startEpisode: parseInt(item.querySelector('.season-schedule-startEpisode')?.value) || 0,
                episodesPerRelease: parseInt(item.querySelector('.season-schedule-episodesPerRelease')?.value) || 1
            };
        }

        seasons.push(seasonObj);
    });

    // Cast
    const cast = [];
    document.querySelectorAll('#castContainer .dynamic-item').forEach(item => {
        // Collect season details
        const seasonDetails = [];
        item.querySelectorAll('.season-detail-row').forEach(row => {
            const sName = row.querySelector('.cast-season-name').value.trim();
            const sPlatform = row.querySelector('.cast-season-platform').value.trim();
            const sYear = row.querySelector('.cast-season-year').value.trim();

            if (sName || sPlatform || sYear) {
                seasonDetails.push({
                    season: sName,
                    platform: sPlatform,
                    year: sYear
                });
            }
        });

        cast.push({
            name: item.querySelector('.cast-actorName')?.value || '',
            role: item.querySelector('.cast-role')?.value || 'Voice Artist',
            image: item.querySelector('.cast-actorImage')?.value || '',
            characterName: item.querySelector('.cast-characterName')?.value || '',
            characterImage: item.querySelector('.cast-characterImage')?.value || '',
            description: item.querySelector('.cast-description')?.value || '',
            seasonDetails: seasonDetails // Array of { season, platform, year }
        });
    });

    // Crew
    const crew = [];
    document.querySelectorAll('#crewContainer .dynamic-item').forEach(item => {
        // Collect season details
        const seasonDetails = [];
        item.querySelectorAll('.season-detail-row').forEach(row => {
            const sName = row.querySelector('.crew-season-name').value.trim();
            const sPlatform = row.querySelector('.crew-season-platform').value.trim();
            const sYear = row.querySelector('.crew-season-year').value.trim();

            if (sName || sPlatform || sYear) {
                seasonDetails.push({
                    season: sName,
                    platform: sPlatform,
                    year: sYear
                });
            }
        });

        crew.push({
            name: item.querySelector('.crew-name')?.value || '',
            role: item.querySelector('.crew-role')?.value || '',
            image: item.querySelector('.crew-image')?.value || '',
            description: item.querySelector('.crew-description')?.value || '',
            seasonDetails: seasonDetails // Array of { season, platform, year }
        });
    });

    // Platforms
    const platforms = [];
    document.querySelectorAll('#platformsContainer .dynamic-item').forEach(item => {
        platforms.push({
            name: item.querySelector('.platform-name')?.value || '',
            url: item.querySelector('.platform-url')?.value || '',
            class: item.querySelector('.platform-class')?.value || ''
        });
    });

    // Media
    const trailers = [];
    document.querySelectorAll('#trailersContainer .dynamic-item').forEach(item => {
        trailers.push({
            title: item.querySelector('.trailer-title')?.value || '',
            url: item.querySelector('.trailer-url')?.value || '',
            type: item.querySelector('.trailer-type')?.value || 'Trailer'
        });
    });

    const gallery = [];
    document.querySelectorAll('#galleryContainer .dynamic-item').forEach(item => {
        const url = item.querySelector('.gallery-url')?.value || '';
        if (url) gallery.push(url);
    });

    return {
        ...basicInfo,
        hero,
        seasons,
        cast,
        crew,
        platforms,
        media: {
            trailers,
            gallery
        }
    };
}

async function savePost() {
    const id = document.getElementById('postId').value;
    const title = document.getElementById('postTitle').value;

    if (!id || !title) {
        alert('Please fill in Post ID and Title!');
        return;
    }

    // Collect all data including dynamic fields
    const postData = collectPostData();
    // postData.id is already in basicInfo structure

    const existingIndex = postsData.findIndex(p => p.id == id);
    if (existingIndex >= 0) {
        postsData[existingIndex] = { ...postsData[existingIndex], ...postData };
    } else {
        postsData.push({ ...postData, docId: id.toString() }); // Ensure docId for local logic
    }

    alert('Post "saved" to local session memory!\n\nTo persist changes:\n1. Open "Show Code"\n2. Copy the JSON\n3. Update posts.json manually.');
    hidePostForm();
    loadPostsTable();
    updateStats();

    // Optional: Log JSON to console
    console.log('Updated Posts JSON:', JSON.stringify(postsData, null, 2));
}

function downloadPostJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(postsData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "posts.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
}

function loadPostsTable() {
    const tbody = document.getElementById('postsTableBody');

    if (postsData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No posts yet. Create your first post!</td></tr>';
        return;
    }

    tbody.innerHTML = postsData.map(post => `
        <tr>
            <td><strong>${post.id}</strong></td>
            <td><strong>${post.title}</strong></td>
            <td>${post.year || '-'}</td>
            <td>${post.rating || '-'}</td>
            <td>
                <button class="btn-primary" onclick="editPost('${post.docId}')" style="margin-right: 0.5rem;">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deletePost('${post.docId}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Search Posts
function searchPosts() {
    const searchInput = document.getElementById('postSearchInput');
    const searchResults = document.getElementById('postSearchResults');
    const searchTerm = searchInput.value.trim().toLowerCase();

    if (!searchTerm) {
        loadPostsTable();
        searchResults.textContent = '';
        return;
    }

    // Filter posts by ID or Title
    const filteredPosts = postsData.filter(post => {
        const id = post.id ? post.id.toString() : '';
        const title = post.title ? post.title.toLowerCase() : '';
        return id.includes(searchTerm) || title.includes(searchTerm);
    });

    // Update results message
    if (filteredPosts.length === 0) {
        searchResults.innerHTML = '<span style="color: var(--error-color);">⚠️ No posts found</span>';
    } else {
        searchResults.innerHTML = `<span style="color: var(--success-color);">✓ Found ${filteredPosts.length} post(s)</span>`;
    }

    // Display filtered posts
    const tbody = document.getElementById('postsTableBody');

    if (filteredPosts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No posts found matching your search.</td></tr>';
        return;
    }

    tbody.innerHTML = filteredPosts.map(post => `
        <tr>
            <td><strong>${post.id}</strong></td>
            <td><strong>${post.title}</strong></td>
            <td>${post.year || '-'}</td>
            <td>${post.rating || '-'}</td>
            <td>
                <button class="btn-primary" onclick="editPost('${post.docId}')" style="margin-right: 0.5rem;">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deletePost('${post.docId}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Clear Post Search
function clearPostSearch() {
    const searchInput = document.getElementById('postSearchInput');
    const searchResults = document.getElementById('postSearchResults');

    searchInput.value = '';
    searchResults.textContent = '';
    loadPostsTable();
}

function editPost(docId) {
    console.log('Edit Post called with docId:', docId);
    const post = postsData.find(p => p.docId === docId);
    console.log('Found post:', post);

    if (!post) {
        alert('Post not found! Please refresh the page.');
        return;
    }

    // Show form first
    showPostForm();

    // Small delay to ensure form is visible before filling
    setTimeout(() => {
        // Clear dynamic containers
        document.getElementById('seasonsContainer').innerHTML = '';
        document.getElementById('castContainer').innerHTML = '';
        document.getElementById('crewContainer').innerHTML = '';
        document.getElementById('platformsContainer').innerHTML = '';
        document.getElementById('trailersContainer').innerHTML = '';
        // Removed ticker, dubbing, reviewVideos to match new structure

        // Basic Info
        document.getElementById('postId').value = post.id || '';
        document.getElementById('postTitle').value = post.title || '';
        document.getElementById('postPpt').value = post.ppt || '';
        document.getElementById('postDescription').value = post.description || '';
        document.getElementById('postStory').value = post.story || '';

        // Hero
        if (post.hero) {
            document.getElementById('postBackdrop').value = post.hero.backdrop || '';
            document.getElementById('postPoster').value = post.hero.poster || '';
            document.getElementById('postLogo').value = post.hero.logo || '';
            document.getElementById('postTags').value = (post.hero.tags || []).join(', ');
        }

        // Seasons
        if (post.seasons && post.seasons.length > 0) {
            post.seasons.forEach(season => {
                addSeasonItem();
                const items = document.querySelectorAll('#seasonsContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                if (lastItem) {
                    lastItem.querySelector('.season-name').value = season.name || '';
                    const typeSelect = lastItem.querySelector('.season-type');
                    typeSelect.value = season.type || 'info';

                    // Trigger visibility
                    toggleSeasonFields(typeSelect);

                    // Overview
                    if (season.overview) {
                        lastItem.querySelector('.season-studio').value = season.overview.studio || '';
                        lastItem.querySelector('.season-dubbingStudio').value = season.overview.dubbingStudio || '';
                        lastItem.querySelector('.season-status').value = season.overview.status || '';
                        lastItem.querySelector('.season-format').value = season.overview.format || '';
                        lastItem.querySelector('.season-episodes').value = season.overview.episodes || '';
                        lastItem.querySelector('.season-duration').value = season.overview.duration || '';
                        lastItem.querySelector('.season-languages').value = season.overview.languages || '';
                        lastItem.querySelector('.season-rating').value = season.overview.rating || '';
                        lastItem.querySelector('.season-statusClass').value = season.overview.statusClass || '';
                    }

                    // Countdown
                    if (season.countdown) {
                        lastItem.querySelector('.season-countdown-title').value = season.countdown.title || '';
                        lastItem.querySelector('.season-countdown-date').value = season.countdown.date || '';
                        lastItem.querySelector('.season-countdown-footer').value = season.countdown.footer || '';
                    }

                    // Schedule
                    if (season.schedule) {
                        lastItem.querySelector('.season-schedule-startDate').value = season.schedule.startDate || '';
                        lastItem.querySelector('.season-schedule-intervalDays').value = season.schedule.intervalDays || '';
                        lastItem.querySelector('.season-schedule-startEpisode').value = season.schedule.startEpisode || '';
                        lastItem.querySelector('.season-schedule-episodesPerRelease').value = season.schedule.episodesPerRelease || '';
                    }
                }
            });
        }

        // Cast
        if (post.cast && post.cast.length > 0) {
            post.cast.forEach(member => {
                addCastMember();
                const items = document.querySelectorAll('#castContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                if (lastItem) {
                    lastItem.querySelector('.cast-actorName').value = member.name || '';
                    lastItem.querySelector('.cast-role').value = member.role || '';
                    lastItem.querySelector('.cast-actorImage').value = member.image || '';
                    lastItem.querySelector('.cast-characterName').value = member.characterName || '';
                    lastItem.querySelector('.cast-characterImage').value = member.characterImage || '';
                    lastItem.querySelector('.cast-description').value = member.description || '';

                    // Clear default season row
                    const seasonsList = lastItem.querySelector('.cast-season-list');
                    seasonsList.innerHTML = '';

                    // Populate season details
                    if (member.seasonDetails && member.seasonDetails.length > 0) {
                        member.seasonDetails.forEach(detail => {
                            const btn = lastItem.querySelector('button[onclick="addCastSeasonDetail(this)"]');
                            addCastSeasonDetail(btn);
                            const rows = seasonsList.querySelectorAll('.season-detail-row');
                            const lastRow = rows[rows.length - 1];
                            if (lastRow) {
                                lastRow.querySelector('.cast-season-name').value = detail.season || '';
                                lastRow.querySelector('.cast-season-platform').value = detail.platform || '';
                                lastRow.querySelector('.cast-season-year').value = detail.year || '';
                            }
                        });
                    } else {
                        // Add empty default row
                        const btn = lastItem.querySelector('button[onclick="addCastSeasonDetail(this)"]');
                        addCastSeasonDetail(btn);
                    }
                }
            });
        }

        // Crew
        if (post.crew && post.crew.length > 0) {
            post.crew.forEach(member => {
                addCrewMember();
                const items = document.querySelectorAll('#crewContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                if (lastItem) {
                    lastItem.querySelector('.crew-name').value = member.name || '';
                    lastItem.querySelector('.crew-role').value = member.role || '';
                    lastItem.querySelector('.crew-image').value = member.image || '';
                    lastItem.querySelector('.crew-description').value = member.description || '';

                    // Clear default season row
                    const seasonsList = lastItem.querySelector('.crew-season-list');
                    seasonsList.innerHTML = '';

                    // Populate season details
                    if (member.seasonDetails && member.seasonDetails.length > 0) {
                        member.seasonDetails.forEach(detail => {
                            const btn = lastItem.querySelector('button[onclick="addCrewSeasonDetail(this)"]');
                            addCrewSeasonDetail(btn);
                            const rows = seasonsList.querySelectorAll('.season-detail-row');
                            const lastRow = rows[rows.length - 1];
                            if (lastRow) {
                                lastRow.querySelector('.crew-season-name').value = detail.season || '';
                                lastRow.querySelector('.crew-season-platform').value = detail.platform || '';
                                lastRow.querySelector('.crew-season-year').value = detail.year || '';
                            }
                        });
                    } else {
                        // Add empty default row
                        const btn = lastItem.querySelector('button[onclick="addCrewSeasonDetail(this)"]');
                        addCrewSeasonDetail(btn);
                    }
                }
            });
        }

        // Platforms
        if (post.platforms && post.platforms.length > 0) {
            post.platforms.forEach(p => {
                addPlatformItem();
                const items = document.querySelectorAll('#platformsContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                if (lastItem) {
                    lastItem.querySelector('.platform-name').value = p.name || '';
                    lastItem.querySelector('.platform-url').value = p.url || '';
                    lastItem.querySelector('.platform-class').value = p.class || '';
                }
            });
        }

        // Trailers
        const trailers = (post.media && post.media.trailers) ? post.media.trailers : (post.trailers || []);
        if (trailers && trailers.length > 0) {
            trailers.forEach(t => {
                addTrailerItem();
                const items = document.querySelectorAll('#trailersContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                if (lastItem) {
                    lastItem.querySelector('.trailer-title').value = t.title || '';
                    lastItem.querySelector('.trailer-url').value = t.url || '';
                    lastItem.querySelector('.trailer-type').value = t.type || '';
                }
            });
        }

        // Gallery
        if (post.media && post.media.gallery && post.media.gallery.length > 0) {
            post.media.gallery.forEach(url => {
                addGalleryItem();
                const items = document.querySelectorAll('#galleryContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                if (lastItem) {
                    lastItem.querySelector('.gallery-url').value = url || '';
                }
            });
        }

    }, 100);
}

async function deletePost(docId) {
    const postIndex = postsData.findIndex(p => p.docId === docId);
    if (postIndex === -1) return;

    const post = postsData[postIndex];
    if (!confirm(`Delete post "${post.title}"?`)) return;

    // Local deletion
    postsData.splice(postIndex, 1);

    alert('Post deleted from local session memory!');
    loadPostsTable();
    updateStats();

    console.log('Updated Posts JSON:', JSON.stringify(postsData, null, 2));
}

// ============================================
// ARTISTS MANAGEMENT
// ============================================

function showArtistForm() {
    document.getElementById('artistForm').style.display = 'block';
    clearArtistForm();
    autoGenerateArtistId(); // Auto-generate ID when form opens
}

function hideArtistForm() {
    document.getElementById('artistForm').style.display = 'none';
    clearArtistForm();
}

function clearArtistForm() {
    document.getElementById('artistId').value = '';
    document.getElementById('artistName').value = '';
    document.getElementById('artistKey').value = '';
    document.getElementById('artistType').value = 'voice_actor';
    document.getElementById('artistInstagram').value = '';
    document.getElementById('artistImage').value = '';
    document.getElementById('artistDescription').value = '';
    currentEditingId = null;
}

// Auto-generate Artist ID
function autoGenerateArtistId() {
    if (currentEditingId) return; // Don't auto-generate when editing

    // Find highest ID in current artists data
    let maxId = 0;
    artistsData.forEach(artist => {
        const id = parseInt(artist.id);
        if (!isNaN(id) && id > maxId) {
            maxId = id;
        }
    });

    const nextId = maxId + 1;
    document.getElementById('artistId').value = nextId;

    // Show suggestion message
    const idField = document.getElementById('artistId');
    const suggestionEl = idField.nextElementSibling;
    if (suggestionEl && suggestionEl.tagName === 'SMALL') {
        suggestionEl.textContent = `✅ Auto-generated ID: ${nextId}`;
        suggestionEl.style.color = 'var(--success-color)';
    }

    console.log('✅ Auto-generated Artist ID:', nextId);
}

// Auto-generate Artist Key from Name
function autoGenerateArtistKey() {
    const nameField = document.getElementById('artistName');
    const keyField = document.getElementById('artistKey');
    const name = nameField.value.trim();

    if (!name) {
        alert('Please enter Artist Name first!');
        nameField.focus();
        return;
    }

    // Convert name to key format:
    // 1. Lowercase
    // 2. Replace spaces with hyphens
    // 3. Remove special characters
    // 4. Remove multiple hyphens
    const key = name
        .toLowerCase()
        .replace(/\s+/g, '-')           // Spaces to hyphens
        .replace(/[^a-z0-9-]/g, '')     // Remove special chars
        .replace(/-+/g, '-')            // Multiple hyphens to single
        .replace(/^-|-$/g, '');         // Remove leading/trailing hyphens

    keyField.value = key;

    // Show success message
    const button = event.target;
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-check"></i> Generated!';
    button.style.background = 'var(--success-color)';

    setTimeout(() => {
        button.innerHTML = originalText;
        button.style.background = '';
    }, 2000);

    console.log('✅ Auto-generated Artist Key:', key);
}

async function saveArtist() {
    const id = document.getElementById('artistId').value;
    const name = document.getElementById('artistName').value;
    const key = document.getElementById('artistKey').value;
    const type = document.getElementById('artistType').value;
    const instagram = document.getElementById('artistInstagram').value;
    const image = document.getElementById('artistImage').value;
    const description = document.getElementById('artistDescription').value;

    if (!id || !name || !key) {
        alert('Please fill in all required fields (ID, Name, Key)!');
        return;
    }

    const artistData = {
        id: parseInt(id),
        name: name,
        key: key,
        type: type,
        instagram: instagram || '',
        image: image || '',
        avatar: image || '', // Same image used as avatar
        description: description || '',
        // updatedAt: firebase.firestore.FieldValue.serverTimestamp() // Removed
    };

    // Validating against local array (since we don't persist)
    console.log('Would save artist:', artistData);
    alert('Artist saved to local session (mock)!');

    // Update local data for UI
    const existingIndex = artistsData.findIndex(a => a.id == id);
    if (existingIndex >= 0) {
        artistsData[existingIndex] = { ...artistsData[existingIndex], ...artistData };
    } else {
        artistsData.push({ ...artistData, docId: id.toString() });
    }

    hideArtistForm();
    loadArtistsTable();
    updateStats();
}

function loadArtistsTable() {
    const tbody = document.getElementById('artistsTableBody');

    if (artistsData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No artists yet. Add your first artist!</td></tr>';
        return;
    }

    tbody.innerHTML = artistsData.map(artist => `
        <tr>
            <td>${artist.id}</td>
            <td>${artist.name}</td>
            <td><code>${artist.key || '-'}</code></td>
            <td>${artist.type}</td>
            <td>${artist.instagram || '-'}</td>
            <td>
                <button class="btn-primary" onclick="editArtist('${artist.docId}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deleteArtist('${artist.docId}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Search Artists
function searchArtists() {
    const searchInput = document.getElementById('artistSearchInput');
    const searchResults = document.getElementById('artistSearchResults');
    const searchTerm = searchInput.value.trim().toLowerCase();

    if (!searchTerm) {
        loadArtistsTable();
        searchResults.textContent = '';
        return;
    }

    // Filter artists by ID, Name, or Key
    const filteredArtists = artistsData.filter(artist => {
        const id = artist.id ? artist.id.toString() : '';
        const name = artist.name ? artist.name.toLowerCase() : '';
        const key = artist.key ? artist.key.toLowerCase() : '';
        return id.includes(searchTerm) || name.includes(searchTerm) || key.includes(searchTerm);
    });

    // Update results message
    if (filteredArtists.length === 0) {
        searchResults.innerHTML = '<span style="color: var(--error-color);">⚠️ No artists found</span>';
    } else {
        searchResults.innerHTML = `<span style="color: var(--success-color);">✓ Found ${filteredArtists.length} artist(s)</span>`;
    }

    // Display filtered artists
    const tbody = document.getElementById('artistsTableBody');

    if (filteredArtists.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No artists found matching your search.</td></tr>';
        return;
    }

    tbody.innerHTML = filteredArtists.map(artist => `
        <tr>
            <td>${artist.id}</td>
            <td>${artist.name}</td>
            <td><code>${artist.key || '-'}</code></td>
            <td>${artist.type}</td>
            <td>${artist.instagram || '-'}</td>
            <td>
                <button class="btn-primary" onclick="editArtist('${artist.docId}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deleteArtist('${artist.docId}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Clear Artist Search
function clearArtistSearch() {
    const searchInput = document.getElementById('artistSearchInput');
    const searchResults = document.getElementById('artistSearchResults');

    searchInput.value = '';
    searchResults.textContent = '';
    loadArtistsTable();
}

function editArtist(docId) {
    console.log('Edit Artist called with docId:', docId);
    console.log('artistsData:', artistsData);
    const artist = artistsData.find(a => a.docId === docId);
    console.log('Found artist:', artist);

    if (!artist) {
        alert('Artist not found! Please refresh the page.');
        return;
    }

    // Show form first
    showArtistForm();

    // Small delay to ensure form is visible before filling
    setTimeout(() => {
        // Fill all fields with fallback for different field names
        document.getElementById('artistId').value = artist.id || '';
        document.getElementById('artistName').value = artist.name || '';
        document.getElementById('artistKey').value = artist.key || '';
        document.getElementById('artistType').value = artist.type || 'voice_actor';
        document.getElementById('artistInstagram').value = artist.instagram || '';
        document.getElementById('artistImage').value = artist.image || '';
        document.getElementById('artistDescription').value = artist.description || '';

        console.log('All fields filled successfully');
        currentEditingId = docId;

        document.getElementById('artistForm').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

async function deleteArtist(docId) {
    // Mock delete
    const index = artistsData.findIndex(a => a.docId === docId);
    if (index === -1) return;

    if (!confirm(`Delete artist "${artistsData[index].name}"?`)) return;

    artistsData.splice(index, 1);
    alert('Artist deleted (mock)!');
    loadArtistsTable();
    updateStats();
}

// ============================================
// CREATORS MANAGEMENT
// ============================================

let suggestedAnimeCounter = 0;
let latestVideoCounter = 0;

function showCreatorForm() {
    document.getElementById('creatorForm').style.display = 'block';
    clearCreatorForm();
}

function hideCreatorForm() {
    document.getElementById('creatorForm').style.display = 'none';
    clearCreatorForm();
}

function clearCreatorForm() {
    document.getElementById('creatorId').value = '';
    document.getElementById('creatorName').value = '';
    document.getElementById('creatorDataCreator').value = '';
    document.getElementById('creatorRole').value = '';
    document.getElementById('creatorBadge').value = '';
    document.getElementById('creatorAvatar').value = '';
    document.getElementById('creatorBio').value = '';
    document.getElementById('creatorYoutube').value = '';
    document.getElementById('creatorInstagram').value = '';
    document.getElementById('creatorTotalProjects').value = '';
    document.getElementById('creatorTotalViews').value = '';
    document.getElementById('creatorSubscribers').value = '';
    document.getElementById('suggestedAnimesContainer').innerHTML = '';
    document.getElementById('latestVideosContainer').innerHTML = '';
    suggestedAnimeCounter = 0;
    latestVideoCounter = 0;
    currentEditingId = null;
}

// Add Suggested Anime
// Add Suggested Anime
function addSuggestedAnime() {
    suggestedAnimeCounter++;
    const container = document.getElementById('suggestedAnimesContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Suggested Anime ${suggestedAnimeCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>Title</label>
                <input type="text" class="suggested-title" placeholder="Solo Leveling">
            </div>
            <div class="form-group">
                <label>Year</label>
                <input type="text" class="suggested-year" placeholder="2024">
            </div>
            <div class="form-group">
                <label>Rating</label>
                <input type="text" class="suggested-rating" placeholder="9.2">
            </div>
            <div class="form-group">
                <label>Format</label>
                <input type="text" class="suggested-format" placeholder="TV Series">
            </div>
             <div class="form-group full-width">
                <label>Link (Post URL)</label>
                <input type="text" class="suggested-link" placeholder="post.html?id=solo-leveling">
            </div>
            <div class="form-group full-width">
                <label>Poster URL (Vertical 2:3)</label>
                <input type="url" class="suggested-image" placeholder="https://...">
            </div>
        </div>
    `;
    container.appendChild(div);
}

// Add Latest Video
function addLatestVideo() {
    latestVideoCounter++;
    const container = document.getElementById('latestVideosContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Latest Video ${latestVideoCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group full-width">
                <label>Title</label>
                <input type="text" class="video-title" placeholder="Top 5 Animes You need to watch...">
            </div>
            <div class="form-group">
                <label>Video ID</label>
                <input type="text" class="video-videoId" placeholder="8WV9ap6x2ic">
            </div>
            <div class="form-group">
                <label>Views</label>
                <input type="text" class="video-views" placeholder="30K">
            </div>
            <div class="form-group">
                <label>Upload Date</label>
                <input type="text" class="video-uploadDate" placeholder="6 Months ago">
            </div>
            <div class="form-group full-width">
                <label>Thumbnail URL</label>
                <input type="url" class="video-thumbnail" placeholder="https://i.ytimg.com/...">
            </div>
        </div>
    `;
    container.appendChild(div);
}

async function saveCreator() {
    const id = document.getElementById('creatorId').value;
    const name = document.getElementById('creatorName').value;

    if (!id || !name) {
        alert('Please fill in required fields (ID, Name)!');
        return;
    }

    console.log('Saving creator with ID:', id);

    // Collect picks (suggested animes)
    const picks = [];
    document.querySelectorAll('#suggestedAnimesContainer .dynamic-item').forEach(item => {
        picks.push({
            title: item.querySelector('.suggested-title').value || '',
            image: item.querySelector('.suggested-image').value || '',
            rating: item.querySelector('.suggested-rating').value || '',
            year: item.querySelector('.suggested-year').value || '',
            format: item.querySelector('.suggested-format').value || '',
            link: item.querySelector('.suggested-link').value || 'post.html'
        });
    });

    const creatorData = {
        id: parseInt(id),
        name: name,
        role: document.getElementById('creatorRole').value || '',
        image: document.getElementById('creatorAvatar').value || '',
        description: document.getElementById('creatorBio').value || '',
        picks: picks
    };

    console.log('Would save creator:', creatorData);

    const existingIndex = creatorsData.findIndex(c => c.id == id);
    if (existingIndex >= 0) {
        creatorsData[existingIndex] = { ...creatorsData[existingIndex], ...creatorData };
    } else {
        creatorsData.push(creatorData);
    }

    alert('Creator saved to local session!\n\nUse "Download JSON" or "Show Code" to get the updated creators.json content.');
    hideCreatorForm();
    loadCreatorsTable();
    updateStats();
}

function loadCreatorsTable() {
    const tbody = document.getElementById('creatorsTableBody');

    if (!creatorsData || creatorsData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No creators yet. Add your first creator!</td></tr>';
        return;
    }

    tbody.innerHTML = creatorsData.map(creator => `
        <tr>
            <td>${creator.id}</td>
            <td>
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${creator.image}" style="width:30px; height:30px; border-radius:50%; object-fit:cover;">
                    ${creator.name}
                </div>
            </td>
            <td>${creator.role || '-'}</td>
            <td>${creator.picks ? creator.picks.length : 0} Picks</td>
            <td>
                <button class="btn-primary" onclick="editCreator('${creator.id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deleteCreator('${creator.id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

function editCreator(id) {
    console.log('Edit Creator called with id:', id);
    // id might be string or number, json has number
    const creator = creatorsData.find(c => c.id == id);

    if (!creator) {
        alert('Creator not found! Please refresh the page.');
        return;
    }

    // Show form first
    showCreatorForm();

    // Small delay to ensure form is visible before filling
    setTimeout(() => {
        // Reset counters
        suggestedAnimeCounter = 0;
        document.getElementById('suggestedAnimesContainer').innerHTML = '';
        // document.getElementById('latestVideosContainer').innerHTML = ''; // Not used

        // Fill basic fields
        document.getElementById('creatorId').value = creator.id || '';
        document.getElementById('creatorName').value = creator.name || '';
        document.getElementById('creatorRole').value = creator.role || '';
        document.getElementById('creatorAvatar').value = creator.image || '';
        document.getElementById('creatorBio').value = creator.description || '';

        // Load picks (suggested animes)
        if (creator.picks && creator.picks.length > 0) {
            creator.picks.forEach(anime => {
                addSuggestedAnime();
                const items = document.querySelectorAll('#suggestedAnimesContainer .dynamic-item');
                const lastItem = items[items.length - 1];

                if (lastItem) {
                    lastItem.querySelector('.suggested-title').value = anime.title || '';
                    lastItem.querySelector('.suggested-image').value = anime.image || '';
                    lastItem.querySelector('.suggested-rating').value = anime.rating || '';
                    lastItem.querySelector('.suggested-year').value = anime.year || '';
                    lastItem.querySelector('.suggested-format').value = anime.format || '';
                    lastItem.querySelector('.suggested-link').value = anime.link || 'post.html';
                }
            });
        }

        console.log('Creator fields populated');
        currentEditingId = id;

        document.getElementById('creatorForm').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

async function deleteCreator(docId) {
    const index = creatorsData.findIndex(c => c.docId === docId);
    if (index === -1) return;

    if (!confirm(`Delete creator "${creatorsData[index].name}"?`)) return;

    creatorsData.splice(index, 1);
    alert('Creator deleted (mock)!');
    loadCreatorsTable();
    updateStats();
}

// ============================================
// CREATORS RATINGS DATA MANAGEMENT
// ============================================

let creatorsRatingsData = [];

async function loadCreatorsRatingsFromFirebase() {
    console.log('Loading creators ratings (mock)...');
    creatorsRatingsData = [];
}

function showCreatorRatingForm() {
    document.getElementById('creatorRatingForm').style.display = 'block';
    clearCreatorRatingForm();
}

function hideCreatorRatingForm() {
    document.getElementById('creatorRatingForm').style.display = 'none';
    clearCreatorRatingForm();
}

function clearCreatorRatingForm() {
    document.getElementById('ratingCreatorId').value = '';
    document.getElementById('ratingCreatorName').value = '';
    document.getElementById('ratingCreatorDisplayName').value = '';
    document.getElementById('ratingCreatorRole').value = '';
    document.getElementById('ratingCreatorAvatar').value = '';
    document.getElementById('ratingCreatorBio').value = '';
    document.getElementById('ratingCreatorInstagram').value = '';
    document.getElementById('ratingCreatorYoutube').value = '';
    document.getElementById('ratingCreatorPassword').value = '';
    currentEditingId = null;
}

async function saveCreatorRating() {
    const id = document.getElementById('ratingCreatorId').value;
    const name = document.getElementById('ratingCreatorName').value;
    const displayName = document.getElementById('ratingCreatorDisplayName').value;
    const password = document.getElementById('ratingCreatorPassword').value;

    if (!id || !name || !displayName || !password) {
        alert('Please fill in all required fields (ID, Name, Display Name, Password)!');
        return;
    }

    const creatorRatingData = {
        id: id,
        name: name,
        displayName: displayName,
        role: document.getElementById('ratingCreatorRole').value || '',
        avatar: document.getElementById('ratingCreatorAvatar').value || null,
        bio: document.getElementById('ratingCreatorBio').value || '',
        instagram: document.getElementById('ratingCreatorInstagram').value || '',
        youtube: document.getElementById('ratingCreatorYoutube').value || '',
        password: password,
        // updatedAt: firebase.firestore.FieldValue.serverTimestamp() // Removed
    };

    console.log('Would save creator rating:', creatorRatingData);

    const existingIndex = creatorsRatingsData.findIndex(c => c.id == id);
    if (existingIndex >= 0) {
        creatorsRatingsData[existingIndex] = { ...creatorsRatingsData[existingIndex], ...creatorRatingData };
    } else {
        creatorsRatingsData.push({ ...creatorRatingData, docId: id });
    }

    alert('Creator rating data saved to local session (mock)!');
    hideCreatorRatingForm();
    loadCreatorsRatingsTable();
}

function loadCreatorsRatingsTable() {
    const tbody = document.getElementById('creatorsRatingsTableBody');

    if (creatorsRatingsData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No creator rating data yet. Add your first creator!</td></tr>';
        return;
    }

    tbody.innerHTML = creatorsRatingsData.map(creator => `
        <tr>
            <td><code>${creator.id}</code></td>
            <td>${creator.name}</td>
            <td>${creator.displayName}</td>
            <td>${creator.role || '-'}</td>
            <td><code style="background: var(--accent-yellow); color: #000; padding: 0.25rem 0.5rem;">••••••••</code></td>
            <td>
                <button class="btn-primary" onclick="editCreatorRating('${creator.docId}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deleteCreatorRating('${creator.docId}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Search Creators Ratings
function searchCreatorsRatings() {
    const searchInput = document.getElementById('creatorRatingSearchInput');
    const searchResults = document.getElementById('creatorRatingSearchResults');
    const searchTerm = searchInput.value.trim().toLowerCase();

    if (!searchTerm) {
        loadCreatorsRatingsTable();
        searchResults.textContent = '';
        return;
    }

    // Filter by ID, Name, or Display Name
    const filteredCreators = creatorsRatingsData.filter(creator => {
        const id = creator.id ? creator.id.toLowerCase() : '';
        const name = creator.name ? creator.name.toLowerCase() : '';
        const displayName = creator.displayName ? creator.displayName.toLowerCase() : '';
        return id.includes(searchTerm) || name.includes(searchTerm) || displayName.includes(searchTerm);
    });

    // Update results message
    if (filteredCreators.length === 0) {
        searchResults.innerHTML = '<span style="color: var(--error-color);">⚠️ No creators found</span>';
    } else {
        searchResults.innerHTML = `<span style="color: var(--success-color);">✓ Found ${filteredCreators.length} creator(s)</span>`;
    }

    // Display filtered creators
    const tbody = document.getElementById('creatorsRatingsTableBody');

    if (filteredCreators.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No creators found matching your search.</td></tr>';
        return;
    }

    tbody.innerHTML = filteredCreators.map(creator => `
        <tr>
            <td><code>${creator.id}</code></td>
            <td>${creator.name}</td>
            <td>${creator.displayName}</td>
            <td>${creator.role || '-'}</td>
            <td><code style="background: var(--accent-yellow); color: #000; padding: 0.25rem 0.5rem;">••••••••</code></td>
            <td>
                <button class="btn-primary" onclick="editCreatorRating('${creator.docId}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deleteCreatorRating('${creator.docId}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Clear Creator Rating Search
function clearCreatorRatingSearch() {
    const searchInput = document.getElementById('creatorRatingSearchInput');
    const searchResults = document.getElementById('creatorRatingSearchResults');

    searchInput.value = '';
    searchResults.textContent = '';
    loadCreatorsRatingsTable();
}

function editCreatorRating(docId) {
    console.log('Edit Creator Rating called with docId:', docId);
    const creator = creatorsRatingsData.find(c => c.docId === docId);
    console.log('Found creator rating:', creator);

    if (!creator) {
        alert('Creator rating not found! Please refresh the page.');
        return;
    }

    // Show form first
    showCreatorRatingForm();

    // Small delay to ensure form is visible before filling
    setTimeout(() => {
        document.getElementById('ratingCreatorId').value = creator.id || '';
        document.getElementById('ratingCreatorName').value = creator.name || '';
        document.getElementById('ratingCreatorDisplayName').value = creator.displayName || '';
        document.getElementById('ratingCreatorRole').value = creator.role || '';
        document.getElementById('ratingCreatorAvatar').value = creator.avatar || '';
        document.getElementById('ratingCreatorBio').value = creator.bio || '';
        document.getElementById('ratingCreatorInstagram').value = creator.instagram || '';
        document.getElementById('ratingCreatorYoutube').value = creator.youtube || '';
        document.getElementById('ratingCreatorPassword').value = creator.password || '';

        console.log('All creator rating fields filled successfully');
        currentEditingId = docId;

        document.getElementById('creatorRatingForm').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

async function deleteCreatorRating(docId) {
    const index = creatorsRatingsData.findIndex(c => c.docId === docId);
    if (index === -1) return;

    if (!confirm(`Delete creator rating data for "${creatorsRatingsData[index].name}"?`)) return;

    creatorsRatingsData.splice(index, 1);
    alert('Creator rating data deleted (mock)!');
    loadCreatorsRatingsTable();
}

// ============================================
// SCHEDULE MANAGEMENT
// ============================================

function showScheduleForm() {
    document.getElementById('scheduleForm').style.display = 'block';
    clearScheduleForm();
    toggleScheduleFields(); // Show appropriate fields based on type
}

function hideScheduleForm() {
    document.getElementById('scheduleForm').style.display = 'none';
    clearScheduleForm();
}

function clearScheduleForm() {
    document.getElementById('scheduleTitle').value = '';
    document.getElementById('schedulePlatform').value = '';
    document.getElementById('scheduleLanguage').value = '';
    document.getElementById('scheduleType').value = 'Upcoming';
    document.getElementById('scheduleImage').value = '';

    // Upcoming fields
    document.getElementById('scheduleReleaseDate').value = '';

    // TV Show fields
    document.getElementById('scheduleStartDate').value = '';
    document.getElementById('scheduleIntervalDays').value = '';
    document.getElementById('scheduleTotalEpisodes').value = '';
    document.getElementById('scheduleCurrentEpisode').value = '';
    document.getElementById('scheduleEpisodesPerDay').value = '';
    document.getElementById('scheduleWeekendOnly').value = 'false';

    // Weekly fields
    document.getElementById('scheduleWeeklyStartDate').value = '';
    document.getElementById('scheduleWeeklyIntervalDays').value = '';
    document.getElementById('scheduleWeeklyTotalEpisodes').value = '';
    document.getElementById('scheduleWeeklyCurrentEpisode').value = '';

    currentEditingId = null;
    toggleScheduleFields();
}

// Toggle fields based on schedule type
function toggleScheduleFields() {
    const type = document.getElementById('scheduleType').value;
    const upcomingFields = document.getElementById('upcomingFields');
    const tvShowFields = document.getElementById('tvShowFields');
    const weeklyFields = document.getElementById('weeklyFields');

    // Hide all
    upcomingFields.style.display = 'none';
    tvShowFields.style.display = 'none';
    weeklyFields.style.display = 'none';

    // Show based on type
    if (type === 'Upcoming') {
        upcomingFields.style.display = 'block';
    } else if (type === 'TVShow') {
        tvShowFields.style.display = 'block';
    } else if (type === 'Series') {
        weeklyFields.style.display = 'block';
    }
}

async function saveSchedule() {
    const title = document.getElementById('scheduleTitle').value;
    const platform = document.getElementById('schedulePlatform').value;
    const type = document.getElementById('scheduleType').value;

    if (!title || !platform || !type) {
        alert('Please fill in all required fields (Title, Platform, Type)!');
        return;
    }

    const scheduleDataItem = {
        title: title,
        platform: platform,
        language: document.getElementById('scheduleLanguage').value || 'Telugu',
        type: type,
        image: document.getElementById('scheduleImage').value || '',
        // updatedAt: firebase.firestore.FieldValue.serverTimestamp() // Removed
    };

    // Add type-specific fields
    if (type === 'Upcoming') {
        const releaseDate = document.getElementById('scheduleReleaseDate').value;
        if (!releaseDate) {
            alert('Please fill in the release date!');
            return;
        }
        scheduleDataItem.releaseDate = releaseDate;
    } else if (type === 'TVShow') {
        const startDate = document.getElementById('scheduleStartDate').value;
        if (!startDate) {
            alert('Please fill in the start date!');
            return;
        }
        scheduleDataItem.startDate = startDate;
        scheduleDataItem.intervalDays = parseFloat(document.getElementById('scheduleIntervalDays').value) || 0.5;
        scheduleDataItem.startingEpisode = parseInt(document.getElementById('scheduleStartingEpisode').value) || 1;
        scheduleDataItem.totalEpisodes = parseInt(document.getElementById('scheduleTotalEpisodes').value) || 12;
        scheduleDataItem.currentEpisode = parseInt(document.getElementById('scheduleCurrentEpisode').value) || 1;
        scheduleDataItem.episodesPerDay = parseInt(document.getElementById('scheduleEpisodesPerDay').value) || 2;
        scheduleDataItem.weekendOnly = document.getElementById('scheduleWeekendOnly').value === 'true';
    } else if (type === 'Series') {
        const startDate = document.getElementById('scheduleWeeklyStartDate').value;
        if (!startDate) {
            alert('Please fill in the start date!');
            return;
        }
        scheduleDataItem.startDate = startDate;
        scheduleDataItem.intervalDays = parseInt(document.getElementById('scheduleWeeklyIntervalDays').value) || 7;
        scheduleDataItem.startingEpisode = parseInt(document.getElementById('scheduleWeeklyStartingEpisode').value) || 1;
        scheduleDataItem.totalEpisodes = parseInt(document.getElementById('scheduleWeeklyTotalEpisodes').value) || 12;
        scheduleDataItem.currentEpisode = parseInt(document.getElementById('scheduleWeeklyCurrentEpisode').value) || 1;
        scheduleDataItem.episodesPerDay = parseInt(document.getElementById('scheduleWeeklyEpisodesPerDay').value) || 1;
        scheduleDataItem.weekendOnly = document.getElementById('scheduleWeeklyWeekendOnly').value === 'true';
    }

    console.log('Would save schedule:', scheduleDataItem);

    // Mock Save
    if (currentEditingId) {
        const idx = scheduleData.findIndex(s => s.docId === currentEditingId);
        if (idx !== -1) scheduleData[idx] = { ...scheduleData[idx], ...scheduleDataItem };
    } else {
        scheduleData.push({ ...scheduleDataItem, docId: 'sched_' + Date.now() });
    }

    alert('Schedule saved to local session (mock)!');
    hideScheduleForm();
    loadScheduleTable();
    updateStats();
}

function loadScheduleTable() {
    const tbody = document.getElementById('scheduleTableBody');

    if (scheduleData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No schedules yet. Add your first schedule!</td></tr>';
        return;
    }

    tbody.innerHTML = scheduleData.map(schedule => {
        let dateTimeInfo = '-';
        if (schedule.type === 'Upcoming' && schedule.releaseDate) {
            dateTimeInfo = new Date(schedule.releaseDate).toLocaleString();
        } else if ((schedule.type === 'TVShow' || schedule.type === 'Series') && schedule.startDate) {
            dateTimeInfo = `Ep ${schedule.currentEpisode || 1}/${schedule.totalEpisodes || 12}`;
        }

        return `
            <tr>
                <td><strong>${schedule.title}</strong></td>
                <td>${schedule.platform}</td>
                <td><span style="padding: 0.25rem 0.5rem; background: var(--primary-blue); color: white; font-size: 0.85rem;">${schedule.type}</span></td>
                <td>${schedule.language || 'Telugu'}</td>
                <td>${dateTimeInfo}</td>
                <td>
                    <button class="btn-primary" onclick="editSchedule('${schedule.docId}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-danger" onclick="deleteSchedule('${schedule.docId}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function editSchedule(docId) {
    console.log('Edit Schedule called with docId:', docId);
    const schedule = scheduleData.find(s => s.docId === docId);
    console.log('Found schedule:', schedule);

    if (!schedule) {
        alert('Schedule not found! Please refresh the page.');
        return;
    }

    // Show form first
    showScheduleForm();

    // Small delay to ensure form is visible before filling
    setTimeout(() => {
        document.getElementById('scheduleTitle').value = schedule.title || '';
        document.getElementById('schedulePlatform').value = schedule.platform || '';
        document.getElementById('scheduleLanguage').value = schedule.language || '';
        document.getElementById('scheduleType').value = schedule.type || 'Upcoming';
        document.getElementById('scheduleImage').value = schedule.image || '';

        // Toggle fields based on type
        toggleScheduleFields();

        // Load type-specific fields
        if (schedule.type === 'Upcoming') {
            document.getElementById('scheduleReleaseDate').value = schedule.releaseDate || '';
        } else if (schedule.type === 'TVShow') {
            document.getElementById('scheduleStartDate').value = schedule.startDate || '';
            document.getElementById('scheduleIntervalDays').value = schedule.intervalDays || '';
            document.getElementById('scheduleTotalEpisodes').value = schedule.totalEpisodes || '';
            document.getElementById('scheduleCurrentEpisode').value = schedule.currentEpisode || '';
            document.getElementById('scheduleEpisodesPerDay').value = schedule.episodesPerDay || '';
            document.getElementById('scheduleWeekendOnly').value = schedule.weekendOnly ? 'true' : 'false';
        } else if (schedule.type === 'Series') {
            document.getElementById('scheduleWeeklyStartDate').value = schedule.startDate || '';
            document.getElementById('scheduleWeeklyIntervalDays').value = schedule.intervalDays || '';
            document.getElementById('scheduleWeeklyStartingEpisode').value = schedule.startingEpisode || '';
            document.getElementById('scheduleWeeklyTotalEpisodes').value = schedule.totalEpisodes || '';
            document.getElementById('scheduleWeeklyCurrentEpisode').value = schedule.currentEpisode || '';
            document.getElementById('scheduleWeeklyEpisodesPerDay').value = schedule.episodesPerDay || '';
            document.getElementById('scheduleWeeklyWeekendOnly').value = schedule.weekendOnly ? 'true' : 'false';
        }

        console.log('All schedule fields filled successfully');
        currentEditingId = docId;

        document.getElementById('scheduleForm').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

async function deleteSchedule(docId) {
    const index = scheduleData.findIndex(s => s.docId === docId);
    if (index === -1) return;

    if (!confirm(`Delete schedule for "${scheduleData[index].title}"?`)) return;

    scheduleData.splice(index, 1);
    alert('Schedule deleted (mock)!');
    loadScheduleTable();
    updateStats();
}


// ============================================
// DYNAMIC FIELDS - CAST, CREW, SEASONS, ETC.
// ============================================

let castCounter = 0;
let crewCounter = 0;
let seasonCounter = 0;
let platformCounter = 0;
let trailerCounter = 0;

// --- Cast ---
// --- Cast ---
// --- Cast ---
function addCastMember() {
    castCounter++;
    const container = document.getElementById('castContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 1px solid var(--border-color); padding: 1rem; margin-bottom: 0.5rem; border-radius: 6px;';
    div.innerHTML = `
        <div style="display: flex; justify-content: flex-end; margin-bottom: 0.5rem;">
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="form-grid" style="grid-template-columns: 1fr 1fr; gap: 0.5rem;">
            <div class="form-group" style="position: relative;">
                <input type="text" class="cast-actorName" placeholder="Actor Name (e.g. Taito Ban)" oninput="showActorSuggestions(this)" autocomplete="off">
                <div class="actor-suggestions" style="display:none; position:absolute; top:100%; left:0; right:0; background:var(--bg-secondary); border:1px solid var(--border-color); z-index:10; max-height:200px; overflow-y:auto; border-radius:0 0 4px 4px; box-shadow: 0 4px 6px rgba(0,0,0,0.3);"></div>
            </div>
            <div class="form-group">
                <input type="text" class="cast-role" placeholder="Role (e.g. Voice Artist)" oninput="showCrewRoleSuggestions(this)" autocomplete="off">
            </div>
            <div class="form-group full-width">
                <input type="url" class="cast-actorImage" placeholder="Actor Image URL">
            </div>
            
            <div class="form-group">
                <input type="text" class="cast-characterName" placeholder="Character Name (e.g. Sung Jin-Woo)">
            </div>
            <div class="form-group">
                <input type="url" class="cast-characterImage" placeholder="Character Image URL">
            </div>
            
            <div class="form-group full-width">
                 <textarea class="cast-description" placeholder="Description/Notes (optional)" rows="2"></textarea>
            </div>
        </div>

        <!-- Season Details List -->
        <div class="cast-season-details-container" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px dashed var(--border-color);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <label style="font-size: 0.9rem; color: var(--text-secondary);">Season Details (Season, Platform, Year)</label>
                <button type="button" class="btn-secondary" onclick="addCastSeasonDetail(this)" style="padding: 0.2rem 0.5rem; font-size: 0.8rem;">
                    <i class="fas fa-plus"></i> Add
                </button>
            </div>
            <div class="cast-season-list">
                <!-- Dynamic season rows go here -->
            </div>
        </div>
    `;
    container.appendChild(div);
    // Add one default row
    addCastSeasonDetail(div.querySelector('.btn-secondary'));
}

// --- Crew ---
function addCrewMember() {
    crewCounter++;
    const container = document.getElementById('crewContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 1px solid var(--border-color); padding: 1rem; margin-bottom: 0.5rem; border-radius: 6px;';
    div.innerHTML = `
        <div style="display: flex; justify-content: flex-end; margin-bottom: 0.5rem;">
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="form-grid" style="grid-template-columns: 1fr 1fr; gap: 0.5rem;">
            <div class="form-group" style="position: relative;">
                <input type="text" class="crew-name cast-actorName" placeholder="Name" oninput="showActorSuggestions(this)" autocomplete="off">
                <div class="actor-suggestions" style="display:none; position:absolute; top:100%; left:0; right:0; background:var(--bg-secondary); border:1px solid var(--border-color); z-index:10; max-height:200px; overflow-y:auto; border-radius:0 0 4px 4px; box-shadow: 0 4px 6px rgba(0,0,0,0.3);"></div>
            </div>
            <div class="form-group">
                <input type="text" class="crew-role cast-role" placeholder="Role" oninput="showCrewRoleSuggestions(this)" autocomplete="off">
            </div>
            <div class="form-group full-width">
                <input type="url" class="crew-image cast-actorImage" placeholder="Image URL">
            </div>
            <div class="form-group full-width">
                 <textarea class="crew-description" placeholder="Description/Notes (optional)" rows="2"></textarea>
            </div>
        </div>

        <!-- Season Details List -->
        <div class="crew-season-details-container" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px dashed var(--border-color);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <label style="font-size: 0.9rem; color: var(--text-secondary);">Season Details (Season, Platform, Year)</label>
                <button type="button" class="btn-secondary" onclick="addCrewSeasonDetail(this)" style="padding: 0.2rem 0.5rem; font-size: 0.8rem;">
                    <i class="fas fa-plus"></i> Add
                </button>
            </div>
            <div class="crew-season-list">
                <!-- Dynamic season rows go here -->
            </div>
        </div>
    `;
    container.appendChild(div);
    // Add one default row
    addCrewSeasonDetail(div.querySelector('.btn-secondary'));
}

function addCastSeasonDetail(button) {
    const listContainer = button.parentElement.nextElementSibling;
    const div = document.createElement('div');
    div.className = 'season-detail-row form-grid';
    // Use grid layout matching the main form's aesthetic
    div.style.cssText = 'grid-template-columns: 2fr 2fr 1fr auto; gap: 0.5rem; margin-bottom: 0.5rem; align-items: center;';

    div.innerHTML = `
        <div class="form-group" style="margin-bottom: 0;">
            <input type="text" class="cast-season-name" placeholder="Season 1, 3" oninput="showSeasonNameSuggestions(this)" autocomplete="off">
        </div>
        <div class="form-group" style="margin-bottom: 0;">
            <input type="text" class="cast-season-platform" placeholder="Crunchyroll" oninput="showPlatformSuggestions(this)" autocomplete="off">
        </div>
        <div class="form-group" style="margin-bottom: 0;">
            <input type="text" class="cast-season-year" placeholder="2024" oninput="showYearSuggestions(this)" autocomplete="off">
        </div>
        <button type="button" class="btn-danger" onclick="this.parentElement.remove()" style="padding: 0.5rem 0.75rem;">
            <i class="fas fa-times"></i>
        </button>
    `;
    listContainer.appendChild(div);
}



function addCrewSeasonDetail(button) {
    const listContainer = button.parentElement.nextElementSibling;
    const div = document.createElement('div');
    div.className = 'season-detail-row form-grid';
    // Use grid layout matching the main form's aesthetic
    div.style.cssText = 'grid-template-columns: 2fr 2fr 1fr auto; gap: 0.5rem; margin-bottom: 0.5rem; align-items: center;';

    div.innerHTML = `
        <div class="form-group" style="margin-bottom: 0;">
            <input type="text" class="crew-season-name" placeholder="Season 1, 3" oninput="showSeasonNameSuggestions(this)" autocomplete="off">
        </div>
        <div class="form-group" style="margin-bottom: 0;">
            <input type="text" class="crew-season-platform" placeholder="Crunchyroll" oninput="showPlatformSuggestions(this)" autocomplete="off">
        </div>
        <div class="form-group" style="margin-bottom: 0;">
            <input type="text" class="crew-season-year" placeholder="2024" oninput="showYearSuggestions(this)" autocomplete="off">
        </div>
        <button type="button" class="btn-danger" onclick="this.parentElement.remove()" style="padding: 0.5rem 0.75rem;">
            <i class="fas fa-times"></i>
        </button>
    `;
    listContainer.appendChild(div);
}

// Generic Autocomplete Function
function showGenericSuggestions(input, type) {
    if (!window.AUTOCOMPLETE_DATA) return;
    if (!window.AUTOCOMPLETE_DATA[type]) return;

    // Support comma-separated values: match only the last part
    const parts = input.value.split(',');
    const lastPart = parts[parts.length - 1].trim().toLowerCase();

    // Use a unique ID for the suggestions dropdown associated with this input
    const dropdownId = 'suggestions-' + (input.id || Math.random().toString(36).substr(2, 9));
    let suggestionsDiv = document.getElementById(dropdownId);

    // Create suggestions div if it doesn't exist (append to BODY to avoid overflow clipping)
    if (!suggestionsDiv) {
        suggestionsDiv = document.createElement('div');
        suggestionsDiv.id = dropdownId;
        suggestionsDiv.className = 'suggestions-list-portal';
        document.body.appendChild(suggestionsDiv);

        // Clean up on scroll or resize to avoid detached floating elements
        window.addEventListener('scroll', () => {
            if (suggestionsDiv.style.display === 'block') positionDropdown(input, suggestionsDiv);
        }, true);
        window.addEventListener('resize', () => {
            if (suggestionsDiv.style.display === 'block') positionDropdown(input, suggestionsDiv);
        });

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target !== input && e.target !== suggestionsDiv && !suggestionsDiv.contains(e.target)) {
                suggestionsDiv.style.display = 'none';
            }
        });
    }

    if (lastPart.length < 1) {
        suggestionsDiv.style.display = 'none';
        return;
    }

    const data = window.AUTOCOMPLETE_DATA[type];
    const matches = data.filter(item => item.toLowerCase().includes(lastPart));

    if (matches.length === 0) {
        suggestionsDiv.style.display = 'none';
        return;
    }

    // Generate List HTML
    suggestionsDiv.innerHTML = matches.map(item => `
        <div class="suggestion-item" 
             onclick="selectGenericSuggestion(document.getElementById('${dropdownId}'), '${item.replace(/'/g, "\\'")}')" 
             data-value="${item.replace(/'/g, "\\'")}"
             style="padding: 0.75rem 1rem; cursor: pointer; border-bottom: 1px solid var(--border-color); transition: all 0.2s; font-size: 0.95rem;">
            <div style="font-weight: 500;">${item}</div>
        </div>
    `).join('');

    // Hover effects via JS since it's now in body
    suggestionsDiv.querySelectorAll('.suggestion-item').forEach(item => {
        item.addEventListener('mouseenter', () => {
            item.style.background = 'var(--primary-blue)';
            item.style.color = '#fff';
        });
        item.addEventListener('mouseleave', () => {
            item.style.background = '';
            item.style.color = '';
        });
    });

    // Style and Position
    suggestionsDiv.style.cssText = `
        display: block; 
        position: absolute; 
        background: var(--bg-secondary); 
        border: 2px solid var(--primary-blue); 
        z-index: 99999; 
        max-height: 200px; 
        overflow-y: auto; 
        box-shadow: 0 4px 12px rgba(0,0,0,0.3); 
        color: var(--text-primary);
        font-family: inherit;
        border-radius: 4px;
        min-width: 200px;
    `;

    // Position it
    positionDropdown(input, suggestionsDiv);

    // Store reference to input on the div for selection handler
    suggestionsDiv._activeInput = input;
}

function positionDropdown(input, dropdown) {
    if (dropdown.style.display === 'none') return;
    const rect = input.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    dropdown.style.top = (rect.bottom + scrollTop + 2) + 'px';
    dropdown.style.left = (rect.left + scrollLeft) + 'px';
    dropdown.style.width = rect.width + 'px';
}

function selectGenericSuggestion(dropdown, value) {
    const input = dropdown._activeInput;
    if (!input) return;

    const parts = input.value.split(',');
    parts.pop(); // Remove partial
    parts.push(value);

    input.value = parts.map(p => p.trim()).filter(p => p).join(', ') + ', ';
    dropdown.style.display = 'none';
    input.focus();
}

// Reuse for different types
function showSeasonNameSuggestions(input) { showGenericSuggestions(input, 'seasonNames'); }
function showPlatformSuggestions(input) { showGenericSuggestions(input, 'platforms'); }
function showStudioSuggestions(input) { showGenericSuggestions(input, 'studios'); }
function showLanguageSuggestions(input) { showGenericSuggestions(input, 'languages'); }
function showFormatSuggestions(input) { showGenericSuggestions(input, 'formats'); }
function showStatusSuggestions(input) { showGenericSuggestions(input, 'seasonStatuses'); }
function showEpisodesSuggestions(input) { showGenericSuggestions(input, 'seasonEpisodes'); }
function showDurationSuggestions(input) { showGenericSuggestions(input, 'seasonDuration'); }
function showRatingSuggestions(input) { showGenericSuggestions(input, 'seasonRatings'); }
function showStatusClassSuggestions(input) { showGenericSuggestions(input, 'statusClasses'); }
function showGenresSuggestions(input) { showGenericSuggestions(input, 'genres'); }
function showYearSuggestions(input) { showGenericSuggestions(input, 'releaseYears'); }
function showTrailerTypeSuggestions(input) { showGenericSuggestions(input, 'trailerTypes'); }
function showCrewRoleSuggestions(input) { showGenericSuggestions(input, 'crewRoles'); }
function showStateSuggestions(input) { showGenericSuggestions(input, 'states'); }
function showDistrictSuggestions(input) { showGenericSuggestions(input, 'districts'); }
function showCitySuggestions(input) { showGenericSuggestions(input, 'cities'); }
function showTheaterSuggestions(input) { showGenericSuggestions(input, 'theaters'); }

// --- Seasons ---
function addSeasonItem() {
    seasonCounter++;
    const container = document.getElementById('seasonsContainer');
    const div = document.createElement('div');
    const seasonId = 'season-' + Date.now();
    div.setAttribute('data-id', seasonId);
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 1px solid var(--border-color); padding: 1rem; margin-bottom: 0.5rem; border-radius: 6px;';

    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; align-items: center;">
            <h4 style="color: var(--primary-blue); margin: 0;">Season Details</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">
                <i class="fas fa-times"></i>
            </button>
        </div>
        
        <!-- Common Fields -->
        <div class="form-grid" style="grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-bottom: 1rem;">
            <div class="form-group">
                <label>Name</label>
                <input type="text" class="season-name" placeholder="Season 1" oninput="showSeasonNameSuggestions(this)" autocomplete="off">
            </div>
            <div class="form-group">
                <label>Type</label>
                <select class="season-type" onchange="toggleSeasonFields(this)">
                    <option value="info">Info (Overview)</option>
                    <option value="countdown">Countdown</option>
                    <option value="mixed">Mixed (All)</option>
                </select>
            </div>
        </div>

        <!-- Overview Section -->
        <div class="season-overview-section" style="border-top: 1px dashed var(--border-color); padding-top: 1rem; margin-top: 0.5rem;">
            <h5 style="color: var(--text-secondary); margin-bottom: 0.5rem;">Overview Details</h5>
            <div class="form-grid" style="grid-template-columns: 1fr 1fr; gap: 0.5rem;">
                <div class="form-group">
                    <input type="text" class="season-studio" placeholder="Studio (e.g. A-1 Pictures)" oninput="showStudioSuggestions(this)" autocomplete="off">
                </div>
                <div class="form-group">
                    <input type="text" class="season-dubbingStudio" placeholder="Dubbing Studio" oninput="showStudioSuggestions(this)" autocomplete="off">
                </div>
                <div class="form-group">
                    <input type="text" class="season-status" placeholder="Status (e.g. Finished Airing)" oninput="showStatusSuggestions(this)" autocomplete="off">
                </div>
                <div class="form-group">
                    <input type="text" class="season-format" placeholder="Format (e.g. TV Series)" oninput="showFormatSuggestions(this)" autocomplete="off">
                </div>
                <div class="form-group">
                    <input type="text" class="season-episodes" placeholder="Episodes (e.g. 12 Episodes)" oninput="showEpisodesSuggestions(this)" autocomplete="off">
                </div>
                <div class="form-group">
                    <input type="text" class="season-duration" placeholder="Duration (e.g. 23 min/ep)" oninput="showDurationSuggestions(this)" autocomplete="off">
                </div>
                <div class="form-group">
                    <input type="text" class="season-languages" placeholder="Languages (e.g. Telugu, Tamil)" oninput="showLanguageSuggestions(this)" autocomplete="off">
                </div>
                <div class="form-group">
                    <input type="text" class="season-rating" placeholder="Rating (e.g. 9.2)" oninput="showRatingSuggestions(this)" autocomplete="off">
                </div>
                <div class="form-group full-width">
                     <input type="text" class="season-statusClass" placeholder="Status Class (e.g. status-airing) - Optional" oninput="showStatusClassSuggestions(this)" autocomplete="off">
                </div>
            </div>
        </div>

        <!-- Countdown Section -->
        <div class="season-countdown-section" style="display: none; border-top: 1px dashed var(--border-color); padding-top: 1rem; margin-top: 0.5rem;">
            <h5 style="color: var(--text-secondary); margin-bottom: 0.5rem;">Countdown Details</h5>
            <div class="form-grid" style="gap: 0.5rem;">
                <div class="form-group full-width">
                    <input type="text" class="season-countdown-title" placeholder="Title (e.g. Season 2 - Episode 1)">
                </div>
                <div class="form-group full-width">
                    <input type="text" class="season-countdown-date" placeholder="Date (e.g. Dec 30, 2025 10:00:00)">
                </div>
                <div class="form-group full-width">
                    <input type="text" class="season-countdown-footer" placeholder="Footer (e.g. Airing on...)">
                </div>
            </div>
        </div>

        <!-- Schedule Section -->
        <div class="season-schedule-section" style="display: none; border-top: 1px dashed var(--border-color); padding-top: 1rem; margin-top: 0.5rem;">
            <h5 style="color: var(--text-secondary); margin-bottom: 0.5rem;">Schedule Details</h5>
            <div class="form-grid" style="grid-template-columns: 1fr 1fr; gap: 0.5rem;">
                <div class="form-group">
                    <input type="text" class="season-schedule-startDate" placeholder="Start Date (YYYY-MM-DD HH:MM:SS)">
                </div>
                <div class="form-group">
                    <input type="number" class="season-schedule-intervalDays" placeholder="Interval Days (e.g. 7)">
                </div>
                <div class="form-group">
                    <input type="number" class="season-schedule-startEpisode" placeholder="Start Episode (e.g. 1)">
                </div>
                <div class="form-group">
                    <input type="number" class="season-schedule-episodesPerRelease" placeholder="Eps / Release (e.g. 1)">
                </div>
            </div>
        </div>
    `;
    container.appendChild(div);
}

// Toggle Season Fields Visibility based on Type
function toggleSeasonFields(selectElement) {
    const parent = selectElement.closest('.dynamic-item');
    const type = selectElement.value;

    const overviewSection = parent.querySelector('.season-overview-section');
    const countdownSection = parent.querySelector('.season-countdown-section');
    const scheduleSection = parent.querySelector('.season-schedule-section');

    // Reset all to hidden first (or default logic)
    overviewSection.style.display = 'none';
    countdownSection.style.display = 'none';
    scheduleSection.style.display = 'none';

    if (type === 'info') {
        overviewSection.style.display = 'block';
    } else if (type === 'countdown') {
        countdownSection.style.display = 'block';
    } else if (type === 'mixed') {
        overviewSection.style.display = 'block';
        countdownSection.style.display = 'block';
        scheduleSection.style.display = 'block';
    }
}

// --- Platforms ---
function addPlatformItem() {
    platformCounter++;
    const container = document.getElementById('platformsContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 1px solid var(--border-color); padding: 1rem; margin-bottom: 0.5rem; border-radius: 6px;';
    div.innerHTML = `
            <div style="display: flex; justify-content: flex-end; margin-bottom: 0.5rem;">
                <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="form-grid" style="grid-template-columns: 1fr 1fr 1fr; gap: 0.5rem;">
                <div class="form-group">
                    <input type="text" class="platform-name" placeholder="Name" oninput="showPlatformSuggestions(this)" autocomplete="off">
                </div>
                <div class="form-group">
                    <input type="text" class="platform-url" placeholder="URL">
                </div>
                <div class="form-group">
                    <input type="text" class="platform-class" placeholder="CSS Class (e.g. netflix)" oninput="showPlatformSuggestions(this)" autocomplete="off">
                </div>
            </div>
        `;
    container.appendChild(div);
}

// --- Trailers ---
function addTrailerItem() {
    trailerCounter++;
    const container = document.getElementById('trailersContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 1px solid var(--border-color); padding: 1rem; margin-bottom: 0.5rem; border-radius: 6px;';
    div.innerHTML = `
            <div style="display: flex; justify-content: flex-end; margin-bottom: 0.5rem;">
                <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="form-grid" style="grid-template-columns: 1fr 1fr 1fr; gap: 0.5rem;">
                <div class="form-group">
                    <input type="text" class="trailer-title" placeholder="Title">
                </div>
                <div class="form-group">
                    <input type="text" class="trailer-url" placeholder="YouTube URL / ID">
                </div>
                <div class="form-group">
                    <select class="trailer-type">
                        <option value="Trailer">Trailer</option>
                        <option value="Teaser">Teaser</option>
                        <option value="Official Trailer">Official Trailer</option>
                        <option value="Final Trailer">Final Trailer</option>
                        <option value="Opening">Opening</option>
                        <option value="Ending">Ending</option>
                        <option value="Clip">Clip</option>
                        <option value="Extra">Extra</option>
                    </select>
                </div>
            </div>
        `;
    container.appendChild(div);
}

// --- Gallery ---
function addGalleryItem() {
    const container = document.getElementById('galleryContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 1px solid var(--border-color); padding: 1rem; margin-bottom: 0.5rem; border-radius: 6px;';
    div.innerHTML = `
            <div style="display: flex; justify-content: flex-end; margin-bottom: 0.5rem;">
                <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="form-grid" style="grid-template-columns: 1fr; gap: 0.5rem;">
                <div class="form-group">
                    <input type="url" class="gallery-url" placeholder="Image URL (e.g. wallpaper or screenshot)">
                </div>
            </div>
        `;
    container.appendChild(div);
}

// --- Placeholder for old functions if needed, or simply let the rest of the file be deleted later ---
// (Duplicate functions removed to use new implementations defined above)

// ============================================
// LEGACY AUTOCOMPLETE REMOVED - NOW USING PORTAL-BASED GENERIC SYSTEM
// ============================================

// ============================================
// ALL LEGACY AUTOCOMPLETE SYSTEMS REMOVED
// ONLY USING PORTAL-BASED GENERIC SYSTEM (lines 2180-2303)
// ============================================




// Select Crew Member
function selectCrewMember(element, name, id) {
    const suggestionsDiv = element.parentElement;
    const nameInput = suggestionsDiv.previousElementSibling;
    const formGrid = nameInput.closest('.form-grid');

    // Fill crew name
    nameInput.value = name;

    // Fill avatar ID
    const avatarInput = formGrid.querySelector('.crew-avatar');
    if (avatarInput) {
        avatarInput.value = id;
    }

    // Hide suggestions
    suggestionsDiv.style.display = 'none';

    console.log('✅ Selected crew member:', name, 'ID:', id);
}

// Show Crew Role Suggestions
function showCrewRoleSuggestions(input) {
    const searchValue = input.value.trim().toLowerCase();
    const suggestionsDiv = input.nextElementSibling;

    if (!suggestionsDiv || !suggestionsDiv.classList.contains('crew-role-suggestions')) return;

    const roles = window.AUTOCOMPLETE_DATA ? window.AUTOCOMPLETE_DATA.crewRoles : [];
    const matches = roles.filter(role => role.toLowerCase().includes(searchValue));

    if (matches.length === 0) {
        suggestionsDiv.style.display = 'none';
        return;
    }

    suggestionsDiv.innerHTML = matches.map(role => `
        <div class="suggestion-item" onclick="selectSuggestion(this, '${role}', 'crew-role')" style="padding: 0.75rem; cursor: pointer; border-bottom: 1px solid var(--border-color); transition: background 0.2s;">
            ${role}
        </div>
    `).join('');

    addHoverEffect(suggestionsDiv);
    suggestionsDiv.style.display = 'block';
}

// Show Dubbing Studio Name Suggestions
function showDubbingNameSuggestions(input) {
    const searchValue = input.value.trim().toLowerCase();
    const suggestionsDiv = input.nextElementSibling;

    if (!suggestionsDiv || !suggestionsDiv.classList.contains('dubbing-name-suggestions')) return;

    if (searchValue.length < 1) {
        suggestionsDiv.style.display = 'none';
        return;
    }

    // Get unique studio names from all posts
    const studioNames = new Set();
    postsData.forEach(post => {
        if (post.dubbingStudios && Array.isArray(post.dubbingStudios)) {
            post.dubbingStudios.forEach(studio => {
                if (studio.name) {
                    studioNames.add(studio.name);
                }
            });
        }
    });

    // Filter matches
    const matches = Array.from(studioNames).filter(name =>
        name.toLowerCase().includes(searchValue)
    );

    if (matches.length === 0) {
        suggestionsDiv.style.display = 'none';
        return;
    }

    suggestionsDiv.innerHTML = matches.slice(0, 10).map(name => `
        <div class="suggestion-item" onclick="selectSuggestion(this, '${name.replace(/'/g, "\\'")}', 'dubbing-name')" style="padding: 0.75rem; cursor: pointer; border-bottom: 1px solid var(--border-color); transition: background 0.2s;">
            ${name}
        </div>
    `).join('');

    addHoverEffect(suggestionsDiv);
    suggestionsDiv.style.display = 'block';
}

// Show Studio Role Suggestions
function showStudioRoleSuggestions(input) {
    const searchValue = input.value.trim().toLowerCase();
    const suggestionsDiv = input.nextElementSibling;

    if (!suggestionsDiv || !suggestionsDiv.classList.contains('studio-role-suggestions')) return;

    const roles = window.AUTOCOMPLETE_DATA ? window.AUTOCOMPLETE_DATA.studioRoles : [];
    const matches = roles.filter(role => role.toLowerCase().includes(searchValue));

    if (matches.length === 0) {
        suggestionsDiv.style.display = 'none';
        return;
    }

    suggestionsDiv.innerHTML = matches.map(role => `
        <div class="suggestion-item" onclick="selectSuggestion(this, '${role}', 'dubbing-role')" style="padding: 0.75rem; cursor: pointer; border-bottom: 1px solid var(--border-color); transition: background 0.2s;">
            ${role}
        </div>
    `).join('');

    addHoverEffect(suggestionsDiv);
    suggestionsDiv.style.display = 'block';
}

// Platform data cache (loaded from Firebase)
let platformsCache = {};

// Load platforms from Firebase for autocomplete
async function loadPlatformsForAutocomplete() {
    try {
        const snapshot = await db.collection('platforms').get();
        platformsCache = {};
        const platformNames = [];

        snapshot.forEach(doc => {
            const data = doc.data();
            platformsCache[data.name] = data.iconUrl;
            platformNames.push(data.name);
        });

        // Update autocomplete data
        if (window.AUTOCOMPLETE_DATA) {
            window.AUTOCOMPLETE_DATA.platforms = platformNames;
        }

        console.log('✅ Loaded', platformNames.length, 'platforms for autocomplete');
    } catch (error) {
        console.error('Error loading platforms for autocomplete:', error);
    }
}

// Load platforms when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Wait for Firebase to initialize
    setTimeout(() => {
        loadPlatformsForAutocomplete();
    }, 1000);
});

// Show Platform Name Suggestions (for Platforms section)
function showPlatformNameSuggestions(input) {
    const searchValue = input.value.trim().toLowerCase();
    const suggestionsDiv = input.nextElementSibling;

    if (!suggestionsDiv || !suggestionsDiv.classList.contains('platform-name-suggestions')) return;

    const platforms = window.AUTOCOMPLETE_DATA ? window.AUTOCOMPLETE_DATA.platforms : [];
    const matches = platforms.filter(platform => platform.toLowerCase().includes(searchValue));

    if (matches.length === 0) {
        suggestionsDiv.style.display = 'none';
        return;
    }

    suggestionsDiv.innerHTML = matches.map(platform => `
        <div class="suggestion-item" onclick="selectPlatformWithIcon(this, '${platform}')" style="padding: 0.75rem; cursor: pointer; border-bottom: 1px solid var(--border-color); transition: background 0.2s;">
            ${platform}
        </div>
    `).join('');

    addHoverEffect(suggestionsDiv);
    suggestionsDiv.style.display = 'block';
}

// Select Platform and auto-fill icon URL
function selectPlatformWithIcon(element, platformName) {
    const suggestionsDiv = element.parentElement;
    const nameInput = suggestionsDiv.previousElementSibling;
    const formGrid = nameInput.closest('.form-grid');

    // Fill platform name
    nameInput.value = platformName;

    // Auto-fill icon URL from Firebase cache
    const iconInput = formGrid.querySelector('.platform-icon');
    if (iconInput && platformsCache[platformName]) {
        iconInput.value = platformsCache[platformName];
        console.log('✅ Auto-filled icon URL for:', platformName, '→', platformsCache[platformName]);
    } else {
        console.log('⚠️ No icon URL found for:', platformName);
    }

    // Hide suggestions
    suggestionsDiv.style.display = 'none';

    console.log('✅ Selected platform:', platformName);
}

// Hide suggestions when clicking outside
document.addEventListener('click', function (e) {
    if (!e.target.classList.contains('autocomplete-input') && !e.target.closest('.autocomplete-suggestions')) {
        document.querySelectorAll('.autocomplete-suggestions, .actor-suggestions, .character-suggestions, .platform-suggestions, .season-name-suggestions, .season-platform-suggestions, .year-suggestions, .crew-name-suggestions, .crew-role-suggestions, .dubbing-name-suggestions, .studio-role-suggestions, .platform-name-suggestions').forEach(div => {
            div.style.display = 'none';
        });
    }
});

// Add Cast Member
function addCastMember_LEGACY() {
    castCounter++;
    const container = document.getElementById('castContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Cast Member ${castCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group" style="position: relative;">
                <label>Actor Name</label>
                <input type="text" class="cast-actorName" placeholder="Sai Sujith" oninput="showActorSuggestions(this)" onfocus="showActorSuggestions(this)" autocomplete="off">
                <div class="actor-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 200px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
            </div>
            <div class="form-group" style="position: relative;">
                <label>Character Name</label>
                <input type="text" class="cast-characterName" placeholder="Okarun" oninput="showCharacterSuggestions(this)" onfocus="showCharacterSuggestions(this)" autocomplete="off">
                <div class="character-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 200px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
            </div>
            <div class="form-group" style="position: relative;">
                <label>Platform</label>
                <input type="text" class="cast-platform" placeholder="Crunchyroll" oninput="showPlatformSuggestions(this)" onfocus="showPlatformSuggestions(this)" autocomplete="off">
                <div class="platform-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 200px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
            </div>
            <div class="form-group">
                <label>Actor Image ID</label>
                <input type="text" class="cast-actorImage" placeholder="1 or sai-sujith">
                <small style="color: var(--text-secondary); display: block; margin-top: 0.25rem;">
                    Enter Artist ID or Name from Voice Artists Management. If empty, will try to resolve from Actor Name.
                </small>
            </div>
            <div class="form-group full-width">
                <label>Character Image URL (with Box)</label>
                <input type="url" class="cast-characterImage" placeholder="https://...">
                <small style="color: var(--text-secondary); display: block; margin-top: 0.25rem;">
                    Image with border box (used when no logo is provided)
                </small>
            </div>
            <div class="form-group full-width">
                <label>Character Logo URL (Optional - Replaces Box Image)</label>
                <input type="url" class="cast-characterLogo" placeholder="https://...">
                <small style="color: var(--accent-yellow); display: block; margin-top: 0.25rem;">
                    💡 If logo is provided, box image will be hidden. Logo will be shown without borders.
                </small>
            </div>
            <div class="form-group full-width">
                <label>Season Details (Season, Platform, Year)</label>
                <div class="cast-season-details-container" style="display: flex; flex-direction: column; gap: 0.5rem;">
                    <div class="season-detail-row" style="display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.5rem; align-items: center; position: relative;">
                        <div style="position: relative;">
                            <input type="text" class="cast-season-name" placeholder="Season 1" oninput="showSeasonNameSuggestions(this)" onfocus="showSeasonNameSuggestions(this)" autocomplete="off">
                            <div class="season-name-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 150px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
                        </div>
                        <div style="position: relative;">
                            <input type="text" class="cast-season-platform" placeholder="Crunchyroll" oninput="showSeasonPlatformSuggestions(this)" onfocus="showSeasonPlatformSuggestions(this)" autocomplete="off">
                            <div class="season-platform-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 150px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
                        </div>
                        <div style="position: relative;">
                            <input type="text" class="cast-season-year" placeholder="2024 - 2025" oninput="showYearSuggestions(this)" onfocus="showYearSuggestions(this)" autocomplete="off">
                            <div class="year-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 150px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
                        </div>
                        <button type="button" class="btn-success" onclick="addCastSeasonDetail(this)" style="padding: 0.5rem 1rem;">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="form-group full-width">
                <label>Description</label>
                <input type="text" class="cast-description" placeholder="Additional details">
            </div>
        </div>
    `;
    container.appendChild(div);
}

// Add Season Detail to Cast Member (Season + Platform + Year)
function addCastSeasonDetail(button) {
    const container = button.closest('.cast-season-details-container');
    const newRow = document.createElement('div');
    newRow.className = 'season-detail-row';
    newRow.style.cssText = 'display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.5rem; align-items: center; position: relative;';
    newRow.innerHTML = `
        <div style="position: relative;">
            <input type="text" class="cast-season-name" placeholder="Season 2" oninput="showSeasonNameSuggestions(this)" onfocus="showSeasonNameSuggestions(this)" autocomplete="off">
            <div class="season-name-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 150px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
        </div>
        <div style="position: relative;">
            <input type="text" class="cast-season-platform" placeholder="Netflix" oninput="showSeasonPlatformSuggestions(this)" onfocus="showSeasonPlatformSuggestions(this)" autocomplete="off">
            <div class="season-platform-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 150px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
        </div>
        <div style="position: relative;">
            <input type="text" class="cast-season-year" placeholder="2025 - 2026" oninput="showYearSuggestions(this)" onfocus="showYearSuggestions(this)" autocomplete="off">
            <div class="year-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 150px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
        </div>
        <button type="button" class="btn-danger" onclick="this.parentElement.remove()" style="padding: 0.5rem 1rem;">
            <i class="fas fa-minus"></i>
        </button>
    `;
    container.appendChild(newRow);
}

// Add Season Detail to Crew Member (Season + Platform + Year)
function addCrewSeasonDetail(button) {
    const container = button.closest('.crew-season-details-container');
    const newRow = document.createElement('div');
    newRow.className = 'season-detail-row';
    newRow.style.cssText = 'display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.5rem; align-items: center; position: relative;';
    newRow.innerHTML = `
        <div style="position: relative;">
            <input type="text" class="crew-season-name" placeholder="Season 2" oninput="showSeasonNameSuggestions(this)" onfocus="showSeasonNameSuggestions(this)" autocomplete="off">
            <div class="season-name-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 150px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
        </div>
        <div style="position: relative;">
            <input type="text" class="crew-season-platform" placeholder="Netflix" oninput="showSeasonPlatformSuggestions(this)" onfocus="showSeasonPlatformSuggestions(this)" autocomplete="off">
            <div class="season-platform-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 150px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
        </div>
        <div style="position: relative;">
            <input type="text" class="crew-season-year" placeholder="2025 - 2026" oninput="showYearSuggestions(this)" onfocus="showYearSuggestions(this)" autocomplete="off">
            <div class="year-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 150px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
        </div>
        <button type="button" class="btn-danger" onclick="this.parentElement.remove()" style="padding: 0.5rem 1rem;">
            <i class="fas fa-minus"></i>
        </button>
    `;
    container.appendChild(newRow);
}

// Add Crew Member
function addCrewMember_LEGACY() {
    crewCounter++;
    const container = document.getElementById('crewContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Crew Member ${crewCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group" style="position: relative;">
                <label>Name</label>
                <input type="text" class="crew-name" placeholder="Govardhiniprakash" oninput="showCrewNameSuggestions(this)" onfocus="showCrewNameSuggestions(this)" autocomplete="off">
                <div class="crew-name-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 200px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
            </div>
            <div class="form-group" style="position: relative;">
                <label>Role</label>
                <input type="text" class="crew-role" placeholder="Script Writer" oninput="showCrewRoleSuggestions(this)" onfocus="showCrewRoleSuggestions(this)" autocomplete="off">
                <div class="crew-role-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 200px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
            </div>
            <div class="form-group" style="position: relative;">
                <label>Platform</label>
                <input type="text" class="crew-platform" placeholder="Crunchyroll" oninput="showPlatformSuggestions(this)" onfocus="showPlatformSuggestions(this)" autocomplete="off">
                <div class="platform-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 200px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
            </div>
            <div class="form-group">
                <label>Avatar ID</label>
                <input type="text" class="crew-avatar" placeholder="2">
                <small style="color: var(--text-secondary); display: block; margin-top: 0.25rem;">
                    Auto-filled from Name selection
                </small>
            </div>
            <div class="form-group full-width">
                <label>Project Image URL (with Box)</label>
                <input type="url" class="crew-projectImage" placeholder="https://...">
                <small style="color: var(--text-secondary); display: block; margin-top: 0.25rem;">
                    Image with border box (used when no logo is provided)
                </small>
            </div>
            <div class="form-group full-width">
                <label>Project Logo URL (Optional - Replaces Box Image)</label>
                <input type="url" class="crew-projectLogo" placeholder="https://...">
                <small style="color: var(--accent-yellow); display: block; margin-top: 0.25rem;">
                    💡 If logo is provided, box image will be hidden. Logo will be shown without borders.
                </small>
            </div>
            <div class="form-group full-width">
                <label>Season Details (Season, Platform, Year)</label>
                <div class="crew-season-details-container" style="display: flex; flex-direction: column; gap: 0.5rem;">
                    <div class="season-detail-row" style="display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.5rem; align-items: center; position: relative;">
                        <div style="position: relative;">
                            <input type="text" class="crew-season-name" placeholder="Season 1" oninput="showSeasonNameSuggestions(this)" onfocus="showSeasonNameSuggestions(this)" autocomplete="off">
                            <div class="season-name-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 150px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
                        </div>
                        <div style="position: relative;">
                            <input type="text" class="crew-season-platform" placeholder="Crunchyroll" oninput="showSeasonPlatformSuggestions(this)" onfocus="showSeasonPlatformSuggestions(this)" autocomplete="off">
                            <div class="season-platform-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 150px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
                        </div>
                        <div style="position: relative;">
                            <input type="text" class="crew-season-year" placeholder="2024 - 2025" oninput="showYearSuggestions(this)" onfocus="showYearSuggestions(this)" autocomplete="off">
                            <div class="year-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 150px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
                        </div>
                        <button type="button" class="btn-success" onclick="addCrewSeasonDetail(this)" style="padding: 0.5rem 1rem;">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="form-group full-width">
                <label>Description</label>
                <textarea class="crew-description" rows="2" placeholder="Additional details"></textarea>
            </div>
        </div>
    `;
    container.appendChild(div);
}

// Add Dubbing Studio
let dubbingCounter = 0;

function addDubbingStudio() {
    dubbingCounter++;
    const container = document.getElementById('dubbingContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Dubbing Studio ${dubbingCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group" style="position: relative;">
                <label>Name</label>
                <input type="text" class="dubbing-name" placeholder="Telugu Dubbing Studio" oninput="showDubbingNameSuggestions(this)" onfocus="showDubbingNameSuggestions(this)" autocomplete="off">
                <div class="dubbing-name-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 200px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
            </div>
            <div class="form-group" style="position: relative;">
                <label>Role</label>
                <input type="text" class="dubbing-role" placeholder="Telugu Dubbing" oninput="showStudioRoleSuggestions(this)" onfocus="showStudioRoleSuggestions(this)" autocomplete="off">
                <div class="studio-role-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 200px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
            </div>
            <div class="form-group" style="position: relative;">
                <label>Platform</label>
                <input type="text" class="dubbing-platform" placeholder="Crunchyroll" oninput="showPlatformSuggestions(this)" onfocus="showPlatformSuggestions(this)" autocomplete="off">
                <div class="platform-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 200px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
            </div>
            <div class="form-group">
                <label>Location</label>
                <input type="text" class="dubbing-location" placeholder="Hyderabad">
            </div>
            <div class="form-group">
                <label>Avatar URL</label>
                <input type="url" class="dubbing-avatar" placeholder="https://...">
            </div>
            <div class="form-group full-width">
                <label>Project Image URL (with Box)</label>
                <input type="url" class="dubbing-projectImage" placeholder="https://...">
                <small style="color: var(--text-secondary); display: block; margin-top: 0.25rem;">
                    Image with border box (used when no logo is provided)
                </small>
            </div>
            <div class="form-group full-width">
                <label>Project Logo URL (Optional - Replaces Box Image)</label>
                <input type="url" class="dubbing-projectLogo" placeholder="https://...">
                <small style="color: var(--accent-yellow); display: block; margin-top: 0.25rem;">
                    💡 If logo is provided, box image will be hidden. Logo will be shown without borders.
                </small>
            </div>
            <div class="form-group full-width">
                <label>Seasons</label>
                <input type="text" class="dubbing-seasons" placeholder="Season 1 & 2">
            </div>
            <div class="form-group full-width">
                <label>Description</label>
                <textarea class="dubbing-description" rows="2" placeholder="Professional Telugu dubbing studio"></textarea>
            </div>
        </div>
    `;
    container.appendChild(div);
}

// Add Review Video
let reviewVideoCounter = 0;

function addReviewVideo() {
    reviewVideoCounter++;
    const container = document.getElementById('reviewVideosContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Review Video ${reviewVideoCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>Title</label>
                <input type="text" class="reviewVideo-title" placeholder="Full Review">
            </div>
            <div class="form-group">
                <label>Description</label>
                <input type="text" class="reviewVideo-description" placeholder="Complete series review">
                <button type="button" class="btn-secondary" onclick="generateReviewVideoDescPrompt(this)" style="background: var(--accent-yellow); color: #000; border-color: var(--accent-yellow); margin-top: 0.5rem; padding: 0.5rem 0.75rem; font-size: 0.85rem;">
                    <i class="fas fa-robot"></i> AI Prompt
                </button>
            </div>
            <div class="form-group full-width">
                <label>YouTube Video ID</label>
                <input type="text" class="reviewVideo-videoId" placeholder="dQw4w9WgXcQ">
                <small style="color: var(--text-secondary); display: block; margin-top: 0.25rem;">
                    Enter only the video ID from YouTube URL (e.g., dQw4w9WgXcQ)
                </small>
            </div>
        </div>
    `;
    container.appendChild(div);
}

// Add Season
function addSeasonItem_LEGACY() {
    seasonCounter++;
    const container = document.getElementById('seasonsContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Season ${seasonCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove(); updateStatistics();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>Season Number</label>
                <input type="number" class="season-seasonNumber" placeholder="1">
            </div>
            <div class="form-group">
                <label>Type</label>
                <input type="text" class="season-type" placeholder="Season 1">
            </div>
            <div class="form-group">
                <label>Studio</label>
                <input type="text" class="season-studio" placeholder="Science SARU">
            </div>
            <div class="form-group">
                <label>Episodes</label>
                <input type="text" class="season-episodes" placeholder="12">
            </div>
            <div class="form-group">
                <label>Duration</label>
                <input type="text" class="season-duration" placeholder="24 Min">
            </div>
            <div class="form-group">
                <label>Release Date</label>
                <input type="text" class="season-releaseDate" placeholder="Released on Oct 25, 2024">
            </div>
            <div class="form-group">
                <label>Status</label>
                <input type="text" class="season-status" placeholder="Completed">
            </div>
            <div class="form-group full-width">
                <label>Synopsis</label>
                <textarea class="season-synopsis" rows="3" placeholder="Season synopsis..."></textarea>
                <button type="button" class="btn-secondary season-ai-prompt-btn" onclick="generateSeasonSynopsisPrompt(this)" style="background: var(--accent-yellow); color: #000; border-color: var(--accent-yellow); margin-top: 0.5rem;">
                    <i class="fas fa-robot"></i> Generate AI Prompt
                </button>
            </div>
            <div class="form-group">
                <label>Spoiler Alert</label>
                <select class="season-spoilerAlert">
                    <option value="visible">Visible</option>
                    <option value="hidden">Hidden</option>
                </select>
            </div>
        </div>
        
        <!-- Telugu Details Toggle -->
        <div style="margin-top: 1rem; padding: 1rem; background: var(--bg-tertiary); border: 2px solid var(--primary-blue);">
            <button type="button" class="btn-secondary" onclick="this.nextElementSibling.style.display = this.nextElementSibling.style.display === 'none' ? 'grid' : 'none'; this.innerHTML = this.nextElementSibling.style.display === 'none' ? '<i class=\\'fas fa-chevron-down\\'></i> Show Telugu Details' : '<i class=\\'fas fa-chevron-up\\'></i> Hide Telugu Details';" style="width: 100%; margin-bottom: 0.5rem;">
                <i class="fas fa-chevron-down"></i> Show Telugu Details
            </button>
            <div class="form-grid" style="display: none;">
                <div class="form-group">
                    <label>Studio (Telugu)</label>
                    <input type="text" class="season-telugu-studio" list="telugu-studios-list-${seasonCounter}" placeholder="స్టూడియో పేరు">
                    <datalist id="telugu-studios-list-${seasonCounter}">
                        ${(window.AUTOCOMPLETE_DATA?.teluguStudios || []).map(s => `<option value="${s}">`).join('')}
                    </datalist>
                </div>
                <div class="form-group">
                    <label>Format</label>
                    <input type="text" class="season-telugu-format" list="telugu-formats-list-${seasonCounter}" placeholder="సీజన్ 01">
                    <datalist id="telugu-formats-list-${seasonCounter}">
                        ${(window.AUTOCOMPLETE_DATA?.teluguFormats || []).map(f => `<option value="${f}">`).join('')}
                    </datalist>
                </div>
                <div class="form-group">
                    <label>Premiere Date</label>
                    <input type="text" class="season-telugu-premiereDate" list="telugu-premiere-list-${seasonCounter}" placeholder="2024న విడుదలైంది">
                    <datalist id="telugu-premiere-list-${seasonCounter}">
                        ${(window.AUTOCOMPLETE_DATA?.teluguPremiereDates || []).map(d => `<option value="${d}">`).join('')}
                    </datalist>
                </div>
                <div class="form-group">
                    <label>Status</label>
                    <input type="text" class="season-telugu-status" list="telugu-status-list-${seasonCounter}" placeholder="పూర్తయింది">
                    <datalist id="telugu-status-list-${seasonCounter}">
                        ${(window.AUTOCOMPLETE_DATA?.teluguStatus || []).map(s => `<option value="${s}">`).join('')}
                    </datalist>
                </div>
                <div class="form-group">
                    <label>Language</label>
                    <input type="text" class="season-telugu-language" list="telugu-language-list-${seasonCounter}" placeholder="తెలుగు డబ్">
                    <datalist id="telugu-language-list-${seasonCounter}">
                        ${(window.AUTOCOMPLETE_DATA?.teluguLanguage || []).map(l => `<option value="${l}">`).join('')}
                    </datalist>
                </div>
            </div>
        </div>
    `;
    container.appendChild(div);
    updateStatistics();

    // Re-setup autocomplete for new season fields
    setTimeout(setupMainSeasonAutocomplete, 100);
}

// Add Platform
function addPlatformItem_LEGACY() {
    platformCounter++;
    const container = document.getElementById('platformsContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Platform ${platformCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove(); updateStatistics();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group" style="position: relative;">
                <label>Name</label>
                <input type="text" class="platform-name" placeholder="Crunchyroll" oninput="showPlatformNameSuggestions(this)" onfocus="showPlatformNameSuggestions(this)" autocomplete="off">
                <div class="platform-name-suggestions" style="display: none; position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-secondary); border: 2px solid var(--primary-blue); border-radius: 4px; max-height: 200px; overflow-y: auto; z-index: 1000; margin-top: 0.25rem;"></div>
            </div>
            <div class="form-group">
                <label>Status</label>
                <select class="platform-status">
                    <option value="">Select</option>
                    <option value="Available">Available</option>
                    <option value="Coming Soon">Coming Soon</option>
                    <option value="Streaming">Streaming</option>
                    <option value="Completed">Completed</option>
                    <option value="Upcoming">Upcoming</option>
                </select>
            </div>
            <div class="form-group full-width">
                <label>URL</label>
                <input type="url" class="platform-url" placeholder="https://...">
            </div>
            <div class="form-group full-width">
                <label>Icon URL</label>
                <input type="url" class="platform-icon" placeholder="https://...">
            </div>
        </div>
    `;
    container.appendChild(div);
    updateStatistics();
}

// Add Trailer
let trailerCounter_LEGACY = 0;

function addTrailerItem_LEGACY() {
    trailerCounter_LEGACY++;
    const container = document.getElementById('trailersContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Trailer ${trailerCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>Title</label>
                <input type="text" class="trailer-title" placeholder="Season 1 Official Trailer">
            </div>
            <div class="form-group">
                <label>Description</label>
                <input type="text" class="trailer-description" placeholder="Telugu">
            </div>
            <div class="form-group full-width">
                <label>YouTube Video ID</label>
                <input type="text" class="trailer-videoId" placeholder="dQw4w9WgXcQ">
                <small style="color: var(--text-secondary); display: block; margin-top: 0.25rem;">
                    Thumbnail will be automatically fetched from YouTube
                </small>
            </div>
        </div>
    `;
    container.appendChild(div);
}

// Collect all form data including dynamic fields
function collectPostData_LEGACY() {
    const data = {
        id: parseInt(document.getElementById('postId').value),
        title: document.getElementById('postTitle').value,
        year: document.getElementById('postYear').value,
        rating: document.getElementById('postRating').value,
        ageRating: document.getElementById('postAgeRating').value,
        duration: document.getElementById('postDuration').value,
        genres: document.getElementById('postGenres').value,
        synopsis: document.getElementById('postSynopsis') ? document.getElementById('postSynopsis').value : '',
        format: document.getElementById('postFormat').value,
        language: document.getElementById('postLanguage').value,
        poster: document.getElementById('postPoster').value,
        backdrop: document.getElementById('postBackdrop').value,
        bgr: document.getElementById('postBgr').value,
        logo: document.getElementById('postLogo').value,
        mrp: document.getElementById('postMrp').value,
        crunchyroll: document.getElementById('postCrunchyroll').value,
        tickerItems: [],
        cast: [],
        crew: [],
        seasons: [],
        platforms: []
    };

    // Collect ticker items
    document.querySelectorAll('#tickerContainer .dynamic-item').forEach(item => {
        data.tickerItems.push({
            text: item.querySelector('.ticker-text').value,
            link: item.querySelector('.ticker-link').value
        });
    });

    // Collect cast
    document.querySelectorAll('#castContainer .dynamic-item').forEach(item => {
        // Collect season details array
        const seasonDetails = [];
        item.querySelectorAll('.season-detail-row').forEach(row => {
            const seasonName = row.querySelector('.cast-season-name').value.trim();
            const platform = row.querySelector('.cast-season-platform').value.trim();
            const year = row.querySelector('.cast-season-year').value.trim();

            if (seasonName || platform || year) {
                seasonDetails.push({
                    season: seasonName,
                    platform: platform,
                    year: year
                });
            }
        });

        data.cast.push({
            actorName: item.querySelector('.cast-actorName').value,
            characterName: item.querySelector('.cast-characterName').value,
            platform: item.querySelector('.cast-platform').value,
            actorImage: item.querySelector('.cast-actorImage').value,
            characterImage: item.querySelector('.cast-characterImage').value,
            characterLogo: item.querySelector('.cast-characterLogo').value,
            seasonDetails: seasonDetails,
            description: item.querySelector('.cast-description').value
        });
    });

    // Collect crew
    document.querySelectorAll('#crewContainer .dynamic-item').forEach(item => {
        // Collect season details array
        const seasonDetails = [];
        item.querySelectorAll('.season-detail-row').forEach(row => {
            const seasonName = row.querySelector('.crew-season-name').value.trim();
            const platform = row.querySelector('.crew-season-platform').value.trim();
            const year = row.querySelector('.crew-season-year').value.trim();

            if (seasonName || platform || year) {
                seasonDetails.push({
                    season: seasonName,
                    platform: platform,
                    year: year
                });
            }
        });

        data.crew.push({
            name: item.querySelector('.crew-name').value,
            role: item.querySelector('.crew-role').value,
            platform: item.querySelector('.crew-platform').value,
            avatar: item.querySelector('.crew-avatar').value,
            projectImage: item.querySelector('.crew-projectImage').value,
            projectLogo: item.querySelector('.crew-projectLogo').value,
            seasonDetails: seasonDetails,
            description: item.querySelector('.crew-description').value
        });
    });

    // Collect dubbing studios
    data.dubbingStudios = [];
    document.querySelectorAll('#dubbingContainer .dynamic-item').forEach(item => {
        data.dubbingStudios.push({
            name: item.querySelector('.dubbing-name').value,
            role: item.querySelector('.dubbing-role').value,
            platform: item.querySelector('.dubbing-platform').value,
            location: item.querySelector('.dubbing-location').value,
            avatar: item.querySelector('.dubbing-avatar').value,
            projectImage: item.querySelector('.dubbing-projectImage').value,
            projectLogo: item.querySelector('.dubbing-projectLogo').value,
            seasons: item.querySelector('.dubbing-seasons').value,
            description: item.querySelector('.dubbing-description').value
        });
    });

    // Collect review videos
    data.reviewVideos = [];
    document.querySelectorAll('#reviewVideosContainer .dynamic-item').forEach(item => {
        data.reviewVideos.push({
            title: item.querySelector('.reviewVideo-title').value,
            description: item.querySelector('.reviewVideo-description').value,
            videoId: item.querySelector('.reviewVideo-videoId').value
        });
    });

    // Collect seasons
    document.querySelectorAll('#seasonsContainer .dynamic-item').forEach(item => {
        const season = {
            seasonNumber: parseInt(item.querySelector('.season-seasonNumber').value),
            type: item.querySelector('.season-type').value,
            studio: item.querySelector('.season-studio').value,
            episodes: item.querySelector('.season-episodes').value,
            duration: item.querySelector('.season-duration').value,
            releaseDate: item.querySelector('.season-releaseDate').value,
            status: item.querySelector('.season-status').value,
            synopsis: item.querySelector('.season-synopsis').value,
            spoilerAlert: item.querySelector('.season-spoilerAlert').value
        };

        // Add Telugu details if any field is filled
        const teluguStudio = item.querySelector('.season-telugu-studio').value;
        const teluguFormat = item.querySelector('.season-telugu-format').value;
        const teluguPremiereDate = item.querySelector('.season-telugu-premiereDate').value;
        const teluguStatus = item.querySelector('.season-telugu-status').value;
        const teluguLanguage = item.querySelector('.season-telugu-language').value;

        if (teluguStudio || teluguFormat || teluguPremiereDate || teluguStatus || teluguLanguage) {
            season.telugu = {};
            if (teluguStudio) season.telugu.studio = teluguStudio;
            if (teluguFormat) season.telugu.format = teluguFormat;
            if (teluguPremiereDate) season.telugu.premiereDate = teluguPremiereDate;
            if (teluguStatus) season.telugu.status = teluguStatus;
            if (teluguLanguage) season.telugu.language = teluguLanguage;
        }

        data.seasons.push(season);
    });

    // Collect platforms
    document.querySelectorAll('#platformsContainer .dynamic-item').forEach(item => {
        data.platforms.push({
            name: item.querySelector('.platform-name').value,
            status: item.querySelector('.platform-status').value,
            url: item.querySelector('.platform-url').value,
            icon: item.querySelector('.platform-icon').value
        });
    });

    // Collect trailers
    data.trailers = [];
    document.querySelectorAll('#trailersContainer .dynamic-item').forEach(item => {
        data.trailers.push({
            title: item.querySelector('.trailer-title').value,
            description: item.querySelector('.trailer-description').value,
            videoId: item.querySelector('.trailer-videoId').value
        });
    });

    return data;
}


// ============================================
// RATINGS CALCULATOR
// ============================================

let malSeasonCount = 1;

// Add MAL Season
function addMalSeason() {
    malSeasonCount++;
    const container = document.getElementById('malRatingsContainer');
    const div = document.createElement('div');
    div.className = 'form-group';
    div.innerHTML = `
        <label>Season ${malSeasonCount} Rating</label>
        <input type="number" class="mal-rating-input" step="0.01" min="0" max="10" placeholder="8.5" oninput="autoCalculateRating()">
    `;
    container.appendChild(div);
}

// Auto Calculate Rating
function autoCalculateRating() {
    // Get all MAL ratings
    const malInputs = document.querySelectorAll('.mal-rating-input');
    const malRatings = [];

    malInputs.forEach(input => {
        const value = parseFloat(input.value);
        if (!isNaN(value) && value >= 0 && value <= 10) {
            malRatings.push(value);
        }
    });

    // Get Crunchyroll rating
    const crunchyrollInput = document.getElementById('crunchyrollRating');
    const crunchyrollRating = parseFloat(crunchyrollInput ? crunchyrollInput.value : 0);

    // Check if we have any data
    if (malRatings.length === 0 && isNaN(crunchyrollRating)) {
        document.getElementById('ratingResult').style.display = 'none';
        return;
    }

    // Calculate MAL average
    let malAverage = 0;
    if (malRatings.length > 0) {
        malAverage = malRatings.reduce((a, b) => a + b, 0) / malRatings.length;
    }

    // Convert Crunchyroll to 10 scale
    const crunchyrollConverted = !isNaN(crunchyrollRating) && crunchyrollRating >= 0 && crunchyrollRating <= 5
        ? crunchyrollRating * 2
        : 0;

    // Calculate final rating
    let finalRating;
    if (malRatings.length > 0 && crunchyrollConverted > 0) {
        // Both available - average
        finalRating = (malAverage + crunchyrollConverted) / 2;
    } else if (malRatings.length > 0) {
        // Only MAL
        finalRating = malAverage;
    } else if (crunchyrollConverted > 0) {
        // Only Crunchyroll
        finalRating = crunchyrollConverted;
    } else {
        document.getElementById('ratingResult').style.display = 'none';
        return;
    }

    // Round to 1 decimal
    finalRating = Math.round(finalRating * 10) / 10;

    // Update display
    document.getElementById('calculatedRating').textContent = finalRating.toFixed(1);
    document.getElementById('ratingResult').style.display = 'block';

    // Update the rating field
    document.getElementById('postRating').value = finalRating.toFixed(1);

    // Update statistics rating display
    updateStatistics();
}


// ============================================
// AUTO ID GENERATOR
// ============================================

function autoGeneratePostId() {
    if (postsData.length === 0) {
        document.getElementById('postId').value = 1;
        document.getElementById('postIdSuggestion').textContent = '✓ ID 1 is available';
        document.getElementById('postIdSuggestion').style.color = 'var(--success-color)';
        return;
    }

    // Find the highest ID
    const maxId = Math.max(...postsData.map(p => p.id || 0));
    const nextId = maxId + 1;

    document.getElementById('postId').value = nextId;
    document.getElementById('postIdSuggestion').textContent = `✓ Next available ID: ${nextId}`;
    document.getElementById('postIdSuggestion').style.color = 'var(--success-color)';
}

// Check if ID is available when typing
function checkPostIdAvailability() {
    const idInput = document.getElementById('postId');
    const suggestion = document.getElementById('postIdSuggestion');
    const currentId = parseInt(idInput.value);

    if (!currentId) {
        suggestion.textContent = '';
        return;
    }

    // Check if ID exists
    const exists = postsData.some(p => p.id === currentId && p.docId !== currentEditingId);

    if (exists) {
        suggestion.textContent = `⚠️ ID ${currentId} already exists!`;
        suggestion.style.color = 'var(--error-color)';
    } else {
        suggestion.textContent = `✓ ID ${currentId} is available`;
        suggestion.style.color = 'var(--success-color)';
    }
}

// Add event listener to Post ID input
document.addEventListener('DOMContentLoaded', () => {
    const postIdInput = document.getElementById('postId');
    if (postIdInput) {
        postIdInput.addEventListener('input', checkPostIdAvailability);
    }
});


// ============================================
// CRUNCHYROLL HTML EXTRACTOR
// ============================================

function extractCrunchyrollImages() {
    const htmlInput = document.getElementById('crunchyrollHtml');
    const html = htmlInput.value;

    if (!html || html.trim() === '') {
        alert('Please paste Crunchyroll HTML code first!');
        return;
    }

    try {
        // Extract backdrop_wide (for desktop/large screens)
        const backdropWideMatch = html.match(/https:\/\/[^"\s]+backdrop_wide[^"\s]*/);
        if (backdropWideMatch) {
            const backdropUrl = backdropWideMatch[0];
            document.getElementById('postBackdrop').value = backdropUrl;
            console.log('✓ Backdrop (wide) extracted:', backdropUrl);
        }

        // Extract backdrop_tall (for mobile)
        const backdropTallMatch = html.match(/https:\/\/[^"\s]+backdrop_tall[^"\s]*/);
        if (backdropTallMatch) {
            const bgrUrl = backdropTallMatch[0];
            document.getElementById('postBgr').value = bgrUrl;
            console.log('✓ Background (tall) extracted:', bgrUrl);
        }

        // Check if anything was extracted
        if (backdropWideMatch || backdropTallMatch) {
            alert('✓ Images extracted successfully!\n\n' +
                (backdropWideMatch ? '✓ Backdrop (wide) - Desktop\n' : '') +
                (backdropTallMatch ? '✓ Background (tall) - Mobile' : ''));
        } else {
            alert('⚠️ No Crunchyroll images found in HTML.\n\nMake sure the HTML contains backdrop_wide or backdrop_tall URLs.');
        }

    } catch (error) {
        console.error('Error extracting images:', error);
        alert('Error extracting images. Please check the HTML format.');
    }
}


// ============================================
// TICKER ITEMS
// ============================================

let tickerCounter = 0;

function addTickerItem() {
    tickerCounter++;
    const container = document.getElementById('tickerContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Ticker ${tickerCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group full-width">
                <label>Ticker Text</label>
                <input type="text" class="ticker-text" placeholder="Post Page Images Taken from Crunchyroll">
            </div>
            <div class="form-group full-width">
                <label>Link URL</label>
                <input type="url" class="ticker-link" placeholder="https://www.crunchyroll.com/discover">
            </div>
        </div>
    `;
    container.appendChild(div);
}

// ============================================
// AUTO ID GENERATOR FOR POSTS
// ============================================

function autoGeneratePostId() {
    if (postsData.length === 0) {
        document.getElementById('postId').value = 1;
        updatePostIdSuggestion(1, true);
        return;
    }

    const maxId = Math.max(...postsData.map(p => p.id || 0));
    const nextId = maxId + 1;

    document.getElementById('postId').value = nextId;
    updatePostIdSuggestion(nextId, true);
}

function updatePostIdSuggestion(id, isAvailable) {
    const suggestion = document.getElementById('postIdSuggestion');
    if (!suggestion) return;

    if (isAvailable) {
        suggestion.textContent = `✓ ID ${id} is available`;
        suggestion.style.color = '#10b981';
    } else {
        suggestion.textContent = `⚠️ ID ${id} already exists!`;
        suggestion.style.color = '#ef4444';
    }
}

// ============================================
// CRUNCHYROLL HTML EXTRACTOR
// ============================================

function extractCrunchyrollImages() {
    const htmlInput = document.getElementById('crunchyrollHtml');
    const html = htmlInput.value;

    if (!html || html.trim() === '') {
        alert('Please paste Crunchyroll HTML code first!');
        return;
    }

    try {
        // Extract backdrop_wide (for desktop/large screens)
        const backdropWideMatch = html.match(/https:\/\/[^"\s]+backdrop_wide[^"\s]*/);
        if (backdropWideMatch) {
            const backdropUrl = backdropWideMatch[0];
            document.getElementById('postBackdrop').value = backdropUrl;
        }

        // Extract backdrop_tall (for mobile)
        const backdropTallMatch = html.match(/https:\/\/[^"\s]+backdrop_tall[^"\s]*/);
        if (backdropTallMatch) {
            const bgrUrl = backdropTallMatch[0];
            document.getElementById('postBgr').value = bgrUrl;
        }

        if (backdropWideMatch || backdropTallMatch) {
            alert('✓ Images extracted!\n\n' +
                (backdropWideMatch ? '✓ Backdrop (Desktop)\n' : '') +
                (backdropTallMatch ? '✓ Background (Mobile)' : ''));
        } else {
            alert('⚠️ No images found. Check HTML format.');
        }

    } catch (error) {
        alert('Error extracting images.');
    }
}

// ============================================
// UPDATE STATISTICS (PLACEHOLDER)
// ============================================

function updateStatistics() {
    // This function is called when form items are added/removed
    // Currently just a placeholder - can be extended to show live counts
    console.log('Statistics updated');
}


// ============================================
// LIVE PREVIEW & CODE VIEW FUNCTIONALITY
// ============================================

let previewEnabled = false;
let codeViewEnabled = false;

function toggleLivePreview() {
    previewEnabled = !previewEnabled;
    const previewColumn = document.getElementById('previewColumn');
    const formPreviewContainer = document.getElementById('formPreviewContainer');
    const toggleBtn = document.getElementById('previewToggleBtn');

    if (previewEnabled) {
        // Show preview in side-by-side layout
        formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        previewColumn.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-eye-slash"></i> Hide Preview';

        // Initial preview update
        updateLivePreview();

        // Add event listeners for real-time updates
        addPreviewListeners();
    } else {
        // Hide preview
        formPreviewContainer.style.gridTemplateColumns = '1fr';
        previewColumn.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-eye"></i> Show Live Preview';

        // Remove event listeners
        removePreviewListeners();
    }
}

function addPreviewListeners() {
    // Basic fields
    const fields = [
        'postTitle', 'postYear', 'postRating', 'postAgeRating',
        'postGenres', 'postSynopsis', 'postPoster'
    ];

    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', updateLivePreview);
            field.addEventListener('change', updateLivePreview);
        }
    });
}

function removePreviewListeners() {
    const fields = [
        'postTitle', 'postYear', 'postRating', 'postAgeRating',
        'postGenres', 'postSynopsis', 'postPoster'
    ];

    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.removeEventListener('input', updateLivePreview);
            field.removeEventListener('change', updateLivePreview);
        }
    });
}

function updateLivePreview() {
    // Get values from form
    const title = document.getElementById('postTitle').value || 'Title Preview';
    const year = document.getElementById('postYear').value || '2025';
    const rating = document.getElementById('postRating').value || '0.0';
    const ageRating = document.getElementById('postAgeRating').value || 'PG-13';
    const genres = document.getElementById('postGenres').value || 'Genres';
    const synopsis = document.getElementById('postSynopsis') ?
        document.getElementById('postSynopsis').value || 'Synopsis will appear here...' :
        'Synopsis will appear here...';
    const poster = document.getElementById('postPoster').value || 'https://via.placeholder.com/300x450?text=Poster';

    // Update preview elements
    document.getElementById('previewTitle').textContent = title;
    document.getElementById('previewYear').textContent = year;
    document.getElementById('previewRating').textContent = `⭐ ${rating}`;
    document.getElementById('previewAgeRating').textContent = ageRating;
    document.getElementById('previewGenres').textContent = genres;
    document.getElementById('previewSynopsis').textContent = synopsis;

    // Update poster image
    const previewPoster = document.getElementById('previewPoster');
    previewPoster.src = poster;
    previewPoster.onerror = function () {
        this.src = 'https://via.placeholder.com/300x450?text=Invalid+Image';
    };

    // Update code view if enabled
    if (codeViewEnabled) {
        updateCodeView();
    }
}

// ============================================
// CODE VIEW FUNCTIONALITY
// ============================================

function toggleCodeView() {
    codeViewEnabled = !codeViewEnabled;
    const codeColumn = document.getElementById('codeColumn');
    const formPreviewContainer = document.getElementById('formPreviewContainer');
    const toggleBtn = document.getElementById('codeToggleBtn');

    if (codeViewEnabled) {
        // Determine layout based on preview state
        if (previewEnabled) {
            // Both preview and code: 3 columns
            formPreviewContainer.style.gridTemplateColumns = '1fr 350px 350px';
        } else {
            // Only code: 2 columns
            formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        }

        codeColumn.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-code-slash"></i> Hide Code';

        // Initial code update
        updateCodeView();

        // Add event listeners for real-time updates
        addCodeListeners();
    } else {
        // Hide code view
        if (previewEnabled) {
            formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        } else {
            formPreviewContainer.style.gridTemplateColumns = '1fr';
        }

        codeColumn.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-code"></i> Show Code';

        // Remove event listeners
        removeCodeListeners();
    }
}

function addCodeListeners() {
    // Listen to all form fields
    const allInputs = document.querySelectorAll('#postForm input, #postForm textarea, #postForm select');
    allInputs.forEach(input => {
        input.addEventListener('input', updateCodeView);
        input.addEventListener('change', updateCodeView);
    });
}

function removeCodeListeners() {
    const allInputs = document.querySelectorAll('#postForm input, #postForm textarea, #postForm select');
    allInputs.forEach(input => {
        input.removeEventListener('input', updateCodeView);
        input.removeEventListener('change', updateCodeView);
    });
}

function updateCodeView() {
    try {
        // Collect current form data
        const postData = collectPostData();

        // Format as pretty JSON
        const jsonString = JSON.stringify(postData, null, 2);

        // Syntax highlight
        const highlighted = syntaxHighlightJSON(jsonString);

        // Update code view
        document.getElementById('codeContent').innerHTML = highlighted;
    } catch (error) {
        document.getElementById('codeContent').innerHTML = `<span style="color: #f48771;">// Error generating code: ${error.message}</span>`;
    }
}

function syntaxHighlightJSON(json) {
    // Simple syntax highlighting for JSON
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
        let cls = 'number';
        if (/^"/.test(match)) {
            if (/:$/.test(match)) {
                cls = 'key';
                return '<span style="color: #9cdcfe;">' + match + '</span>';
            } else {
                cls = 'string';
                return '<span style="color: #ce9178;">' + match + '</span>';
            }
        } else if (/true|false/.test(match)) {
            cls = 'boolean';
            return '<span style="color: #569cd6;">' + match + '</span>';
        } else if (/null/.test(match)) {
            cls = 'null';
            return '<span style="color: #569cd6;">' + match + '</span>';
        }
        return '<span style="color: #b5cea8;">' + match + '</span>';
    });
}

function copyCode() {
    try {
        // Get the JSON data
        const postData = collectPostData();
        const jsonString = JSON.stringify(postData, null, 2);

        // Copy to clipboard
        navigator.clipboard.writeText(jsonString).then(() => {
            // Show success message
            const copyBtn = event.target.closest('button');
            const originalHTML = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            copyBtn.style.background = 'var(--success-color)';

            setTimeout(() => {
                copyBtn.innerHTML = originalHTML;
                copyBtn.style.background = '';
            }, 2000);
        }).catch(err => {
            alert('Failed to copy code: ' + err.message);
        });
    } catch (error) {
        alert('Error copying code: ' + error.message);
    }
}


// ============================================
// APPLY CODE FUNCTIONALITY
// ============================================

function openApplyCodeModal() {
    const modal = document.getElementById('applyCodeModal');
    modal.style.display = 'flex';
    document.getElementById('applyCodeInput').value = '';
    document.getElementById('applyCodeError').style.display = 'none';
    document.getElementById('applyCodeSuccess').style.display = 'none';
}

function closeApplyCodeModal() {
    const modal = document.getElementById('applyCodeModal');
    modal.style.display = 'none';
}

function applyCode() {
    const codeInput = document.getElementById('applyCodeInput').value.trim();
    const errorDiv = document.getElementById('applyCodeError');
    const errorText = document.getElementById('applyCodeErrorText');
    const successDiv = document.getElementById('applyCodeSuccess');

    // Hide previous messages
    errorDiv.style.display = 'none';
    successDiv.style.display = 'none';

    if (!codeInput) {
        errorText.textContent = 'Please paste JSON code first!';
        errorDiv.style.display = 'block';
        return;
    }

    try {
        // Try to parse JSON with auto-correction
        let data;
        try {
            data = JSON.parse(codeInput);
        } catch (firstError) {
            console.log('First parse failed, trying auto-correction...');
            const correctedJSON = autoCorrectJSON(codeInput);
            try {
                data = JSON.parse(correctedJSON);
                console.log('✓ Auto-correction successful!');
            } catch (secondError) {
                throw new Error(`${firstError.message}. Auto-correction also failed: ${secondError.message}`);
            }
        }

        // Validate basic required fields
        if (!data.id || !data.title) {
            errorText.textContent = 'Invalid JSON: Missing required fields (id, title)';
            errorDiv.style.display = 'block';
            return;
        }

        // Clear existing form
        clearPostForm();

        // Fill basic information
        if (data.id) document.getElementById('postId').value = data.id;
        if (data.title) document.getElementById('postTitle').value = data.title;
        if (data.year) document.getElementById('postYear').value = data.year;
        if (data.rating) document.getElementById('postRating').value = data.rating;
        if (data.ageRating) document.getElementById('postAgeRating').value = data.ageRating;
        if (data.duration) document.getElementById('postDuration').value = data.duration;
        if (data.genres) document.getElementById('postGenres').value = data.genres;
        if (data.format) document.getElementById('postFormat').value = data.format;
        if (data.language) document.getElementById('postLanguage').value = data.language;

        // Fill synopsis
        const synopsisField = document.getElementById('postSynopsis');
        if (synopsisField && data.synopsis) {
            synopsisField.value = data.synopsis;
        }

        // Fill images
        if (data.poster) document.getElementById('postPoster').value = data.poster;
        if (data.backdrop) document.getElementById('postBackdrop').value = data.backdrop;
        if (data.bgr) document.getElementById('postBgr').value = data.bgr;
        if (data.logo) document.getElementById('postLogo').value = data.logo;

        // Fill visibility
        if (data.mrp) document.getElementById('postMrp').value = data.mrp;
        if (data.crunchyroll) document.getElementById('postCrunchyroll').value = data.crunchyroll;

        // Fill ticker items
        if (data.tickerItems && Array.isArray(data.tickerItems)) {
            data.tickerItems.forEach(ticker => {
                addTickerItem();
                const items = document.querySelectorAll('#tickerContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.ticker-text').value = ticker.text || '';
                lastItem.querySelector('.ticker-link').value = ticker.link || '';
            });
        }

        // Fill cast members
        if (data.cast && Array.isArray(data.cast)) {
            data.cast.forEach(castMember => {
                addCastMember();
                const items = document.querySelectorAll('#castContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.cast-actorName').value = castMember.actorName || '';
                lastItem.querySelector('.cast-characterName').value = castMember.characterName || '';
                lastItem.querySelector('.cast-platform').value = castMember.platform || '';
                lastItem.querySelector('.cast-actorImage').value = castMember.actorImage || '';
                lastItem.querySelector('.cast-characterImage').value = castMember.characterImage || '';
                lastItem.querySelector('.cast-seasons').value = castMember.seasons || '';
                lastItem.querySelector('.cast-description').value = castMember.description || '';
            });
        }

        // Fill crew members
        if (data.crew && Array.isArray(data.crew)) {
            data.crew.forEach(crewMember => {
                addCrewMember();
                const items = document.querySelectorAll('#crewContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.crew-name').value = crewMember.name || '';
                lastItem.querySelector('.crew-role').value = crewMember.role || '';
                lastItem.querySelector('.crew-platform').value = crewMember.platform || '';
                lastItem.querySelector('.crew-avatar').value = crewMember.avatar || '';
                lastItem.querySelector('.crew-projectImage').value = crewMember.projectImage || '';
                lastItem.querySelector('.crew-seasons').value = crewMember.seasons || '';
                lastItem.querySelector('.crew-description').value = crewMember.description || '';
            });
        }

        // Fill dubbing studios
        if (data.dubbingStudios && Array.isArray(data.dubbingStudios)) {
            data.dubbingStudios.forEach(studio => {
                addDubbingStudio();
                const items = document.querySelectorAll('#dubbingContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.dubbing-name').value = studio.name || '';
                lastItem.querySelector('.dubbing-role').value = studio.role || '';
                lastItem.querySelector('.dubbing-platform').value = studio.platform || '';
                lastItem.querySelector('.dubbing-location').value = studio.location || '';
                lastItem.querySelector('.dubbing-avatar').value = studio.avatar || '';
                lastItem.querySelector('.dubbing-projectImage').value = studio.projectImage || '';
                lastItem.querySelector('.dubbing-seasons').value = studio.seasons || '';
                lastItem.querySelector('.dubbing-description').value = studio.description || '';
            });
        }

        // Fill review videos
        if (data.reviewVideos && Array.isArray(data.reviewVideos)) {
            data.reviewVideos.forEach(video => {
                addReviewVideo();
                const items = document.querySelectorAll('#reviewVideosContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.reviewVideo-title').value = video.title || '';
                lastItem.querySelector('.reviewVideo-description').value = video.description || '';
                lastItem.querySelector('.reviewVideo-videoId').value = video.videoId || '';
            });
        }

        // Fill seasons
        if (data.seasons && Array.isArray(data.seasons)) {
            data.seasons.forEach(season => {
                addSeasonItem();
                const items = document.querySelectorAll('#seasonsContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.season-seasonNumber').value = season.seasonNumber || '';
                lastItem.querySelector('.season-type').value = season.type || '';
                lastItem.querySelector('.season-studio').value = season.studio || '';
                lastItem.querySelector('.season-episodes').value = season.episodes || '';
                lastItem.querySelector('.season-duration').value = season.duration || '';
                lastItem.querySelector('.season-releaseDate').value = season.releaseDate || '';
                lastItem.querySelector('.season-status').value = season.status || '';
                lastItem.querySelector('.season-synopsis').value = season.synopsis || '';
                lastItem.querySelector('.season-spoilerAlert').value = season.spoilerAlert || 'visible';

                // Fill Telugu details if available
                if (season.telugu) {
                    lastItem.querySelector('.season-telugu-studio').value = season.telugu.studio || '';
                    lastItem.querySelector('.season-telugu-format').value = season.telugu.format || '';
                    lastItem.querySelector('.season-telugu-premiereDate').value = season.telugu.premiereDate || '';
                    lastItem.querySelector('.season-telugu-status').value = season.telugu.status || '';
                    lastItem.querySelector('.season-telugu-language').value = season.telugu.language || '';
                }
            });
        }

        // Fill platforms
        if (data.platforms && Array.isArray(data.platforms)) {
            data.platforms.forEach(platform => {
                addPlatformItem();
                const items = document.querySelectorAll('#platformsContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.platform-name').value = platform.name || '';
                lastItem.querySelector('.platform-status').value = platform.status || '';
                lastItem.querySelector('.platform-url').value = platform.url || '';
                lastItem.querySelector('.platform-icon').value = platform.icon || '';
            });
        }

        // Fill trailers
        if (data.trailers && Array.isArray(data.trailers)) {
            data.trailers.forEach(trailer => {
                addTrailerItem();
                const items = document.querySelectorAll('#trailersContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.trailer-title').value = trailer.title || '';
                lastItem.querySelector('.trailer-description').value = trailer.description || '';
                lastItem.querySelector('.trailer-videoId').value = trailer.videoId || '';
            });
        }

        // Show success message
        successDiv.style.display = 'block';

        // Update statistics
        updateStatistics();

        // Update preview if enabled
        if (previewEnabled) {
            updateLivePreview();
        }

        // Update code view if enabled
        if (codeViewEnabled) {
            updateCodeView();
        }

        // Close modal after 2 seconds
        setTimeout(() => {
            closeApplyCodeModal();
        }, 2000);

        // Scroll to top of form
        document.getElementById('postForm').scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        errorText.textContent = `Invalid JSON: ${error.message}`;
        errorDiv.style.display = 'block';
        console.error('Apply code error:', error);
    }
}

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modal = document.getElementById('applyCodeModal');
        if (modal && modal.style.display === 'flex') {
            closeApplyCodeModal();
        }
    }
});


// ============================================
// ARTIST PREVIEW & CODE VIEW FUNCTIONALITY
// ============================================

let artistPreviewEnabled = false;
let artistCodeViewEnabled = false;

function toggleArtistPreview() {
    artistPreviewEnabled = !artistPreviewEnabled;
    const previewColumn = document.getElementById('artistPreviewColumn');
    const formPreviewContainer = document.getElementById('artistFormPreviewContainer');
    const toggleBtn = document.getElementById('artistPreviewToggleBtn');

    if (artistPreviewEnabled) {
        // Show preview in side-by-side layout
        formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        previewColumn.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-eye-slash"></i> Hide Preview';

        // Initial preview update
        updateArtistPreview();

        // Add event listeners for real-time updates
        addArtistPreviewListeners();
    } else {
        // Hide preview
        formPreviewContainer.style.gridTemplateColumns = '1fr';
        previewColumn.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-eye"></i> Show Preview';

        // Remove event listeners
        removeArtistPreviewListeners();
    }
}

function addArtistPreviewListeners() {
    const fields = [
        'artistId', 'artistName', 'artistKey', 'artistType',
        'artistInstagram', 'artistImage', 'artistDescription'
    ];

    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', updateArtistPreview);
            field.addEventListener('change', updateArtistPreview);
        }
    });
}

function removeArtistPreviewListeners() {
    const fields = [
        'artistId', 'artistName', 'artistKey', 'artistType',
        'artistInstagram', 'artistImage', 'artistDescription'
    ];

    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.removeEventListener('input', updateArtistPreview);
            field.removeEventListener('change', updateArtistPreview);
        }
    });
}

function updateArtistPreview() {
    // Get values from form
    const id = document.getElementById('artistId').value || '1';
    const name = document.getElementById('artistName').value || 'Artist Name';
    const key = document.getElementById('artistKey').value || 'artist-key';
    const type = document.getElementById('artistType').value || 'voice_actor';
    const instagram = document.getElementById('artistInstagram').value || '@instagram';
    const image = document.getElementById('artistImage').value || 'https://via.placeholder.com/150?text=Artist';
    const description = document.getElementById('artistDescription').value || 'Description will appear here...';

    // Update preview elements
    document.getElementById('artistPreviewName').textContent = name;
    document.getElementById('artistPreviewKey').textContent = key;
    document.getElementById('artistPreviewType').textContent = type.replace('_', ' ').toUpperCase();
    document.getElementById('artistPreviewId').textContent = `ID: ${id}`;
    document.getElementById('artistPreviewInstagram').textContent = instagram;
    document.getElementById('artistPreviewDescription').textContent = description;

    // Update image
    const previewImage = document.getElementById('artistPreviewImage');
    previewImage.src = image;
    previewImage.onerror = function () {
        this.src = 'https://via.placeholder.com/150?text=Invalid+Image';
    };

    // Update code view if enabled
    if (artistCodeViewEnabled) {
        updateArtistCodeView();
    }
}

// ============================================
// ARTIST CODE VIEW FUNCTIONALITY
// ============================================

function toggleArtistCodeView() {
    artistCodeViewEnabled = !artistCodeViewEnabled;
    const codeColumn = document.getElementById('artistCodeColumn');
    const formPreviewContainer = document.getElementById('artistFormPreviewContainer');
    const toggleBtn = document.getElementById('artistCodeToggleBtn');

    if (artistCodeViewEnabled) {
        // Determine layout based on preview state
        if (artistPreviewEnabled) {
            // Both preview and code: 3 columns
            formPreviewContainer.style.gridTemplateColumns = '1fr 350px 350px';
        } else {
            // Only code: 2 columns
            formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        }

        codeColumn.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-code-slash"></i> Hide Code';

        // Initial code update
        updateArtistCodeView();

        // Add event listeners for real-time updates
        addArtistCodeListeners();
    } else {
        // Hide code view
        if (artistPreviewEnabled) {
            formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        } else {
            formPreviewContainer.style.gridTemplateColumns = '1fr';
        }

        codeColumn.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-code"></i> Show Code';

        // Remove event listeners
        removeArtistCodeListeners();
    }
}

function addArtistCodeListeners() {
    const allInputs = document.querySelectorAll('#artistForm input, #artistForm textarea, #artistForm select');
    allInputs.forEach(input => {
        input.addEventListener('input', updateArtistCodeView);
        input.addEventListener('change', updateArtistCodeView);
    });
}

function removeArtistCodeListeners() {
    const allInputs = document.querySelectorAll('#artistForm input, #artistForm textarea, #artistForm select');
    allInputs.forEach(input => {
        input.removeEventListener('input', updateArtistCodeView);
        input.removeEventListener('change', updateArtistCodeView);
    });
}

function updateArtistCodeView() {
    try {
        // Collect current artist data
        const artistData = {
            id: parseInt(document.getElementById('artistId').value) || 0,
            name: document.getElementById('artistName').value || '',
            key: document.getElementById('artistKey').value || '',
            type: document.getElementById('artistType').value || 'voice_actor',
            instagram: document.getElementById('artistInstagram').value || '',
            image: document.getElementById('artistImage').value || '',
            description: document.getElementById('artistDescription').value || ''
        };

        // Format as pretty JSON
        const jsonString = JSON.stringify(artistData, null, 2);

        // Syntax highlight
        const highlighted = syntaxHighlightJSON(jsonString);

        // Update code view
        document.getElementById('artistCodeContent').innerHTML = highlighted;
    } catch (error) {
        document.getElementById('artistCodeContent').innerHTML = `<span style="color: #f48771;">// Error generating code: ${error.message}</span>`;
    }
}

function copyArtistCode() {
    try {
        // Get the JSON data
        const artistData = {
            id: parseInt(document.getElementById('artistId').value) || 0,
            name: document.getElementById('artistName').value || '',
            key: document.getElementById('artistKey').value || '',
            type: document.getElementById('artistType').value || 'voice_actor',
            instagram: document.getElementById('artistInstagram').value || '',
            image: document.getElementById('artistImage').value || '',
            description: document.getElementById('artistDescription').value || ''
        };

        const jsonString = JSON.stringify(artistData, null, 2);

        // Copy to clipboard
        navigator.clipboard.writeText(jsonString).then(() => {
            // Show success message
            const copyBtn = event.target.closest('button');
            const originalHTML = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            copyBtn.style.background = 'var(--success-color)';

            setTimeout(() => {
                copyBtn.innerHTML = originalHTML;
                copyBtn.style.background = '';
            }, 2000);
        }).catch(err => {
            alert('Failed to copy code: ' + err.message);
        });
    } catch (error) {
        alert('Error copying code: ' + error.message);
    }
}

// ============================================
// APPLY ARTIST CODE FUNCTIONALITY
// ============================================

function openApplyArtistCodeModal() {
    const modal = document.getElementById('applyArtistCodeModal');
    modal.style.display = 'flex';
    document.getElementById('applyArtistCodeInput').value = '';
    document.getElementById('applyArtistCodeError').style.display = 'none';
    document.getElementById('applyArtistCodeSuccess').style.display = 'none';
}

function closeApplyArtistCodeModal() {
    const modal = document.getElementById('applyArtistCodeModal');
    modal.style.display = 'none';
}

// Auto-correct common JSON errors
function autoCorrectJSON(jsonString) {
    let corrected = jsonString.trim();

    // Remove trailing commas before closing braces/brackets
    corrected = corrected.replace(/,(\s*[}\]])/g, '$1');

    // Fix single quotes to double quotes (but preserve strings inside)
    corrected = corrected.replace(/'/g, '"');

    // Remove comments (// and /* */)
    corrected = corrected.replace(/\/\/.*$/gm, '');
    corrected = corrected.replace(/\/\*[\s\S]*?\*\//g, '');

    // Fix missing quotes around property names
    corrected = corrected.replace(/(\{|,)\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":');

    // Remove trailing commas at end of objects/arrays
    corrected = corrected.replace(/,\s*}/g, '}');
    corrected = corrected.replace(/,\s*]/g, ']');

    return corrected;
}

// Auto-Correct & Apply Button Functions
function autoCorrectAndApplyPost() {
    const codeInput = document.getElementById('applyCodeInput').value.trim();
    const correctedJSON = autoCorrectJSON(codeInput);
    document.getElementById('applyCodeInput').value = correctedJSON;

    // Hide error and try applying again
    document.getElementById('applyCodeError').style.display = 'none';

    // Try to apply the corrected code
    setTimeout(() => {
        applyCode();
    }, 100);
}

function autoCorrectAndApplyArtist() {
    const codeInput = document.getElementById('applyArtistCodeInput').value.trim();
    const correctedJSON = autoCorrectJSON(codeInput);
    document.getElementById('applyArtistCodeInput').value = correctedJSON;

    // Hide error and try applying again
    document.getElementById('applyArtistCodeError').style.display = 'none';

    // Try to apply the corrected code
    setTimeout(() => {
        applyArtistCode();
    }, 100);
}

function autoCorrectAndApplyCreator() {
    const codeInput = document.getElementById('applyCreatorCodeInput').value.trim();
    const correctedJSON = autoCorrectJSON(codeInput);
    document.getElementById('applyCreatorCodeInput').value = correctedJSON;

    // Hide error and try applying again
    document.getElementById('applyCreatorCodeError').style.display = 'none';

    // Try to apply the corrected code
    setTimeout(() => {
        applyCreatorCode();
    }, 100);
}

function autoCorrectAndApplyCreatorRating() {
    const codeInput = document.getElementById('applyCreatorRatingCodeInput').value.trim();
    const correctedJSON = autoCorrectJSON(codeInput);
    document.getElementById('applyCreatorRatingCodeInput').value = correctedJSON;

    // Hide error and try applying again
    document.getElementById('applyCreatorRatingCodeError').style.display = 'none';

    // Try to apply the corrected code
    setTimeout(() => {
        applyCreatorRatingCode();
    }, 100);
}

function autoCorrectAndApplySchedule() {
    const codeInput = document.getElementById('applyScheduleCodeInput').value.trim();
    const correctedJSON = autoCorrectJSON(codeInput);
    document.getElementById('applyScheduleCodeInput').value = correctedJSON;

    // Hide error and try applying again
    document.getElementById('applyScheduleCodeError').style.display = 'none';

    // Try to apply the corrected code
    setTimeout(() => {
        applyScheduleCode();
    }, 100);
}

function applyArtistCode() {
    const codeInput = document.getElementById('applyArtistCodeInput').value.trim();
    const errorDiv = document.getElementById('applyArtistCodeError');
    const errorText = document.getElementById('applyArtistCodeErrorText');
    const successDiv = document.getElementById('applyArtistCodeSuccess');

    // Hide previous messages
    errorDiv.style.display = 'none';
    successDiv.style.display = 'none';

    if (!codeInput) {
        errorText.textContent = 'Please paste JSON code first!';
        errorDiv.style.display = 'block';
        return;
    }

    try {
        // Try to parse JSON directly first
        let data;
        try {
            data = JSON.parse(codeInput);
        } catch (firstError) {
            // If parsing fails, try auto-correction
            console.log('First parse failed, trying auto-correction...');
            const correctedJSON = autoCorrectJSON(codeInput);
            console.log('Corrected JSON:', correctedJSON);

            try {
                data = JSON.parse(correctedJSON);
                // Show info that auto-correction was applied
                console.log('✓ Auto-correction successful!');
            } catch (secondError) {
                // If still fails, throw the original error
                throw new Error(`${firstError.message}. Auto-correction also failed: ${secondError.message}`);
            }
        }

        // Validate basic required fields
        if (!data.id || !data.name || !data.key) {
            errorText.textContent = 'Invalid JSON: Missing required fields (id, name, key)';
            errorDiv.style.display = 'block';
            return;
        }

        // Clear existing form
        clearArtistForm();

        // Fill all fields
        if (data.id) document.getElementById('artistId').value = data.id;
        if (data.name) document.getElementById('artistName').value = data.name;
        if (data.key) document.getElementById('artistKey').value = data.key;
        if (data.type) document.getElementById('artistType').value = data.type;
        if (data.instagram) document.getElementById('artistInstagram').value = data.instagram;
        if (data.image) document.getElementById('artistImage').value = data.image;
        if (data.description) document.getElementById('artistDescription').value = data.description;

        // Show success message
        successDiv.style.display = 'block';

        // Update preview if enabled
        if (artistPreviewEnabled) {
            updateArtistPreview();
        }

        // Update code view if enabled
        if (artistCodeViewEnabled) {
            updateArtistCodeView();
        }

        // Close modal after 2 seconds
        setTimeout(() => {
            closeApplyArtistCodeModal();
        }, 2000);

        // Scroll to top of form
        document.getElementById('artistForm').scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        errorText.textContent = `Invalid JSON: ${error.message}`;
        errorDiv.style.display = 'block';
        console.error('Apply artist code error:', error);
    }
}

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const artistModal = document.getElementById('applyArtistCodeModal');
        if (artistModal && artistModal.style.display === 'flex') {
            closeApplyArtistCodeModal();
        }
    }
});


// ============================================
// CREATOR PREVIEW & CODE VIEW FUNCTIONALITY
// ============================================

let creatorPreviewEnabled = false;
let creatorCodeViewEnabled = false;

function toggleCreatorPreview() {
    creatorPreviewEnabled = !creatorPreviewEnabled;
    const previewColumn = document.getElementById('creatorPreviewColumn');
    const formPreviewContainer = document.getElementById('creatorFormPreviewContainer');
    const toggleBtn = document.getElementById('creatorPreviewToggleBtn');

    if (creatorPreviewEnabled) {
        formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        previewColumn.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-eye-slash"></i> Hide Preview';
        updateCreatorPreview();
        addCreatorPreviewListeners();
    } else {
        formPreviewContainer.style.gridTemplateColumns = '1fr';
        previewColumn.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-eye"></i> Show Preview';
        removeCreatorPreviewListeners();
    }
}

function addCreatorPreviewListeners() {
    const fields = [
        'creatorId', 'creatorName', 'creatorDataCreator', 'creatorRole',
        'creatorAvatar', 'creatorBio', 'creatorTotalProjects', 'creatorTotalViews', 'creatorSubscribers'
    ];

    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', updateCreatorPreview);
            field.addEventListener('change', updateCreatorPreview);
        }
    });
}

function removeCreatorPreviewListeners() {
    const fields = [
        'creatorId', 'creatorName', 'creatorDataCreator', 'creatorRole',
        'creatorAvatar', 'creatorBio', 'creatorTotalProjects', 'creatorTotalViews', 'creatorSubscribers'
    ];

    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.removeEventListener('input', updateCreatorPreview);
            field.removeEventListener('change', updateCreatorPreview);
        }
    });
}

function updateCreatorPreview() {
    const id = document.getElementById('creatorId').value || '1';
    const name = document.getElementById('creatorName').value || 'Creator Name';
    const key = document.getElementById('creatorDataCreator').value || 'creator-key';
    const role = document.getElementById('creatorRole').value || 'YouTuber';
    const avatar = document.getElementById('creatorAvatar').value || 'https://via.placeholder.com/150?text=Creator';
    const bio = document.getElementById('creatorBio').value || 'Bio will appear here...';
    const totalProjects = document.getElementById('creatorTotalProjects').value || '0';
    const totalViews = document.getElementById('creatorTotalViews').value || '0';
    const subscribers = document.getElementById('creatorSubscribers').value || '0';

    document.getElementById('creatorPreviewName').textContent = name;
    document.getElementById('creatorPreviewKey').textContent = key;
    document.getElementById('creatorPreviewRole').textContent = role;
    document.getElementById('creatorPreviewId').textContent = `ID: ${id}`;
    document.getElementById('creatorPreviewStats').textContent = `📊 ${totalProjects} Projects | ${totalViews} Views | ${subscribers} Subs`;
    document.getElementById('creatorPreviewBio').textContent = bio;

    const previewAvatar = document.getElementById('creatorPreviewAvatar');
    previewAvatar.src = avatar;
    previewAvatar.onerror = function () {
        this.src = 'https://via.placeholder.com/150?text=Invalid+Image';
    };

    if (creatorCodeViewEnabled) {
        updateCreatorCodeView();
    }
}

function toggleCreatorCodeView() {
    creatorCodeViewEnabled = !creatorCodeViewEnabled;
    const codeColumn = document.getElementById('creatorCodeColumn');
    const formPreviewContainer = document.getElementById('creatorFormPreviewContainer');
    const toggleBtn = document.getElementById('creatorCodeToggleBtn');

    if (creatorCodeViewEnabled) {
        if (creatorPreviewEnabled) {
            formPreviewContainer.style.gridTemplateColumns = '1fr 350px 350px';
        } else {
            formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        }

        codeColumn.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-code-slash"></i> Hide Code';
        updateCreatorCodeView();
        addCreatorCodeListeners();
    } else {
        if (creatorPreviewEnabled) {
            formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        } else {
            formPreviewContainer.style.gridTemplateColumns = '1fr';
        }

        codeColumn.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-code"></i> Show Code';
        removeCreatorCodeListeners();
    }
}

function addCreatorCodeListeners() {
    const allInputs = document.querySelectorAll('#creatorForm input, #creatorForm textarea, #creatorForm select');
    allInputs.forEach(input => {
        input.addEventListener('input', updateCreatorCodeView);
        input.addEventListener('change', updateCreatorCodeView);
    });
}

function removeCreatorCodeListeners() {
    const allInputs = document.querySelectorAll('#creatorForm input, #creatorForm textarea, #creatorForm select');
    allInputs.forEach(input => {
        input.removeEventListener('input', updateCreatorCodeView);
        input.removeEventListener('change', updateCreatorCodeView);
    });
}

function updateCreatorCodeView() {
    try {
        const picks = [];
        document.querySelectorAll('#suggestedAnimesContainer .dynamic-item').forEach(item => {
            picks.push({
                title: item.querySelector('.suggested-title').value || '',
                image: item.querySelector('.suggested-image').value || '',
                rating: item.querySelector('.suggested-rating').value || '',
                year: item.querySelector('.suggested-year').value || '',
                format: item.querySelector('.suggested-format').value || '',
                link: item.querySelector('.suggested-link').value || 'post.html'
            });
        });

        const creatorData = {
            id: parseInt(document.getElementById('creatorId').value) || 0,
            name: document.getElementById('creatorName').value || '',
            role: document.getElementById('creatorRole').value || '',
            image: document.getElementById('creatorAvatar').value || '',
            description: document.getElementById('creatorBio').value || '',
            picks: picks
        };

        const jsonString = JSON.stringify(creatorData, null, 2);
        const highlighted = syntaxHighlightJSON(jsonString);
        document.getElementById('creatorCodeContent').innerHTML = highlighted;
    } catch (error) {
        document.getElementById('creatorCodeContent').innerHTML = `<span style="color: #f48771;">// Error generating code: ${error.message}</span>`;
    }
}

function copyCreatorCode() {
    try {
        const picks = [];
        document.querySelectorAll('#suggestedAnimesContainer .dynamic-item').forEach(item => {
            picks.push({
                title: item.querySelector('.suggested-title').value || '',
                image: item.querySelector('.suggested-image').value || '',
                rating: item.querySelector('.suggested-rating').value || '',
                year: item.querySelector('.suggested-year').value || '',
                format: item.querySelector('.suggested-format').value || '',
                link: item.querySelector('.suggested-link').value || 'post.html'
            });
        });

        const creatorData = {
            id: parseInt(document.getElementById('creatorId').value) || 0,
            name: document.getElementById('creatorName').value || '',
            role: document.getElementById('creatorRole').value || '',
            image: document.getElementById('creatorAvatar').value || '',
            description: document.getElementById('creatorBio').value || '',
            picks: picks
        };

        const jsonString = JSON.stringify(creatorData, null, 2);

        navigator.clipboard.writeText(jsonString).then(() => {
            const copyBtn = event.target.closest('button');
            const originalHTML = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            copyBtn.style.background = 'var(--success-color)';

            setTimeout(() => {
                copyBtn.innerHTML = originalHTML;
                copyBtn.style.background = '';
            }, 2000);
        }).catch(err => {
            alert('Failed to copy code: ' + err.message);
        });
    } catch (error) {
        alert('Error copying code: ' + error.message);
    }
}

function openApplyCreatorCodeModal() {
    const modal = document.getElementById('applyCreatorCodeModal');
    modal.style.display = 'flex';
    document.getElementById('applyCreatorCodeInput').value = '';
    document.getElementById('applyCreatorCodeError').style.display = 'none';
    document.getElementById('applyCreatorCodeSuccess').style.display = 'none';
}

function closeApplyCreatorCodeModal() {
    const modal = document.getElementById('applyCreatorCodeModal');
    modal.style.display = 'none';
}

function applyCreatorCode() {
    const codeInput = document.getElementById('applyCreatorCodeInput').value.trim();
    const errorDiv = document.getElementById('applyCreatorCodeError');
    const errorText = document.getElementById('applyCreatorCodeErrorText');
    const successDiv = document.getElementById('applyCreatorCodeSuccess');

    errorDiv.style.display = 'none';
    successDiv.style.display = 'none';

    if (!codeInput) {
        errorText.textContent = 'Please paste JSON code first!';
        errorDiv.style.display = 'block';
        return;
    }

    try {
        // Try to parse JSON with auto-correction
        let data;
        try {
            data = JSON.parse(codeInput);
        } catch (firstError) {
            console.log('First parse failed, trying auto-correction...');
            const correctedJSON = autoCorrectJSON(codeInput);
            try {
                data = JSON.parse(correctedJSON);
                console.log('✓ Auto-correction successful!');
            } catch (secondError) {
                throw new Error(`${firstError.message}. Auto-correction also failed: ${secondError.message}`);
            }
        }

        if (!data.id || !data.name || !data.dataCreator) {
            errorText.textContent = 'Invalid JSON: Missing required fields (id, name, dataCreator)';
            errorDiv.style.display = 'block';
            return;
        }

        clearCreatorForm();

        if (data.id) document.getElementById('creatorId').value = data.id;
        if (data.name) document.getElementById('creatorName').value = data.name;
        if (data.dataCreator) document.getElementById('creatorDataCreator').value = data.dataCreator;
        if (data.role) document.getElementById('creatorRole').value = data.role;
        if (data.avatar) document.getElementById('creatorAvatar').value = data.avatar;
        if (data.bio) document.getElementById('creatorBio').value = data.bio;
        if (data.socialLinks?.youtube) document.getElementById('creatorYoutube').value = data.socialLinks.youtube;
        if (data.socialLinks?.instagram) document.getElementById('creatorInstagram').value = data.socialLinks.instagram;
        if (data.stats?.totalProjects) document.getElementById('creatorTotalProjects').value = data.stats.totalProjects;
        if (data.stats?.totalViews) document.getElementById('creatorTotalViews').value = data.stats.totalViews;
        if (data.stats?.subscribers) document.getElementById('creatorSubscribers').value = data.stats.subscribers;

        if (data.suggestedAnimes && Array.isArray(data.suggestedAnimes)) {
            data.suggestedAnimes.forEach(anime => {
                addSuggestedAnime();
                const items = document.querySelectorAll('#suggestedAnimesContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.suggested-title').value = anime.title || '';
                lastItem.querySelector('.suggested-poster').value = anime.poster || '';
                lastItem.querySelector('.suggested-role').value = anime.role || '';
                lastItem.querySelector('.suggested-year').value = anime.year || '';
                lastItem.querySelector('.suggested-rating').value = anime.rating || '';
                lastItem.querySelector('.suggested-genres').value = anime.genres || '';
                lastItem.querySelector('.suggested-platform').value = anime.platform || '';
            });
        }

        if (data.latestVideos && Array.isArray(data.latestVideos)) {
            data.latestVideos.forEach(video => {
                addLatestVideo();
                const items = document.querySelectorAll('#latestVideosContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.video-title').value = video.title || '';
                lastItem.querySelector('.video-thumbnail').value = video.thumbnail || '';
                lastItem.querySelector('.video-videoId').value = video.videoId || '';
                lastItem.querySelector('.video-views').value = video.views || '';
                lastItem.querySelector('.video-uploadDate').value = video.uploadDate || '';
            });
        }

        successDiv.style.display = 'block';

        if (creatorPreviewEnabled) {
            updateCreatorPreview();
        }

        if (creatorCodeViewEnabled) {
            updateCreatorCodeView();
        }

        setTimeout(() => {
            closeApplyCreatorCodeModal();
        }, 2000);

        document.getElementById('creatorForm').scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        errorText.textContent = `Invalid JSON: ${error.message}`;
        errorDiv.style.display = 'block';
        console.error('Apply creator code error:', error);
    }
}


// ============================================
// CREATOR RATING PREVIEW & CODE VIEW FUNCTIONALITY
// ============================================

let creatorRatingPreviewEnabled = false;
let creatorRatingCodeViewEnabled = false;

function toggleCreatorRatingPreview() {
    creatorRatingPreviewEnabled = !creatorRatingPreviewEnabled;
    const previewColumn = document.getElementById('creatorRatingPreviewColumn');
    const formPreviewContainer = document.getElementById('creatorRatingFormPreviewContainer');
    const toggleBtn = document.getElementById('creatorRatingPreviewToggleBtn');

    if (creatorRatingPreviewEnabled) {
        formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        previewColumn.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-eye-slash"></i> Hide Preview';
        updateCreatorRatingPreview();
        addCreatorRatingPreviewListeners();
    } else {
        formPreviewContainer.style.gridTemplateColumns = '1fr';
        previewColumn.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-eye"></i> Show Preview';
        removeCreatorRatingPreviewListeners();
    }
}

function addCreatorRatingPreviewListeners() {
    const fields = [
        'ratingCreatorId', 'ratingCreatorName', 'ratingCreatorDisplayName', 'ratingCreatorRole',
        'ratingCreatorAvatar', 'ratingCreatorBio', 'ratingCreatorPassword'
    ];

    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', updateCreatorRatingPreview);
            field.addEventListener('change', updateCreatorRatingPreview);
        }
    });
}

function removeCreatorRatingPreviewListeners() {
    const fields = [
        'ratingCreatorId', 'ratingCreatorName', 'ratingCreatorDisplayName', 'ratingCreatorRole',
        'ratingCreatorAvatar', 'ratingCreatorBio', 'ratingCreatorPassword'
    ];

    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.removeEventListener('input', updateCreatorRatingPreview);
            field.removeEventListener('change', updateCreatorRatingPreview);
        }
    });
}

function updateCreatorRatingPreview() {
    const id = document.getElementById('ratingCreatorId').value || 'creator-id';
    const name = document.getElementById('ratingCreatorName').value || 'Creator Name';
    const displayName = document.getElementById('ratingCreatorDisplayName').value || 'Display Name';
    const role = document.getElementById('ratingCreatorRole').value || 'Reviewer';
    const avatar = document.getElementById('ratingCreatorAvatar').value || 'https://via.placeholder.com/150?text=Creator';
    const bio = document.getElementById('ratingCreatorBio').value || 'Bio will appear here...';
    const password = document.getElementById('ratingCreatorPassword').value;

    document.getElementById('creatorRatingPreviewName').textContent = name;
    document.getElementById('creatorRatingPreviewDisplayName').textContent = displayName;
    document.getElementById('creatorRatingPreviewKey').textContent = id;
    document.getElementById('creatorRatingPreviewRole').textContent = role;
    document.getElementById('creatorRatingPreviewPassword').textContent = password ? '🔒 Password Set' : '⚠️ No Password';
    document.getElementById('creatorRatingPreviewBio').textContent = bio;

    const previewAvatar = document.getElementById('creatorRatingPreviewAvatar');
    previewAvatar.src = avatar;
    previewAvatar.onerror = function () {
        this.src = 'https://via.placeholder.com/150?text=Invalid+Image';
    };

    if (creatorRatingCodeViewEnabled) {
        updateCreatorRatingCodeView();
    }
}

function toggleCreatorRatingCodeView() {
    creatorRatingCodeViewEnabled = !creatorRatingCodeViewEnabled;
    const codeColumn = document.getElementById('creatorRatingCodeColumn');
    const formPreviewContainer = document.getElementById('creatorRatingFormPreviewContainer');
    const toggleBtn = document.getElementById('creatorRatingCodeToggleBtn');

    if (creatorRatingCodeViewEnabled) {
        if (creatorRatingPreviewEnabled) {
            formPreviewContainer.style.gridTemplateColumns = '1fr 350px 350px';
        } else {
            formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        }

        codeColumn.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-code-slash"></i> Hide Code';
        updateCreatorRatingCodeView();
        addCreatorRatingCodeListeners();
    } else {
        if (creatorRatingPreviewEnabled) {
            formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        } else {
            formPreviewContainer.style.gridTemplateColumns = '1fr';
        }

        codeColumn.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-code"></i> Show Code';
        removeCreatorRatingCodeListeners();
    }
}

function addCreatorRatingCodeListeners() {
    const allInputs = document.querySelectorAll('#creatorRatingForm input, #creatorRatingForm textarea');
    allInputs.forEach(input => {
        input.addEventListener('input', updateCreatorRatingCodeView);
        input.addEventListener('change', updateCreatorRatingCodeView);
    });
}

function removeCreatorRatingCodeListeners() {
    const allInputs = document.querySelectorAll('#creatorRatingForm input, #creatorRatingForm textarea');
    allInputs.forEach(input => {
        input.removeEventListener('input', updateCreatorRatingCodeView);
        input.removeEventListener('change', updateCreatorRatingCodeView);
    });
}

function updateCreatorRatingCodeView() {
    try {
        const creatorRatingData = {
            id: document.getElementById('ratingCreatorId').value || '',
            name: document.getElementById('ratingCreatorName').value || '',
            displayName: document.getElementById('ratingCreatorDisplayName').value || '',
            role: document.getElementById('ratingCreatorRole').value || '',
            avatar: document.getElementById('ratingCreatorAvatar').value || null,
            bio: document.getElementById('ratingCreatorBio').value || '',
            instagram: document.getElementById('ratingCreatorInstagram').value || '',
            youtube: document.getElementById('ratingCreatorYoutube').value || '',
            password: document.getElementById('ratingCreatorPassword').value || ''
        };

        const jsonString = JSON.stringify(creatorRatingData, null, 2);
        const highlighted = syntaxHighlightJSON(jsonString);
        document.getElementById('creatorRatingCodeContent').innerHTML = highlighted;
    } catch (error) {
        document.getElementById('creatorRatingCodeContent').innerHTML = `<span style="color: #f48771;">// Error generating code: ${error.message}</span>`;
    }
}

function copyCreatorRatingCode() {
    try {
        const creatorRatingData = {
            id: document.getElementById('ratingCreatorId').value || '',
            name: document.getElementById('ratingCreatorName').value || '',
            displayName: document.getElementById('ratingCreatorDisplayName').value || '',
            role: document.getElementById('ratingCreatorRole').value || '',
            avatar: document.getElementById('ratingCreatorAvatar').value || null,
            bio: document.getElementById('ratingCreatorBio').value || '',
            instagram: document.getElementById('ratingCreatorInstagram').value || '',
            youtube: document.getElementById('ratingCreatorYoutube').value || '',
            password: document.getElementById('ratingCreatorPassword').value || ''
        };

        const jsonString = JSON.stringify(creatorRatingData, null, 2);

        navigator.clipboard.writeText(jsonString).then(() => {
            const copyBtn = event.target.closest('button');
            const originalHTML = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            copyBtn.style.background = 'var(--success-color)';

            setTimeout(() => {
                copyBtn.innerHTML = originalHTML;
                copyBtn.style.background = '';
            }, 2000);
        }).catch(err => {
            alert('Failed to copy code: ' + err.message);
        });
    } catch (error) {
        alert('Error copying code: ' + error.message);
    }
}

function openApplyCreatorRatingCodeModal() {
    const modal = document.getElementById('applyCreatorRatingCodeModal');
    modal.style.display = 'flex';
    document.getElementById('applyCreatorRatingCodeInput').value = '';
    document.getElementById('applyCreatorRatingCodeError').style.display = 'none';
    document.getElementById('applyCreatorRatingCodeSuccess').style.display = 'none';
}

function closeApplyCreatorRatingCodeModal() {
    const modal = document.getElementById('applyCreatorRatingCodeModal');
    modal.style.display = 'none';
}

function applyCreatorRatingCode() {
    const codeInput = document.getElementById('applyCreatorRatingCodeInput').value.trim();
    const errorDiv = document.getElementById('applyCreatorRatingCodeError');
    const errorText = document.getElementById('applyCreatorRatingCodeErrorText');
    const successDiv = document.getElementById('applyCreatorRatingCodeSuccess');

    errorDiv.style.display = 'none';
    successDiv.style.display = 'none';

    if (!codeInput) {
        errorText.textContent = 'Please paste JSON code first!';
        errorDiv.style.display = 'block';
        return;
    }

    try {
        // Try to parse JSON with auto-correction
        let data;
        try {
            data = JSON.parse(codeInput);
        } catch (firstError) {
            console.log('First parse failed, trying auto-correction...');
            const correctedJSON = autoCorrectJSON(codeInput);
            try {
                data = JSON.parse(correctedJSON);
                console.log('✓ Auto-correction successful!');
            } catch (secondError) {
                throw new Error(`${firstError.message}. Auto-correction also failed: ${secondError.message}`);
            }
        }

        if (!data.id || !data.name || !data.displayName || !data.password) {
            errorText.textContent = 'Invalid JSON: Missing required fields (id, name, displayName, password)';
            errorDiv.style.display = 'block';
            return;
        }

        clearCreatorRatingForm();

        if (data.id) document.getElementById('ratingCreatorId').value = data.id;
        if (data.name) document.getElementById('ratingCreatorName').value = data.name;
        if (data.displayName) document.getElementById('ratingCreatorDisplayName').value = data.displayName;
        if (data.role) document.getElementById('ratingCreatorRole').value = data.role;
        if (data.avatar) document.getElementById('ratingCreatorAvatar').value = data.avatar;
        if (data.bio) document.getElementById('ratingCreatorBio').value = data.bio;
        if (data.instagram) document.getElementById('ratingCreatorInstagram').value = data.instagram;
        if (data.youtube) document.getElementById('ratingCreatorYoutube').value = data.youtube;
        if (data.password) document.getElementById('ratingCreatorPassword').value = data.password;

        successDiv.style.display = 'block';

        if (creatorRatingPreviewEnabled) {
            updateCreatorRatingPreview();
        }

        if (creatorRatingCodeViewEnabled) {
            updateCreatorRatingCodeView();
        }

        setTimeout(() => {
            closeApplyCreatorRatingCodeModal();
        }, 2000);

        document.getElementById('creatorRatingForm').scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        errorText.textContent = `Invalid JSON: ${error.message}`;
        errorDiv.style.display = 'block';
        console.error('Apply creator rating code error:', error);
    }
}

// ============================================
// SCHEDULE PREVIEW & CODE VIEW FUNCTIONALITY
// ============================================

let schedulePreviewEnabled = false;
let scheduleCodeViewEnabled = false;

function toggleSchedulePreview() {
    schedulePreviewEnabled = !schedulePreviewEnabled;
    const previewColumn = document.getElementById('schedulePreviewColumn');
    const formPreviewContainer = document.getElementById('scheduleFormPreviewContainer');
    const toggleBtn = document.getElementById('schedulePreviewToggleBtn');

    if (schedulePreviewEnabled) {
        formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        previewColumn.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-eye-slash"></i> Hide Preview';
        updateSchedulePreview();
        addSchedulePreviewListeners();
    } else {
        formPreviewContainer.style.gridTemplateColumns = '1fr';
        previewColumn.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-eye"></i> Show Preview';
        removeSchedulePreviewListeners();
    }
}

function addSchedulePreviewListeners() {
    const fields = [
        'scheduleTitle', 'schedulePlatform', 'scheduleLanguage', 'scheduleType',
        'scheduleImage', 'scheduleReleaseDate', 'scheduleStartDate'
    ];

    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', updateSchedulePreview);
            field.addEventListener('change', updateSchedulePreview);
        }
    });
}

function removeSchedulePreviewListeners() {
    const fields = [
        'scheduleTitle', 'schedulePlatform', 'scheduleLanguage', 'scheduleType',
        'scheduleImage', 'scheduleReleaseDate', 'scheduleStartDate'
    ];

    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.removeEventListener('input', updateSchedulePreview);
            field.removeEventListener('change', updateSchedulePreview);
        }
    });
}

function updateSchedulePreview() {
    const title = document.getElementById('scheduleTitle').value || 'Schedule Title';
    const platform = document.getElementById('schedulePlatform').value || 'Platform';
    const type = document.getElementById('scheduleType').value || 'Upcoming';
    const language = document.getElementById('scheduleLanguage').value || 'Telugu';
    const image = document.getElementById('scheduleImage').value || 'https://via.placeholder.com/300x150?text=Schedule';

    let dateTimeInfo = 'Date/Time info will appear here...';
    if (type === 'Upcoming') {
        const releaseDate = document.getElementById('scheduleReleaseDate').value;
        if (releaseDate) {
            dateTimeInfo = `Release: ${new Date(releaseDate).toLocaleString()}`;
        }
    } else if (type === 'TVShow' || type === 'Series') {
        const startDate = document.getElementById('scheduleStartDate').value || document.getElementById('scheduleWeeklyStartDate').value;
        if (startDate) {
            dateTimeInfo = `Starts: ${new Date(startDate).toLocaleDateString()}`;
        }
    }

    document.getElementById('schedulePreviewTitle').textContent = title;
    document.getElementById('schedulePreviewPlatform').textContent = platform;
    document.getElementById('schedulePreviewType').textContent = type;
    document.getElementById('schedulePreviewLanguage').textContent = language;
    document.getElementById('schedulePreviewDateTime').textContent = dateTimeInfo;

    const previewImage = document.getElementById('schedulePreviewImage');
    previewImage.src = image;
    previewImage.onerror = function () {
        this.src = 'https://via.placeholder.com/300x150?text=Invalid+Image';
    };

    if (scheduleCodeViewEnabled) {
        updateScheduleCodeView();
    }
}

function toggleScheduleCodeView() {
    scheduleCodeViewEnabled = !scheduleCodeViewEnabled;
    const codeColumn = document.getElementById('scheduleCodeColumn');
    const formPreviewContainer = document.getElementById('scheduleFormPreviewContainer');
    const toggleBtn = document.getElementById('scheduleCodeToggleBtn');

    if (scheduleCodeViewEnabled) {
        if (schedulePreviewEnabled) {
            formPreviewContainer.style.gridTemplateColumns = '1fr 350px 350px';
        } else {
            formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        }

        codeColumn.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-code-slash"></i> Hide Code';
        updateScheduleCodeView();
        addScheduleCodeListeners();
    } else {
        if (schedulePreviewEnabled) {
            formPreviewContainer.style.gridTemplateColumns = '1fr 400px';
        } else {
            formPreviewContainer.style.gridTemplateColumns = '1fr';
        }

        codeColumn.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-code"></i> Show Code';
        removeScheduleCodeListeners();
    }
}

function addScheduleCodeListeners() {
    const allInputs = document.querySelectorAll('#scheduleForm input, #scheduleForm select');
    allInputs.forEach(input => {
        input.addEventListener('input', updateScheduleCodeView);
        input.addEventListener('change', updateScheduleCodeView);
    });
}

function removeScheduleCodeListeners() {
    const allInputs = document.querySelectorAll('#scheduleForm input, #scheduleForm select');
    allInputs.forEach(input => {
        input.removeEventListener('input', updateScheduleCodeView);
        input.removeEventListener('change', updateScheduleCodeView);
    });
}

function updateScheduleCodeView() {
    try {
        const type = document.getElementById('scheduleType').value;

        const scheduleDataItem = {
            title: document.getElementById('scheduleTitle').value || '',
            platform: document.getElementById('schedulePlatform').value || '',
            language: document.getElementById('scheduleLanguage').value || 'Telugu',
            type: type,
            image: document.getElementById('scheduleImage').value || ''
        };

        if (type === 'Upcoming') {
            scheduleDataItem.releaseDate = document.getElementById('scheduleReleaseDate').value || '';
        } else if (type === 'TVShow') {
            scheduleDataItem.startDate = document.getElementById('scheduleStartDate').value || '';
            scheduleDataItem.intervalDays = parseFloat(document.getElementById('scheduleIntervalDays').value) || 0.5;
            scheduleDataItem.totalEpisodes = parseInt(document.getElementById('scheduleTotalEpisodes').value) || 12;
            scheduleDataItem.currentEpisode = parseInt(document.getElementById('scheduleCurrentEpisode').value) || 1;
            scheduleDataItem.episodesPerDay = parseInt(document.getElementById('scheduleEpisodesPerDay').value) || 2;
            scheduleDataItem.weekendOnly = document.getElementById('scheduleWeekendOnly').value === 'true';
        } else if (type === 'Series') {
            scheduleDataItem.startDate = document.getElementById('scheduleWeeklyStartDate').value || '';
            scheduleDataItem.intervalDays = parseInt(document.getElementById('scheduleWeeklyIntervalDays').value) || 7;
            scheduleDataItem.totalEpisodes = parseInt(document.getElementById('scheduleWeeklyTotalEpisodes').value) || 12;
            scheduleDataItem.currentEpisode = parseInt(document.getElementById('scheduleWeeklyCurrentEpisode').value) || 1;
        }

        const jsonString = JSON.stringify(scheduleDataItem, null, 2);
        const highlighted = syntaxHighlightJSON(jsonString);
        document.getElementById('scheduleCodeContent').innerHTML = highlighted;
    } catch (error) {
        document.getElementById('scheduleCodeContent').innerHTML = `<span style="color: #f48771;">// Error generating code: ${error.message}</span>`;
    }
}

function copyScheduleCode() {
    try {
        const type = document.getElementById('scheduleType').value;

        const scheduleDataItem = {
            title: document.getElementById('scheduleTitle').value || '',
            platform: document.getElementById('schedulePlatform').value || '',
            language: document.getElementById('scheduleLanguage').value || 'Telugu',
            type: type,
            image: document.getElementById('scheduleImage').value || ''
        };

        if (type === 'Upcoming') {
            scheduleDataItem.releaseDate = document.getElementById('scheduleReleaseDate').value || '';
        } else if (type === 'TVShow') {
            scheduleDataItem.startDate = document.getElementById('scheduleStartDate').value || '';
            scheduleDataItem.intervalDays = parseFloat(document.getElementById('scheduleIntervalDays').value) || 0.5;
            scheduleDataItem.totalEpisodes = parseInt(document.getElementById('scheduleTotalEpisodes').value) || 12;
            scheduleDataItem.currentEpisode = parseInt(document.getElementById('scheduleCurrentEpisode').value) || 1;
            scheduleDataItem.episodesPerDay = parseInt(document.getElementById('scheduleEpisodesPerDay').value) || 2;
            scheduleDataItem.weekendOnly = document.getElementById('scheduleWeekendOnly').value === 'true';
        } else if (type === 'Series') {
            scheduleDataItem.startDate = document.getElementById('scheduleWeeklyStartDate').value || '';
            scheduleDataItem.intervalDays = parseInt(document.getElementById('scheduleWeeklyIntervalDays').value) || 7;
            scheduleDataItem.totalEpisodes = parseInt(document.getElementById('scheduleWeeklyTotalEpisodes').value) || 12;
            scheduleDataItem.currentEpisode = parseInt(document.getElementById('scheduleWeeklyCurrentEpisode').value) || 1;
        }

        const jsonString = JSON.stringify(scheduleDataItem, null, 2);

        navigator.clipboard.writeText(jsonString).then(() => {
            const copyBtn = event.target.closest('button');
            const originalHTML = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            copyBtn.style.background = 'var(--success-color)';

            setTimeout(() => {
                copyBtn.innerHTML = originalHTML;
                copyBtn.style.background = '';
            }, 2000);
        }).catch(err => {
            alert('Failed to copy code: ' + err.message);
        });
    } catch (error) {
        alert('Error copying code: ' + error.message);
    }
}

function openApplyScheduleCodeModal() {
    const modal = document.getElementById('applyScheduleCodeModal');
    modal.style.display = 'flex';
    document.getElementById('applyScheduleCodeInput').value = '';
    document.getElementById('applyScheduleCodeError').style.display = 'none';
    document.getElementById('applyScheduleCodeSuccess').style.display = 'none';
}

function closeApplyScheduleCodeModal() {
    const modal = document.getElementById('applyScheduleCodeModal');
    modal.style.display = 'none';
}

function applyScheduleCode() {
    const codeInput = document.getElementById('applyScheduleCodeInput').value.trim();
    const errorDiv = document.getElementById('applyScheduleCodeError');
    const errorText = document.getElementById('applyScheduleCodeErrorText');
    const successDiv = document.getElementById('applyScheduleCodeSuccess');

    errorDiv.style.display = 'none';
    successDiv.style.display = 'none';

    if (!codeInput) {
        errorText.textContent = 'Please paste JSON code first!';
        errorDiv.style.display = 'block';
        return;
    }

    try {
        // Try to parse JSON with auto-correction
        let data;
        try {
            data = JSON.parse(codeInput);
        } catch (firstError) {
            console.log('First parse failed, trying auto-correction...');
            const correctedJSON = autoCorrectJSON(codeInput);
            try {
                data = JSON.parse(correctedJSON);
                console.log('✓ Auto-correction successful!');
            } catch (secondError) {
                throw new Error(`${firstError.message}. Auto-correction also failed: ${secondError.message}`);
            }
        }

        if (!data.title || !data.platform || !data.type) {
            errorText.textContent = 'Invalid JSON: Missing required fields (title, platform, type)';
            errorDiv.style.display = 'block';
            return;
        }

        clearScheduleForm();

        if (data.title) document.getElementById('scheduleTitle').value = data.title;
        if (data.platform) document.getElementById('schedulePlatform').value = data.platform;
        if (data.language) document.getElementById('scheduleLanguage').value = data.language;
        if (data.type) {
            document.getElementById('scheduleType').value = data.type;
            toggleScheduleFields();
        }
        if (data.image) document.getElementById('scheduleImage').value = data.image;

        if (data.type === 'Upcoming' && data.releaseDate) {
            document.getElementById('scheduleReleaseDate').value = data.releaseDate;
        } else if (data.type === 'TVShow') {
            if (data.startDate) document.getElementById('scheduleStartDate').value = data.startDate;
            if (data.intervalDays) document.getElementById('scheduleIntervalDays').value = data.intervalDays;
            if (data.totalEpisodes) document.getElementById('scheduleTotalEpisodes').value = data.totalEpisodes;
            if (data.currentEpisode) document.getElementById('scheduleCurrentEpisode').value = data.currentEpisode;
            if (data.episodesPerDay) document.getElementById('scheduleEpisodesPerDay').value = data.episodesPerDay;
            if (data.weekendOnly !== undefined) document.getElementById('scheduleWeekendOnly').value = data.weekendOnly.toString();
        } else if (data.type === 'Series') {
            if (data.startDate) document.getElementById('scheduleWeeklyStartDate').value = data.startDate;
            if (data.intervalDays) document.getElementById('scheduleWeeklyIntervalDays').value = data.intervalDays;
            if (data.totalEpisodes) document.getElementById('scheduleWeeklyTotalEpisodes').value = data.totalEpisodes;
            if (data.currentEpisode) document.getElementById('scheduleWeeklyCurrentEpisode').value = data.currentEpisode;
        }

        successDiv.style.display = 'block';

        if (schedulePreviewEnabled) {
            updateSchedulePreview();
        }

        if (scheduleCodeViewEnabled) {
            updateScheduleCodeView();
        }

        setTimeout(() => {
            closeApplyScheduleCodeModal();
        }, 2000);

        document.getElementById('scheduleForm').scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        errorText.textContent = `Invalid JSON: ${error.message}`;
        errorDiv.style.display = 'block';
        console.error('Apply schedule code error:', error);
    }
}

// Close all modals on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const creatorModal = document.getElementById('applyCreatorCodeModal');
        if (creatorModal && creatorModal.style.display === 'flex') {
            closeApplyCreatorCodeModal();
        }

        const creatorRatingModal = document.getElementById('applyCreatorRatingCodeModal');
        if (creatorRatingModal && creatorRatingModal.style.display === 'flex') {
            closeApplyCreatorRatingCodeModal();
        }

        const scheduleModal = document.getElementById('applyScheduleCodeModal');
        if (scheduleModal && scheduleModal.style.display === 'flex') {
            closeApplyScheduleCodeModal();
        }
    }
});


// ============================================
// ABOUT PAGE MANAGEMENT
// ============================================

let aboutTeamCounter = 0;

// Load About Page Data
async function loadAboutData() {
    try {
        const doc = await db.collection('aboutPage').doc('content').get();
        if (doc.exists) {
            const data = doc.data();

            // Load Hero Section
            if (data.hero) {
                document.getElementById('aboutHeroTitle').value = data.hero.title || '';
                document.getElementById('aboutHeroHighlight').value = data.hero.highlight || '';
                document.getElementById('aboutHeroDescription').value = data.hero.description || '';
                document.getElementById('aboutCreatorName').value = data.hero.creatorName || '';
                document.getElementById('aboutCreatorLabel').value = data.hero.creatorLabel || '';
            }

            // Load Mission Section
            if (data.mission) {
                document.getElementById('aboutMissionTitle').value = data.mission.title || '';
                document.getElementById('aboutMissionPara1').value = data.mission.paragraph1 || '';
                document.getElementById('aboutMissionPara2').value = data.mission.paragraph2 || '';
            }

            // Load Team Members
            if (data.team && data.team.length > 0) {
                document.getElementById('aboutTeamContainer').innerHTML = '';
                aboutTeamCounter = 0;
                data.team.forEach(member => {
                    addAboutTeamMember(member);
                });
            }

            // Load Support Section
            if (data.support) {
                document.getElementById('aboutSupportTitle').value = data.support.title || '';
                document.getElementById('aboutSupportDescription').value = data.support.description || '';
                document.getElementById('aboutSupportUpiId').value = data.support.upiId || '';
                document.getElementById('aboutSupportQrImage').value = data.support.qrImage || '';
                document.getElementById('aboutSupportPaypal').value = data.support.paypal || '';
                document.getElementById('aboutSupportBuyMeCoffee').value = data.support.buyMeCoffee || '';
            }
        }
    } catch (error) {
        console.error('Error loading about data:', error);
    }
}

// Save Hero Section
async function saveAboutHero() {
    const heroData = {
        title: document.getElementById('aboutHeroTitle').value,
        highlight: document.getElementById('aboutHeroHighlight').value,
        description: document.getElementById('aboutHeroDescription').value,
        creatorName: document.getElementById('aboutCreatorName').value,
        creatorLabel: document.getElementById('aboutCreatorLabel').value
    };

    try {
        await db.collection('aboutPage').doc('content').set({
            hero: heroData,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

        alert('Hero section saved successfully!');
    } catch (error) {
        console.error('Error saving hero:', error);
        alert('Error saving hero section');
    }
}

// Save Mission Section
async function saveAboutMission() {
    const missionData = {
        title: document.getElementById('aboutMissionTitle').value,
        paragraph1: document.getElementById('aboutMissionPara1').value,
        paragraph2: document.getElementById('aboutMissionPara2').value
    };

    try {
        await db.collection('aboutPage').doc('content').set({
            mission: missionData,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

        alert('Mission section saved successfully!');
    } catch (error) {
        console.error('Error saving mission:', error);
        alert('Error saving mission section');
    }
}

// Add Team Member
function addAboutTeamMember(member = null) {
    aboutTeamCounter++;
    const container = document.getElementById('aboutTeamContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Team Member ${aboutTeamCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>Name</label>
                <input type="text" class="team-name" placeholder="S. Siva Sundar" value="${member?.name || ''}">
            </div>
            <div class="form-group">
                <label>Role</label>
                <input type="text" class="team-role" placeholder="Founder & Developer" value="${member?.role || ''}">
            </div>
            <div class="form-group full-width">
                <label>Bio</label>
                <textarea class="team-bio" rows="2" placeholder="Creator and maintainer...">${member?.bio || ''}</textarea>
            </div>
            <div class="form-group full-width">
                <label>Image URL (optional)</label>
                <input type="url" class="team-image" placeholder="https://..." value="${member?.image || ''}">
            </div>
            <div class="form-group full-width">
                <label>Skills (comma separated)</label>
                <input type="text" class="team-skills" placeholder="Web Development, Database Management" value="${member?.skills?.join(', ') || ''}">
            </div>
            <div class="form-group">
                <label>LinkedIn URL (optional)</label>
                <input type="url" class="team-linkedin" placeholder="https://linkedin.com/in/..." value="${member?.linkedin || ''}">
            </div>
            <div class="form-group">
                <label>Instagram URL (optional)</label>
                <input type="url" class="team-instagram" placeholder="https://instagram.com/..." value="${member?.instagram || ''}">
            </div>
        </div>
    `;
    container.appendChild(div);
}

// Save Team Members
async function saveAboutTeam() {
    const teamMembers = [];
    document.querySelectorAll('#aboutTeamContainer .dynamic-item').forEach(item => {
        const skills = item.querySelector('.team-skills').value.split(',').map(s => s.trim()).filter(s => s);
        teamMembers.push({
            name: item.querySelector('.team-name').value,
            role: item.querySelector('.team-role').value,
            bio: item.querySelector('.team-bio').value,
            image: item.querySelector('.team-image').value,
            skills: skills,
            linkedin: item.querySelector('.team-linkedin').value,
            instagram: item.querySelector('.team-instagram').value
        });
    });

    try {
        await db.collection('aboutPage').doc('content').set({
            team: teamMembers,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

        alert('Team members saved successfully!');
    } catch (error) {
        console.error('Error saving team:', error);
        alert('Error saving team members');
    }
}

// Save Support Section
async function saveAboutSupport() {
    const supportData = {
        title: document.getElementById('aboutSupportTitle').value,
        description: document.getElementById('aboutSupportDescription').value,
        upiId: document.getElementById('aboutSupportUpiId').value,
        qrImage: document.getElementById('aboutSupportQrImage').value,
        paypal: document.getElementById('aboutSupportPaypal').value,
        buyMeCoffee: document.getElementById('aboutSupportBuyMeCoffee').value
    };

    try {
        await db.collection('aboutPage').doc('content').set({
            support: supportData,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

        alert('Support section saved successfully!');
    } catch (error) {
        console.error('Error saving support:', error);
        alert('Error saving support section');
    }
}

// Load about data when section is opened
const originalNavigateToSection = navigateToSection;
navigateToSection = function (sectionName) {
    originalNavigateToSection(sectionName);
    if (sectionName === 'about') {
        loadAboutData();
    }
};


// ============================================
// PLATFORMS MANAGEMENT
// ============================================

let platformsData = [];
let currentEditingPlatformId = null;

// Load Platforms from Firebase
async function loadPlatformsFromFirebase() {
    try {
        const snapshot = await db.collection('platforms').orderBy('id').get();
        platformsData = [];
        snapshot.forEach(doc => {
            platformsData.push({ docId: doc.id, ...doc.data() });
        });
        console.log('✅ Loaded', platformsData.length, 'platforms from Firebase');
    } catch (error) {
        console.error('Error loading platforms:', error);
    }
}

// Show Platform Form
function showPlatformForm() {
    document.getElementById('platformForm').style.display = 'block';
    clearPlatformForm();
    autoGeneratePlatformId();
}

// Hide Platform Form
function hidePlatformForm() {
    document.getElementById('platformForm').style.display = 'none';
    clearPlatformForm();
}

// Clear Platform Form
function clearPlatformForm() {
    document.getElementById('platformId').value = '';
    document.getElementById('platformName').value = '';
    document.getElementById('platformIconUrl').value = '';
    currentEditingPlatformId = null;
}

// Auto-generate Platform ID
function autoGeneratePlatformId() {
    if (currentEditingPlatformId) return;

    let maxId = 0;
    platformsData.forEach(platform => {
        const id = parseInt(platform.id);
        if (!isNaN(id) && id > maxId) {
            maxId = id;
        }
    });

    const nextId = maxId + 1;
    document.getElementById('platformId').value = nextId;
    console.log('✅ Auto-generated Platform ID:', nextId);
}

// Save Platform
async function savePlatform() {
    const id = document.getElementById('platformId').value;
    const name = document.getElementById('platformName').value;
    const iconUrl = document.getElementById('platformIconUrl').value;

    if (!id || !name || !iconUrl) {
        alert('Please fill in all required fields!');
        return;
    }

    // Check authentication
    const currentUser = firebase.auth().currentUser;
    if (!currentUser) {
        alert('❌ You must be logged in to save platforms!');
        window.location.href = 'admin-login.html';
        return;
    }

    const platformData = {
        id: parseInt(id),
        name: name,
        iconUrl: iconUrl,
        createdBy: currentUser.email,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };

    try {
        console.log('Saving platform:', platformData);
        await db.collection('platforms').doc(id.toString()).set(platformData);
        alert('✅ Platform saved successfully!');
        hidePlatformForm();
        await loadPlatformsFromFirebase();
        loadPlatformsTable();
        updateStats();

        // Refresh autocomplete cache
        await loadPlatformsForAutocomplete();
        console.log('✅ Autocomplete cache refreshed');
    } catch (error) {
        console.error('Error saving platform:', error);
        console.error('Error code:', error.code);
        console.error('Error details:', error);

        if (error.code === 'permission-denied') {
            alert('❌ Permission Denied!\n\nPlease update Firebase Firestore Rules:\n\n1. Go to Firebase Console\n2. Firestore Database → Rules\n3. Add rule for "platforms" collection\n4. See FIREBASE-RULES.md file for details');
        } else {
            alert('Error saving platform: ' + error.message);
        }
    }
}

// Load Platforms Table
function loadPlatformsTable() {
    const tbody = document.getElementById('platformsTableBody');

    if (platformsData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No platforms yet. Add your first platform!</td></tr>';
        return;
    }

    tbody.innerHTML = platformsData.map(platform => `
        <tr>
            <td><strong>${platform.id}</strong></td>
            <td><strong>${platform.name}</strong></td>
            <td>
                <img src="${platform.iconUrl}" alt="${platform.name}" 
                     style="width: 40px; height: 40px; object-fit: contain; background: white; padding: 5px; border-radius: 4px;"
                     onerror="this.style.display='none'; this.nextElementSibling.style.display='inline';">
                <span style="display: none; color: var(--error-color);">❌ Failed</span>
            </td>
            <td>
                <a href="${platform.iconUrl}" target="_blank" style="color: var(--primary-blue); text-decoration: none; word-break: break-all;">
                    ${platform.iconUrl.substring(0, 50)}${platform.iconUrl.length > 50 ? '...' : ''}
                </a>
            </td>
            <td>
                <button class="btn-primary" onclick="editPlatform('${platform.docId}')" style="margin-right: 0.5rem;">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deletePlatform('${platform.docId}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Edit Platform
function editPlatform(docId) {
    const platform = platformsData.find(p => p.docId === docId);

    if (!platform) {
        alert('Platform not found!');
        return;
    }

    showPlatformForm();

    setTimeout(() => {
        document.getElementById('platformId').value = platform.id || '';
        document.getElementById('platformName').value = platform.name || '';
        document.getElementById('platformIconUrl').value = platform.iconUrl || '';

        currentEditingPlatformId = docId;
        document.getElementById('platformForm').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

// Delete Platform
async function deletePlatform(docId) {
    const platform = platformsData.find(p => p.docId === docId);
    if (!platform) return;

    if (!confirm(`Delete platform "${platform.name}"?\n\nThis will remove it from the database.`)) return;

    try {
        await db.collection('platforms').doc(docId).delete();
        alert('✅ Platform deleted successfully!');
        await loadPlatformsFromFirebase();
        loadPlatformsTable();
        updateStats();

        // Refresh autocomplete cache
        await loadPlatformsForAutocomplete();
        console.log('✅ Autocomplete cache refreshed after deletion');
    } catch (error) {
        console.error('Error deleting platform:', error);
        alert('Error deleting platform: ' + error.message);
    }
}

console.log('✅ Platforms Management loaded');

// ============================================
// PNG DOWNLOAD TOOL
// ============================================

let currentPNGImage = null;

// Initialize paste event listener
document.addEventListener('DOMContentLoaded', () => {
    const pasteArea = document.getElementById('pngPasteArea');

    // Add paste event to entire document
    document.addEventListener('paste', (e) => {
        // Only handle paste if we're in the PNG Download section
        const pngSection = document.getElementById('pngDownload-section');
        if (!pngSection || !pngSection.classList.contains('active')) {
            return;
        }

        const items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                e.preventDefault();
                const blob = items[i].getAsFile();
                handleImageBlob(blob);
                break;
            }
        }
    });

    // Add drag and drop support
    if (pasteArea) {
        pasteArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            pasteArea.style.borderColor = 'var(--primary-blue)';
            pasteArea.style.background = 'var(--primary-blue)';
            pasteArea.style.opacity = '0.1';
        });

        pasteArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            pasteArea.style.borderColor = 'var(--border-color)';
            pasteArea.style.background = 'var(--bg-secondary)';
            pasteArea.style.opacity = '1';
        });

        pasteArea.addEventListener('drop', (e) => {
            e.preventDefault();
            pasteArea.style.borderColor = 'var(--border-color)';
            pasteArea.style.background = 'var(--bg-secondary)';
            pasteArea.style.opacity = '1';

            const files = e.dataTransfer.files;
            if (files.length > 0 && files[0].type.indexOf('image') !== -1) {
                handleImageBlob(files[0]);
            }
        });
    }
});

// Handle file select from input
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file && file.type.indexOf('image') !== -1) {
        handleImageBlob(file);
    } else {
        alert('Please select a valid image file!');
    }
}

// Handle image blob (from paste or file select)
function handleImageBlob(blob) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            currentPNGImage = img;
            displayPNGPreview(e.target.result);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(blob);
}

// Load image from URL
async function loadImageFromUrl() {
    const url = document.getElementById('pngImageUrl').value.trim();

    if (!url) {
        alert('Please enter an image URL!');
        return;
    }

    // Validate URL
    try {
        new URL(url);
    } catch (e) {
        alert('Please enter a valid URL!');
        return;
    }

    // Show loading state
    const pasteArea = document.getElementById('pngPasteArea');
    const originalContent = pasteArea.innerHTML;
    pasteArea.innerHTML = '<i class="fas fa-spinner fa-spin" style="font-size: 3rem; color: var(--primary-blue);"></i><p style="color: var(--text-secondary); margin-top: 0.5rem;">Loading image...</p>';

    try {
        // Try multiple methods to load the image

        // Method 1: Try direct fetch with no-cors mode
        try {
            const response = await fetch(url, { mode: 'no-cors' });
            const blob = await response.blob();

            if (blob.size > 0) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const img = new Image();
                    img.onload = () => {
                        currentPNGImage = img;
                        displayPNGPreview(e.target.result);
                        pasteArea.innerHTML = originalContent;
                    };
                    img.onerror = () => {
                        // If this fails, try Method 2
                        tryDirectImageLoad(url, pasteArea, originalContent);
                    };
                    img.src = e.target.result;
                };
                reader.readAsDataURL(blob);
                return;
            }
        } catch (fetchError) {
            console.log('Fetch method failed, trying direct load:', fetchError);
        }

        // Method 2: Try direct image load with crossOrigin
        tryDirectImageLoad(url, pasteArea, originalContent);

    } catch (error) {
        console.error('Error loading image:', error);
        pasteArea.innerHTML = originalContent;

        // Show helpful error with proxy option
        const useProxy = confirm(
            '❌ Failed to load image directly due to CORS restrictions.\n\n' +
            '✅ SOLUTION: Use CORS Proxy?\n\n' +
            'Click OK to try loading through a proxy server.\n' +
            'Click Cancel to use another method (paste/upload).'
        );

        if (useProxy) {
            loadImageWithProxy(url, pasteArea, originalContent);
        }
    }
}

// Helper function to try direct image load
function tryDirectImageLoad(url, pasteArea, originalContent) {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
        currentPNGImage = img;
        displayPNGPreview(url);
        pasteArea.innerHTML = originalContent;
    };

    img.onerror = () => {
        pasteArea.innerHTML = originalContent;

        // Show helpful error with proxy option
        const useProxy = confirm(
            '❌ Failed to load image directly due to CORS restrictions.\n\n' +
            '✅ SOLUTION: Use CORS Proxy?\n\n' +
            'Click OK to try loading through a proxy server.\n' +
            'Click Cancel to use another method (paste/upload).'
        );

        if (useProxy) {
            loadImageWithProxy(url, pasteArea, originalContent);
        }
    };

    img.src = url;
}

// Load image using CORS proxy
async function loadImageWithProxy(url, pasteArea, originalContent) {
    pasteArea.innerHTML = '<i class="fas fa-spinner fa-spin" style="font-size: 3rem; color: var(--primary-blue);"></i><p style="color: var(--text-secondary); margin-top: 0.5rem;">Loading via proxy...</p>';

    // List of CORS proxies to try
    const proxies = [
        `https://corsproxy.io/?${encodeURIComponent(url)}`,
        `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
        `https://cors-anywhere.herokuapp.com/${url}`
    ];

    for (let i = 0; i < proxies.length; i++) {
        try {
            const proxyUrl = proxies[i];
            console.log(`Trying proxy ${i + 1}:`, proxyUrl);

            const response = await fetch(proxyUrl);
            if (!response.ok) throw new Error('Proxy failed');

            const blob = await response.blob();
            const reader = new FileReader();

            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    currentPNGImage = img;
                    displayPNGPreview(e.target.result);
                    pasteArea.innerHTML = originalContent;
                    alert('✅ Image loaded successfully via proxy!');
                };
                img.onerror = () => {
                    if (i === proxies.length - 1) {
                        pasteArea.innerHTML = originalContent;
                        alert('❌ All proxy methods failed.\n\n📋 Please try:\n1. Right-click image → Copy Image\n2. Paste (Ctrl+V) in the paste area\n\nOR\n\n💾 Download image first, then upload it here.');
                    }
                };
                img.src = e.target.result;
            };

            reader.readAsDataURL(blob);
            return; // Success, exit function

        } catch (error) {
            console.log(`Proxy ${i + 1} failed:`, error);
            if (i === proxies.length - 1) {
                // All proxies failed
                pasteArea.innerHTML = originalContent;
                alert('❌ All proxy methods failed.\n\n📋 Please try:\n1. Right-click image → Copy Image\n2. Paste (Ctrl+V) in the paste area\n\nOR\n\n💾 Download image first, then upload it here.');
            }
        }
    }
}

// Display PNG preview
function displayPNGPreview(src) {
    const previewContainer = document.getElementById('pngPreviewContainer');
    const previewImage = document.getElementById('pngPreviewImage');

    previewImage.src = src;
    previewContainer.style.display = 'block';

    // Scroll to preview
    previewContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Download PNG
function downloadPNG() {
    if (!currentPNGImage) {
        alert('No image loaded!');
        return;
    }

    // Create canvas
    const canvas = document.createElement('canvas');
    canvas.width = currentPNGImage.width;
    canvas.height = currentPNGImage.height;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(currentPNGImage, 0, 0);

    // Get filename
    let filename = document.getElementById('pngFileName').value.trim();
    if (!filename) {
        filename = 'image-' + Date.now();
    }

    // Remove any existing extension
    filename = filename.replace(/\.(png|jpg|jpeg|gif|webp)$/i, '');

    // Convert to PNG and download
    canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename + '.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        // Show success message
        alert('✅ PNG downloaded successfully as: ' + filename + '.png');
    }, 'image/png');
}

// Clear PNG tool
function clearPNGTool() {
    currentPNGImage = null;
    document.getElementById('pngImageUrl').value = '';
    document.getElementById('pngFileName').value = '';
    document.getElementById('pngFileInput').value = '';
    document.getElementById('pngPreviewContainer').style.display = 'none';
    document.getElementById('pngPreviewImage').src = '';
}

console.log('✅ PNG Download Tool loaded');

// ============================================
// BACKGROUND REMOVAL TOOL
// ============================================

let bgRemovalResultBlob = null;

// Handle file selection for background removal
function handleBgRemovalFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
        alert('⚠️ Please select a valid image file!');
        return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        alert('⚠️ Image size must be less than 10MB!');
        return;
    }

    // Show original image
    const reader = new FileReader();
    reader.onload = function (e) {
        document.getElementById('bgRemovalOriginal').src = e.target.result;
        removeBgFromImage(file);
    };
    reader.readAsDataURL(file);
}

// Remove background from image using remove.bg API
async function removeBgFromImage(file) {
    // Show processing state
    document.getElementById('bgRemovalProcessing').style.display = 'block';
    document.getElementById('bgRemovalResult').style.display = 'none';

    try {
        // Create FormData
        const formData = new FormData();
        formData.append('image_file', file);
        formData.append('size', 'auto');

        // Call remove.bg API
        // Note: This is a demo API key with limited usage
        // For production, get your own API key from https://remove.bg/api
        const response = await fetch('https://api.remove.bg/v1.0/removebg', {
            method: 'POST',
            headers: {
                'X-Api-Key': 'BYgFwKCQ9noWZGJQPWKSFTkh'
            },
            body: formData
        });

        if (!response.ok) {
            // If API fails, try client-side method
            throw new Error('API request failed');
        }

        // Get result as blob
        bgRemovalResultBlob = await response.blob();

        // Display result
        const resultUrl = URL.createObjectURL(bgRemovalResultBlob);
        document.getElementById('bgRemovalResultImage').src = resultUrl;

        // Show result section
        document.getElementById('bgRemovalProcessing').style.display = 'none';
        document.getElementById('bgRemovalResult').style.display = 'block';

        // Set default filename
        const timestamp = new Date().getTime();
        document.getElementById('bgRemovalFileName').value = `bg-removed-${timestamp}`;

    } catch (error) {
        console.error('Background removal error:', error);
        document.getElementById('bgRemovalProcessing').style.display = 'none';

        // Show error with alternative solution
        alert('⚠️ Background removal failed!\n\n' +
            'This tool requires a remove.bg API key.\n\n' +
            'To use this feature:\n' +
            '1. Get a free API key from https://remove.bg/api\n' +
            '2. Replace "demo-key-please-replace" in the code with your API key\n' +
            '3. Free tier: 50 images/month\n\n' +
            'Alternative: Use remove.bg website directly for now.');
    }
}

// Download background removed image
function downloadBgRemovedImage() {
    if (!bgRemovalResultBlob) {
        alert('⚠️ No image to download!');
        return;
    }

    const fileName = document.getElementById('bgRemovalFileName').value.trim() || 'bg-removed';

    // Create download link
    const url = URL.createObjectURL(bgRemovalResultBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    console.log('✅ Background removed image downloaded:', fileName);
}

// Clear background removal tool
function clearBgRemovalTool() {
    document.getElementById('bgRemovalFileInput').value = '';
    document.getElementById('bgRemovalOriginal').src = '';
    document.getElementById('bgRemovalResultImage').src = '';
    document.getElementById('bgRemovalFileName').value = '';
    document.getElementById('bgRemovalProcessing').style.display = 'none';
    document.getElementById('bgRemovalResult').style.display = 'none';
    bgRemovalResultBlob = null;
}

// Setup drag and drop for background removal
document.addEventListener('DOMContentLoaded', function () {
    const dropArea = document.getElementById('bgRemovalDropArea');
    if (!dropArea) return;

    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => {
            dropArea.style.borderColor = 'var(--primary-blue)';
            dropArea.style.background = 'var(--card-bg)';
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => {
            dropArea.style.borderColor = 'var(--border-color)';
            dropArea.style.background = 'var(--bg-secondary)';
        }, false);
    });

    dropArea.addEventListener('drop', function (e) {
        const dt = e.dataTransfer;
        const files = dt.files;

        if (files.length > 0) {
            document.getElementById('bgRemovalFileInput').files = files;
            handleBgRemovalFile({ target: { files: files } });
        }
    }, false);
});

console.log('✅ Background Removal Tool loaded');

// ============================================
// AI SYNOPSIS PROMPT GENERATOR
// ============================================

let generatedSynopsisPrompt = '';

// Generate AI prompt for synopsis
function generateSynopsisPrompt() {
    const title = document.getElementById('postTitle').value.trim();
    const year = document.getElementById('postYear').value.trim();
    const genres = document.getElementById('postGenres').value.trim();

    if (!title) {
        alert('⚠️ Please enter anime title first!');
        document.getElementById('postTitle').focus();
        return;
    }

    // Create detailed prompt
    let prompt = `Write a compelling and concise synopsis for the anime "${title}"`;

    if (year) {
        prompt += ` (${year})`;
    }

    if (genres) {
        prompt += ` in the ${genres} genre(s)`;
    }

    prompt += `.\n\nRequirements:
- Keep it between 100-150 words
- Focus on the main plot and characters
- Make it engaging and spoiler-free
- Use professional tone
- Don't include any markdown formatting
- Write in plain text only`;

    generatedSynopsisPrompt = prompt;

    // Display the prompt
    const promptDisplay = document.getElementById('synopsisPromptDisplay');
    promptDisplay.textContent = prompt;
    promptDisplay.style.display = 'block';

    // Show action buttons
    document.getElementById('copySynopsisBtn').style.display = 'inline-flex';
    document.getElementById('openChatGPTBtn').style.display = 'inline-flex';

    // Scroll to prompt
    promptDisplay.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Copy synopsis prompt to clipboard
function copySynopsisPrompt() {
    if (!generatedSynopsisPrompt) {
        alert('⚠️ No prompt generated yet!');
        return;
    }

    navigator.clipboard.writeText(generatedSynopsisPrompt).then(() => {
        const btn = document.getElementById('copySynopsisBtn');
        const originalHTML = btn.innerHTML;

        btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
        btn.style.background = '#4caf50';
        btn.style.borderColor = '#4caf50';
        btn.style.color = 'white';

        setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.style.background = '';
            btn.style.borderColor = '';
            btn.style.color = '';
        }, 2000);

        // Show instruction
        alert('✅ Prompt copied to clipboard!\n\n📋 Next steps:\n1. Click "Open ChatGPT" button\n2. Paste (Ctrl+V) the prompt\n3. Copy the generated synopsis\n4. Paste it in the Synopsis field');
    }).catch(err => {
        console.error('Failed to copy:', err);
        alert('❌ Failed to copy. Please select and copy manually.');
    });
}

// Open ChatGPT in new tab
function openChatGPT() {
    window.open('https://chat.openai.com/', '_blank');

    // Show reminder
    setTimeout(() => {
        const reminder = confirm(
            '💡 Reminder:\n\n' +
            '1. Paste the copied prompt in ChatGPT\n2. Wait for response\n3. Copy the synopsis\n4. Come back and paste it in Synopsis field\n\n' +
            'Click OK to copy prompt again if needed.'
        );

        if (reminder) {
            copySynopsisPrompt();
        }
    }, 1000);
}

// Quick paste synopsis (for when user comes back from ChatGPT)
document.addEventListener('DOMContentLoaded', () => {
    const synopsisField = document.getElementById('postSynopsis');

    if (synopsisField) {
        // Add paste event listener
        synopsisField.addEventListener('paste', (e) => {
            setTimeout(() => {
                const text = synopsisField.value.trim();
                if (text.length > 50) {
                    // Show success message
                    const promptDisplay = document.getElementById('synopsisPromptDisplay');
                    if (promptDisplay && promptDisplay.style.display !== 'none') {
                        promptDisplay.style.display = 'none';
                        document.getElementById('copySynopsisBtn').style.display = 'none';
                        document.getElementById('openChatGPTBtn').style.display = 'none';

                        // Show success notification
                        const notification = document.createElement('div');
                        notification.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #4caf50; color: white; padding: 1rem 1.5rem; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.3); z-index: 10000; animation: slideInRight 0.3s ease;';
                        notification.innerHTML = '<i class="fas fa-check-circle"></i> Synopsis pasted successfully!';
                        document.body.appendChild(notification);

                        setTimeout(() => {
                            notification.remove();
                        }, 3000);
                    }
                }
            }, 100);
        });
    }
});

console.log('✅ AI Synopsis Prompt Generator loaded');

// ============================================
// AI ARTIST DESCRIPTION PROMPT GENERATOR
// ============================================

// Generate AI prompt for artist description
function generateArtistDescPrompt() {
    const name = document.getElementById('artistName').value.trim();
    const type = document.getElementById('artistType').value;
    const instagram = document.getElementById('artistInstagram').value.trim();

    if (!name) {
        alert('⚠️ Please enter artist name first!');
        document.getElementById('artistName').focus();
        return;
    }

    let typeText = 'voice actor';
    if (type === 'crew') typeText = 'crew member';
    if (type === 'studio') typeText = 'dubbing studio';

    const prompt = `Write a professional bio/description for ${name}, a Telugu anime ${typeText}.\n\nRequirements:
- Keep it between 50-80 words
- Mention their work in Telugu anime dubbing
- Professional and respectful tone
- Don't include any markdown formatting
- Write in plain text only
${instagram ? `- You can mention they are active on Instagram (${instagram})` : ''}`;

    // Copy to clipboard and open ChatGPT
    navigator.clipboard.writeText(prompt).then(() => {
        alert('✅ AI Prompt copied to clipboard!\n\n📋 Next steps:\n1. ChatGPT will open in new tab\n2. Paste (Ctrl+V) the prompt\n3. Copy the generated bio\n4. Come back and paste it in Description field');
        window.open('https://chat.openai.com/', '_blank');
    }).catch(err => {
        alert('❌ Failed to copy prompt:\n\n' + prompt);
    });
}

console.log('✅ AI Artist Description Prompt Generator loaded');

// ============================================
// AI CREATOR BIO PROMPT GENERATOR
// ============================================

// Generate AI prompt for creator bio
function generateCreatorBioPrompt() {
    const name = document.getElementById('creatorName').value.trim();
    const role = document.getElementById('creatorRole').value.trim();
    const youtube = document.getElementById('creatorYoutube').value.trim();
    const instagram = document.getElementById('creatorInstagram').value.trim();

    if (!name) {
        alert('⚠️ Please enter creator name first!');
        document.getElementById('creatorName').focus();
        return;
    }

    const prompt = `Write a professional bio for ${name}, a Telugu anime content creator${role ? ` who is a ${role}` : ''}.\n\nRequirements:
- Keep it between 60-100 words
- Mention their contribution to Telugu anime community
- Professional and engaging tone
- Don't include any markdown formatting
- Write in plain text only
${youtube ? `- Mention they have a YouTube channel` : ''}
${instagram ? `- Mention they are active on Instagram` : ''}`;

    // Copy to clipboard and open ChatGPT
    navigator.clipboard.writeText(prompt).then(() => {
        alert('✅ AI Prompt copied to clipboard!\n\n📋 Next steps:\n1. ChatGPT will open in new tab\n2. Paste (Ctrl+V) the prompt\n3. Copy the generated bio\n4. Come back and paste it in Bio field');
        window.open('https://chat.openai.com/', '_blank');
    }).catch(err => {
        alert('❌ Failed to copy prompt:\n\n' + prompt);
    });
}

console.log('✅ AI Creator Bio Prompt Generator loaded');

// ============================================
// AI SEASON SYNOPSIS PROMPT GENERATOR
// ============================================

// Generate AI prompt for season synopsis
function generateSeasonSynopsisPrompt(button) {
    // Get the season item container
    const seasonItem = button.closest('.dynamic-item');

    // Get season details
    const seasonNumber = seasonItem.querySelector('.season-seasonNumber').value.trim();
    const type = seasonItem.querySelector('.season-type').value.trim();
    const studio = seasonItem.querySelector('.season-studio').value.trim();
    const episodes = seasonItem.querySelector('.season-episodes').value.trim();

    // Get main anime title from post form
    const animeTitle = document.getElementById('postTitle').value.trim();

    if (!animeTitle) {
        alert('⚠️ Please enter anime title in Basic Information first!');
        document.getElementById('postTitle').focus();
        return;
    }

    if (!seasonNumber) {
        alert('⚠️ Please enter season number first!');
        seasonItem.querySelector('.season-seasonNumber').focus();
        return;
    }

    // Create detailed prompt
    let prompt = `Write a compelling and concise synopsis for ${animeTitle} - Season ${seasonNumber}`;

    if (type) {
        prompt += ` (${type})`;
    }

    prompt += `.\n\nRequirements:
- Keep it between 80-120 words
- Focus on this season's specific plot and new developments
- Make it engaging and spoiler-free
- Use professional tone
- Don't include any markdown formatting
- Write in plain text only`;

    if (studio) {
        prompt += `\n- Mention it's produced by ${studio}`;
    }

    if (episodes) {
        prompt += `\n- Mention it has ${episodes} episodes`;
    }

    // Copy to clipboard and open ChatGPT
    navigator.clipboard.writeText(prompt).then(() => {
        // Change button to show success
        const originalHTML = button.innerHTML;
        button.innerHTML = '<i class="fas fa-check"></i> Prompt Copied!';
        button.style.background = '#4caf50';
        button.style.borderColor = '#4caf50';

        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.style.background = 'var(--accent-yellow)';
            button.style.borderColor = 'var(--accent-yellow)';
        }, 2000);

        // Show instruction and open ChatGPT
        const openChatGPT = confirm(
            '✅ AI Prompt copied to clipboard!\n\n' +
            `Prompt for: ${animeTitle} - Season ${seasonNumber}\n\n` +
            '📋 Next steps:\n' +
            '1. Click OK to open ChatGPT\n' +
            '2. Paste (Ctrl+V) the prompt\n' +
            '3. Copy the generated synopsis\n' +
            '4. Come back and paste it in Season Synopsis field\n\n' +
            'Click OK to open ChatGPT now.'
        );

        if (openChatGPT) {
            window.open('https://chat.openai.com/', '_blank');
        }
    }).catch(err => {
        console.error('Failed to copy:', err);
        alert('❌ Failed to copy prompt. Please try again.');
    });
}

console.log('✅ AI Season Synopsis Prompt Generator loaded');

// ============================================
// AI REVIEW VIDEO DESCRIPTION PROMPT GENERATOR
// ============================================

// Generate AI prompt for review video description
function generateReviewVideoDescPrompt(button) {
    // Get the review video item container
    const reviewItem = button.closest('.dynamic-item');

    // Get review video title
    const videoTitle = reviewItem.querySelector('.reviewVideo-title').value.trim();

    // Get main anime title from post form
    const animeTitle = document.getElementById('postTitle').value.trim();

    if (!animeTitle) {
        alert('⚠️ Please enter anime title in Basic Information first!');
        document.getElementById('postTitle').focus();
        return;
    }

    if (!videoTitle) {
        alert('⚠️ Please enter review video title first!');
        reviewItem.querySelector('.reviewVideo-title').focus();
        return;
    }

    const prompt = `Write a short description (20-30 words) for a YouTube review video titled "${videoTitle}" about the anime "${animeTitle}".\n\nRequirements:
- Keep it concise and engaging
- Mention it's a review/analysis
- Professional tone
- No markdown formatting
- Plain text only`;

    // Copy to clipboard
    navigator.clipboard.writeText(prompt).then(() => {
        const originalHTML = button.innerHTML;
        button.innerHTML = '<i class="fas fa-check"></i> Copied!';
        button.style.background = '#4caf50';
        button.style.borderColor = '#4caf50';

        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.style.background = 'var(--accent-yellow)';
            button.style.borderColor = 'var(--accent-yellow)';
        }, 2000);

        alert('✅ Prompt copied! Open ChatGPT, paste, and get description.');
    }).catch(err => {
        alert('❌ Failed to copy prompt.');
    });
}

console.log('✅ AI Review Video Description Prompt Generator loaded');

// ============================================
// SCHEDULE MANAGEMENT
// ============================================

function loadScheduleTable() {
    const tbody = document.getElementById('scheduleTableBody');
    tbody.innerHTML = '';

    let hasItems = false;

    scheduleData.forEach(categoryGroup => {
        categoryGroup.items.forEach(item => {
            hasItems = true;
            const tr = document.createElement('tr');

            // Format category name for display
            let categoryDisplay = categoryGroup.category;
            if (categoryGroup.category === 'upcoming') categoryDisplay = 'Upcoming';
            if (categoryGroup.category === 'weekly') categoryDisplay = 'Weekly';
            if (categoryGroup.category === 'tv_shows') categoryDisplay = 'TV Shows';

            // Format Date
            let dateDisplay = item.releaseDate;
            try {
                dateDisplay = new Date(item.releaseDate).toLocaleString();
            } catch (e) { }

            tr.innerHTML = `
                <td><span class="badge" style="background: var(--bg-tertiary);">${categoryDisplay}</span></td>
                <td>${item.id}</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <img src="${item.image}" style="width: 30px; height: 45px; object-fit: cover; border-radius: 4px;">
                        <div>
                            <div style="font-weight: bold;">${item.title}</div>
                            <div style="font-size: 0.8rem; color: var(--text-secondary);">${item.platform || ''}</div>
                        </div>
                    </div>
                </td>
                <td>${dateDisplay}</td>
                <td class="action-buttons">
                    <button class="btn-primary" onclick="editScheduleItem('${categoryGroup.category}', '${item.id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-danger" onclick="deleteScheduleItem('${categoryGroup.category}', '${item.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    });

    if (!hasItems) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No schedule items found. Add one!</td></tr>';
    }
}

function showScheduleForm() {
    document.getElementById('scheduleForm').style.display = 'block';

    // Clear fields
    document.getElementById('scheduleCategory').value = 'upcoming';
    document.getElementById('scheduleId').value = '';
    document.getElementById('scheduleTitle').value = '';
    document.getElementById('scheduleImage').value = '';
    document.getElementById('schedulePlatform').value = '';
    document.getElementById('scheduleLanguage').value = '';
    document.getElementById('scheduleFormat').value = '';
    document.getElementById('scheduleDate').value = '';
    // Use datetime-local format: YYYY-MM-DDTHH:mm
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    document.getElementById('scheduleDate').value = now.toISOString().slice(0, 16);

    document.getElementById('scheduleLink').value = 'post.html';
    document.getElementById('scheduleTotalEp').value = '';
    document.getElementById('scheduleCurrentEp').value = '';

    toggleEpisodeFields();
    updateScheduleCodeView();
    currentEditingId = null;

    // Smooth scroll to form
    document.getElementById('scheduleForm').scrollIntoView({ behavior: 'smooth' });
}

function hideScheduleForm() {
    document.getElementById('scheduleForm').style.display = 'none';
}

function toggleEpisodeFields() {
    const category = document.getElementById('scheduleCategory').value;
    const fields = document.querySelectorAll('.episode-field');

    if (category === 'weekly' || category === 'tv_shows') {
        fields.forEach(f => f.style.display = 'block');
    } else {
        fields.forEach(f => f.style.display = 'none');
    }
    updateScheduleCodeView();
}

function saveScheduleItem() {
    const categoryName = document.getElementById('scheduleCategory').value;
    const id = document.getElementById('scheduleId').value.trim();
    const title = document.getElementById('scheduleTitle').value.trim();

    if (!id || !title) {
        alert('Please fill in required fields (Category, ID, Title)!');
        return;
    }

    const newItem = {
        id: id,
        title: title,
        image: document.getElementById('scheduleImage').value || '',
        platform: document.getElementById('schedulePlatform').value || '',
        language: document.getElementById('scheduleLanguage').value || '',
        format: document.getElementById('scheduleFormat').value || '',
        releaseDate: document.getElementById('scheduleDate').value + ':00', // Ensure seconds are added if missing, standardized ISO somewhat
        link: document.getElementById('scheduleLink').value || 'post.html'
    };

    // Add conditional fields
    if (categoryName === 'weekly' || categoryName === 'tv_shows') {
        newItem.totalEpisodes = parseInt(document.getElementById('scheduleTotalEp').value) || 0;
        newItem.currentEpisode = parseInt(document.getElementById('scheduleCurrentEp').value) || 0;
    }

    console.log('Saving schedule item:', newItem);

    // Find category group
    let group = scheduleData.find(g => g.category === categoryName);
    if (!group) {
        group = { category: categoryName, items: [] };
        scheduleData.push(group);
    }

    // Update or Add
    const existingIndex = group.items.findIndex(i => i.id === id);
    if (existingIndex >= 0) {
        // Assume editing existing, but what if we changed category? 
        // Logic for changing category is tricky with this simple setup, assuming ID+Category combo.
        // For now, simple replace in same category. If user changes category, they check duplicate IDs manually.
        group.items[existingIndex] = newItem;
    } else {
        // If we were editing and changed category, we might need to remove from old.
        // But here we rely on ID. If currentEditingId matches, we might check all cats.

        // Simpler approach: Just push.
        group.items.push(newItem);
    }

    // If we were editing and changed ID or Category, we might technically duplicate if we don't handle removal.
    // For simplicity: If currentEditingId was set, we should remove it first *if* ID changed or category changed.
    // But let's assume standard flow: Click edit -> populates form -> Click Save -> Updates.
    // To properly handle edits across categories, we need to track original Item.

    // For now, let's just re-render.
    alert('Schedule Item saved to local session!\n\nUse "Download JSON/Show Code" (Not implemented for schedule download yet) to get content.');

    loadScheduleTable();
    hideScheduleForm();
    updateStats();
    updateScheduleCodeView();
}

function editScheduleItem(category, id) {
    const group = scheduleData.find(g => g.category === category);
    if (!group) return;

    const item = group.items.find(i => i.id === id);
    if (!item) return;

    showScheduleForm();

    document.getElementById('scheduleCategory').value = category;
    document.getElementById('scheduleId').value = item.id;
    document.getElementById('scheduleTitle').value = item.title;
    document.getElementById('scheduleImage').value = item.image;
    document.getElementById('schedulePlatform').value = item.platform;
    document.getElementById('scheduleLanguage').value = item.language;
    document.getElementById('scheduleFormat').value = item.format;

    // Format date for input (slice seconds if needed)
    if (item.releaseDate) {
        document.getElementById('scheduleDate').value = item.releaseDate.slice(0, 16);
    }

    document.getElementById('scheduleLink').value = item.link || 'post.html';

    if (item.totalEpisodes !== undefined) document.getElementById('scheduleTotalEp').value = item.totalEpisodes;
    if (item.currentEpisode !== undefined) document.getElementById('scheduleCurrentEp').value = item.currentEpisode;

    toggleEpisodeFields();

    // We don't have a complex tracking system for "what was edited" vs "new", so if they change ID/Category, it creates new.
    // For a simple mock admin, this is acceptable. User deletes old one if needed.
    // OR: we could remove the old one immediately? No, risky if they cancel.
}

function deleteScheduleItem(category, id) {
    if (!confirm('Are you sure you want to delete this schedule item?')) return;

    const groupIndex = scheduleData.findIndex(g => g.category === category);
    if (groupIndex === -1) return;

    const itemIndex = scheduleData[groupIndex].items.findIndex(i => i.id === id);
    if (itemIndex > -1) {
        scheduleData[groupIndex].items.splice(itemIndex, 1);
        loadScheduleTable();
        updateStats();
        updateScheduleCodeView();
    }
}

function updateScheduleCodeView() {
    const codeContent = document.getElementById('scheduleCodeContent');
    if (codeContent) {
        scheduleData.forEach(g => {
            // Basic sort based on date could be added here
        });
        codeContent.textContent = JSON.stringify(scheduleData, null, 2);
    }
}

function toggleScheduleCodeView() {
    const col = document.getElementById('scheduleCodeColumn');
    const formCol = document.getElementById('scheduleFormColumn');
    const btn = document.getElementById('scheduleCodeToggleBtn');

    if (col.style.display === 'none') {
        col.style.display = 'block';
        if (formCol) formCol.style.gridColumn = '1 / 2'; // Reset if needed, though default grid handles 1fr 1fr
        // Actually our CSS grid is 1fr items. By default we might want 2 columns if code is visible?
        // Let's check CSS: style="display: grid; grid-template-columns: 1fr; gap: 1.5rem;"
        // If we want 2 columns:
        document.getElementById('scheduleFormPreviewContainer').style.gridTemplateColumns = '1fr 1fr';
        btn.innerHTML = '<i class="fas fa-code"></i> Hide Code';
    } else {
        col.style.display = 'none';
        document.getElementById('scheduleFormPreviewContainer').style.gridTemplateColumns = '1fr';
        btn.innerHTML = '<i class="fas fa-code"></i> Show Code';
    }

    updateScheduleCodeView();
}

function copyScheduleCode() {
    const code = document.getElementById('scheduleCodeContent').textContent;
    navigator.clipboard.writeText(code).then(() => {
        alert('JSON copied to clipboard!');
    });
}


function openApplyScheduleCodeModal() {
    const code = prompt("Paste full Schedule JSON array here to apply:");
    if (code) {
        try {
            const data = JSON.parse(code);
            if (Array.isArray(data)) {
                scheduleData = data;
                loadScheduleTable();
                updateStats();
                alert('Schedule data updated from JSON!');
            } else {
                alert('Invalid JSON format. Expected an array.');
            }
        } catch (e) {
            alert('Error parsing JSON: ' + e.message);
        }
    }
}

// --- Theater Releases ---
function showTheaterReleaseForm() {
    document.getElementById('theaterReleaseForm').style.display = 'block';
    clearTheaterReleaseForm();
}

function hideTheaterReleaseForm() {
    document.getElementById('theaterReleaseForm').style.display = 'none';
    clearTheaterReleaseForm();
}

function clearTheaterReleaseForm() {
    document.getElementById('theaterId').value = '';
    document.getElementById('theaterTitle').value = '';
    document.getElementById('theaterPoster').value = '';
    document.getElementById('theaterReleaseDate').value = '';
    document.getElementById('theaterLanguages').value = '';
    document.getElementById('theaterDescription').value = '';
    document.getElementById('locationsContainer').innerHTML = '';
    currentEditingId = null;
}

function addLocationItem(data = null) {
    const container = document.getElementById('locationsContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 1px solid var(--border-color); padding: 1rem; margin-bottom: 0.5rem; border-radius: 6px;';

    div.innerHTML = `
        <div style="display: flex; justify-content: flex-end; margin-bottom: 0.5rem;">
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="form-grid" style="grid-template-columns: 1fr 1fr 1fr; gap: 0.5rem;">
            <div class="form-group">
                <input type="text" class="location-state" placeholder="State" oninput="showStateSuggestions(this)" autocomplete="off">
            </div>
            <div class="form-group">
                <input type="text" class="location-district" placeholder="District" oninput="showDistrictSuggestions(this)" autocomplete="off">
            </div>
            <div class="form-group">
                <input type="text" class="location-city" placeholder="City" oninput="showCitySuggestions(this)" autocomplete="off">
            </div>
            <div class="form-group full-width" style="grid-column: 1 / span 2;">
                <input type="text" class="location-theater" placeholder="Theater Name" oninput="showTheaterSuggestions(this)" autocomplete="off">
            </div>
            <div class="form-group">
                <input type="text" class="location-format" placeholder="Format (2D, 3D, IMAX)" oninput="showFormatSuggestions(this)" autocomplete="off">
            </div>
        </div>
    `;
    container.appendChild(div);

    if (data) {
        div.querySelector('.location-state').value = data.state || '';
        div.querySelector('.location-district').value = data.district || '';
        div.querySelector('.location-city').value = data.city || '';
        div.querySelector('.location-theater').value = data.theater || '';
        div.querySelector('.location-format').value = data.format || '';
    }
}

function collectTheaterReleaseData() {
    const locations = [];
    document.querySelectorAll('#locationsContainer .dynamic-item').forEach(item => {
        locations.push({
            state: item.querySelector('.location-state').value,
            district: item.querySelector('.location-district').value,
            city: item.querySelector('.location-city').value,
            theater: item.querySelector('.location-theater').value,
            format: item.querySelector('.location-format').value
        });
    });

    return {
        id: document.getElementById('theaterId').value,
        title: document.getElementById('theaterTitle').value,
        poster: document.getElementById('theaterPoster').value,
        releaseDate: document.getElementById('theaterReleaseDate').value,
        languages: document.getElementById('theaterLanguages').value.split(',').map(s => s.trim()).filter(s => s),
        description: document.getElementById('theaterDescription').value,
        locations: locations
    };
}

async function saveTheaterRelease() {
    const data = collectTheaterReleaseData();
    if (!data.id || !data.title) {
        alert('ID and Title are required!');
        return;
    }

    const index = theatersData.findIndex(t => t.id === data.id);
    if (index >= 0) {
        theatersData[index] = data;
    } else {
        theatersData.push(data);
    }

    alert('Theater release saved to local memory!');
    hideTheaterReleaseForm();
    loadTheatersTable();
    updateStats();
}

function loadTheatersTable() {
    const tbody = document.getElementById('theatersTableBody');
    if (!tbody) return;

    if (theatersData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No theater releases yet. Add your first release!</td></tr>';
        return;
    }

    tbody.innerHTML = theatersData.map(item => `
        <tr>
            <td><strong>${item.id}</strong></td>
            <td><strong>${item.title}</strong></td>
            <td>${item.releaseDate}</td>
            <td>${item.languages.join(', ')}</td>
            <td>
                <button class="btn-primary" onclick="editTheaterRelease('${item.id}')" style="margin-right: 0.5rem;">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deleteTheaterRelease('${item.id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

function editTheaterRelease(id) {
    const item = theatersData.find(t => t.id === id);
    if (!item) return;

    showTheaterReleaseForm();
    document.getElementById('theaterId').value = item.id;
    document.getElementById('theaterTitle').value = item.title;
    document.getElementById('theaterPoster').value = item.poster;
    document.getElementById('theaterReleaseDate').value = item.releaseDate;
    document.getElementById('theaterLanguages').value = item.languages.join(', ');
    document.getElementById('theaterDescription').value = item.description;

    document.getElementById('locationsContainer').innerHTML = '';
    item.locations.forEach(loc => addLocationItem(loc));
}

function deleteTheaterRelease(id) {
    if (confirm('Are you sure you want to delete this release?')) {
        theatersData = theatersData.filter(t => t.id !== id);
        loadTheatersTable();
        updateStats();
    }
}

function searchTheaters() {
    const term = document.getElementById('theaterSearchInput').value.toLowerCase();
    const filtered = theatersData.filter(t =>
        t.id.toLowerCase().includes(term) ||
        t.title.toLowerCase().includes(term)
    );

    const tbody = document.getElementById('theatersTableBody');
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No matching results found.</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(item => `
        <tr>
            <td><strong>${item.id}</strong></td>
            <td><strong>${item.title}</strong></td>
            <td>${item.releaseDate}</td>
            <td>${item.languages.join(', ')}</td>
            <td>
                <button class="btn-primary" onclick="editTheaterRelease('${item.id}')" style="margin-right: 0.5rem;">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deleteTheaterRelease('${item.id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

function clearTheaterSearch() {
    document.getElementById('theaterSearchInput').value = '';
    loadTheatersTable();
}
