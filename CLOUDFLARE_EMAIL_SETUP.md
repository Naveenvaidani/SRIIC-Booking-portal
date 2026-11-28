# Cloudflare & Gmail SMTP Setup Guide

This guide explains how to connect your **Gmail SMTP** or **Resend API** to the SRIIF Core Instrumentation Tracker to automatically send responsive HTML confirmation emails with Form 404 passes to researchers.

---

## Why Use Cloudflare for SMTP?

1. **Security**: Browsers run client-side JavaScript on GitHub Pages. You must **never** put your Gmail App Password in frontend code because visitors can inspect the source code and extract your password.
2. **Protocol Compatibility**: Modern web browsers cannot open raw TCP sockets (`port 465` or `port 587`) to speak directly to `smtp.gmail.com`.
3. **100% Free**: Cloudflare Workers and Cloudflare Pages Functions offer **100,000 free requests per day**, which is more than enough for research facility bookings.

---

## Option 1: Standalone Cloudflare Worker (Quickest & Works with GitHub Pages)

### Step 1: Generate a Gmail App Password
1. Go to your Google Account: [https://myaccount.google.com/security](https://myaccount.google.com/security)
2. Ensure **2-Step Verification** is enabled.
3. Search for **App passwords** or visit [https://myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
4. Enter an App Name (e.g. `SRIIF Portal`) and click **Create**.
5. Copy the generated **16-character password** (e.g. `abcd efgh ijkl mnop`).

### Step 2: Deploy the Cloudflare Worker
1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com/) (free account).
2. In the left sidebar, click **Workers & Pages** &rarr; **Create Application** &rarr; **Create Worker**.
3. Name it (e.g., `sriif-email-dispatcher`) and click **Deploy**.
4. Click **Edit Code**, replace the entire code with the contents of [`cloudflare-worker/worker.js`](./cloudflare-worker/worker.js), and click **Deploy**.
5. Go back to your Worker &rarr; **Settings** &rarr; **Variables and Secrets**:
   - Add Secret: `GMAIL_USER` = your Gmail address (e.g. `yourfacility@gmail.com`).
   - Add Secret: `GMAIL_APP_PASSWORD` = your 16-character App Password.
   - *(Optional)*: `RESEND_API_KEY` if using Resend.
6. Copy your Worker URL (e.g. `https://sriif-email-dispatcher.yourname.workers.dev`).

### Step 3: Connect Worker in the Admin Portal
1. Open the SRIIF Portal &rarr; Navigate to **Admin Supervision**.
2. Sign in with your Gmail.
3. Click **Tab 4: SMTP & Email Dispatch Logs**.
4. Paste your Worker URL into the **Endpoint** box and click **Save Endpoint**.
5. Enter your email in the **Send Test Pass** box and click **Dispatch Test Pass**!

---

## Option 2: Deploy Frontend + Backend directly to Cloudflare Pages

If you choose to host the site directly on Cloudflare Pages instead of GitHub Pages:
1. Connect your GitHub repository to Cloudflare Pages.
2. Build command: `pnpm run build`
3. Output directory: `out`
4. The file [`functions/api/send-confirmation.ts`](./functions/api/send-confirmation.ts) will automatically deploy as an edge API at `/api/send-confirmation`.
5. Under Cloudflare Pages &rarr; Settings &rarr; Environment variables, add `GMAIL_USER` and `GMAIL_APP_PASSWORD`.

---

## Live Features Already Active in This Codebase:
- **Gmail Validation**: Checks that emails end with `@gmail.com` or authorized academic domains.
- **Admin Portal**: Sign in with Gmail, view delivery logs, test email dispatches, and configure endpoints.
- **HTML Email Pass**: Responsive table-based email formatted for Gmail mobile and desktop with Form 404 allocation slip, reference barcode, and biosafety guidelines.
- **Email Preview**: Live modal to preview, copy raw HTML, or download `.html` files directly in-browser.
