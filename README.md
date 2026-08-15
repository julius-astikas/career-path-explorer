# Career Path Explorer

Career Path Explorer is a vanilla HTML, CSS and JavaScript project created for the
**Javascript Advanced Oppgave 3: API-oppgave** assignment.

The app helps users explore career directions with public occupation data and
limited current job examples from open APIs. No build tools, frameworks or API
keys are used.

## Features

- Search careers using the ESCO API
- View career descriptions
- View essential and optional skills
- Save careers in the browser with `localStorage`
- Show a `Saved ✓` state for careers that are already saved
- Remove one saved career or clear all saved careers
- Analyze saved careers in Career Market Overview
- Compare saved careers with a limited Arbeitnow job sample
- See matching job examples, remote opportunities, most common location and most common tags
- Compare each saved career with matching job count, remote job count, top location, View jobs and Arbeidsplassen search
- Load European job examples from Arbeitnow
- Load remote job examples from Remotive
- Search the selected career on Arbeidsplassen
- Show more / Show fewer job results from the already loaded list
- Responsive layout for desktop and mobile
- Subtle CSS transitions, a loading spinner and `prefers-reduced-motion` support

## APIs

### ESCO

ESCO is the European Skills, Competences, Qualifications and Occupations
classification maintained by the European Commission.

This project uses ESCO for:

- career / occupation search
- career details
- essential and optional skills

### Arbeitnow

The free Arbeitnow Job Board API is used for a limited sample of current
European job examples. The API does not require an API key.

Career Market Overview statistics are based only on the currently loaded
Arbeitnow job sample. They are **not** complete labour-market statistics.

### Remotive

The public Remotive Remote Jobs API is used for remote job examples. The API
does not require an API key.

Each remote job shows the candidate required location. That value may be
Worldwide, USA, Europe or another region. Remote does not automatically mean
that the job can be done from any country.

### Arbeidsplassen

Arbeidsplassen is Norway's official job-search website from NAV.

The app does not fetch Arbeidsplassen job data directly. It generates a search
link for the selected career so the user can continue on the official site.

## Assignment requirements

The project demonstrates:

- `fetch()`
- asynchronous JavaScript
- `async` / `await`
- `try` / `catch`
- multiple API endpoints
- URL parameters / `URLSearchParams`
- loops
- `forEach()`
- `map()`
- `filter()`
- `reduce()`
- DOM manipulation
- event listeners
- `localStorage`

It meets all 3 assignment complexity criteria:

1. multiple API endpoints;
2. endpoint(s) with URL parameters;
3. API data processed with loops / filtering / analysis logic.

## Project structure

```text
index.html
style.css
script.js
README.md
```

## Run locally

Open the project in VS Code and start `index.html` with Live Server.

## Data and privacy

Saved careers are stored only in this browser using `localStorage`.

External API requests send career search terms. They do not send a personal
profile.

Clearing the browser or site `localStorage` removes the saved careers.

## Educational MVP note

This project is an educational MVP focused on practicing asynchronous
JavaScript and public API integration. Job-market results are based on limited
external API data and should not be interpreted as complete labour-market
statistics.

## Sources

- ESCO: https://esco.ec.europa.eu/
- Arbeitnow: https://www.arbeitnow.com/
- Remotive: https://remotive.com/
- Arbeidsplassen: https://arbeidsplassen.nav.no/stillinger
