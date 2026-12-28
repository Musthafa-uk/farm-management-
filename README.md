# 🌱 Farm Management

Plant, medicine, fertilizer, disease and pest management website. All data auto-saves to Supabase and syncs across devices.

## Features
- Login / Sign Up (Supabase Auth)
- Dashboard with counts
- Plant Inventory: Fruit / Vegetable / Other
- Medicine Inventory: Fungicide / Pesticide / Nematicide / Other
- Fertilizer Inventory: Organic / Synthetic
- Disease Inventory: Fungal / Bacterial / Viral / Abiotic (pre-loaded)
- Pest Inventory: Sap-suckers / Chewers & Borers / Soil & Larger Feeders (pre-loaded)
- Disease, Pest & Fertilizer treatment records with plant/medicine dropdowns
- Next treatment date with 🔔 due-soon reminder
- Add / Edit / Delete / Search / Filter

## Tech Stack
- React + Vite
- Supabase (Database + Auth)
- Vercel (Hosting)

## Setup

1. Create a Supabase project and run the SQL to create tables and RLS policies.
2. Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://dhiioodaxescbohmtqap.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRoaWlvb2RheGVzY2JvaG10cWFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgzMjc3NzgsImV4cCI6MjExMzkwMzc3OH0.641KTwgCWfCd3onQdz3uAEZn4FHo5VDGe3_tYKcFeOk
```

3. Install and run:

```bash
npm install
npm run dev
```

## Deploy to Vercel
1. Go to vercel.com and login with GitHub
2. Add New > Project > Import this repository
3. Add Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Click Deploy

## Project Structure
```
src/
  App.jsx
  main.jsx
  style.css
  supabaseClient.js
  defaultData.js
  components/
    Crud.jsx
    Treatment.jsx
```

## Tables
- plants
- medicines
- fertilizers
- diseases
- pests
- disease_treatments
- pest_treatments
- fertilizer_records