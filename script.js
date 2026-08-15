/* ---------- API settings ---------- */

const ESCO_SEARCH_API = "https://ec.europa.eu/esco/api/search";
const ESCO_OCCUPATION_API = "https://ec.europa.eu/esco/api/resource/occupation";
const ARBEITNOW_API = "https://www.arbeitnow.com/api/job-board-api";
const REMOTIVE_API = "https://remotive.com/api/remote-jobs";

const SAVED_CAREERS_KEY = "careerPathExplorerSavedCareers";
const JOB_SAMPLE_PAGES = 4;
const JOBS_PAGE_SIZE = 8;

/* ---------- DOM elements ---------- */

const careerForm = document.querySelector("#careerForm");
const careerInput = document.querySelector("#careerInput");
const careerStatus = document.querySelector("#careerStatus");

const careerResultsSection = document.querySelector("#careerResultsSection");
const careerResults = document.querySelector("#careerResults");
const careerResultCount = document.querySelector("#careerResultCount");

const careerDetailsSection = document.querySelector("#careerDetailsSection");
const careerDetails = document.querySelector("#careerDetails");

const marketSection = document.querySelector("#marketSection");
const arbeidsplassenLink = document.querySelector("#arbeidsplassenLink");
const loadJobsButton = document.querySelector("#loadJobsButton");
const loadRemoteJobsButton = document.querySelector("#loadRemoteJobsButton");
const jobStatus = document.querySelector("#jobStatus");
const jobResults = document.querySelector("#jobResults");
const showMoreJobsButton = document.querySelector("#showMoreJobsButton");
const showFewerJobsButton = document.querySelector("#showFewerJobsButton");

const savedCareersContainer = document.querySelector("#savedCareers");
const clearSavedButton = document.querySelector("#clearSavedButton");
const analyzeCareersButton = document.querySelector("#analyzeCareersButton");

const marketOverviewSection = document.querySelector("#marketOverviewSection");
const marketOverviewStatus = document.querySelector("#marketOverviewStatus");
const marketOverviewStats = document.querySelector("#marketOverviewStats");
const careerComparison = document.querySelector("#careerComparison");
const overviewJobsWrap = document.querySelector("#overviewJobsWrap");
const overviewJobsHeading = document.querySelector("#overviewJobsHeading");
const overviewJobStatus = document.querySelector("#overviewJobStatus");
const overviewJobResults = document.querySelector("#overviewJobResults");
const overviewShowMoreButton = document.querySelector("#overviewShowMoreButton");
const overviewShowFewerButton = document.querySelector("#overviewShowFewerButton");

/* ---------- App state ---------- */

let selectedCareer = null;
let savedCareers = loadSavedCareers();
let jobMarketSample = [];
let latestCareerAnalyses = [];
let currentMarketJobs = [];
let marketVisibleCount = JOBS_PAGE_SIZE;
let currentMarketJobType = "european";
let currentOverviewJobs = [];
let overviewVisibleCount = JOBS_PAGE_SIZE;

/* ---------- Helpers ---------- */

function setStatus(element, message, type = "") {
  element.className = "status";

  if (type) {
    element.classList.add(type);
  }

  // Loading status keeps the text and adds a small CSS spinner.
  if (type === "loading") {
    element.innerHTML = `
      <span class="spinner" aria-hidden="true"></span>
      <span>${escapeHtml(message)}</span>
    `;
    return;
  }

  element.textContent = message;
}

function getIcon(name, className = "btn-icon") {
  const icons = {
    search: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.2-3.2"></path></svg>`,
    compass: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"></circle><path d="M14.5 9.5L11 11l-1.5 3.5 3.5-1.5 1.5-3.5z"></path></svg>`,
    briefcase: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 7V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1"></path><rect x="4" y="7" width="16" height="13" rx="2"></rect></svg>`,
    eye: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
    bookmark: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 4h12v16l-6-4-6 4z"></path></svg>`,
    check: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12l5 5L20 7"></path></svg>`,
    info: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 3h8l5 5v13H7z"></path><path d="M15 3v5h5"></path><path d="M9 13h6M9 17h4"></path></svg>`,
    star: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4l2.2 6h6.2l-5 3.6 1.9 6L12 16.2 6.7 19.6l1.9-6-5-3.6h6.2z"></path></svg>`,
    layers: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4l9 5-9 5-9-5 9-5z"></path><path d="M3 14l9 5 9-5"></path></svg>`,
    globe: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path></svg>`,
    external: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 4h6v6"></path><path d="M10 14L20 4"></path><path d="M20 10v10H4V4h10"></path></svg>`,
    chart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19V5"></path><path d="M4 19h16"></path><path d="M8 15v-4"></path><path d="M12 15V8"></path><path d="M16 15V7"></path></svg>`,
    list: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 7h12M8 12h12M8 17h12"></path><circle cx="4" cy="7" r="1"></circle><circle cx="4" cy="12" r="1"></circle><circle cx="4" cy="17" r="1"></circle></svg>`,
    target: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"></circle><circle cx="12" cy="12" r="4"></circle><circle cx="12" cy="12" r="1"></circle></svg>`,
    pin: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s7-7.2 7-12a7 7 0 1 0-14 0c0 4.8 7 12 7 12z"></path><circle cx="12" cy="9" r="2.2"></circle></svg>`,
    trophy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 4h8v5a4 4 0 0 1-8 0V4z"></path><path d="M8 6H5a3 3 0 0 0 3 3"></path><path d="M16 6h3a3 3 0 0 1-3 3"></path><path d="M12 13v3"></path><path d="M8 20h8"></path></svg>`,
    wifi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12a9.5 9.5 0 0 1 14 0"></path><path d="M8 15.5a5.5 5.5 0 0 1 8 0"></path><circle cx="12" cy="19" r="1"></circle></svg>`,
    tag: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12l9-9h8v8l-9 9-8-8z"></path><circle cx="16" cy="8" r="1.2"></circle></svg>`,
    trash: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 7h14"></path><path d="M9 7V5h6v2"></path><path d="M7 7l1 13h8l1-13"></path></svg>`
  };

  return `<span class="${className}" aria-hidden="true">${icons[name]}</span>`;
}

function getScrollBehavior() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "auto";
  }

  return "smooth";
}

function scrollToElement(element) {
  element.scrollIntoView({
    behavior: getScrollBehavior(),
    block: "start"
  });
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getEmbeddedItems(data) {
  if (!data || !data._embedded) {
    return [];
  }

  if (Array.isArray(data._embedded)) {
    return data._embedded;
  }

  const values = Object.values(data._embedded);

  return values.flatMap((value) => {
    return Array.isArray(value) ? value : [value];
  });
}

function getLabel(item) {
  if (!item) {
    return "Unknown occupation";
  }

  if (item.title) {
    return item.title;
  }

  if (item.preferredLabel?.en) {
    return item.preferredLabel.en;
  }

  if (item.preferredTerm?.en?.label) {
    return item.preferredTerm.en.label;
  }

  const preferredLabel = item.preferredLabel
    ? Object.values(item.preferredLabel)[0]
    : null;

  return preferredLabel || "Unknown occupation";
}

function getDescription(item) {
  if (!item || !item.description) {
    return "No description available.";
  }

  const englishDescription = item.description.en;

  if (typeof englishDescription === "string") {
    return englishDescription;
  }

  if (englishDescription?.literal) {
    return englishDescription.literal;
  }

  const firstDescription = Object.values(item.description)[0];

  if (typeof firstDescription === "string") {
    return firstDescription;
  }

  return firstDescription?.literal || "No description available.";
}

function getCareerUri(item) {
  return item?.uri || item?._links?.self?.uri || "";
}

function createArbeidsplassenUrl(title) {
  const search = encodeURIComponent(title);
  return `https://arbeidsplassen.nav.no/stillinger?q=${search}`;
}

const GENERIC_ROLE_WORDS = [
  "developer",
  "designer",
  "manager",
  "engineer",
  "programmer",
  "specialist",
  "consultant",
  "analyst",
  "officer",
  "assistant",
  "technician",
  "coordinator",
  "director",
  "advisor",
  "architect",
  "administrator"
];

const CAREER_MATCH_ALIASES = {
  "web developer": [
    "web developer",
    "frontend developer",
    "front end developer",
    "front-end developer",
    "full stack developer",
    "full-stack developer",
    "fullstack developer",
    "web engineer"
  ],
  "mobile application developer": [
    "mobile developer",
    "mobile app developer",
    "application developer",
    "app developer",
    "android developer",
    "ios developer"
  ],
  "digital media designer": [
    "digital media designer",
    "digital designer",
    "media designer",
    "graphic designer",
    "multimedia designer"
  ],
  "digital games developer": [
    "game developer",
    "games developer",
    "gaming developer",
    "game programmer",
    "games programmer"
  ]
};

const CAREER_ROLE_KEYWORDS = {
  "web developer": ["developer", "engineer"],
  "mobile application developer": ["developer", "engineer", "programmer"],
  "digital media designer": ["designer"],
  "digital games developer": ["developer", "programmer", "engineer"]
};

const CAREER_SPECIFIC_KEYWORDS = {
  "web developer": ["web", "frontend", "front end", "fullstack", "full stack"],
  "mobile application developer": ["mobile", "application", "app", "android", "ios"],
  "digital media designer": ["digital", "media", "graphic", "multimedia"],
  "digital games developer": ["game", "games", "gaming"]
};

function normalizeTitle(title) {
  return String(title)
    .toLowerCase()
    .replace(/[-_/]/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getCareerWords(title) {
  const stopWords = ["and", "the", "of", "for", "with", "in", "on", "to", "or"];

  return normalizeTitle(title)
    .split(" ")
    .filter((word) => word.length > 2)
    .filter((word) => !stopWords.includes(word));
}

function titleHasWord(title, word) {
  const normalizedTitle = normalizeTitle(title);
  const needle = normalizeTitle(word);

  if (!needle) {
    return false;
  }

  if (needle.includes(" ")) {
    return normalizedTitle.includes(needle);
  }

  const titleWords = normalizedTitle.split(" ");

  return titleWords.some((titleWord) => {
    return titleWord === needle ||
      titleWord === needle + "s" ||
      needle === titleWord + "s";
  });
}

function getCareerLookupKey(careerTitle) {
  return normalizeTitle(careerTitle);
}

function matchesCareerAlias(careerTitle, jobTitle) {
  const aliases = CAREER_MATCH_ALIASES[getCareerLookupKey(careerTitle)] || [];

  return aliases.some((alias) => {
    return normalizeTitle(jobTitle).includes(normalizeTitle(alias));
  });
}

function matchesCareerKeywords(careerTitle, jobTitle) {
  const careerKey = getCareerLookupKey(careerTitle);
  const careerWords = getCareerWords(careerTitle);
  const roleWords = CAREER_ROLE_KEYWORDS[careerKey] ||
    careerWords.filter((word) => GENERIC_ROLE_WORDS.includes(word));
  const specificWords = CAREER_SPECIFIC_KEYWORDS[careerKey] ||
    careerWords.filter((word) => !GENERIC_ROLE_WORDS.includes(word));

  const hasRoleWord = roleWords.some((word) => titleHasWord(jobTitle, word));
  const hasSpecificWord = specificWords.some((word) => titleHasWord(jobTitle, word));

  // A generic word such as "developer" is not enough on its own.
  if (roleWords.length > 0 && specificWords.length > 0) {
    return hasRoleWord && hasSpecificWord;
  }

  if (roleWords.length > 0) {
    return false;
  }

  return careerWords.length > 0 &&
    careerWords.every((word) => titleHasWord(jobTitle, word));
}

function isCareerMatch(careerTitle, job) {
  const jobTitle = job.title || "";
  const normalizedCareer = normalizeTitle(careerTitle);
  const normalizedJobTitle = normalizeTitle(jobTitle);

  if (!normalizedCareer || !normalizedJobTitle) {
    return false;
  }

  if (normalizedJobTitle.includes(normalizedCareer)) {
    return true;
  }

  if (matchesCareerAlias(careerTitle, jobTitle)) {
    return true;
  }

  return matchesCareerKeywords(careerTitle, jobTitle);
}

/* ---------- ESCO career search ---------- */

async function searchCareers(searchText) {
  setStatus(careerStatus, "Searching ESCO careers...", "loading");

  careerResultsSection.hidden = true;
  careerDetailsSection.hidden = true;
  marketSection.hidden = true;
  careerResults.innerHTML = "";
  careerDetails.innerHTML = "";
  resetMarketJobList();

  const params = new URLSearchParams({
    text: searchText,
    language: "en",
    type: "occupation",
    limit: "10",
    full: "true",
    selectedVersion: "latest"
  });

  try {
    const response = await fetch(`${ESCO_SEARCH_API}?${params}`);

    if (!response.ok) {
      throw new Error(`ESCO request failed: ${response.status}`);
    }

    const data = await response.json();
    const careers = getEmbeddedItems(data);

    renderCareerResults(careers);

    if (careers.length === 0) {
      setStatus(careerStatus, "No careers were found. Try another search.", "error");
      return;
    }

    setStatus(
      careerStatus,
      `Found ${careers.length} career result${careers.length === 1 ? "" : "s"}.`,
      "success"
    );
  } catch (error) {
    console.error(error);
    setStatus(
      careerStatus,
      "Could not load ESCO careers. Check the internet connection and try again.",
      "error"
    );
  }
}

function renderCareerResults(careers) {
  careerResults.innerHTML = "";

  careers.forEach((career) => {
    const title = getLabel(career);
    const description = getDescription(career);
    const uri = getCareerUri(career);

    const card = document.createElement("article");
    card.className = "career-card";
    card.dataset.title = title;
    card.dataset.uri = uri;

    card.innerHTML = `
      <h3 class="card-title">${getIcon("briefcase", "icon")} ${escapeHtml(title)}</h3>
      <p>${escapeHtml(description)}</p>
      <div class="card-actions">
        <button class="details-button" type="button">${getIcon("eye")} View details</button>
        <button class="save-button" type="button">Save career</button>
      </div>
    `;

    const detailsButton = card.querySelector(".details-button");
    const saveButton = card.querySelector(".save-button");

    updateSaveButton(saveButton, isCareerSaved({ title, uri }));

    detailsButton.addEventListener("click", () => {
      selectCareer({ title, uri, description });
    });

    saveButton.addEventListener("click", () => {
      saveCareer({ title, uri });
    });

    careerResults.appendChild(card);
  });

  careerResultCount.textContent = careers.length;
  careerResultsSection.hidden = false;
}

/* ---------- ESCO career details ---------- */

async function selectCareer(career) {
  selectedCareer = career;

  careerDetailsSection.hidden = false;
  marketSection.hidden = false;

  arbeidsplassenLink.href = createArbeidsplassenUrl(career.title);
  resetMarketJobList();
  setStatus(jobStatus, "");

  careerDetails.innerHTML = `
    <div class="detail-box">
      <h3 class="card-title">${getIcon("briefcase", "icon")} ${escapeHtml(career.title)}</h3>
      <p class="status loading">
        <span class="spinner" aria-hidden="true"></span>
        <span>Loading career details and skills...</span>
      </p>
    </div>
  `;

  careerDetailsSection.scrollIntoView({
    behavior: getScrollBehavior(),
    block: "start"
  });

  if (!career.uri) {
    renderCareerDetails(career, []);
    return;
  }

  const params = new URLSearchParams({
    uri: career.uri,
    language: "en",
    selectedVersion: "latest"
  });

  try {
    const response = await fetch(`${ESCO_OCCUPATION_API}?${params}`);

    if (!response.ok) {
      throw new Error(`ESCO details request failed: ${response.status}`);
    }

    const details = await response.json();

    const essentialSkills = details._links?.hasEssentialSkill || [];
    const optionalSkills = details._links?.hasOptionalSkill || [];

    renderCareerDetails(details, essentialSkills, optionalSkills);
  } catch (error) {
    console.error(error);
    renderCareerDetails(career, [], []);
  }
}

function renderCareerDetails(details, essentialSkills = [], optionalSkills = []) {
  const title = getLabel(details) || selectedCareer?.title;
  const description = getDescription(details);

  const essentialItems = essentialSkills.slice(0, 12).map((skill) => {
    return `<li>${escapeHtml(skill.title || "Skill")}</li>`;
  }).join("");

  const optionalItems = optionalSkills.slice(0, 8).map((skill) => {
    return `<li>${escapeHtml(skill.title || "Skill")}</li>`;
  }).join("");

  careerDetails.innerHTML = `
    <div class="detail-box">
      <h3 class="card-title">${getIcon("info", "icon")} ${escapeHtml(title)}</h3>
      <p>${escapeHtml(description)}</p>

      <div class="skill-section">
        <h4 class="skill-heading">${getIcon("star", "icon")} Essential skills</h4>
        ${
          essentialItems
            ? `<ul class="skill-list">${essentialItems}</ul>`
            : `<p class="muted">No essential skills were returned for this result.</p>`
        }
      </div>

      <div class="skill-section">
        <h4 class="skill-heading">${getIcon("layers", "icon")} Optional skills</h4>
        ${
          optionalItems
            ? `<ul class="skill-list">${optionalItems}</ul>`
            : `<p class="muted">No optional skills were returned for this result.</p>`
        }
      </div>
    </div>
  `;
}

/* ---------- Current European job examples ---------- */

async function loadJobMarketSample() {
  if (jobMarketSample.length > 0) {
    return jobMarketSample;
  }

  const allJobs = [];

  // The API is paginated and has no search query.
  // Load a few pages once, then compare locally.
  for (let page = 1; page <= JOB_SAMPLE_PAGES; page++) {
    const response = await fetch(`${ARBEITNOW_API}?page=${page}`);

    if (!response.ok) {
      throw new Error(`Arbeitnow request failed: ${response.status}`);
    }

    const data = await response.json();
    allJobs.push(...(data.data || []));
  }

  jobMarketSample = allJobs;
  return jobMarketSample;
}

async function loadJobExamples() {
  if (!selectedCareer) {
    return;
  }

  currentMarketJobType = "european";
  marketVisibleCount = JOBS_PAGE_SIZE;
  currentMarketJobs = [];
  jobResults.innerHTML = "";
  resetPaginationButtons(showMoreJobsButton, showFewerJobsButton);
  setStatus(jobStatus, "Loading current European job examples...", "loading");

  try {
    const allJobs = await loadJobMarketSample();
    const matchingJobs = allJobs.filter((job) => {
      return isCareerMatch(selectedCareer.title, job);
    });

    currentMarketJobs = sortRemoteJobsFirst(matchingJobs);
    renderCurrentMarketJobs();

    if (currentMarketJobs.length === 0) {
      setStatus(
        jobStatus,
        "No close matches were found in the first job pages. Try the official Arbeidsplassen search above."
      );
      return;
    }

    updateMarketJobStatus();
  } catch (error) {
    console.error(error);
    setStatus(
      jobStatus,
      "Could not load European job examples. You can still search on Arbeidsplassen.",
      "error"
    );
  }
}

async function loadRemoteJobExamples() {
  if (!selectedCareer) {
    return;
  }

  currentMarketJobType = "remote";
  marketVisibleCount = JOBS_PAGE_SIZE;
  currentMarketJobs = [];
  jobResults.innerHTML = "";
  resetPaginationButtons(showMoreJobsButton, showFewerJobsButton);
  setStatus(jobStatus, "Loading remote job examples...", "loading");

  const params = new URLSearchParams({
    search: selectedCareer.title
  });

  try {
    const response = await fetch(`${REMOTIVE_API}?${params}`);

    if (!response.ok) {
      throw new Error(`Remotive request failed: ${response.status}`);
    }

    const data = await response.json();
    currentMarketJobs = data.jobs || [];
    renderCurrentMarketJobs();

    if (currentMarketJobs.length === 0) {
      setStatus(
        jobStatus,
        "No remote job examples were found. You can still search on Arbeidsplassen."
      );
      return;
    }

    updateMarketJobStatus();
  } catch (error) {
    console.error(error);
    setStatus(
      jobStatus,
      "Could not load remote job examples. You can still search on Arbeidsplassen.",
      "error"
    );
  }
}

function sortRemoteJobsFirst(jobs) {
  const remoteJobs = jobs.filter((job) => job.remote);
  const otherJobs = jobs.filter((job) => !job.remote);

  return remoteJobs.concat(otherJobs);
}

function resetMarketJobList() {
  currentMarketJobs = [];
  marketVisibleCount = JOBS_PAGE_SIZE;
  currentMarketJobType = "european";
  jobResults.innerHTML = "";
  resetPaginationButtons(showMoreJobsButton, showFewerJobsButton);
}

function resetOverviewJobList() {
  currentOverviewJobs = [];
  overviewVisibleCount = JOBS_PAGE_SIZE;
  overviewJobResults.innerHTML = "";
  resetPaginationButtons(overviewShowMoreButton, overviewShowFewerButton);
  overviewJobsWrap.hidden = true;
}

function resetPaginationButtons(moreButton, fewerButton) {
  moreButton.hidden = true;
  moreButton.disabled = false;
  moreButton.textContent = "Show more jobs";
  fewerButton.hidden = true;
}

// Show 8 jobs first, then more/fewer controls for the already loaded list.
function updatePaginationButtons(visibleCount, totalJobs, moreButton, fewerButton) {
  const hasMoreThanOnePage = totalJobs > JOBS_PAGE_SIZE;
  const allShown = visibleCount >= totalJobs;
  const showingExtraJobs = visibleCount > JOBS_PAGE_SIZE;

  if (!hasMoreThanOnePage) {
    resetPaginationButtons(moreButton, fewerButton);
    return;
  }

  fewerButton.hidden = !showingExtraJobs;
  moreButton.hidden = false;

  if (allShown) {
    moreButton.textContent = "All jobs shown ✓";
    moreButton.disabled = true;
    return;
  }

  moreButton.textContent = "Show more jobs";
  moreButton.disabled = false;
}

function renderCurrentMarketJobs() {
  const visibleJobs = currentMarketJobs.slice(0, marketVisibleCount);

  if (currentMarketJobType === "remote") {
    renderRemoteJobs(visibleJobs, jobResults);
  } else {
    renderJobs(visibleJobs, jobResults);
  }

  updatePaginationButtons(
    marketVisibleCount,
    currentMarketJobs.length,
    showMoreJobsButton,
    showFewerJobsButton
  );
}

function renderCurrentOverviewJobs() {
  const visibleJobs = currentOverviewJobs.slice(0, overviewVisibleCount);
  renderJobs(visibleJobs, overviewJobResults);
  updatePaginationButtons(
    overviewVisibleCount,
    currentOverviewJobs.length,
    overviewShowMoreButton,
    overviewShowFewerButton
  );
}

function updateMarketJobStatus() {
  const shown = Math.min(marketVisibleCount, currentMarketJobs.length);
  const total = currentMarketJobs.length;

  if (currentMarketJobType === "remote") {
    setStatus(
      jobStatus,
      `Showing ${shown} of ${total} remote job example${total === 1 ? "" : "s"}. Source: Remotive.`,
      "success"
    );
    return;
  }

  setStatus(
    jobStatus,
    `Showing ${shown} of ${total} current job example${total === 1 ? "" : "s"}.`,
    "success"
  );
}

function updateOverviewJobStatus() {
  if (currentOverviewJobs.length === 0) {
    setStatus(
      overviewJobStatus,
      "No matching jobs found in the currently loaded sample."
    );
    return;
  }

  const shown = Math.min(overviewVisibleCount, currentOverviewJobs.length);

  setStatus(
    overviewJobStatus,
    `Showing ${shown} of ${currentOverviewJobs.length} job example${currentOverviewJobs.length === 1 ? "" : "s"} from the loaded sample.`,
    "success"
  );
}

function formatJobDate(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function renderJobs(jobs, container = jobResults) {
  container.innerHTML = "";

  jobs.forEach((job) => {
    const card = document.createElement("article");
    card.className = "job-card";

    card.innerHTML = `
      <h3>${escapeHtml(job.title)}</h3>
      <div class="job-meta">
        <span>${escapeHtml(job.company_name || "Unknown company")}</span>
        <span>${escapeHtml(job.location || "Location not specified")}</span>
        <span>${job.remote ? "Remote possible" : "On-site / not specified"}</span>
      </div>
      <a href="${escapeHtml(job.url)}" target="_blank" rel="noopener noreferrer">
        ${getIcon("external")}
        Open job
      </a>
    `;

    container.appendChild(card);
  });
}

function renderRemoteJobs(jobs, container) {
  container.innerHTML = "";

  jobs.forEach((job) => {
    const card = document.createElement("article");
    card.className = "job-card";
    const location = job.candidate_required_location || "Location not specified";
    const published = formatJobDate(job.publication_date);

    card.innerHTML = `
      <h3>${escapeHtml(job.title)}</h3>
      <div class="job-meta">
        <span>${escapeHtml(job.company_name || "Unknown company")}</span>
        <span>${escapeHtml(location)}</span>
        ${published ? `<span>Published ${escapeHtml(published)}</span>` : ""}
      </div>
      <p class="job-source">Source: Remotive</p>
      <a href="${escapeHtml(job.url)}" target="_blank" rel="noopener noreferrer">
        ${getIcon("external")}
        Open job
      </a>
    `;

    container.appendChild(card);
  });
}

function getTopLocation(jobs) {
  if (!jobs.length) {
    return "Not available";
  }

  const locationCounts = jobs.reduce((counts, job) => {
    const location = job.location || "Location not specified";
    counts[location] = (counts[location] || 0) + 1;
    return counts;
  }, {});

  return Object.keys(locationCounts).reduce((topLocation, location) => {
    if (locationCounts[location] > locationCounts[topLocation]) {
      return location;
    }

    return topLocation;
  });
}

function getCommonTags(jobs) {
  const allTags = jobs.flatMap((job) => {
    return Array.isArray(job.tags) ? job.tags : [];
  });

  if (allTags.length === 0) {
    return [];
  }

  const tagCounts = allTags.reduce((counts, tag) => {
    const key = String(tag).trim().toLowerCase();

    if (key) {
      counts[key] = (counts[key] || 0) + 1;
    }

    return counts;
  }, {});

  return Object.keys(tagCounts)
    .sort((firstTag, secondTag) => tagCounts[secondTag] - tagCounts[firstTag])
    .slice(0, 5);
}

function getUniqueMatchingJobs(analyses) {
  const uniqueJobs = [];
  const seenKeys = {};

  analyses.forEach((analysis) => {
    analysis.matchingJobs.forEach((job) => {
      const key = job.url || job.slug || `${job.title}-${job.company_name}`;

      if (!seenKeys[key]) {
        seenKeys[key] = true;
        uniqueJobs.push(job);
      }
    });
  });

  return uniqueJobs;
}

async function analyzeSavedCareers() {
  if (savedCareers.length === 0) {
    return;
  }

  marketOverviewSection.hidden = false;
  resetOverviewJobList();
  careerComparison.innerHTML = "";
  marketOverviewStats.innerHTML = "";
  analyzeCareersButton.disabled = true;

  setStatus(marketOverviewStatus, "Loading Arbeitnow job sample...", "loading");

  try {
    const jobs = await loadJobMarketSample();

    const analyses = savedCareers.map((career) => {
      const matchingJobs = jobs.filter((job) => isCareerMatch(career.title, job));
      const remoteJobs = matchingJobs.filter((job) => job.remote);

      return {
        title: career.title,
        matchingJobs,
        matchingJobCount: matchingJobs.length,
        remoteJobCount: remoteJobs.length,
        topLocation: getTopLocation(matchingJobs)
      };
    });

    latestCareerAnalyses = analyses;

    const uniqueMatchingJobs = getUniqueMatchingJobs(analyses);
    const remoteJobs = uniqueMatchingJobs.filter((job) => job.remote);

    const careerWithMostMatches = analyses.reduce((best, current) => {
      return current.matchingJobCount > best.matchingJobCount ? current : best;
    });

    const careerWithMostRemote = analyses.reduce((best, current) => {
      return current.remoteJobCount > best.remoteJobCount ? current : best;
    });

    renderCareerMarketOverview({
      savedCount: savedCareers.length,
      sampleSize: jobs.length,
      totalMatchingJobs: uniqueMatchingJobs.length,
      remoteCount: remoteJobs.length,
      careerWithMostMatches,
      careerWithMostRemote,
      mostCommonLocation: getTopLocation(uniqueMatchingJobs),
      commonTags: getCommonTags(uniqueMatchingJobs),
      careers: analyses
    });

    setStatus(
      marketOverviewStatus,
      `Compared ${savedCareers.length} saved career${savedCareers.length === 1 ? "" : "s"} with ${jobs.length} loaded job examples.`,
      "success"
    );
  } catch (error) {
    console.error(error);
    setStatus(
      marketOverviewStatus,
      "Could not load the Arbeitnow job sample. Try again later.",
      "error"
    );
  } finally {
    updateAnalyzeButton();
  }

  scrollToElement(marketOverviewSection);
}

function renderCareerMarketOverview(overview) {
  const mostMatchesLabel = overview.careerWithMostMatches.matchingJobCount > 0
    ? `${overview.careerWithMostMatches.title} (${overview.careerWithMostMatches.matchingJobCount})`
    : "No matches yet";

  const mostRemoteLabel = overview.careerWithMostRemote.remoteJobCount > 0
    ? `${overview.careerWithMostRemote.title} (${overview.careerWithMostRemote.remoteJobCount})`
    : "No remote matches yet";

  const tagItems = overview.commonTags.map((tag) => {
    return `<li>${escapeHtml(tag)}</li>`;
  }).join("");

  marketOverviewStats.innerHTML = `
    <article class="stat-card">
      <p class="stat-label">${getIcon("bookmark", "icon")} Saved careers</p>
      <p class="stat-value">${overview.savedCount}</p>
    </article>
    <article class="stat-card">
      <p class="stat-label">${getIcon("list", "icon")} Loaded job sample</p>
      <p class="stat-value">${overview.sampleSize}</p>
    </article>
    <article class="stat-card">
      <p class="stat-label">${getIcon("target", "icon")} Matching job examples</p>
      <p class="stat-value">${overview.totalMatchingJobs}</p>
    </article>
    <article class="stat-card">
      <p class="stat-label">${getIcon("globe", "icon")} Remote opportunities</p>
      <p class="stat-value">${overview.remoteCount}</p>
    </article>
    <article class="stat-card">
      <p class="stat-label">${getIcon("trophy", "icon")} Career with most matches</p>
      <p class="stat-value">${escapeHtml(mostMatchesLabel)}</p>
    </article>
    <article class="stat-card">
      <p class="stat-label">${getIcon("wifi", "icon")} Career with most remote matches</p>
      <p class="stat-value">${escapeHtml(mostRemoteLabel)}</p>
    </article>
    <article class="stat-card">
      <p class="stat-label">${getIcon("pin", "icon")} Most common location</p>
      <p class="stat-value">${escapeHtml(overview.mostCommonLocation)}</p>
    </article>
  `;

  if (tagItems && overview.totalMatchingJobs > 0) {
    const tagsCard = document.createElement("article");
    tagsCard.className = "stat-card tags-card";
    tagsCard.innerHTML = `
      <p class="stat-label">${getIcon("tag", "icon")} Most common tags in matching jobs</p>
      <ul class="tag-list">${tagItems}</ul>
    `;
    marketOverviewStats.appendChild(tagsCard);
  }

  careerComparison.innerHTML = "";

  overview.careers.forEach((career, index) => {
    const card = document.createElement("article");
    card.className = "career-card";

    card.innerHTML = `
      <h3 class="card-title">${getIcon("briefcase", "icon")} ${escapeHtml(career.title)}</h3>
      <ul class="comparison-meta">
        <li>Matching jobs: ${career.matchingJobCount}</li>
        <li>Remote jobs: ${career.remoteJobCount}</li>
        <li>Top location: ${escapeHtml(career.topLocation)}</li>
      </ul>
      <div class="card-actions">
        <button
          class="view-jobs-button"
          type="button"
          ${career.matchingJobCount === 0 ? "disabled" : ""}
        >
          ${getIcon("list")} View jobs
        </button>
        <a
          class="secondary-button"
          href="${createArbeidsplassenUrl(career.title)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          ${getIcon("external")} Search on Arbeidsplassen
        </a>
      </div>
    `;

    const viewJobsButton = card.querySelector(".view-jobs-button");

    if (career.matchingJobCount > 0) {
      viewJobsButton.addEventListener("click", () => {
        showCareerJobs(index);
      });
    }

    careerComparison.appendChild(card);
  });
}

function showCareerJobs(index) {
  const analysis = latestCareerAnalyses[index];

  if (!analysis) {
    return;
  }

  currentOverviewJobs = sortRemoteJobsFirst(analysis.matchingJobs);
  overviewVisibleCount = JOBS_PAGE_SIZE;
  overviewJobsWrap.hidden = false;
  overviewJobsHeading.innerHTML = `${getIcon("list", "section-icon")} Job examples for ${escapeHtml(analysis.title)}`;
  renderCurrentOverviewJobs();
  updateOverviewJobStatus();
  scrollToElement(overviewJobsWrap);
}

/* ---------- Local storage ---------- */

function loadSavedCareers() {
  const stored = localStorage.getItem(SAVED_CAREERS_KEY);

  if (!stored) {
    return [];
  }

  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

function isCareerSaved(career) {
  // Match by URI when it exists, otherwise fall back to title.
  return savedCareers.some((item) => {
    const sameUri = career.uri && item.uri === career.uri;
    const sameTitle = item.title === career.title;

    return sameUri || sameTitle;
  });
}

function updateSaveButton(button, isSaved) {
  if (isSaved) {
    button.innerHTML = `${getIcon("check")} Saved ✓`;
    button.disabled = true;
    return;
  }

  button.innerHTML = `${getIcon("bookmark")} Save career`;
  button.disabled = false;
}

function updateVisibleSaveButtons() {
  const cards = careerResults.querySelectorAll(".career-card");

  cards.forEach((card) => {
    const saveButton = card.querySelector(".save-button");

    if (!saveButton) {
      return;
    }

    updateSaveButton(saveButton, isCareerSaved({
      title: card.dataset.title,
      uri: card.dataset.uri
    }));
  });
}

function saveCareer(career) {
  if (isCareerSaved(career)) {
    setStatus(careerStatus, `${career.title} is already saved.`);
    updateVisibleSaveButtons();
    return;
  }

  savedCareers.push(career);
  localStorage.setItem(SAVED_CAREERS_KEY, JSON.stringify(savedCareers));

  renderSavedCareers();
  setStatus(careerStatus, `${career.title} was saved locally.`, "success");
}

function removeSavedCareer(index) {
  savedCareers = savedCareers.filter((career, careerIndex) => {
    return careerIndex !== index;
  });

  localStorage.setItem(SAVED_CAREERS_KEY, JSON.stringify(savedCareers));
  renderSavedCareers();
}

function renderSavedCareers() {
  savedCareersContainer.innerHTML = "";
  hideMarketOverview();
  updateAnalyzeButton();
  updateVisibleSaveButtons();

  if (savedCareers.length === 0) {
    savedCareersContainer.innerHTML = `
      <p class="muted">No careers saved yet.</p>
    `;
    return;
  }

  savedCareers.forEach((career, index) => {
    const item = document.createElement("div");
    item.className = "saved-career";

    item.innerHTML = `
      <div>
        <strong class="card-title">${getIcon("bookmark", "icon")} ${escapeHtml(career.title)}</strong>
        <span>Saved in this browser</span>
      </div>
      <button class="text-button remove-career-button" type="button">
        ${getIcon("trash")} Remove
      </button>
    `;

    item
      .querySelector(".remove-career-button")
      .addEventListener("click", () => removeSavedCareer(index));

    savedCareersContainer.appendChild(item);
  });
}

function updateAnalyzeButton() {
  analyzeCareersButton.disabled = savedCareers.length === 0;
}

function hideMarketOverview() {
  marketOverviewSection.hidden = true;
  resetOverviewJobList();
  latestCareerAnalyses = [];
}

/* ---------- Event listeners ---------- */

careerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const searchText = careerInput.value.trim();

  if (!searchText) {
    setStatus(careerStatus, "Please enter a career to search.", "error");
    return;
  }

  searchCareers(searchText);
});

loadJobsButton.addEventListener("click", loadJobExamples);
loadRemoteJobsButton.addEventListener("click", loadRemoteJobExamples);

showMoreJobsButton.addEventListener("click", () => {
  marketVisibleCount += JOBS_PAGE_SIZE;
  renderCurrentMarketJobs();
  updateMarketJobStatus();
});

showFewerJobsButton.addEventListener("click", () => {
  marketVisibleCount = JOBS_PAGE_SIZE;
  renderCurrentMarketJobs();
  updateMarketJobStatus();
  scrollToElement(jobStatus);
});

overviewShowMoreButton.addEventListener("click", () => {
  overviewVisibleCount += JOBS_PAGE_SIZE;
  renderCurrentOverviewJobs();
  updateOverviewJobStatus();
});

overviewShowFewerButton.addEventListener("click", () => {
  overviewVisibleCount = JOBS_PAGE_SIZE;
  renderCurrentOverviewJobs();
  updateOverviewJobStatus();
  scrollToElement(overviewJobsWrap);
});

analyzeCareersButton.addEventListener("click", analyzeSavedCareers);

clearSavedButton.addEventListener("click", () => {
  savedCareers = [];
  localStorage.removeItem(SAVED_CAREERS_KEY);
  renderSavedCareers();
});

/* ---------- Initial render ---------- */

renderSavedCareers();
