// ============================================
// MINIMAL ADMIN BUTTONS - JUST THE ESSENTIALS
// ============================================

console.log('🔧 Loading admin-buttons-only.js');

// Counter variables
let castCounter = 0;
let crewCounter = 0;
let seasonCounter = 0;
let platformCounter = 0;
let trailerCounter = 0;

// ============================================
// NAVIGATION
// ============================================

function navigateToSection(sectionName) {
    console.log('Navigate to:', sectionName);
    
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

    // Close sidebar on mobile
    if (window.innerWidth <= 768) {
        const sidebar = document.getElementById('sidebar');
        if (sidebar) sidebar.classList.remove('active');
    }
}

// ============================================
// POST FORM
// ============================================

function showPostForm() {
    console.log('Show post form');
    const form = document.getElementById('postForm');
    if (form) {
        form.style.display = 'block';
    } else {
        console.error('postForm element not found!');
    }
}

function hidePostForm() {
    console.log('Hide post form');
    const form = document.getElementById('postForm');
    if (form) {
        form.style.display = 'none';
    }
}

function savePost() {
    alert('Save post function called! (This is a minimal version)');
    console.log('Save post called');
}

// ============================================
// ADD SEASON
// ============================================

function addSeasonItem() {
    seasonCounter++;
    console.log('Add season item:', seasonCounter);
    
    const container = document.getElementById('seasonsContainer');
    if (!container) {
        console.error('seasonsContainer not found!');
        alert('Error: seasonsContainer not found!');
        return;
    }
    
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--primary-blue); padding: 1rem; margin-bottom: 1rem;';
    
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Season ${seasonCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-times"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>Season Name</label>
                <input type="text" placeholder="Season 1" class="season-name">
            </div>
            <div class="form-group">
                <label>Type</label>
                <select class="season-type">
                    <option value="info">Info</option>
                    <option value="countdown">Countdown</option>
                </select>
            </div>
        </div>
    `;
    
    container.appendChild(div);
    console.log('✅ Season item added');
}

// ============================================
// ADD CAST MEMBER
// ============================================

function addCastMember() {
    castCounter++;
    console.log('Add cast member:', castCounter);
    
    const container = document.getElementById('castContainer');
    if (!container) {
        console.error('castContainer not found!');
        alert('Error: castContainer not found!');
        return;
    }
    
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--primary-blue); padding: 1rem; margin-bottom: 1rem;';
    
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Cast Member ${castCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-times"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>Actor Name</label>
                <input type="text" placeholder="Actor Name" class="cast-actorName">
            </div>
            <div class="form-group">
                <label>Role</label>
                <input type="text" placeholder="Voice Artist" class="cast-role">
            </div>
            <div class="form-group full-width">
                <label>Character Name</label>
                <input type="text" placeholder="Character Name" class="cast-characterName">
            </div>
        </div>
    `;
    
    container.appendChild(div);
    console.log('✅ Cast member added');
}

// ============================================
// ADD CREW MEMBER
// ============================================

function addCrewMember() {
    crewCounter++;
    console.log('Add crew member:', crewCounter);
    
    const container = document.getElementById('crewContainer');
    if (!container) {
        console.error('crewContainer not found!');
        alert('Error: crewContainer not found!');
        return;
    }
    
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--primary-blue); padding: 1rem; margin-bottom: 1rem;';
    
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Crew Member ${crewCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-times"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>Name</label>
                <input type="text" placeholder="Name" class="crew-name">
            </div>
            <div class="form-group">
                <label>Role</label>
                <input type="text" placeholder="Director" class="crew-role">
            </div>
        </div>
    `;
    
    container.appendChild(div);
    console.log('✅ Crew member added');
}

// ============================================
// ADD PLATFORM
// ============================================

function addPlatformItem() {
    platformCounter++;
    console.log('Add platform:', platformCounter);
    
    const container = document.getElementById('platformsContainer');
    if (!container) {
        console.error('platformsContainer not found!');
        alert('Error: platformsContainer not found!');
        return;
    }
    
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--primary-blue); padding: 1rem; margin-bottom: 1rem;';
    
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Platform ${platformCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-times"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>Platform Name</label>
                <input type="text" placeholder="Crunchyroll" class="platform-name">
            </div>
            <div class="form-group">
                <label>URL</label>
                <input type="url" placeholder="https://..." class="platform-url">
            </div>
        </div>
    `;
    
    container.appendChild(div);
    console.log('✅ Platform added');
}

// ============================================
// ADD TRAILER
// ============================================

function addTrailerItem() {
    trailerCounter++;
    console.log('Add trailer:', trailerCounter);
    
    const container = document.getElementById('trailersContainer');
    if (!container) {
        console.error('trailersContainer not found!');
        alert('Error: trailersContainer not found!');
        return;
    }
    
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--primary-blue); padding: 1rem; margin-bottom: 1rem;';
    
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Trailer ${trailerCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-times"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>Title</label>
                <input type="text" placeholder="Official Trailer" class="trailer-title">
            </div>
            <div class="form-group">
                <label>URL</label>
                <input type="url" placeholder="YouTube URL" class="trailer-url">
            </div>
        </div>
    `;
    
    container.appendChild(div);
    console.log('✅ Trailer added');
}

// ============================================
// ARTIST FORM
// ============================================

function showArtistForm() {
    console.log('Show artist form');
    const form = document.getElementById('artistForm');
    if (form) {
        form.style.display = 'block';
    }
}

function hideArtistForm() {
    console.log('Hide artist form');
    const form = document.getElementById('artistForm');
    if (form) {
        form.style.display = 'none';
    }
}

function saveArtist() {
    alert('Save artist function called! (This is a minimal version)');
    console.log('Save artist called');
}

console.log('✅ admin-buttons-only.js loaded successfully');
console.log('Available functions:', {
    navigateToSection: typeof navigateToSection,
    showPostForm: typeof showPostForm,
    addSeasonItem: typeof addSeasonItem,
    addCastMember: typeof addCastMember,
    addCrewMember: typeof addCrewMember,
    addPlatformItem: typeof addPlatformItem,
    addTrailerItem: typeof addTrailerItem
});
