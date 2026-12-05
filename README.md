# Reachout

A small cold-email tool for students and early-career engineers who want to write to founders of Indian startups. Plain HTML, CSS and JavaScript. No backend, no API keys, no build step, no paid service.

## Flow
1. **Background**: paste CV text (or upload .txt/.md). The tool extracts education, skills, companies, projects, cities and interests with keyword rules. You can see and fix what it read.
2. **People**: a ranked list of founders across 17 Indian companies. Every row shows why (shared skills, shared interest, same city, shared IIT background, student founder).
3. **Profile**: founder role, background, company note, and the public source page.
4. **Email**: a short draft built only from your facts plus the cited source. Edit it. "Test send" opens a mail draft addressed to **your own** address. Nothing is sent to founders.
5. **Track**: status and notes per person, saved in the browser, with CSV export.

## Run
Open `index.html` in a browser, or serve the folder (`python3 -m http.server`). It also works on GitHub Pages.

## Data and founder emails
- `data.js`: 17 companies. Founder facts come from the Wikipedia page named in each record.
- `mx_check.py`: free, standard-library script. Checks that each company domain accepts mail (MX lookup through Google public DNS) and lists unverified address patterns. Results for the sample are in `mx_results.csv`.
- No founder emails are stored or guessed into the app.

## Limits
Seed data is small and mostly well-known companies. Ranking is keyword based. See the methodology doc for trade-offs.
