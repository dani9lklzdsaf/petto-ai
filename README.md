# Petto — Intelligent Animal Health Platform

> "Because they can't tell you what's wrong."

A cinematic, premium pet health platform built with Next.js 14, Prisma, NextAuth and a liquid-glass design system.

---

## Quick Start

### 1. Start the database

```bash
docker compose up -d
```

### 2. Install dependencies (already done)

````bash
npm install`
```

### 3. Configure environment

```bash
cp .env.example .env
# Edit .env — NEXTAUTH_SECRET is required, others optional for local dev
```

### 4. Push schema + seed

```bash
npm run db:push
npm run db:seed
```

### 5. Run dev server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Push schema to DB (no migrations) |
| `npm run db:migrate` | Create a named migration |
| `npm run db:seed` | Seed organizations + sample data |
| `npm run db:studio` | Open Prisma Studio |

---

## Architecture

```
src/
├── app/                    # Next.js App Router
│   ├── api/                # Route handlers
│   │   ├── auth/           # NextAuth + signup
│   │   ├── pets/           # Pet CRUD
│   │   ├── health/         # Health events
│   │   ├── adoption/       # Adoption animals
│   │   ├── organizations/  # Network map
│   │   ├── donations/      # Campaigns
│   │   └── lost-found/     # Lost & found posts
│   ├── auth/               # Sign in / sign up pages
│   └── page.tsx            # Landing page
├── components/
│   ├── layout/             # Navigation, Footer
│   ├── sections/           # Landing page sections
│   └── ui/                 # Design system components
│       ├── FadingVideo     # rAF-based cinematic video
│       ├── BlurText        # Intersection Observer word blur
│       ├── GlassBadge      # Liquid glass badge
│       ├── GlassButton     # Liquid glass button
│       └── GlassCard       # Liquid glass card
├── config/
│   └── videos.ts           # Centralized video sources
└── lib/
    ├── auth.ts             # NextAuth config
    ├── prisma.ts           # Prisma client singleton
    └── utils.ts            # Utilities

prisma/
├── schema.prisma           # Full data model
└── seed.ts                 # Volta Redonda organizations
```

---

## Design System

- **Background:** `#000000` — pure black
- **Typography:** Instrument Serif (italic headings) + Barlow (body)
- **Glass:** `.liquid-glass` / `.liquid-glass-strong` CSS utilities
- **Components:** All built with Tailwind + Framer Motion
- **Videos:** Centralized in `src/config/videos.ts`

---

## Database

Full PostgreSQL schema with:
- `User` — NextAuth compatible (accounts, sessions, tokens)
- `Pet` — species, breed, health records, insurance
- `HealthEvent` — timeline of all veterinary events
- `Vaccination` / `Medication` — specific health records
- `Organization` — Volta Redonda animal welfare network
- `AdoptionAnimal` — adoption listings
- `DonationCampaign` / `Donation` — crowdfunding
- `LostFoundPost` — lost and found pets
- `VetStudentProfile` — verified student campaigns
- `Notification` — user notifications

---

## Replacing Videos

Edit `src/config/videos.ts` — swap the `src` URL for any section. Components never need to change.

```ts
export const VIDEOS = {
  hero: {
    src: "YOUR_VIDEO_URL",
    poster: "YOUR_POSTER_IMAGE",
    ...
  }
}
```
