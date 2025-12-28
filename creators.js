document.addEventListener('DOMContentLoaded', () => {
    loadCreatorsData();
});

async function loadCreatorsData() {
    const creatorsWrapper = document.getElementById('creatorsWrapper');

    if (!creatorsWrapper) return;

    try {
        const response = await fetch('creators.json');
        if (!response.ok) throw new Error('Failed to load creators data');
        const creatorsData = await response.json();

        renderCreators(creatorsData);

    } catch (error) {
        console.error('Error loading creators:', error);
        creatorsWrapper.innerHTML = '<p class="error-msg">Failed to load creators. Please try again later.</p>';
    }
}

function renderCreators(creatorsData) {
    const creatorsWrapper = document.getElementById('creatorsWrapper');
    const suggestionsGrid = document.getElementById('suggestionsGrid');
    const suggestionTitle = document.getElementById('suggestionTitle');
    const suggestionSubtitle = document.getElementById('suggestionSubtitle');

    // Initialize Creators
    creatorsData.forEach(creator => {
        const creatorCard = document.createElement('div');
        creatorCard.classList.add('creator-card');
        creatorCard.dataset.id = creator.id;

        creatorCard.innerHTML = `
            <div class="creator-image">
                <img src="${creator.image}" alt="${creator.name}">
            </div>
            <h3 class="creator-name">${creator.name}</h3>
            <span class="creator-role">${creator.role}</span>
        `;

        creatorCard.addEventListener('click', () => handleCreatorClick(creator, creatorCard));
        creatorsWrapper.appendChild(creatorCard);
    });

    // Handle Click
    function handleCreatorClick(creator, cardElement) {
        // Remove active class from all
        document.querySelectorAll('.creator-card').forEach(c => c.classList.remove('active'));
        // Add to current
        cardElement.classList.add('active');

        // Update Text
        suggestionTitle.textContent = `${creator.name}'s Top Picks`;
        suggestionSubtitle.textContent = creator.description || "Here are their top recommended Telugu Anime recommendations.";

        // Clear and Populate Grid
        suggestionsGrid.classList.remove('visible'); // Fade out

        setTimeout(() => {
            suggestionsGrid.innerHTML = ''; // Clear

            if (creator.picks && creator.picks.length > 0) {
                creator.picks.forEach((anime, index) => {
                    const animeCard = document.createElement('article');
                    animeCard.className = 'movie-card';
                    animeCard.onclick = () => window.location.href = anime.link || "post.html";

                    // Using the exact structure from script.js to match defined styling there (step 34)
                    animeCard.innerHTML = `
                        <div class="poster-wrapper">
                            <img src="${anime.image}" alt="${anime.title}" loading="lazy">
                            <div class="card-overlay">
                                <button class="play-btn"><i class="fas fa-play"></i></button>
                            </div>
                            <span class="rating-badge"><i class="fas fa-star"></i> ${anime.rating}</span>
                            <span class="serial-badge">#${index + 1}</span>
                        </div>
                        <div class="card-info">
                            <h3>${anime.title}</h3>
                            <div class="meta">
                                <span>${anime.year}</span>
                                <span class="dot"></span>
                                <span>${anime.format}</span>
                            </div>
                        </div>
                    `;
                    suggestionsGrid.appendChild(animeCard);
                });
            } else {
                suggestionsGrid.innerHTML = '<p class="error-msg" style="width:100%; text-align:center;">No recommendations found.</p>';
            }

            // Fade in
            suggestionsGrid.classList.add('visible');

            // Scroll to suggestions on mobile/small screens if needed
            if (window.innerWidth < 768) {
                document.getElementById('suggestionsSection').scrollIntoView({ behavior: 'smooth' });
            }

        }, 300); // Wait for fade out
    }
}
