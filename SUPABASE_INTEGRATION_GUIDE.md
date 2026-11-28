# Supabase Cloud Database Integration Guide
### SRIIF Central Research Portal — BIRAC-BioNEST @ SRIHER

This guide explains how to connect your **Supabase PostgreSQL** cloud backend to the SRIIF Core Instrumentation Tracker to synchronize apparatus operational states, atomic slot reservations, post-session reports, and incident tickets in real-time across all researchers.

---

## 1. Why Supabase?

1. **Shared Multi-User Database**: When Scholar A reserves a slot on their laptop, Scholar B instantly sees the slot marked as occupied on their screen.
2. **Instant Realtime Sync**: Uses Supabase WebSocket publications (`supabase_realtime`) to update booking tables live without refreshing the browser.
3. **Works Perfectly with GitHub Pages**: Connects directly from client-side React via `@supabase/supabase-js` without requiring an intermediate backend server.
4. **100% Free**: Supabase free tier includes 500MB PostgreSQL storage, unlimited API requests, and up to 200 concurrent real-time connections.

---

## 2. Step-by-Step Setup (Takes ~2 Minutes)

### Step 1: Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and sign in (or create a free account).
2. Click **New project** &rarr; Name it (e.g., `sriif-research-portal`).
3. Set a strong database password and choose your nearest region (e.g. *Central India / Mumbai / Singapore*).
4. Click **Create new project**.

---

### Step 2: Run the Database Schema (1 Click)
1. In your Supabase dashboard, click the **SQL Editor** tab on the left sidebar (looks like `>_`).
2. Click **New query**.
3. Open the file [`supabase_schema.sql`](./supabase_schema.sql) in this repository, copy its entire contents, paste it into the Supabase SQL Editor, and click **Run**.
4. This will automatically:
   - Create the `instruments`, `bookings`, `incident_tickets`, and `cooldowns` tables.
   - Pre-seed all 30 laboratory apparatuses with manufacturers, lab bays, safety levels, and calibration dates.
   - Enable Row Level Security (RLS) policies allowing frontend reads and writes.
   - Enable Supabase Realtime broadcast publications.

---

### Step 3: Connect Supabase in the Portal
1. In your Supabase dashboard, go to **Project Settings** (gear icon) &rarr; **API**:
   - Copy **Project URL** (e.g. `https://xyzabcdef.supabase.co`).
   - Copy **Project API Key** (`anon` / `public`).
2. Open the SRIIF Portal:
   - Navigate to **Admin Supervision** &rarr; Sign in as Superintendent (`admin.superintendent@gmail.com`).
   - Click **Tab 6: Cloud DB**.
   - Paste your **Project URL** and **Anon Key**.
   - Click **Save & Verify Connection**.
3. The status indicator will turn **Green**: `Cloud Connected • Supabase Live`.
4. Click **Push Local Data to Supabase** to sync any existing offline reservations!

---

## 3. Environment Variables (For Automated CI/CD Deployment)

If deploying via GitHub Actions or Vercel, you can also provide these environment variables in your repository secrets or `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

When set, the portal connects to Supabase automatically on load without requiring manual entry in the Admin Portal!
