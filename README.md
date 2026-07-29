# Studio Ivana Kika — site + reusable template

Two things live in this repository:

1. **The live site** (repo root): `index.html`, `style.css`, `assets/` —
   the one-page site for Studio Ivana Kika, Novi Sad. Static files, no build
   step; upload the root to any hosting.

2. **The template kit** (`template/`): a reusable, config-driven version of
   the same page for building sites for new studios. One JSON config per
   client → one ready-to-upload site:

   ```bash
   cd template
   node build.js configs/demo-studio-luna.json
   # → template/dist/demo-studio-luna/
   ```

   **Start here → [`template/README.md`](template/README.md)** — quick start,
   config reference, the four color/font themes, and image guidelines.
   Requires only Node.js 18+ (no npm install).
