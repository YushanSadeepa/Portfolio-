# Yushan Sadeepa — Portfolio

A full-stack personal portfolio built with **React + TypeScript** on the frontend and **Node.js + Express** on the backend. It has a hacker/terminal visual theme, a boot-sequence intro, Matrix-rain and typewriter animations, and a contact form that sends real emails to your inbox.

## Features

- **Hacker theme** — near-black background, phosphor-green and cyan accents, monospace type, CRT scanline texture, glowing headline
- **Animations** — BIOS-style boot screen, Matrix rain, typewriter role text, cursor trail, scroll-triggered section reveals, animated skill meters and progress bar, hover-lift project cards
- **Professional header** — a standard white sticky navigation bar with a mobile menu
- **Profile photo** — circular photo with a rotating ring and floating tag badges, with an initials fallback if no image is present
- **Working contact form** — Express API with validation, a honeypot spam field, rate limiting, and Nodemailer delivery
- **Accessible** — visible focus states, ARIA labels, and full `prefers-reduced-motion` support
- **Single-file content** — edit all text in one place (`frontend/src/data/content.ts`)

## Tech stack

| Layer    | Tools                                                                        |
| -------- | ---------------------------------------------------------------------------- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion                      |
| Backend  | Node.js (18+), Express, TypeScript, Nodemailer, express-validator, Helmet, CORS, express-rate-limit |

## Project structure

```
portfolio/
├── frontend/
│   ├── public/                  # static assets (put profile.jpg here)
│   └── src/
│       ├── components/
│       │   ├── BootScreen.tsx       # BIOS-style intro
│       │   ├── MatrixRain.tsx       # canvas falling-glyph background
│       │   ├── TypewriterText.tsx   # cycling role text
│       │   ├── CursorTrail.tsx      # easing dots following the pointer
│       │   ├── Navbar.tsx           # standard white header
│       │   ├── Hero.tsx
│       │   ├── ProfilePhoto.tsx
│       │   ├── About.tsx
│       │   ├── Skills.tsx
│       │   ├── Projects.tsx
│       │   ├── Experience.tsx
│       │   ├── Contact.tsx
│       │   ├── Reveal.tsx           # scroll-reveal wrapper
│       │   └── Footer.tsx
│       ├── data/content.ts      # all your text content
│       ├── hooks/usePrefersReducedMotion.ts
│       ├── lib/api.ts           # contact form API client
│       ├── App.tsx
│       ├── main.tsx
│       └── index.css
└── backend/
    └── src/
        ├── routes/contact.ts    # POST /api/contact
        ├── middleware/rateLimiter.ts
        ├── utils/mailer.ts      # Nodemailer transport
        └── server.ts
```

## Getting started

### Prerequisites

- Node.js 18 or newer
- npm
- An SMTP account for sending the contact-form emails (Gmail App Password, Resend, Brevo, SendGrid, Mailgun, etc.)

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The API runs at `http://localhost:4000`. Fill in `.env` before testing the form:

| Variable                 | Description                                               |
| ------------------------ | --------------------------------------------------------- |
| `PORT`                   | API port (default `4000`)                                 |
| `NODE_ENV`               | `development` or `production`                             |
| `CONTACT_RECEIVER_EMAIL` | Inbox where form submissions are delivered                |
| `CLIENT_ORIGIN`          | Allowed CORS origin (your frontend URL)                   |
| `SMTP_HOST`              | SMTP server, e.g. `smtp.gmail.com`                        |
| `SMTP_PORT`              | SMTP port, e.g. `465`                                     |
| `SMTP_SECURE`            | `true` for port 465, otherwise `false`                    |
| `SMTP_USER`              | SMTP username                                             |
| `SMTP_PASS`              | SMTP password or app password                             |

**Gmail:** enable 2-factor authentication, then create an App Password at <https://myaccount.google.com/apppasswords> and use it as `SMTP_PASS`. Never use your normal account password.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The site runs at `http://localhost:5173`. During development, Vite proxies `/api/*` requests to `http://localhost:4000`, so both servers must be running for the contact form to work.

### 3. Add your profile photo

Place a square image (500×500px or larger) at:

```
frontend/public/profile.jpg
```

If the file is missing, the hero shows an initials avatar instead. If you use a PNG, update the `src` in `frontend/src/components/ProfilePhoto.tsx`.

## Customizing content

Everything text-based lives in `frontend/src/data/content.ts`:

- `profile` — name, role, location, email, phone numbers, social links
- `heroPhrases` — the roles that the typewriter cycles through
- `about`, `education` — bio paragraphs and degree details
- `skills` — grouped skills with proficiency levels (0–100)
- `projects` — project cards (name, description, stack, link)
- `experience` — work history timeline

Theme colors and fonts are defined as tokens in `frontend/tailwind.config.js`. Change the hex values there to retheme the whole site.

## Animations

| Animation      | File                    | Notes                                              |
| -------------- | ----------------------- | -------------------------------------------------- |
| Boot sequence  | `BootScreen.tsx`        | Click or press Enter/Space to skip                 |
| Matrix rain    | `MatrixRain.tsx`        | Pauses when the tab is hidden                      |
| Typewriter     | `TypewriterText.tsx`    | Phrases set in `content.ts`                        |
| Cursor trail   | `CursorTrail.tsx`       | Disabled on touch devices                          |
| Scroll reveals | `Reveal.tsx`            | Fire once per element                              |

With `prefers-reduced-motion` enabled, the boot screen is skipped, the Matrix rain and cursor trail are not rendered, the typewriter shows a static first phrase, and CSS transitions collapse to instant.

## API reference

### `GET /api/health`

Returns `{ "status": "ok", "uptime": <seconds> }`.

### `POST /api/contact`

Request body:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "message": "Hello, I'd like to talk about..."
}
```

| Rule     | Requirement                              |
| -------- | ---------------------------------------- |
| `name`   | Required, max 100 characters             |
| `email`  | Required, valid email address            |
| `message`| Required, 10–2000 characters             |
| `company`| Honeypot — must be empty (bots fill it)  |

Responses:

- `200` — `{ "success": true }`
- `400` — validation failed, with an `errors` array
- `429` — rate limit exceeded (5 requests per 15 minutes per IP)
- `500` — email could not be sent

## Production build

```bash
# Frontend — outputs static files to frontend/dist
cd frontend
npm run build

# Backend — compiles to backend/dist and starts the server
cd backend
npm run build
npm start
```

## Deployment

- **Frontend:** any static host — Vercel, Netlify, Cloudflare Pages, GitHub Pages, or S3 + CDN
- **Backend:** any Node host — Render, Railway, Fly.io, or a VPS

After deploying:

1. Set `CLIENT_ORIGIN` in the backend environment to your deployed frontend URL.
2. If the frontend and backend are on different domains, update `frontend/src/lib/api.ts` to call the deployed backend URL (for example via a `VITE_API_URL` environment variable), since the dev proxy only exists locally.
3. Set all `SMTP_*` and `CONTACT_RECEIVER_EMAIL` variables in your host's environment settings. Never commit `.env`.

## Scripts

**Frontend** (`frontend/`)

| Command           | Description                       |
| ----------------- | --------------------------------- |
| `npm run dev`     | Start the Vite dev server         |
| `npm run build`   | Type-check and build for production |
| `npm run preview` | Preview the production build      |

**Backend** (`backend/`)

| Command         | Description                          |
| --------------- | ------------------------------------ |
| `npm run dev`   | Start with auto-reload (tsx watch)   |
| `npm run build` | Compile TypeScript to `dist/`        |
| `npm start`     | Run the compiled server              |

## Suggested next steps

- Add your real photo at `frontend/public/profile.jpg`
- Replace placeholder project links with your actual repository URLs
- Add a resume/CV download link
- Add project screenshots to the project cards
- Show the boot screen only once per session (store a flag in `sessionStorage`)

## License

Personal portfolio — all rights reserved. Feel free to use the structure as inspiration for your own.
