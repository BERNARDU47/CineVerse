/* =========================================
   CineVerse Application Logic
   ========================================= */

// 1. State Management
let currentMovies = [...MOVIES_DATA]; 
let displayedMoviesCount = 6; // Number of movies to show initially
let watchlist = JSON.parse(localStorage.getItem('cineverse_watchlist')) || [];
const MAX_WATCHLIST_LIMIT = 10; // Maximum number of movies allowed in watchlist

// 2. DOM Elements
const movieGrid = document.getElementById('main-movie-grid');
const skeletonLoader = document.getElementById('skeleton-loader');
const emptyResults = document.getElementById('empty-results');
const loadMoreBtn = document.getElementById('load-more-btn');
const genreFilter = document.getElementById('genre-filter');
const sortSelect = document.getElementById('sort-select');
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const themeIcon = document.getElementById('theme-icon');
const watchlistCountEl = document.getElementById('watchlist-count');
const appAlertBar = document.getElementById('app-alert-bar');
const alertMessage = document.getElementById('alert-message');
const movieModalEl = document.getElementById('movie-details-modal');
const modalContent = document.getElementById('modal-dynamic-content');
const watchlistContainer = document.getElementById('watchlist-items-container');

// 3. Security & Theming Initialization
function initTheme() {
    const savedTheme = localStorage.getItem('cineverse_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function updateThemeIcon(theme) {
    if (theme === 'dark') {
        themeIcon.classList.replace('bi-moon-fill', 'bi-sun-fill');
    } else {
        themeIcon.classList.replace('bi-sun-fill', 'bi-moon-fill');
    }
}

themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('cineverse_theme', newTheme);
    updateThemeIcon(newTheme);
});

// 4. Custom Alert System
function showAlert(message, duration = 3000) {
    alertMessage.textContent = message;
    appAlertBar.classList.remove('d-none');
    setTimeout(() => {
        appAlertBar.classList.add('d-none');
    }, duration);
}

// 5. Toast Notifications
function showToast(message) {
    const container = document.getElementById('app-toast-container');
    const toastEl = document.createElement('div');
    toastEl.className = 'toast align-items-center text-white bg-dark border-0 show';
    toastEl.innerHTML = `
        <div class="d-flex">
            <div class="toast-body fw-bold">${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    container.appendChild(toastEl);
    setTimeout(() => toastEl.remove(), 3000);
}

// 6. Render Movies (Generate Cards)
function renderMovies(isLoadMore = false) {
    if (!isLoadMore) {
        // Simulate loading state
        movieGrid.innerHTML = '';
        skeletonLoader.classList.remove('d-none');
        emptyResults.classList.add('d-none');
        loadMoreBtn.classList.add('d-none');

        setTimeout(() => {
            skeletonLoader.classList.add('d-none');
            displayMovieCards();
        }, 1500); 
    } else {
        displayMovieCards();
    }
}

function displayMovieCards() {
    const moviesToDisplay = currentMovies.slice(0, displayedMoviesCount);
    
    if (moviesToDisplay.length === 0) {
        movieGrid.innerHTML = '';
        emptyResults.classList.remove('d-none');
        return;
    }

    movieGrid.innerHTML = moviesToDisplay.map(movie => `
        <div class="col-6 col-md-4 col-lg-3">
            <div class="movie-card" onclick="openMovieModal(${movie.id})">
                <div class="movie-poster-wrap">
                    <img src="${movie.poster}" alt="${movie.title}" class="movie-poster" loading="lazy">
                    <span class="movie-rating-badge"><i class="bi bi-star-fill"></i> ${movie.rating}</span>
                </div>
                <div class="movie-info">
                    <h3 class="movie-title">${movie.title}</h3>
                    <div class="movie-meta">
                        <span>${movie.year}</span>
                        <span class="text-uppercase">${movie.genre}</span>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    // Show/Hide Load More button based on remaining items
    if (displayedMoviesCount >= currentMovies.length) {
        loadMoreBtn.classList.add('d-none');
    } else {
        loadMoreBtn.classList.remove('d-none');
    }
}

// 7. Filtering & Sorting
function applyFilters() {
    const genre = genreFilter.value;
    const sort = sortSelect.value;

    // Filtering
    currentMovies = MOVIES_DATA.filter(movie => genre === 'all' || movie.genre === genre);

    // Sorting
    if (sort === 'rating-desc') {
        currentMovies.sort((a, b) => b.rating - a.rating);
    } else if (sort === 'year-desc') {
        currentMovies.sort((a, b) => b.year - a.year);
    } else if (sort === 'title-asc') {
        currentMovies.sort((a, b) => a.title.localeCompare(b.title));
    } else {
        currentMovies.sort((a, b) => a.id - b.id); // Default sort by ID
    }

    displayedMoviesCount = 6; // Reset count
    renderMovies(false);
}

genreFilter.addEventListener('change', applyFilters);
sortSelect.addEventListener('change', applyFilters);

loadMoreBtn.addEventListener('click', () => {
    displayedMoviesCount += 6;
    renderMovies(true);
});

// 8. Movie Modal Details
function openMovieModal(movieId) {
    const movie = MOVIES_DATA.find(m => m.id === movieId);
    if (!movie) return;

    const isInWatchlist = watchlist.some(id => id === movie.id);
    
    modalContent.innerHTML = `
        <div class="position-relative">
            <img src="${movie.backdrop}" class="w-100 object-fit-cover" style="height: 300px; opacity: 0.5;">
            <div class="position-absolute bottom-0 start-0 p-4 w-100" style="background: linear-gradient(to top, var(--surface-color), transparent);">
                <h2 class="fw-bold mb-1">${movie.title}</h2>
                <div class="d-flex gap-3 text-muted-custom">
                    <span><i class="bi bi-star-fill text-warning"></i> ${movie.rating}</span>
                    <span>${movie.year}</span>
                    <span>${movie.duration}</span>
                </div>
            </div>
        </div>
        <div class="p-4 pt-2">
            <!-- Tabs Navigation -->
            <ul class="nav nav-tabs mb-3" id="movieTabs" role="tablist">
                <li class="nav-item" role="presentation">
                    <button class="nav-link active" id="story-tab" data-bs-toggle="tab" data-bs-target="#story" type="button" role="tab">Story</button>
                </li>
                <li class="nav-item" role="presentation">
                    <button class="nav-link" id="details-tab" data-bs-toggle="tab" data-bs-target="#details" type="button" role="tab">Details</button>
                </li>
                <li class="nav-item" role="presentation">
                    <button class="nav-link" id="cast-tab" data-bs-toggle="tab" data-bs-target="#cast" type="button" role="tab">Cast</button>
                </li>
            </ul>

            <!-- Tabs Content -->
            <div class="tab-content mb-4" id="movieTabsContent">
                <div class="tab-pane fade show active" id="story" role="tabpanel">
                    <p class="lead fs-6">${movie.description}</p>
                </div>
                <div class="tab-pane fade" id="details" role="tabpanel">
                    <p class="mb-1"><strong>Genre:</strong> <span class="text-uppercase">${movie.genre}</span></p>
                    <p class="mb-1"><strong>Release Year:</strong> ${movie.year}</p>
                    <p><strong>Duration:</strong> ${movie.duration}</p>
                </div>
                <div class="tab-pane fade" id="cast" role="tabpanel">
                    <p class="mb-1"><strong>Director:</strong> ${movie.director}</p>
                    <p><strong>Cast:</strong> ${movie.cast}</p>
                </div>
            </div>

            <div class="row">
                <div class="col-12 d-flex gap-2">
                    <button class="btn ${isInWatchlist ? 'btn-danger' : 'btn-outline-action'} flex-grow-1" onclick="toggleWatchlist(${movie.id})">
                        <i class="bi ${isInWatchlist ? 'bi-heart-fill' : 'bi-heart'}"></i> ${isInWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
                    </button>
                    <button class="btn btn-primary-action flex-grow-1"><i class="bi bi-play-fill"></i> Watch Now</button>
                </div>
            </div>
        </div>
    `;

    const modal = new bootstrap.Modal(movieModalEl);
    modal.show();
}

// 9. Watchlist Logic & Limits
function toggleWatchlist(movieId) {
    const index = watchlist.indexOf(movieId);
    
    if (index > -1) {
        // Remove from watchlist
        watchlist.splice(index, 1);
        showToast("Removed from Watchlist");
    } else {
        // Add to watchlist (check limit)
        if (watchlist.length >= MAX_WATCHLIST_LIMIT) {
            showAlert(`You can only save up to ${MAX_WATCHLIST_LIMIT} movies. Please remove one first.`, 4000);
            return; 
        }
        watchlist.push(movieId);
        showToast("Added to Watchlist");
    }

    localStorage.setItem('cineverse_watchlist', JSON.stringify(watchlist));
    updateWatchlistBadge();
    renderWatchlist(); 
    
    // Refresh modal if open to update button state
    if (movieModalEl.classList.contains('show')) {
        openMovieModal(movieId);
    }
}

function updateWatchlistBadge() {
    watchlistCountEl.textContent = watchlist.length;
}

// Render Watchlist Side Drawer
function renderWatchlist() {
    if (watchlist.length === 0) {
        watchlistContainer.innerHTML = `
            <div class="text-center py-5 text-muted-custom">
                <i class="bi bi-heartbreak fs-1 opacity-50"></i>
                <p class="mt-3">Your watchlist is empty.<br>Add some movies!</p>
            </div>
        `;
        return;
    }

    const savedMovies = MOVIES_DATA.filter(m => watchlist.includes(m.id));

    watchlistContainer.innerHTML = savedMovies.map(movie => `
        <div class="movie-card">
            <img src="${movie.poster}" class="movie-poster" alt="${movie.title}">
            <div class="watchlist-info">
                <h6>${movie.title}</h6>
                <small>${movie.year} • ${movie.genre.toUpperCase()}</small>
            </div>
            <button class="btn btn-sm btn-outline-danger" onclick="toggleWatchlist(${movie.id})" aria-label="Remove">
                <i class="bi bi-trash"></i>
            </button>
        </div>
    `).join('');
}

// 10. Render Catalog Table
function renderMoviesTable() {
    const tableBody = document.getElementById('movies-table-body');
    if (!tableBody) return;

    tableBody.innerHTML = MOVIES_DATA.map(movie => `
        <tr>
            <td>${movie.id}</td>
            <td class="fw-bold">${movie.title}</td>
            <td class="text-uppercase">${movie.genre}</td>
            <td>${movie.year}</td>
            <td><i class="bi bi-star-fill text-warning"></i> ${movie.rating}</td>
            <td>
                <button class="btn btn-sm btn-outline-action" onclick="openMovieModal(${movie.id})">View</button>
            </td>
        </tr>
    `).join('');
}

// 11. App Initialization
function initApp() {
    initTheme();
    updateWatchlistBadge();
    renderWatchlist();
    renderMovies(false);
    renderMoviesTable();
}

// Run App when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);
