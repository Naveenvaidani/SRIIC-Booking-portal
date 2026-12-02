import { connect } from 'cloudflare:sockets';

/**
 * Multi-Action Cloudflare Worker for SRIIF Central Research Portal
 * 
 * Supports 3 Real Delivery Providers:
 * 1. Brevo REST API (Free 300 emails/day to ANY recipient without domain verification)
 * 2. Resend REST API (Free 3,000 emails/month)
 * 3. Gmail Direct SMTP (Direct TLS on port 465 via cloudflare:sockets using App Password)
 */

function encodeUtf8Base64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function formatRfc2047Subject(subj) {
  if (!subj) return '';
  return /[^\x00-\x7F]/.test(subj)
    ? `=?UTF-8?B?${encodeUtf8Base64(subj)}?=`
    : subj;
}

async function sendViaGmailSmtp(user, pass, to, subject, html, fromName) {
  const socket = connect({ hostname: 'smtp.gmail.com', port: 465 }, { secureTransport: 'on' });
  const writer = socket.writable.getWriter();
  const reader = socket.readable.getReader();
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  async function readReply(expectedPrefix) {
    let buffer = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.trim().split('\r\n');
      const lastLine = lines[lines.length - 1];
      if (lastLine && /^\d{3} /.test(lastLine)) {
        if (expectedPrefix && !lastLine.startsWith(expectedPrefix)) {
          throw new Error(`SMTP Error: ${buffer.trim()}`);
        }
        return buffer;
      }
    }
    return buffer;
  }

  async function writeCmd(text) {
    await writer.write(encoder.encode(text));
  }

  try {
    await readReply('220');
    await writeCmd('EHLO localhost\r\n');
    await readReply('250');

    await writeCmd('AUTH LOGIN\r\n');
    await readReply('334');

    await writeCmd(btoa(user) + '\r\n');
    await readReply('334');

    const cleanPass = pass.replace(/\s+/g, '');
    await writeCmd(btoa(cleanPass) + '\r\n');
    await readReply('235');

    await writeCmd(`MAIL FROM:<${user}>\r\n`);
    await readReply('250');

    await writeCmd(`RCPT TO:<${to}>\r\n`);
    await readReply('250');

    await writeCmd('DATA\r\n');
    await readReply('354');

    const normalizedHtml = String(html)
      .replace(/\r?\n/g, '\r\n')
      .replace(/^\./gm, '..');

    const emailHeadersAndBody = [
      `From: "${fromName || 'SRIIF Central Facility'}" <${user}>`,
      `To: ${to}`,
      `Subject: ${formatRfc2047Subject(subject)}`,
      'MIME-Version: 1.0',
      'Content-Type: text/html; charset=UTF-8',
      '',
      normalizedHtml,
      '',
      '.\r\n',
    ].join('\r\n');

    await writeCmd(emailHeadersAndBody);
    await readReply('250');

    await writeCmd('QUIT\r\n');
    await socket.close();
    return { success: true };
  } catch (err) {
    try { await socket.close(); } catch (_) {}
    throw err;
  }
}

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
      const isGmailConfigured = Boolean(env.GMAIL_USER && env.GMAIL_APP_PASSWORD);
      const isBrevoConfigured = Boolean(env.BREVO_API_KEY);
      const isResendConfigured = Boolean(env.RESEND_API_KEY);
      const maskedSender = env.GMAIL_USER 
        ? env.GMAIL_USER.replace(/(.{2})(.*)(@.*)/, '$1***$3') 
        : 'Not Configured in Cloudflare Secrets';

      return new Response(
        JSON.stringify({
          status: 'online',
          service: 'SRIIF Mail Dispatch Gateway',
          version: '2.1.0',
          gatewayStatus: {
            gmailSmtpReady: isGmailConfigured,
            brevoApiReady: isBrevoConfigured,
            resendApiReady: isResendConfigured,
            senderConfigured: isGmailConfigured || isBrevoConfigured || isResendConfigured,
            senderPreview: maskedSender,
          },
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

      const adminEmail = env.ADMIN_EMAIL || env.GMAIL_USER || to;
      const senderDisplayName = 'SRIIF Central Facility @ SRIHER';

      // Determine recipient based on action (strictly uses user-supplied recipient or configured admin)
      const targetRecipient = action === 'incident_alert' ? (to || env.ADMIN_EMAIL || env.GMAIL_USER) : to;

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

      const cleanStr = (val) => (typeof val === 'string' ? val.trim() : '') || undefined;
      const brevoKey = cleanStr(payload.brevoApiKey) || cleanStr(env.BREVO_API_KEY);
      const resendKey = cleanStr(payload.resendApiKey) || cleanStr(env.RESEND_API_KEY);
      const gmailUser = cleanStr(payload.gmailUser) || cleanStr(env.GMAIL_USER);
      const gmailPass = cleanStr(payload.gmailAppPassword) || cleanStr(env.GMAIL_APP_PASSWORD);

      // -------------------------------------------------------------
      // DISPATCH METHOD 1: Direct Gmail SMTP over TLS on Port 465
      // -------------------------------------------------------------
      if (gmailUser && gmailPass) {
        try {
          await sendViaGmailSmtp(gmailUser, gmailPass, targetRecipient, finalSubject, html, senderDisplayName);
          return new Response(
            JSON.stringify({
              success: true,
              action,
              recipient: targetRecipient,
              provider: 'gmail-smtp',
              message: `Email dispatched successfully via Gmail SMTP to ${targetRecipient}`,
            }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        } catch (smtpErr) {
          // If custom payload credentials failed, attempt fallback to server-configured env credentials if available
          if (env.GMAIL_USER && env.GMAIL_APP_PASSWORD && (gmailUser !== env.GMAIL_USER || gmailPass !== env.GMAIL_APP_PASSWORD)) {
            try {
              await sendViaGmailSmtp(env.GMAIL_USER, env.GMAIL_APP_PASSWORD, targetRecipient, finalSubject, html, senderDisplayName);
              return new Response(
                JSON.stringify({
                  success: true,
                  action,
                  recipient: targetRecipient,
                  provider: 'gmail-smtp-server-fallback',
                  message: `Email dispatched successfully via Server Gmail SMTP to ${targetRecipient}`,
                }),
                { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
              );
            } catch (fallbackErr) {
              // fallback failed as well
            }
          }

          return new Response(
            JSON.stringify({
              success: false,
              provider: 'gmail-smtp',
              error: `Gmail SMTP failed: ${smtpErr.message || smtpErr}`,
            }),
            { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }

      // -------------------------------------------------------------
      // DISPATCH METHOD 2: Brevo REST API (Free 300/day to any recipient)
      // -------------------------------------------------------------
      if (brevoKey) {
        const brevoSender = gmailUser || env.GMAIL_USER;
        if (!brevoSender) {
          return new Response(
            JSON.stringify({ success: false, error: 'Brevo requires a verified sender email in GMAIL_USER' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        const brevoResponse = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoKey,
            'Content-Type': 'application/json',
            'accept': 'application/json',
          },
          body: JSON.stringify({
            sender: { name: senderDisplayName, email: brevoSender },
            to: [{ email: targetRecipient, name: recipientName || 'Scholar' }],
            subject: finalSubject,
            htmlContent: html,
          }),
        });
        const brevoData = await brevoResponse.json().catch(() => ({}));
        if (brevoResponse.ok) {
          return new Response(
            JSON.stringify({
              success: true,
              action,
              recipient: targetRecipient,
              provider: 'brevo',
              id: brevoData.messageId,
              message: `Email dispatched successfully via Brevo to ${targetRecipient}`,
            }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        } else {
          return new Response(
            JSON.stringify({
              success: false,
              provider: 'brevo',
              error: brevoData.message || 'Brevo API rejected request',
            }),
            { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }

      // -------------------------------------------------------------
      // DISPATCH METHOD 3: Resend REST API (3,000 free emails/mo)
      // -------------------------------------------------------------
      if (resendKey) {
        const resendSender = env.GMAIL_USER || 'onboarding@resend.dev';
        const resendResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: `${senderDisplayName} <${resendSender}>`,
            to: [targetRecipient],
            subject: finalSubject,
            html: html,
          }),
        });

        const resData = await resendResponse.json().catch(() => ({}));

        if (resendResponse.ok) {
          return new Response(
            JSON.stringify({
              success: true,
              action,
              recipient: targetRecipient,
              provider: 'resend',
              id: resData.id,
              message: `Email dispatched successfully via Resend to ${targetRecipient}`,
            }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        } else {
          return new Response(
            JSON.stringify({
              success: false,
              provider: 'resend',
              error: resData.message || 'Resend API rejected request',
            }),
            { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }

      // -------------------------------------------------------------
      // NO ACTIVE PROVIDER CONFIGURED
      // -------------------------------------------------------------
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Institutional mail dispatch gateway is temporarily unavailable. Please retry shortly.',
        }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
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
