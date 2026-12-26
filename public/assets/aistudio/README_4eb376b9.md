# MatifHQ Prototype (Vite + React + Tailwind CSS)

A clean, production-ready frontend build of **MatifHQ** (a product of **Matif Creative Studio**), ready to deploy to **Netlify** or open inside **Claude** / **Cursor** / **VS Code**.

## Included Features
- **Airy Commercial Landing Page:** Plus Jakarta Sans + JetBrains Mono typography, Navy (`#0F295C`), Electric Cobalt (`#2563EB`), Gold (`#D99B06`), and Emerald (`#10B981`) palette, zero hyphens in visible UI copy.
- **Frictionless Google Sign In Flow & 3-Step Onboarding:** Instant demo entry or fresh brand setup with optional logo upload and multi-currency support (`₦`, `$`, `£`).
- **Batch Showcases:** Proprietary **Studio Series** (multi-slide vertical viewer) and **Collection Drop** (batch product upload).
- **Native HTML5 Canvas Invoice & Receipt Engine:** Generates crisp `1080px` PNG invoices/receipts and supports direct WhatsApp sharing.
- **Hidden Founder Portal:** Triple-click `"2026 © MatifHQ • A product of Matif Creative Studio"` in the footer or press `Ctrl+Shift+F` (PIN: `2026`).

## How to Run Locally
```bash
npm install
npm run dev
```

## How to Deploy to Netlify
1. Upload this project folder to a **GitHub** repository (or unzip it and run `npm install && npm run build` to drag-and-drop the generated `dist/` folder directly into **Netlify Drop**).
2. In Netlify, connect your GitHub repo:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
3. `netlify.toml` is already included so all routes work cleanly.
