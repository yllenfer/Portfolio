# Elena Fernandez — personal site

A retro-desktop personal site: icons open windows for projects you can launch in
the browser, the homelab, the workbench, lab notes and what I am learning. Live at https://computerchronicles.yllen.dev.

Plain HTML + CSS, no build step. Open `index.html` in a browser to preview.

- `index.html` – the page (projects are listed directly in the HTML)
- `style.css` – styles
- `desktop.js` – turns the page into a draggable-window desktop on wide screens
- `thumbs/` – 320×220 project screenshots

## Hosting

Self-hosted on **janinfamdell**: an `nginx:1.27-alpine` container named
`computerchronicles` serves `~/computerchronicles/html` on `127.0.0.1:8088`, and
the yllen.dev Cloudflare Tunnel routes `computerchronicles.yllen.dev` to it.

To publish changes, run `./deploy.sh` (needs SSH access as `yllen@janinfamdell`).
