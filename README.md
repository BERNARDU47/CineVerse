# 🎬 CineVerse — Movie Catalog & Showcase

A modern, fully responsive movie catalog web application built with Vanilla JavaScript and Bootstrap 5. 
It allows users to explore a curated collection of movies, filter and sort them, and save their favorites to a persistent Watchlist.

🔗 **[Live Demo (GitHub Pages)](https://bernardu47.github.io/CineVerse/)**

---

## ✨ Key Features

- **Extensive Movie Catalog:** A clean, data-driven interface to browse movies.
- **Advanced Filtering & Sorting:** Filter by genre (Action, Sci-Fi, Drama, Comedy) and sort by rating, release year, or alphabetical order.
- **Watchlist System:** Save up to 10 movies to your personal watchlist. Data persists across page reloads using `LocalStorage`.
- **Interactive Details Modal:** Click on any movie to view its full details (Story, Cast, Director) using a tabbed interface.
- **Dynamic Theme (Dark/Light Mode):** A seamless toggle between light and dark themes, saved automatically to the user's preference.
- **Catalog Table:** A structured, easy-to-read data table listing all available movies in the database.
- **Skeleton Loading:** Simulates a network request to provide a smooth, modern loading experience.
- **Vanilla JS Powered:** No frameworks, no build tools — just pure, optimized JavaScript.
- **Security Measures:** Includes basic anti-theft scripts (disables right-click and F12 developer tools) to protect the source code.

---

## 🛠️ Tech Stack

- **HTML5:** Semantic markup.
- **CSS3:** Custom properties (CSS Variables) for dynamic theming, Flexbox, and Grid.
- **Vanilla JavaScript (ES6+):** DOM manipulation, Array methods (Filter, Sort, Map), and `LocalStorage` API.
- **Bootstrap 5.3:** Layout grids, Offcanvas (Watchlist), Modals (Movie Details), and utility classes.
- **Bootstrap Icons:** Clean, scalable iconography.

---

## 📂 Project Structure

```text
cineverse/
│
├── index.html          # Main HTML document
├── css/
│   └── style.css       # Custom design system, themes, and animations
└── js/
    ├── data.js         # Movie database array (Mock data)
    └── app.js          # Application logic (State, UI rendering, LocalStorage)
