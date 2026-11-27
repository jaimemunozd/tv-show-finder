const searchForm = document.querySelector("#searchForm");
const searchInput = document.querySelector("#searchInput");
const moviesGrid = document.querySelector("#moviesGrid");
const resultsInfo = document.querySelector("#resultsInfo");
const sortSelect = document.querySelector("#sortSelect");
let currentResults = [];

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const searchTerm = searchInput.value.trim();

  if (searchTerm === "") {
    return;
  }
  searchMovies(searchTerm);
});

sortSelect.addEventListener("change", () => {
  const sortedResults = [...currentResults];

  if (sortSelect.value === "a-z") {
    sortedResults.sort((a, b) => {
      return a.show.name.localeCompare(b.show.name);
    });
  } else if (sortSelect.value === "z-a") {
    sortedResults.sort((a, b) => {
      return b.show.name.localeCompare(a.show.name);
    });
  } else if (sortSelect.value === "oldest") {
    sortedResults.sort((a, b) => {
      return new Date(a.show.premiered) - new Date(b.show.premiered);
    });
  } else if (sortSelect.value === "newest") {
    sortedResults.sort((a, b) => {
      return new Date(b.show.premiered) - new Date(a.show.premiered);
    });
  }

  renderShows(sortedResults);
});

async function searchMovies(query) {
  moviesGrid.textContent = "Loading...";

  try {
    const response = await fetch(
      `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`,
    );

    if (!response.ok) {
      throw new Error("Failed to fetch shows.");
    }

    const data = await response.json();

    currentResults = data;
    sortSelect.value = "default";

    resultsInfo.textContent = `Showing: ${query}`;

    if (data.length === 0) {
      moviesGrid.textContent = "No shows found.";
      return;
    }

    renderShows(data);
  } catch (error) {
    moviesGrid.textContent = "Something went wrong. Please try again.";
    console.error(error);
  }
}

function renderShows(results) {
  const showCards = results.map((result) => {
    let poster;

    if (result.show.image === null) {
      poster = `
          <div class="movie-card__poster-placeholder">
            Poster not available
          </div>
        `;
    } else {
      poster = `
          <img
            class="movie-card__img"
            src="${result.show.image.medium}"
            alt="${result.show.name}"
          />
        `;
    }

    return `
        <div class="movie-card">
          ${poster}
          <h2 class="movie-card__title">${result.show.name}</h2>
          <p class="movie-card__year">${result.show.premiered ?? "Release date unavailable"}</p>
        </div>
      `;
  });

  moviesGrid.innerHTML = showCards.join("");
}
