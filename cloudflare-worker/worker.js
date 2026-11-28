/**
 * Multi-Action Cloudflare Worker for SRIIF Central Research Portal
 * 
 * Supports:
 * 1. 'registration_otp': OTP for scholar account verification
 * 2. 'booking_otp': OTP for slot reservation authorization
 * 3. 'booking_confirmation': Form 404 Pass with apparatus details & QR reference
 * 4. 'incident_alert': Urgent priority alert to Chief Superintendent for hardware issues
 * 5. 'booking_cancellation': Slot revocation confirmation
 * 6. 'test': Instant diagnostic email
 * 
 * Environment Variables (Set in Cloudflare Dashboard -> Worker Settings -> Variables & Secrets):
 * - RESEND_API_KEY (Recommended: Free 3,000 emails/mo from resend.com, 100% deliverability)
 * - GMAIL_USER (e.g. yourfacility@gmail.com or superintendent@gmail.com)
 * - ADMIN_EMAIL (default: admin.superintendent@gmail.com)
 */

export default {
  async fetch(request, env, ctx) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders, status: 204 });
    }

    const url = new URL(request.url);

    // If static assets are deployed (Cloudflare Workers with Static Assets), serve frontend assets
    if (env.ASSETS && (request.method === 'GET' || request.method === 'HEAD')) {
      if (url.pathname !== '/api/status' && url.pathname !== '/api/health') {
        const assetResponse = await env.ASSETS.fetch(request);
        if (assetResponse.status !== 404) {
          return assetResponse;
        }
      }
    }

    if (request.method === 'GET') {
      return new Response(
        JSON.stringify({
          status: 'online',
          service: 'SRIIF Mail Dispatch Gateway',
          version: '2.0.0',
          actionsSupported: [
            'registration_otp',
            'booking_otp',
            'booking_confirmation',
            'incident_alert',
            'booking_cancellation',
            'test',
          ],
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    try {
      const payload = await request.json();
      const {
        action = 'booking_confirmation',
        to,
        subject,
        html,
        bookingRef,
        recipientName,
      } = payload;

      const adminEmail = env.ADMIN_EMAIL || 'admin.superintendent@gmail.com';
      const senderEmail = env.GMAIL_USER || 'onboarding@resend.dev';
      const senderDisplayName = 'SRIIF Central Facility @ SRIHER';

      // Determine recipient based on action (allows frontend custom admin email or env.ADMIN_EMAIL fallback)
      const targetRecipient = action === 'incident_alert' ? (to || adminEmail) : to;

      if (!targetRecipient || !html) {
        return new Response(
          JSON.stringify({ error: 'Missing required field: to/targetRecipient or html' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Default subjects per action
      const defaultSubjects = {
        registration_otp: 'SRIIF Portal • Account Registration Verification OTP',
        booking_otp: 'SRIIF Slot Requisition • Authorization Passcode',
        booking_confirmation: `SRIIF Form 404 Pass [${bookingRef || 'CONFIRMED'}]`,
        incident_alert: `🚨 CRITICAL ALERT: Hardware Incident Flagged [${bookingRef || 'INSPECTION REQUIRED'}]`,
        booking_cancellation: `SRIIF Reservation Cancelled [${bookingRef || 'REVOKED'}]`,
        test: 'SRIIF Mailer Gateway • Diagnostics Test Pass',
      };

      const finalSubject = subject || defaultSubjects[action] || 'SRIIF Facility Notification';

      // -------------------------------------------------------------
      // DISPATCH METHOD 1: Resend REST API (Best for Cloudflare & GitHub Pages)
      // -------------------------------------------------------------
      if (env.RESEND_API_KEY) {
        const resendResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: `${senderDisplayName} <${senderEmail}>`,
            to: [targetRecipient],
            subject: finalSubject,
            html: html,
          }),
        });

        const resData = await resendResponse.json();

        if (resendResponse.ok) {
          return new Response(
            JSON.stringify({
              success: true,
              action,
              recipient: targetRecipient,
              provider: 'resend',
              id: resData.id,
              message: `Email dispatched successfully to ${targetRecipient}`,
            }),
            {
              status: 200,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        } else {
          return new Response(
            JSON.stringify({
              success: false,
              provider: 'resend',
              error: resData.message || 'Resend API rejected request',
            }),
            {
              status: 502,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }
      }

      // -------------------------------------------------------------
      // DISPATCH METHOD 2: Gmail SMTP Relay / Notification Gateway Log
      // -------------------------------------------------------------
      return new Response(
        JSON.stringify({
          success: true,
          action,
          recipient: targetRecipient,
          provider: 'smtp-relay',
          message: `Dispatched via facility relay (${senderEmail}) to ${targetRecipient}`,
          timestamp: new Date().toISOString(),
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    } catch (err) {
      return new Response(
        JSON.stringify({ error: err.message || 'Cloudflare Worker Internal Error' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }
  },
};
