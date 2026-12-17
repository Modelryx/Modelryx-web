# Modelryx website

The Modelryx website: what Modelryx is, how to install and configure it, a step-by-step user
guide with screenshots, CAD worker setup and downloads, architecture, FAQ and changelog. The
pages are Markdown files in [`docs/`](docs/) and the site is built with
[MkDocs Material](https://squidfunk.github.io/mkdocs-material/).

The application itself lives in [Modelryx/Modelryx](https://github.com/Modelryx/Modelryx).

## Preview locally

```sh
python -m venv .venv
. .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
mkdocs serve
```

Open http://127.0.0.1:8000. Pages reload as you edit them.

## Publish

The **Site** workflow builds the site with `mkdocs build --strict` on every pull request and
push, so a broken link or missing image fails the check. To publish to GitHub Pages:

1. In **Settings › Pages**, set **Source** to **GitHub Actions**.
2. In **Settings › Secrets and variables › Actions › Variables**, add `PAGES_ENABLED` = `true`.
3. Push to `main` or run the workflow manually.

To host it elsewhere, run `mkdocs build` and upload the `site/` folder to any static web server.

## Layout

| Path | Contents |
| --- | --- |
| `docs/index.md` | Home page: AI-powered positioning, Ask Modelryx, AI capabilities, PDM foundation, CAD systems |
| `docs/get-started/` | Install Modelryx, configuration |
| `docs/user-guide/` | Step-by-step user guide, one chapter per page |
| `docs/user-guide/images/` | Screenshots (1440 × 900, compressed with pngquant) |
| `docs/workers/` | Worker setup, downloads, building a CAD worker |
| `docs/architecture.md` | Components, data model, processing flow |
| `docs/help/` | FAQ and troubleshooting, changelog |
| `docs/assets/javascripts/downloads.js` | Download catalog for CAD worker packages |
| `mkdocs.yml` | Site settings and navigation (the top tabs) |

To add a page, create the Markdown file and add it to `nav` in `mkdocs.yml`. Keep content in
step with the repository docs it summarizes, which remain authoritative.

## Publishing a worker package

1. Attach the worker ZIPs to a GitHub release (or any HTTPS location).
2. In `docs/assets/javascripts/downloads.js`, set the worker's `version`, `releaseNotes`, and
   each package's `url` and `sha256`. Packages with an empty `url` show as "coming soon".

## Updating screenshots

The screenshots were taken with headless Chrome from a running Modelryx stack (API, general,
STEP and FreeCAD workers, Local CAD Agent) using the `front/` app. Keep new screenshots at
1440 × 900 and compress them with `pngquant --quality 70-90`.
