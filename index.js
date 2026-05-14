const accessKey = "RZEIOVfPhS7vMLkFdd2TSKGFBS4o9_FmcV1Nje3FSjw";
const perPage = 12;

const formEl = document.querySelector("form");
const searchInputEl = document.getElementById("search-input");
const searchResultsEl = document.querySelector(".search-results");
const showMoreButtonEl = document.getElementById("show-more-button");
const statusMessageEl = document.getElementById("status-message");
const resultsTitleEl = document.getElementById("results-title");
const resultCountEl = document.getElementById("result-count");
const quickSearchButtons = document.querySelectorAll(".quick-searches button");

let inputData = "";
let page = 1;
let totalPages = 0;
let isLoading = false;

function setLoading(loading) {
  isLoading = loading;
  formEl.classList.toggle("is-loading", loading);
  showMoreButtonEl.disabled = loading;
  document.getElementById("search-button").disabled = loading;

  if (loading && page === 1) {
    searchResultsEl.innerHTML = createSkeletonCards();
  }
}

function createSkeletonCards() {
  return Array.from(
    { length: 6 },
    () => `
      <article class="search-result skeleton" aria-hidden="true">
        <div class="skeleton-image"></div>
        <div class="search-result-content">
          <span></span>
          <strong></strong>
        </div>
      </article>
    `
  ).join("");
}

function updateStatus(message = "", type = "info") {
  statusMessageEl.textContent = message;
  statusMessageEl.dataset.type = type;
  statusMessageEl.hidden = !message;
}

function formatNumber(value) {
  return new Intl.NumberFormat("en").format(value);
}

function createImageCard(result) {
  const imageWrapper = document.createElement("article");
  imageWrapper.classList.add("search-result");

  const imageLink = document.createElement("a");
  imageLink.classList.add("image-link");
  imageLink.href = result.links.html;
  imageLink.target = "_blank";
  imageLink.rel = "noopener noreferrer";
  imageLink.setAttribute(
    "aria-label",
    `Open ${result.alt_description || "Unsplash image"} by ${result.user.name}`
  );

  const image = document.createElement("img");
  image.src = result.urls.regular;
  image.alt = result.alt_description || "Unsplash photo";
  image.loading = "lazy";

  const content = document.createElement("div");
  content.classList.add("search-result-content");

  const category = document.createElement("span");
  category.textContent = result.description || result.alt_description || "Untitled photo";

  const photographer = document.createElement("strong");
  photographer.textContent = `By ${result.user.name}`;

  const meta = document.createElement("p");
  meta.textContent = `${formatNumber(result.likes)} likes`;

  imageLink.appendChild(image);
  content.appendChild(category);
  content.appendChild(photographer);
  content.appendChild(meta);
  imageWrapper.appendChild(imageLink);
  imageWrapper.appendChild(content);

  return imageWrapper;
}

async function searchImages() {
  const query = searchInputEl.value.trim();

  if (!query || isLoading) {
    return;
  }

  inputData = query;
  setLoading(true);
  updateStatus(page === 1 ? `Searching for "${inputData}"...` : "Loading more images...");

  const url = `https://api.unsplash.com/search/photos?page=${page}&per_page=${perPage}&query=${encodeURIComponent(
    inputData
  )}&client_id=${accessKey}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("The image service is unavailable right now.");
    }

    const data = await response.json();
    totalPages = data.total_pages;

    if (page === 1) {
      searchResultsEl.innerHTML = "";
    }

    if (!data.results.length) {
      resultsTitleEl.textContent = "No matches found";
      resultCountEl.textContent = "Try a broader keyword or a different topic.";
      updateStatus("", "info");
      showMoreButtonEl.style.display = "none";
      return;
    }

    const fragment = document.createDocumentFragment();
    data.results.forEach((result) => fragment.appendChild(createImageCard(result)));
    searchResultsEl.appendChild(fragment);

    resultsTitleEl.textContent = `Results for "${inputData}"`;
    resultCountEl.textContent = `${formatNumber(data.total)} images found`;
    updateStatus("", "info");

    page += 1;
    showMoreButtonEl.style.display = page <= totalPages ? "block" : "none";
  } catch (error) {
    if (page === 1) {
      searchResultsEl.innerHTML = "";
    }
    updateStatus(error.message || "Something went wrong. Please try again.", "error");
    showMoreButtonEl.style.display = "none";
  } finally {
    setLoading(false);
  }
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  page = 1;
  searchImages();
});

showMoreButtonEl.addEventListener("click", () => {
  searchImages();
});

quickSearchButtons.forEach((button) => {
  button.addEventListener("click", () => {
    searchInputEl.value = button.dataset.query;
    page = 1;
    searchImages();
  });
});
