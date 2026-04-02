# Tradie Tracker

A mobile-first PWA for tradies to track jobs, generate invoices, and manage payments.

## Features
- **Job tracking** — Create, edit, and manage jobs through status pipeline (Quoted → In Progress → Done → Invoiced → Paid)
- **Customer management** — Store customer details for quick invoicing
- **Auto invoicing** — One-tap invoice generation with sequential numbering and GST calculation
- **Email invoices** — Send invoices directly from the app via email
- **Payment tracking** — Mark jobs as paid and track outstanding amounts
- **Dashboard** — See active jobs, monthly revenue, and outstanding invoices at a glance
- **Offline capable** — Works without internet once installed as a PWA

## Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)

### Install & Run Locally

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Open http://localhost:5173 on your phone (same Wi-Fi network) to test.

### Deploy to Vercel (Free)

1. Push this folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and sign up (free)
3. Click "New Project" → Import your GitHub repo
4. Vercel auto-detects Vite — just click "Deploy"
5. Your app is live! Share the URL with tradies

### Install as Phone App

Once deployed, open the URL on a phone:
- **iPhone**: Tap Share → "Add to Home Screen"
- **Android**: Tap the browser menu → "Install app" or "Add to Home Screen"

## App Icon

You'll need to generate `icon-192.png` and `icon-512.png` files for the PWA.
Use https://favicon.io or any icon generator, then place the files in the `/public` folder.

## Tech Stack
- React 18 + Vite
- PWA with vite-plugin-pwa
- localStorage for data persistence
- Zero backend dependencies

## Future Enhancements
- Supabase backend for multi-device sync
- PDF invoice generation
- Stripe payment links
- Photo attachments on jobs
- Recurring job scheduling
