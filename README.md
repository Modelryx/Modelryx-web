# Modelryx user guide website

Step-by-step guide to the Modelryx web app, with screenshots of every page. The pages are
Markdown files in [`docs/`](docs/) and the site is built with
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
| `docs/index.md` | Home page, chapter list and keyboard shortcuts |
| `docs/01-…` to `docs/08-…` | One chapter per page |
| `docs/images/` | Screenshots (1440 × 900, compressed with pngquant) |
| `mkdocs.yml` | Site settings and navigation |

## Updating screenshots

The screenshots were taken with headless Chrome from a running Modelryx stack (API, general,
STEP and FreeCAD workers, Local CAD Agent) using the `front/` app. Keep new screenshots at
1440 × 900 and compress them with `pngquant --quality 70-90`.
