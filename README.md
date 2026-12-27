# CasRael Innovation Nexus Ltd

The corporate website for CasRael Innovation Nexus Ltd, a diversified innovation and business company operating across technology, digital solutions, commerce, and media.

## Key Features

- **Focused multi-page experience**: Landing page featuring Home and the interactive 3D Projects showcase (`/`), plus dedicated Services (`/services`), About & Founder (`/about`), and Contact (`/contact`) pages.
- **Day & Dark themes**: Theme-aware interface with a live animated background in both themes.
- **Interactive 3D project showcase**: Rotating project orbit with detailed project previews.
- **CasRael Project Assistant**: Offers an optional Gemini-powered conversation after age, region, and privacy checks, plus a no-provider local guide and consent-based project enquiries.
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

4. **Assistant**:
   - Add `GEMINI_API_KEY` to the server environment (including Vercel Production and Preview settings) to enable Gemini chat. Keep the key server-side; never expose it with a `VITE_` variable.
   - Gemini chat uses the free-tier `gemini-3.8-flash` model. Free-tier limits can change or be reached; there is no guarantee of uninterrupted availability.
   - Visitors must affirm they are 18+ and consent to sending chat messages to Google. Google may use free-tier prompts and responses to improve its products and human reviewers may process them. The server blocks requests from the EEA, UK, and Switzerland and rejects requests when production geolocation is unavailable.
   - The assistant filters likely personal information from model requests. Project intake answers, names, email addresses, and phone numbers are handled separately and are never added to Gemini context; the enquiry is sent to CasRael only after the visitor reviews and confirms it.
   - Visitors can choose the local guide instead, which makes no AI provider calls. Gemini requests are limited to 8 per IP per 15 minutes per warm server instance; this in-memory limit is best-effort and not a substitute for provider-side quota controls.
