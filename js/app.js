/* =========================================
   CineVerse Application Logic
   ========================================= */

   let currentMovies = [...MOVIES_DATA]; 
   let displayedMoviesCount = 6;
   let hasLoadedOnce = false;
   let watchlist = JSON.parse(localStorage.getItem('cineverse_watchlist')) || [];
   const MAX_WATCHLIST_LIMIT = 10;
   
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
   
   function showAlert(message, duration = 3000) {
       alertMessage.textContent = message;
       appAlertBar.classList.remove('d-none');
       setTimeout(() => {
           appAlertBar.classList.add('d-none');
       }, duration);
   }
   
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
   
   function renderMovies(isLoadMore = false) {
       if (!isLoadMore && !hasLoadedOnce) {
           movieGrid.innerHTML = '';
           skeletonLoader.classList.remove('d-none');
           emptyResults.classList.add('d-none');
           loadMoreBtn.classList.add('d-none');
   
           setTimeout(() => {
               skeletonLoader.classList.add('d-none');
               hasLoadedOnce = true;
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
               <div class="movie-card" role="button" tabindex="0"
                    onclick="openMovieModal(${movie.id})"
                    onkeydown="if(event.key==='Enter'||event.code==='Space'){event.preventDefault();openMovieModal(${movie.id});}">
                   <div class="movie-poster-wrap">
                       <img src="${movie.poster}" alt="${movie.title}" class="movie-poster" loading="lazy">
                       <span class="movie-rating-badge"><i class="bi bi-star-fill"></i> ${movie.rating.toFixed(1)}</span>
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
   
       if (displayedMoviesCount >= currentMovies.length) {
           loadMoreBtn.classList.add('d-none');
       } else {
           loadMoreBtn.classList.remove('d-none');
       }
   }
   
   function applyFilters() {
       const genre = genreFilter.value;
       const sort = sortSelect.value;
   
       currentMovies = MOVIES_DATA.filter(movie => genre === 'all' || movie.genre === genre);
   
       if (sort === 'rating-desc') {
           currentMovies.sort((a, b) => b.rating - a.rating);
       } else if (sort === 'year-desc') {
           currentMovies.sort((a, b) => b.year - a.year);
       } else if (sort === 'title-asc') {
           currentMovies.sort((a, b) => a.title.localeCompare(b.title));
       } else {
           currentMovies.sort((a, b) => a.id - b.id);
       }
   
       displayedMoviesCount = 6;
       renderMovies(false);
   }
   
   genreFilter.addEventListener('change', applyFilters);
   sortSelect.addEventListener('change', applyFilters);
   
   loadMoreBtn.addEventListener('click', () => {
       displayedMoviesCount += 6;
       renderMovies(true);
   });
   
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
                       <span><i class="bi bi-star-fill text-warning"></i> ${movie.rating.toFixed(1)}</span>
                       <span>${movie.year}</span>
                       <span>${movie.duration}</span>
                   </div>
               </div>
           </div>
           <div class="p-4 pt-2">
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
                       <button class="btn ${isInWatchlist ? 'btn-danger' : 'btn-outline-action'} flex-grow-1" id="modal-watchlist-btn" onclick="toggleWatchlist(${movie.id})">
                           <i class="bi ${isInWatchlist ? 'bi-heart-fill' : 'bi-heart'}"></i> ${isInWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
                       </button>
                       <button class="btn btn-primary-action flex-grow-1" onclick="handleWatchNow(${movie.id})"><i class="bi bi-play-fill"></i> Watch Now</button>
                   </div>
               </div>
           </div>
       `;
   
       const modal = bootstrap.Modal.getOrCreateInstance(movieModalEl);
       modal.show();
   }
   
   function handleWatchNow(movieId) {
       const movie = MOVIES_DATA.find(m => m.id === movieId);
       if (!movie) return;
       showAlert(`Playback for "${movie.title}" is not available in this preview.`);
   }
   
   function toggleWatchlist(movieId) {
       const index = watchlist.indexOf(movieId);
       
       if (index > -1) {
           watchlist.splice(index, 1);
           showToast("Removed from Watchlist");
       } else {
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
       
       // Update modal button in place (do NOT re-open the modal)
       const modalBtn = document.getElementById('modal-watchlist-btn');
       if (modalBtn) {
           const isIn = watchlist.includes(movieId);
           modalBtn.className = `btn ${isIn ? 'btn-danger' : 'btn-outline-action'} flex-grow-1`;
           modalBtn.replaceChildren();
           const icon = document.createElement('i');
           icon.className = `bi ${isIn ? 'bi-heart-fill' : 'bi-heart'}`;
           modalBtn.append(icon, ` ${isIn ? 'Remove from Watchlist' : 'Add to Watchlist'}`);
       }
   }
   
   function updateWatchlistBadge() {
       watchlistCountEl.textContent = watchlist.length;
   }
   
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
   
   function renderMoviesTable() {
       const tableBody = document.getElementById('movies-table-body');
       if (!tableBody) return;
   
       tableBody.innerHTML = MOVIES_DATA.map(movie => `
           <tr>
               <td>${movie.id}</td>
               <td class="fw-bold">${movie.title}</td>
               <td class="text-uppercase">${movie.genre}</td>
               <td>${movie.year}</td>
               <td><i class="bi bi-star-fill text-warning"></i> ${movie.rating.toFixed(1)}</td>
               <td>
                   <button class="btn btn-sm btn-outline-action" onclick="openMovieModal(${movie.id})">View</button>
               </td>
           </tr>
       `).join('');
   }
   
   function initHeroCta() {
       const form = document.getElementById('hero-cta-form');
       if (!form) return;
       form.addEventListener('submit', (event) => {
           event.preventDefault();
           const emailInput = document.getElementById('hero-email');
           const email = emailInput.value.trim();
           const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
           if (!email || !emailPattern.test(email)) {
               showAlert('Please enter a valid email address.');
               return;
           }
           showAlert('Thanks! We will notify you when new films are added.');
           emailInput.value = '';
       });
   }
   
   function setFooterYear() {
       const yearEl = document.getElementById('footer-year');
       if (yearEl) yearEl.textContent = String(new Date().getFullYear());
   }
   
   function initApp() {
       initTheme();
       updateWatchlistBadge();
       renderWatchlist();
       renderMovies(false);
       renderMoviesTable();
       initHeroCta();
       setFooterYear();
   }
   
   document.addEventListener('DOMContentLoaded', initApp);