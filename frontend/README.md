## LinkedIn Jobs Scraper Frontend (Next.js 15)

Modern SaaS-style dashboard for your LinkedIn Jobs Scraper backend.

### Tech Stack

- Next.js 15 (App Router)
- React + TypeScript
- Tailwind CSS
- React Query (TanStack)
- Axios
- shadcn-style UI components
- Lucide Icons
- next-themes (dark/light mode)

### Project Structure

```text
frontend/
  app/
    dashboard/
    jobs/
      [id]/
    settings/
    layout.tsx
    page.tsx
    providers.tsx
  components/
    ui/
    dashboard/
    jobs/
    layout/
    shared/
  services/
    api.ts
  hooks/
  lib/
  types/
  styles/
  utils/
```

### Prerequisites

- Node.js 18+
- Yarn or npm
- Backend running at `http://localhost:8000` (your FastAPI app)

### Installation

From the `frontend` folder:

```bash
cd frontend
npm install
# or
yarn
```

### Environment

Configure the backend API URL via env:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

The sample is in `.env.local`.

### Run in Development

```bash
cd frontend
npm run dev
# or
yarn dev
```

App runs at:

- `http://localhost:3000`

### Pages

- `/dashboard`
  - KPI cards: Total Jobs, Companies, Latest Scraped, Searches
  - Search + filters (keyword, location, company, employment type)
  - Paginated job cards with Apply/Details buttons
  - Scrape trigger button with toast feedback
- `/jobs`
  - Focused jobs listing with search/filters + pagination
- `/jobs/[id]`
  - Job details page with company, location, dates, description, industries
  - Apply and company links
- `/settings`
  - Read-only view for API base URL and default keywords

### Tailwind & shadcn Setup

- Tailwind configured in `tailwind.config.ts` with `darkMode: ["class"]`.
- Global styles and CSS variables in `styles/globals.css`.
- Minimal shadcn-style primitives under `components/ui`:
  - `button`, `card`, `input`, `select`, `badge`, `skeleton`, `toast`.

You can extend them easily with more shadcn components if needed.

### API Integration

Configured in `services/api.ts` with Axios:

- `GET /jobs` → list with filters + pagination
- `GET /jobs/{id}` → job details
- `GET /jobs/search` → search by keyword
- `POST /scrape` → trigger scraping

Hooks:

- `useJobs` → wraps jobs listing/search queries with React Query
- `useScrapeJobs` → wraps scrape trigger mutation and invalidates jobs cache

### UI Behavior

- **Dark/Light mode** via `next-themes` and CSS variables
- **Responsive layout** with mobile-friendly sidebar and sticky top navbar
- **Loading skeletons** while jobs are fetching
- **Empty states** when no jobs match filters
- **Toast notifications** for scrape success/failure and settings save
- **Search debounce** (~400ms) in search/filters
- **Pagination** component with previous/next controls

### Production Build

```bash
cd frontend
npm run build
npm start
```

This runs an optimized production server.

