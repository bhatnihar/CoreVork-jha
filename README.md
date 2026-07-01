# CoreVork — Job Hazard Analysis (JHA) Module

> A fast, minimalist EHS tool for building Job Hazard Analyses on a tablet in under 5 minutes.

---

## What is this?

The JHA module is part of the **CoreVork EHS Platform**. It lets safety supervisors quickly break down a dangerous job into steps, identify hazards, assign control measures, capture a digital signature, and export a branded PDF — all from a browser, with no specialist software required.

Built as an API-first Single Page Application (SPA). No custom backend server. React talks directly to Supabase.

---

## Features

- **Dynamic step builder** — add and remove sequential job steps on the fly
- **Auto-suggest library** — 30+ standard hazards and controls with fuzzy search (typo-tolerant)
- **Digital signature** — touch/mouse canvas capture for worker sign-off
- **PDF export** — branded, audit-ready PDF generated entirely client-side
- **Auto-save to database** — every completed JHA is persisted to Supabase
- **Tablet-first UI** — strict black & white minimalist design, tested at 768px

---

## Tech Stack

| Layer | Tool | Why |
|---|---|---|
| Frontend | React + Vite | Fast SPA with instant HMR in development |
| Styling | Tailwind CSS | Utility-first — no separate CSS files |
| Database / API | Supabase (Postgres) | Managed DB + auto-generated REST API + RLS |
| Fuzzy Search | Fuse.js | Powers hazard/control autocomplete |
| Signature | react-signature-canvas | Canvas-based digital sign-off |
| PDF | jsPDF | Client-side PDF generation |
| Hosting | Vercel | One-command deploys + custom domain |

---

## Project Structure

```
corevork-jha/
├── public/
├── src/
│   ├── App.jsx           # Main application — all components and logic
│   ├── supabaseClient.js # Supabase connection (URL + anon key)
│   ├── index.css         # Tailwind base imports
│   └── main.jsx          # React entry point
├── .env                  # Local environment variables (never commit this)
├── index.html
├── tailwind.config.js
├── vite.config.js
└── package.json
```