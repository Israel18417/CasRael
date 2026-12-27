# CasRael Innovation Nexus Ltd

The corporate website for CasRael Innovation Nexus Ltd, a diversified innovation and business company operating across technology, digital solutions, commerce, and media.

## Key Features

- **Focused multi-page experience**: Landing page featuring Home and the interactive 3D Projects showcase (`/`), plus dedicated Services (`/services`), About & Founder (`/about`), and Contact (`/contact`) pages.
- **Day & Dark themes**: Theme-aware interface with a live animated background in both themes.
- **Interactive 3D project showcase**: Rotating project orbit with detailed project previews.
- **CasRael Company & Project Guide**: Provides curated company and service information and guides visitors through consent-based project enquiries without sending chat messages to an AI provider.
- **Official branding**: Light and dark CasRael logo assets.
- **Responsive & accessible**: Mobile drawer navigation, reduced-motion support, and keyboard navigation.
- **Contact enquiries**: Backed by Vercel serverless functions and local Express server support.

## Tech Stack

- **Frontend**: React, TypeScript, Vite
- **Animation**: Framer Motion
- **Styling**: Token-driven CSS (`src/css/App.css`)
- **Deployment**: Vercel

## Project Structure

- `src/App.tsx`: Application shell, theme toggle, navigation, and route switching.
- `src/components/`: Page views, 3D project orbit, animated background, and shared UI.
- `src/data/`: Central site content (`siteData.ts`) and route configuration (`router.ts`).
- `src/css/App.css`: Theme variables, layout, and responsive styles.
- `api/` & `server.mjs`: Contact form endpoints for Vercel and local development.

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run development server**:
   ```bash
   npm run dev
   ```

3. **Run local API + frontend together**:
   ```bash
   npm run dev:all
   ```

4. **Assistant**: The company guide runs in the browser and does not require an AI API key or paid model service. Project enquiries are sent only after the visitor reviews the summary and confirms.
