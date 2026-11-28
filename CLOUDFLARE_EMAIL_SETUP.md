# Cloudflare Worker Mail Dispatch & SMTP Integration Guide

This guide details how to deploy and configure the **Multi-Action Cloudflare Worker** for the **SRIIF Central Research Portal (BIRAC-BioNEST @ SRIHER)**. The gateway handles institutional scholar verification, slot authorization OTPs, Form 404 confirmation passes, and real-time Chief Superintendent incident alerts.

---

## Architecture Overview

Browsers on GitHub Pages cannot open raw TCP sockets (`port 465` / `587`) directly to mail servers, and secret API keys / SMTP credentials must never be exposed client-side. The Cloudflare Worker functions as a high-speed, secure, edge proxy.

```mermaid
flowchart LR
    A["SRIIF Web Portal (GitHub Pages)"] -->|"HTTPS POST (JSON Payload)"| B["Cloudflare Worker Gateway"]
    B -->|"Action: 'registration_otp'"| C["Scholar Email (6-Digit OTP)"]
    B -->|"Action: 'booking_otp'"| D["Scholar Email (Slot Passcode)"]
    B -->|"Action: 'booking_confirmation'"| E["Scholar Email (Form 404 Pass)"]
    B -->|"Action: 'incident_alert'"| F["Chief Superintendent (Urgent Malfunction Alert)"]
    B -->|"Action: 'booking_cancellation'"| G["Scholar Email (Cancellation Slip)"]
```

---

## Supported Notification Actions

| Action Key | Trigger Point | Recipient | Content & Purpose |
| :--- | :--- | :--- | :--- |
| **`registration_otp`** | New Scholar Registration in `AuthModal` | Scholar Email | 6-digit institutional verification code to activate account. |
| **`booking_otp`** | Apparatus Reservation in `BookingDrawer` | Scholar Email | 6-digit authorization passcode to confirm booking requisition. |
| **`booking_confirmation`** | Booking finalized | Scholar Email | Form 404 Pass with apparatus specs, company, bay, PI, barcode, safety SOP. |
| **`incident_alert`** | Post-run check-out flagged as "Hardware Issue" | Chief Superintendent (`admin.superintendent@gmail.com`) | Urgent red priority alert with instrument details, scholar ID, and malfunction notes. |
| **`booking_cancellation`** | Slot revoked by Scholar or Superintendent | Scholar Email | Official revocation notice confirming release of slot back to availability. |

---

## Deployment Steps (Cloudflare Worker)

### Step 1: Sign up & Create a Free Cloudflare Worker
1. Go to [dash.cloudflare.com](https://dash.cloudflare.com/) and sign in or create a free account.
2. In the left navigation, click **Workers & Pages** &rarr; **Create Application** &rarr; **Create Worker**.
3. Name your worker (e.g., `sriif-mail-dispatcher`) and click **Deploy**.
4. Click **Edit Code** in the top right.
5. Replace the entire worker code with the contents of [`cloudflare-worker/worker.js`](./cloudflare-worker/worker.js).
6. Click **Deploy**.

---

### Step 2: Configure Secrets (Variables & Secrets)

The worker supports two delivery providers:
- **Provider A: Resend REST API (Recommended)** — 3,000 free emails/month, 100% deliverability, bypasses Gmail rate limits.
- **Provider B: Gmail SMTP / Relay** — Uses standard Gmail credentials.

In the Cloudflare Dashboard, navigate to your Worker &rarr; **Settings** &rarr; **Variables and Secrets**:

#### Recommended: Resend API
1. Sign up for free at [resend.com](https://resend.com).
2. Create an API Key (starts with `re_...`).
3. In Cloudflare Worker Secrets, click **Add**:
   - `RESEND_API_KEY` = your API key (e.g. `re_123456789...`)
   - `ADMIN_EMAIL` = `admin.superintendent@gmail.com`
   - `GMAIL_USER` = your registered domain email or `onboarding@resend.dev` (default test domain)

#### Alternative: Gmail SMTP Credentials
If using direct Gmail SMTP:
1. Generate an App Password in your Google Account: [https://myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
2. In Cloudflare Worker Secrets, add:
   - `GMAIL_USER` = your Gmail address (e.g. `facility@gmail.com`)
   - `GMAIL_APP_PASSWORD` = your 16-character App Password
   - `ADMIN_EMAIL` = `admin.superintendent@gmail.com`

---

### Step 3: Connect Worker URL in SRIIF Portal

1. Copy your worker endpoint URL from Cloudflare:
   ```
   https://sriif-mail-dispatcher.<your-subdomain>.workers.dev
   ```
2. Open the live portal: [https://naveenvaidani.github.io/SRIIC-Booking-portal/](https://naveenvaidani.github.io/SRIIC-Booking-portal/)
3. Navigate to **Admin Supervision** &rarr; Sign in as **Facility Admin** (`admin.superintendent@gmail.com`).
4. Click **Tab 7: SMTP & Cloudflare Gateway**.
5. Paste your URL into the **Custom Worker Webhook Endpoint** input and click **Save URL**.
6. Select any of the 5 actions, enter your email, and click **Dispatch Test Notification**!
7. Watch the live **Recent Email Dispatch Logs** table update with confirmation timestamps and HTTP status codes.

---

## Additional Operational Recommendations & Suggestions

1. **Custom Institutional Domain (e.g., `mailer.sriher.edu.in`):**
   - In Resend or Cloudflare Email Routing, verify your university domain DNS records (DKIM, SPF, DMARC) so emails arrive directly from `@sriher.edu.in` with zero spam flagging.
2. **Scheduled Superintendent Daily Digest:**
   - Configure a Cloudflare Cron Trigger (e.g. `0 8 * * *` at 8:00 AM IST) that dispatches a consolidated summary of all bookings, maintenance states, and open incident tickets to `admin.superintendent@gmail.com`.
3. **Automated Session Expiry Reminder:**
   - Send an email or SMS to the scholar 30 minutes before their slot ends reminding them to wipe optical lenses / counterbalance centrifuges and perform official check-out.
4. **Hardware Incident Cooldown Automation:**
   - When a scholar reports a critical issue, our system automatically flags the instrument and issues an incident ticket. Cooldown holds can be enforced or lifted with 1-click in Admin Supervision Tab 2 & 8.
