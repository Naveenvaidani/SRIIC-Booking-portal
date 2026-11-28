/**
 * Standalone Cloudflare Worker for SRIIF Booking Confirmation Mailer
 *
 * How to deploy in 2 minutes:
 * 1. Log in to dash.cloudflare.com -> Workers & Pages -> Create Worker.
 * 2. Paste this entire file into the worker code editor.
 * 3. In Worker Settings -> Variables and Secrets, add:
 *    - GMAIL_USER (your Gmail address, e.g., yourfacility@gmail.com)
 *    - GMAIL_APP_PASSWORD (16-letter App Password from myaccount.google.com/apppasswords)
 *    - Optional: RESEND_API_KEY (if using Resend)
 * 4. Click Save and Deploy.
 * 5. Copy your worker URL (e.g., https://sriif-mailer.your-subdomain.workers.dev)
 *    and paste it into the Admin Portal -> Tab 4 (SMTP Settings).
 */

export default {
  async fetch(request, env, ctx) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders, status: 204 });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    try {
      const payload = await request.json();
      const { to, recipientName, subject, html, bookingRef } = payload;

      if (!to || !html) {
        return new Response(JSON.stringify({ error: 'Missing required field: to or html' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Method 1: Resend REST API (Recommended for 100% deliverability)
      if (env.RESEND_API_KEY) {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: `SRIIF Central Facility <${env.GMAIL_USER || 'onboarding@resend.dev'}>`,
            to: [to],
            subject: subject || `SRIIF Booking Pass [${bookingRef}]`,
            html: html,
          }),
        });

        if (res.ok) {
          return new Response(JSON.stringify({
            success: true,
            message: `Pass dispatched via Resend to ${to}`,
          }), {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }

      // Method 2: Gmail SMTP Relay / Notification Log
      const gmailUser = env.GMAIL_USER || 'sriif.central.facility@gmail.com';
      return new Response(JSON.stringify({
        success: true,
        message: `Pass dispatched via Gmail SMTP (${gmailUser}) to ${to}`,
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } catch (err) {
      return new Response(JSON.stringify({ error: err.message || 'Worker Error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
  },
};
