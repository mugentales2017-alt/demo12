document.addEventListener('DOMContentLoaded', async () => {
    const movieGrid = document.getElementById('movieGrid');
    const theatersSection = document.getElementById('theatersSection');
    const theaterResults = document.getElementById('theaterResults');
    const districtFilter = document.getElementById('districtFilter');
    const cityFilter = document.getElementById('cityFilter');
    const selectedMovieTitle = document.getElementById('selectedMovieTitle');

    let allMovies = [];
    let selectedMovie = null;

    try {
        const response = await fetch('theater-releases.json');
        allMovies = await response.json();
        renderMovies();
    } catch (e) {
        console.error('Error loading theater data:', e);
    }

    function renderMovies() {
        movieGrid.innerHTML = allMovies.map(movie => `
            <div class="tr-card" data-id="${movie.id}">
                <div class="tr-poster">
                    <img src="${movie.poster}" alt="${movie.title}">
                    <div class="tr-badge">Now Playing</div>
                    <div class="tr-status-box">
                        <div class="status-label">Theatrical Release</div>
                        <div class="status-date">${movie.releaseDate}</div>
                    </div>
                </div>
                <div class="tr-info">
                    <h3>${movie.title}</h3>
                    <div class="tr-meta">
                        <span><i class="fas fa-language"></i> ${movie.languages.join(', ')}</span>
                        <span><i class="fas fa-map-marker-alt"></i> Available in AP & TS</span>
                    </div>
                </div>
            </div>
        `).join('');

        // Event Listeners for cards
        document.querySelectorAll('.tr-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = card.getAttribute('data-id');
                selectMovie(id);
                // Scroll to theaters section
                theatersSection.scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    function selectMovie(id) {
        selectedMovie = allMovies.find(m => m.id === id);
        if (!selectedMovie) return;

        theatersSection.style.display = 'block';
        selectedMovieTitle.innerHTML = `<span class="highlight">Theaters</span> for ${selectedMovie.title}`;

        // Populate District Filter
        const districts = [...new Set(selectedMovie.locations.map(l => l.district))];
        districtFilter.innerHTML = '<option value="all">All Districts</option>' +
            districts.sort().map(d => `<option value="${d}">${d}</option>`).join('');

        // Reset City Filter
        cityFilter.innerHTML = '<option value="all">All Cities</option>';

        renderTheaters();
    }

    function renderTheaters() {
        if (!selectedMovie) return;

        const dFilter = districtFilter.value;
        const cFilter = cityFilter.value;

        const filtered = selectedMovie.locations.filter(loc => {
            const matchDistrict = dFilter === 'all' || loc.district === dFilter;
            const matchCity = cFilter === 'all' || loc.city === cFilter;
            return matchDistrict && matchCity;
        });

        if (filtered.length === 0) {
            theaterResults.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-grey);">No theaters found for selected filters.</p>';
            return;
        }

        theaterResults.innerHTML = filtered.map(loc => `
            <div class="theater-item fadeIn">
                <h4>${loc.theater}</h4>
                <p><i class="fas fa-map-marker-alt"></i> ${loc.city}, ${loc.district}</p>
                <p><i class="fas fa-tv"></i> Format: ${loc.format}</p>
                <span class="location-tag">${loc.state}</span>
            </div>
        `).join('');
    }

    districtFilter.addEventListener('change', () => {
        // Update City Filter based on District
        if (selectedMovie) {
            const dValue = districtFilter.value;
            const cities = dValue === 'all'
                ? [...new Set(selectedMovie.locations.map(l => l.city))]
                : [...new Set(selectedMovie.locations.filter(l => l.district === dValue).map(l => l.city))];

            cityFilter.innerHTML = '<option value="all">All Cities</option>' +
                cities.sort().map(c => `<option value="${c}">${c}</option>`).join('');
        }
        renderTheaters();
    });

    cityFilter.addEventListener('change', renderTheaters);
});
