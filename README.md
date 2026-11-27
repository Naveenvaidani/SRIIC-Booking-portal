# SRIIF — Core Laboratory Instrument Tracking & Slot Booking Portal
## Sri Ramachandra Innovation & Incubation Foundation (BIRAC-BioNEST @ SRIHER)

A full-stack, high-contrast brutalist digital ledger and automated slot reservation portal governing all **30 Core Laboratory Instruments** at the Central Research Facility. Designed in the **Flux Brutalist-Lite SaaS Aesthetic** (*Anton* display headings, *Satoshi* body typography, `#ffe17c` golden yellow accents, and strict 24-hour day-prior booking validation).

---

### Core Capabilities & Business Logic

1. **Strict 24-Hour Day-Prior Rule (Facility Regulation §4.2):**
   - Bookings are programmatically locked to the immediate next calendar day (`Tomorrow = Today + 1 Day`).
   - Prevents speculative multi-day hoarding and guarantees fair, rotating daily benchtop access.
2. **Real-Time Telemetry & Maintenance Lockout:**
   - Tracks 30 physical instruments across analytical, molecular biology, and cold storage bays.
   - Out-of-service machines are immediately locked with failure dates and engineer diagnostic notices.
3. **Atomic 2-Hour Slot Allocation:**
   - Four daily operating windows (`09:00–11:00`, `11:00–13:00`, `14:00–16:00`, `16:00–18:00`).
   - Instant conflict lockout prevents double-bookings across all sessions.
4. **Verified Allocation Pass & Print Register:**
   - Issues authenticated Form 404 digital passes with unique barcode reference stamps and SOP compliance sign-offs.
   - Includes printable archival ledger for lab technicians and audit oversight.

---

### Tech Stack

- **Framework:** Next.js 16.4 (App Router)
- **UI Library:** React 19
- **Styling:** Tailwind CSS 4
- **Typography:** Anton (Display), Satoshi (Body), JetBrains Mono (Codes)
- **Icons:** Lucide React
- **Micro-interactions:** Canvas Confetti

---

### Local Development

```bash
# Install dependencies
pnpm install

# Start local dev server
pnpm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the portal.

---

### Docker Deployment

You can run the entire portal in a lightweight Docker container (~25MB Alpine Nginx) with one command:

```bash
# Build and run with Docker Compose
docker compose up --build -d
```

Open [http://localhost:3000](http://localhost:3000) to access the application.

To stop the container:
```bash
docker compose down
```

---

### GitHub Pages Deployment

The repository is configured for automated deployment to GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`).

1. In your GitHub repository settings, navigate to **Settings** > **Pages**.
2. Under **Build and deployment** > **Source**, select **GitHub Actions**.
3. Every push to the `main` branch will automatically compile the Next.js static export and deploy it to `https://naveenvaidani.github.io/SRIIC-Booking-portal/`.

---

© 2026 Sri Ramachandra Innovation & Incubation Foundation (SRIIF / BIRAC-BioNEST). All rights reserved.
