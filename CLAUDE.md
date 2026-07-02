# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

CineReviews — a movie review web app built as static, dependency-free vanilla JavaScript (ES modules, no build step, no framework, no backend). Users browse a grid of at least 10 movies and, on a movie's detail page, submit a star rating (1–5) and a text comment. Reviews persist in the browser via `localStorage`; there is no server or external API.

## Commands

The app itself has no package.json, build step, or linter — it's static files served as-is. A `package.json` exists only to install Playwright as a devDependency for E2E testing (see below); it does not introduce a build step for the app.

- **Run locally**: serve the project root over HTTP (ES module imports do not work from `file://`).
  ```
  python3 -m http.server 8765
  ```
  then open `http://localhost:8765/`.
- **Syntax-check a JS module** (no unit test suite exists, so this is the closest thing to a check):
  ```
  node --check js/path/to/file.js
  ```
- **Run E2E tests** (see "E2E testing" below):
  ```
  npm install
  npx playwright install
  npm run test:e2e
  ```
  (`test:e2e` runs `bddgen` first to regenerate Playwright specs from the `.feature` files, then `playwright test`.)
- **Generate and open the Allure report** after a test run (reads `allure-results/`, produced automatically by `test:e2e`):
  ```
  npm run test:e2e:allure:generate
  npm run test:e2e:allure:open
  ```
  Requires a JVM on `PATH` (the `allure` CLI, wrapped by `allure-commandline`, is Java-based).

## Architecture

Modules are split by responsibility into four layers under `js/`, loaded as native ES modules directly by the browser (`<script type="module" src="js/app.js">` in `index.html`):

- `js/data/movies.js` — static in-memory catalog (title, year, genre, director, synopsis, `baseRating`). This is the only "seed" data; there is no database.
- `js/services/` — all business logic, framework-agnostic and DOM-free:
  - `storageService.js` — the only module allowed to touch `localStorage` directly (`readJSON`/`writeJSON`). Every other module goes through it.
  - `reviewService.js` — CRUD for user reviews, keyed by `movieId`, persisted under the `cierre_movie_reviews` key via `storageService`.
  - `movieService.js` — combines the static catalog with stored reviews (e.g. `getAverageRating` blends a movie's `baseRating` with all user ratings).
- `js/components/` — DOM-rendering functions, one concern per file (`MovieList`, `MovieCard`, `MovieDetail`, `StarRating`, `ReviewForm`, `ReviewList`). Components call services for data/mutations but never touch storage directly. `StarRating.js` exports two modes: `renderStaticStars` (read-only display) and `renderInteractiveStars` (clickable picker used inside `ReviewForm`).
- `js/utils/dom.js` — small DOM helper (`createEl`) used everywhere instead of manual `document.createElement` boilerplate, plus `stringToHue` (used to generate deterministic gradient "posters" per movie title — there are no real poster images/assets).
- `js/router.js` + `js/app.js` — a minimal hash-based router (`#/` → movie list, `#/movie/:id` → detail view) that lazy-imports the relevant top-level component and swaps it into `#app`. There is no history/query-string routing beyond the hash.

CSS mirrors the same split: `css/main.css` holds global layout/variables, and `css/components/*.css` has one file per component (`movie-card.css`, `star-rating.css`, `movie-detail.css`, `review-list.css`).

**Data flow for adding a review**: `ReviewForm` collects rating + comment → calls `reviewService.addReview(movieId, ...)` → `MovieDetail`'s `rerender()` callback re-renders the whole detail view, which re-reads reviews/average rating from `movieService` — there is no separate state store or event bus.

## E2E testing (Playwright + Gherkin)

Functional flows are described as Gherkin scenarios and executed via [playwright-bdd](https://github.com/vitalets/playwright-bdd) (which generates real Playwright spec files from `.feature` files), using the Page Object Model, under `e2e/`:

- `e2e/features/*.feature` — one file per functional flow, in Spanish (`#language: es`, so `Característica`/`Escenario`/`Antecedentes`/`Dado`/`Cuando`/`Entonces`/`Y`): `movie-list.feature`, `movie-detail.feature`, `review-form.feature` (uses `Antecedentes` to open the same movie before every scenario), `persistence.feature`.
- `e2e/steps/*.steps.js` — step definitions, one file per feature plus `common.steps.js` for shared navigation steps (open the list, open a movie detail, click "Volver al listado"). All use `createBdd(test)` from `../fixtures/index.js`, so steps get the same `movieListPage`/`movieDetailPage` Page Objects and `resetAppState` fixture as plain Playwright tests would.
- `e2e/pages/` — Page Objects (`MovieListPage`, `MovieDetailPage`) wrapping locators tied to the components' real CSS classes (e.g. `.movie-card`, `.star-rating--interactive .star`, `.review-item`). Steps never use raw selectors directly — they go through these objects.
- `e2e/fixtures/index.js` — `test` **must** be extended from `playwright-bdd`'s own `test` export (not `@playwright/test`'s), since `createBdd()` relies on fixtures playwright-bdd injects internally. Adds the Page Objects plus an `autouse` fixture that navigates to the app, waits for the initial `.movie-grid` render, then clears `localStorage` before every scenario (reviews persist across page loads and would otherwise leak between tests).
- `e2e/utils/navigation.js` — `gotoHash(page, hash)` sets `window.location.hash` directly via `page.evaluate` instead of `page.goto("/#/...")`. **Known quirk**: in WebKit, `page.goto()` to a URL that only differs by fragment from the current one doesn't reliably fire `hashchange`, so `js/router.js` never re-renders. Always use `gotoHash` (or click an in-app link) to navigate between hash routes in tests, never a fragment-only `page.goto`.
- `playwright.config.js` — `defineBddConfig({ features: "e2e/features/*.feature", steps: ["e2e/steps/*.steps.js", "e2e/fixtures/index.js"] })` returns the generated `testDir` (`.features-gen/`, gitignored). `baseURL: http://localhost:8765`, and a `webServer` block runs `python3 -m http.server 8765` automatically before the suite.
- Run `npx bddgen` manually to regenerate `.features-gen/` after editing a `.feature` or `.steps.js` file without running the full suite (`npm run test:e2e` already does this via its `bddgen &&` prefix).

**Gotcha**: in a Cucumber expression, `/` means alternation (e.g. `año/género` matches "año" OR "género"), not a literal slash — escape it as `año\\/género` when a step's literal text contains one.

**Known app-level race condition surfaced by this suite**: `js/router.js`'s `render()` does a dynamic `import()` per route and never cancels an in-flight one. If the hash changes again before the previous route's import resolves, whichever import settles last wins and can overwrite the newer view. The E2E fixtures work around this by waiting for the initial render to settle before navigating further; the underlying router itself is unchanged.

### Reporting (Allure) and screenshots

- `playwright.config.js`'s `reporter` array runs both `html` (Playwright's built-in report) and `allure-playwright` (writes `allure-results/`, gitignored). **Important**: passing `--reporter=...` on the CLI *replaces* the configured reporters instead of adding to them — if you want console output too, use a comma list, e.g. `npx playwright test --reporter=list,html,allure-playwright`.
- `use.screenshot: "only-on-failure"` makes Playwright/Allure auto-attach a screenshot whenever any test fails, regardless of the scenario.
- `e2e/utils/allure.js` exports `attachScreenshot(page, name)`, which additionally attaches a full-page screenshot to the **passing** scenario's Allure report at specific checkpoints (not on every step, only where a distinct visual state is worth recording): the movie grid loading (`movie-list.steps.js`), a movie's detail view and the "not found" view (`movie-detail.steps.js`), validation errors and the reviews-count assertion (`review-form.steps.js`), and the localStorage assertion (`persistence.steps.js`).
- `npm run test:e2e:allure:generate` / `npm run test:e2e:allure:open` wrap the `allure` CLI (via `allure-commandline`, a devDependency) to render `allure-results/` into a browsable HTML report in `allure-report/` (gitignored).

## Git workflow

This repo is versioned (`main` branch, remote `origin` → `github.com/raydel-suarez/cine-reviews`). Local git plumbing stays as plain `git` (`git add`, `git commit`, `git checkout -b <branch>`, `git status`, `git diff`, `git log`) — `gh` doesn't replace those. Everything that touches GitHub itself must go through the **`gh` CLI** instead of the web UI or raw remote git commands:

- New work: `git checkout -b <branch>` locally as usual, then push and open the PR with `gh pr create` (not a manual `git push` followed by clicking through the GitHub website).
- Checking status: `gh pr status`, `gh pr view`, `gh pr checks`, `gh pr list` — not the web UI.
- Merging: `gh pr merge` rather than merging from the browser.
- Repo-level operations (creating the remote, viewing repo metadata): `gh repo create`, `gh repo view`.
- Issues, if used: `gh issue create` / `gh issue list` rather than the web UI.

Read-only `gh` commands (`gh pr view/list/status/checks`, `gh repo view`) are pre-approved in `.claude/settings.json`. Anything that changes remote state — `gh pr create`, `gh pr merge`, `git push` — still prompts for confirmation each time, per this project's normal safety defaults; this rule is about *which tool* to use for GitHub flows, not about skipping confirmation.

### Automated branch-per-change + pre-PR approval gate

Two hooks in `.claude/settings.json` (scripts under `.claude/hooks/`) automate the "never commit directly on `main`, always gate a PR on green tests" workflow end to end:

- **`.claude/hooks/pre-edit-branch.sh`** (`PreToolUse` on `Edit|Write`, no path filter — applies to any file in the project): if the current branch is `main`, it creates and checks out `feature/auto-<timestamp>` *before* the edit lands, carrying any uncommitted changes over. If already on a non-`main` branch, it's a no-op. This is what makes "cada vez que se vaya a realizar un cambio se cree una rama feature" automatic — you're only ever editing on `main` for the first edit of a session/task; everything after that stays on the branch that was already created.
- **`.claude/hooks/stop-pr-gate.sh`** (`Stop`, fires whenever Claude finishes a turn): no-ops immediately unless (a) the current branch isn't `main`, and (b) there are uncommitted changes or commits ahead of `main`. When both hold, it runs the **full** 3-browser suite (`npm run test:e2e`, not the quick Chromium-only one — this is the final gate, not a fast per-edit smoke check) plus `npm run test:e2e:allure:generate`, then returns `{"decision": "block", "reason": "..."}`. That `reason` is fed back to Claude (not shown as a passive message) instructing it to use `AskUserQuestion` to get explicit approval before running `git push` / `gh pr create` — the hook itself never pushes or opens a PR. A stamp file at `.git/.claude-pr-check-stamp` (untracked, keyed on `HEAD` SHA + a hash of `git status --porcelain`) prevents re-prompting on every subsequent turn for the same unchanged state; it only re-fires once new edits or commits happen.
- Net effect: work on `main` auto-branches on the first edit → tests run on every relevant edit via the existing fast `PostToolUse` hook (see below) → when Claude is about to finish and there's something to ship, the full suite gates a request for your go-ahead to push and open the PR. Nothing reaches `origin` or opens a PR without that explicit approval step.

## Claude Code project config

`.claude/settings.json` is checked in with baseline permissions for this repo (serving via `python3 -m http.server`, `node --check`, editing `js/`, `css/`, `index.html`, plus `npm install`, `npx playwright`, and editing `e2e/`, `playwright.config.js`, `package.json` for the E2E suite).

**Hook — auto-run E2E on app changes**: a `PostToolUse` hook on `Edit|Write` runs `npm run test:e2e:quick` (Chromium only, via `bddgen && playwright test --project=chromium`, ~3-8s) whenever a file under `js/**`, `css/**`, or `index.html` is edited, then always runs `npm run test:e2e:allure:generate` afterwards (pass or fail) to refresh `allure-report/` from the run's `allure-results/`. It deliberately does **not** trigger on `e2e/**`, `playwright.config.js`, or `package.json` (avoids loops when editing the tests themselves). It runs `async` + `asyncRewake`, so it never blocks editing; on failure (`exit 2`, based on the test run's exit code, not the report generation) it surfaces "⚠️ Pruebas E2E fallando" in the terminal and feeds the last 40 lines of `e2e/.last-run.log` (gitignored, contains both the test run and the `allure generate` output) back to the model as context. On success it's silent. Run the full 3-browser suite (`npm run test:e2e`) before considering a change actually done — the hook is a fast smoke check, not a substitute.

## Installed skills

- **brainstorming**: Must be used before any creative/implementation work (new features, components, behavior changes). Drives a structured dialogue — explore context, ask one clarifying question at a time, propose 2-3 approaches, present a design for approval, write the approved spec to `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`, then hand off to a `writing-plans` skill for implementation planning. Do not skip straight to implementation, even for changes that look trivial.
- **frontend-design**: Available for frontend/UI design work (see `.agents/skills/frontend-design/SKILL.md` for details).
