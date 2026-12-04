import { connect } from 'cloudflare:sockets';

/**
 * Multi-Action Cloudflare Worker for SRIIF Central Research Portal
 *
 * 1. Secure Mail Dispatch Gateway (`POST /`)
 *    - Direct Gmail SMTP over TLS on port 465 (`env.GMAIL_USER`, `env.GMAIL_APP_PASSWORD`)
 *    - Brevo REST API failover (`env.BREVO_API_KEY`)
 *    - Resend REST API failover (`env.RESEND_API_KEY`)
 *    - Optional Cloudflare Turnstile validation (`env.TURNSTILE_SECRET_KEY`) + edge rate limiting
 *
 * 2. Secure Supabase Cloud DB Proxy (`POST /api/db`)
 *    - Keeps `SUPABASE_URL` & `SUPABASE_KEY` encrypted server-side in Cloudflare Secrets
 *    - Prevents Supabase project URLs and publishable/anon keys from appearing in browser DevTools Network
 */

// Best-effort per-isolate rate limiter to prevent automated mail quota exhaustion
const mailRateWindow = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 30;

function checkMailRateLimit(ip) {
  const now = Date.now();
  const key = ip || 'unknown';
  const entry = mailRateWindow.get(key);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    mailRateWindow.set(key, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

async function verifyTurnstileToken(secretKey, token, remoteIp) {
  if (!secretKey) return { valid: true };
  if (!token) {
    return { valid: false, error: 'Turnstile security challenge token is missing.' };
  }
  try {
    const formData = new FormData();
    formData.append('secret', secretKey);
    formData.append('response', token);
    if (remoteIp) formData.append('remoteip', remoteIp);

    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
    });
    const outcome = await verifyRes.json();
    if (!outcome.success) {
      return { valid: false, error: 'Turnstile verification failed. Please retry.' };
    }
    return { valid: true };
  } catch {
    return { valid: false, error: 'Unable to validate Turnstile challenge.' };
  }
}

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
    await writeCmd('EHLO sriic-booking-portal.workers.dev\r\n');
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
      `Date: ${new Date().toUTCString()}`,
      `Message-ID: <${Date.now()}.${Math.random().toString(36).slice(2)}@sriif-sriher.ac.in>`,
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

async function supabaseRest(env, path, method = 'GET', body = undefined, prefer = undefined) {
  const baseUrl = String(env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const apiKey = String(env.SUPABASE_KEY || env.SUPABASE_ANON_KEY || '').trim();
  if (!baseUrl || !apiKey) {
    return { ok: false, status: 503, error: 'Database proxy secrets (SUPABASE_URL / SUPABASE_KEY) are not configured on Cloudflare Worker.' };
  }

  const headers = {
    apikey: apiKey,
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };
  if (prefer) headers.Prefer = prefer;

  const res = await fetch(`${baseUrl}/rest/v1/${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) {
    return { ok: true, status: 204, data: null };
  }

  const text = await res.text();
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = { message: text };
  }

  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      code: parsed?.code,
      error: parsed?.message || `Supabase HTTP ${res.status}`,
    };
  }

  return { ok: true, status: res.status, data: parsed };
}

async function handleDbProxy(request, env, corsHeaders) {
  try {
    const body = await request.json();
    const { action } = body || {};

    if (!env.SUPABASE_URL || !(env.SUPABASE_KEY || env.SUPABASE_ANON_KEY)) {
      return new Response(
        JSON.stringify({
          success: false,
          configured: false,
          message: 'Cloud DB secrets (SUPABASE_URL / SUPABASE_KEY) are not configured on Cloudflare Worker.',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    switch (action) {
      case 'test_connection': {
        const res = await supabaseRest(env, 'instruments?select=s_no&limit=1', 'GET');
        if (!res.ok) {
          if (res.code === '42P01') {
            return new Response(
              JSON.stringify({
                success: true,
                configured: true,
                message: 'Connected to Cloud DB! Tables not yet initialized — run supabase_schema.sql.',
              }),
              { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          return new Response(
            JSON.stringify({ success: false, configured: true, message: res.error }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        return new Response(
          JSON.stringify({
            success: true,
            configured: true,
            message: 'Secure Cloud DB Proxy connected and verified!',
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'fetch_instruments': {
        const res = await supabaseRest(env, 'instruments?select=*&order=s_no.asc', 'GET');
        return new Response(
          JSON.stringify({ success: res.ok, data: res.data || [], error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'sync_instruments': {
        const rows = Array.isArray(body.rows) ? body.rows : [];
        const res = await supabaseRest(
          env,
          'instruments?on_conflict=s_no',
          'POST',
          rows,
          'resolution=merge-duplicates'
        );
        return new Response(
          JSON.stringify({ success: res.ok, error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'update_condition': {
        const { sNo, condition, maintenanceDate, maintenanceReason } = body;
        const res = await supabaseRest(
          env,
          `instruments?s_no=eq.${encodeURIComponent(sNo)}`,
          'PATCH',
          {
            condition,
            maintenance_date: condition === 'Not Working' ? maintenanceDate || null : null,
            maintenance_reason: condition === 'Not Working' ? maintenanceReason || null : null,
            updated_at: new Date().toISOString(),
          }
        );
        return new Response(
          JSON.stringify({ success: res.ok, error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'update_calibration': {
        const { sNo, dueDate } = body;
        const res = await supabaseRest(
          env,
          `instruments?s_no=eq.${encodeURIComponent(sNo)}`,
          'PATCH',
          {
            calibration_due_date: dueDate,
            updated_at: new Date().toISOString(),
          }
        );
        return new Response(
          JSON.stringify({ success: res.ok, error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'fetch_bookings': {
        const res = await supabaseRest(env, 'bookings?select=*&order=booking_date.desc', 'GET');
        return new Response(
          JSON.stringify({ success: res.ok, data: res.data || [], error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'save_booking': {
        const res = await supabaseRest(
          env,
          'bookings?on_conflict=id',
          'POST',
          body.row,
          'resolution=merge-duplicates'
        );
        return new Response(
          JSON.stringify({ success: res.ok, error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'cancel_booking': {
        const res = await supabaseRest(
          env,
          `bookings?id=eq.${encodeURIComponent(body.bookingId)}`,
          'PATCH',
          { check_out_status: 'Cancelled' }
        );
        return new Response(
          JSON.stringify({ success: res.ok, error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'fetch_incidents': {
        const res = await supabaseRest(env, 'incident_tickets?select=*&order=created_at.desc', 'GET');
        return new Response(
          JSON.stringify({ success: res.ok, data: res.data || [], error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'save_incident': {
        const res = await supabaseRest(
          env,
          'incident_tickets?on_conflict=id',
          'POST',
          body.row,
          'resolution=merge-duplicates'
        );
        return new Response(
          JSON.stringify({ success: res.ok, error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'resolve_incident': {
        const res = await supabaseRest(
          env,
          `incident_tickets?id=eq.${encodeURIComponent(body.ticketId)}`,
          'PATCH',
          {
            status: 'Resolved',
            resolution_notes: body.notes,
            resolved_at: new Date().toISOString(),
          }
        );
        return new Response(
          JSON.stringify({ success: res.ok, error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'fetch_cooldowns': {
        const res = await supabaseRest(
          env,
          'cooldowns?select=email&email=not.like.__SRIIF_%',
          'GET'
        );
        return new Response(
          JSON.stringify({ success: res.ok, data: res.data || [], error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'set_cooldown': {
        if (body.active) {
          const res = await supabaseRest(
            env,
            'cooldowns?on_conflict=email',
            'POST',
            { email: body.email, reason: 'SOP Violation / Superintendent Flag' },
            'resolution=merge-duplicates'
          );
          return new Response(
            JSON.stringify({ success: res.ok, error: res.error }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        } else {
          const res = await supabaseRest(
            env,
            `cooldowns?email=eq.${encodeURIComponent(body.email)}`,
            'DELETE'
          );
          return new Response(
            JSON.stringify({ success: res.ok, error: res.error }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }

      case 'fetch_lab_visit_state': {
        const [qrRes, visRes, logRes] = await Promise.all([
          supabaseRest(env, 'lab_gate_qr?id=eq.MASTER&limit=1', 'GET'),
          supabaseRest(env, 'lab_visitors?select=*&order=last_login_at.desc', 'GET'),
          supabaseRest(env, 'lab_visit_logs?select=*&order=check_in_iso.desc', 'GET'),
        ]);

        const missingTable =
          !logRes.ok && (logRes.code === '42P01' || logRes.status === 404 || (logRes.error || '').includes('does not exist'));

        if (!missingTable && logRes.ok) {
          return new Response(
            JSON.stringify({
              success: true,
              storageMode: 'tables',
              qr: Array.isArray(qrRes.data) && qrRes.data[0] ? qrRes.data[0] : null,
              visitors: Array.isArray(visRes.data) ? visRes.data : [],
              logs: Array.isArray(logRes.data) ? logRes.data : [],
            }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Transparent fallback using cooldowns sentinel rows when dedicated SQL tables are not yet migrated
        const fbRes = await supabaseRest(
          env,
          'cooldowns?select=email,reason&email=like.__SRIIF_%',
          'GET'
        );
        if (!fbRes.ok) {
          return new Response(
            JSON.stringify({ success: false, error: fbRes.error || logRes.error }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        let qr = null;
        const visitors = [];
        const logs = [];
        for (const row of fbRes.data || []) {
          try {
            const parsed = JSON.parse(row.reason || '{}');
            if (row.email === '__SRIIF_GATE_QR__') qr = parsed;
            else if (row.email.startsWith('__SRIIF_VISITOR__:')) visitors.push(parsed);
            else if (row.email.startsWith('__SRIIF_VLOG__:')) logs.push(parsed);
          } catch {}
        }

        return new Response(
          JSON.stringify({
            success: true,
            storageMode: 'fallback',
            qr,
            visitors,
            logs,
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'save_lab_gate_qr': {
        const qrRow = body.row || {};
        const res = await supabaseRest(
          env,
          'lab_gate_qr?on_conflict=id',
          'POST',
          { id: 'MASTER', ...qrRow },
          'resolution=merge-duplicates'
        );
        if (!res.ok && (res.code === '42P01' || res.status === 404)) {
          const fb = await supabaseRest(
            env,
            'cooldowns?on_conflict=email',
            'POST',
            { email: '__SRIIF_GATE_QR__', reason: JSON.stringify(qrRow) },
            'resolution=merge-duplicates'
          );
          return new Response(
            JSON.stringify({ success: fb.ok, error: fb.error }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        return new Response(
          JSON.stringify({ success: res.ok, error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'save_lab_visitor': {
        const visRow = body.row || {};
        const res = await supabaseRest(
          env,
          'lab_visitors?on_conflict=id',
          'POST',
          visRow,
          'resolution=merge-duplicates'
        );
        if (!res.ok && (res.code === '42P01' || res.status === 404)) {
          const fb = await supabaseRest(
            env,
            'cooldowns?on_conflict=email',
            'POST',
            { email: `__SRIIF_VISITOR__:${visRow.id}`, reason: JSON.stringify(visRow) },
            'resolution=merge-duplicates'
          );
          return new Response(
            JSON.stringify({ success: fb.ok, error: fb.error }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        return new Response(
          JSON.stringify({ success: res.ok, error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'save_lab_visit_log': {
        const logRow = body.row || {};
        const res = await supabaseRest(
          env,
          'lab_visit_logs?on_conflict=id',
          'POST',
          logRow,
          'resolution=merge-duplicates'
        );
        if (!res.ok && (res.code === '42P01' || res.status === 404)) {
          const fb = await supabaseRest(
            env,
            'cooldowns?on_conflict=email',
            'POST',
            { email: `__SRIIF_VLOG__:${logRow.id}`, reason: JSON.stringify(logRow) },
            'resolution=merge-duplicates'
          );
          return new Response(
            JSON.stringify({ success: fb.ok, error: fb.error }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        return new Response(
          JSON.stringify({ success: res.ok, error: res.error }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ success: false, error: `Unsupported DB action: ${action}` }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: err?.message || 'Cloud DB proxy error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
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
      if (url.pathname !== '/api/status' && url.pathname !== '/api/health' && !url.pathname.startsWith('/api/db')) {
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
      const isDbConfigured = Boolean(env.SUPABASE_URL && (env.SUPABASE_KEY || env.SUPABASE_ANON_KEY));
      const isTurnstileProtected = Boolean(env.TURNSTILE_SECRET_KEY);
      const maskedSender = env.GMAIL_USER
        ? env.GMAIL_USER.replace(/(.{2})(.*)(@.*)/, '$1***$3')
        : isBrevoConfigured
        ? 'Brevo API Key Configured'
        : isResendConfigured
        ? 'Resend API Key Configured'
        : 'Not Configured in Cloudflare Secrets';

      return new Response(
        JSON.stringify({
          status: 'online',
          service: 'SRIIF Mail & Secure DB Gateway',
          version: '2.2.0',
          gatewayStatus: {
            gmailSmtpReady: isGmailConfigured,
            brevoApiReady: isBrevoConfigured,
            resendApiReady: isResendConfigured,
            senderConfigured: isGmailConfigured || isBrevoConfigured || isResendConfigured,
            senderPreview: maskedSender,
            dbProxyReady: isDbConfigured,
            turnstileProtected: isTurnstileProtected,
          },
          actionsSupported: [
            'registration_otp',
            'booking_otp',
            'booking_confirmation',
            'incident_alert',
            'booking_cancellation',
            'lab_visit_activity',
            'lab_compliance_alert',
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

    // Route /api/db requests through secure server-side proxy
    if (url.pathname === '/api/db') {
      return handleDbProxy(request, env, corsHeaders);
    }

    // Rate-limit & optional Turnstile check for mail endpoints
    const clientIp = request.headers.get('CF-Connecting-IP') || '';
    if (!checkMailRateLimit(clientIp)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Mail dispatch rate limit reached for this session. Please wait a few minutes before retrying.',
        }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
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
        turnstileToken,
      } = payload;

      if (env.ENFORCE_TURNSTILE === 'true' && env.TURNSTILE_SECRET_KEY) {
        const turnstileCheck = await verifyTurnstileToken(env.TURNSTILE_SECRET_KEY, turnstileToken, clientIp);
        if (!turnstileCheck.valid) {
          return new Response(
            JSON.stringify({ success: false, error: turnstileCheck.error }),
            { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }

      const senderDisplayName = 'SRIIF Central Facility @ SRIHER';
      const isAdminAlertAction =
        action === 'incident_alert' ||
        action === 'lab_visit_activity' ||
        action === 'lab_compliance_alert';
      const targetRecipient = isAdminAlertAction ? (to || env.ADMIN_EMAIL || env.GMAIL_USER) : to;

      if (!targetRecipient || !html) {
        return new Response(
          JSON.stringify({ error: 'Missing required field: to/targetRecipient or html' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const defaultSubjects = {
        registration_otp: 'SRIIF Portal • Account Registration Verification OTP',
        booking_otp: 'SRIIF Slot Requisition • Authorization Passcode',
        booking_confirmation: `SRIIF Form 404 Pass [${bookingRef || 'CONFIRMED'}]`,
        incident_alert: `🚨 CRITICAL ALERT: Hardware Incident Flagged [${bookingRef || 'INSPECTION REQUIRED'}]`,
        booking_cancellation: `SRIIF Reservation Cancelled [${bookingRef || 'REVOKED'}]`,
        lab_visit_activity: `SRIIF Lab Entry / Exit Activity [${bookingRef || 'GATE LOG'}]`,
        lab_compliance_alert: `🚨 SRIIF Lab Compliance Flag [${bookingRef || 'ACTION REQUIRED'}]`,
        test: 'SRIIF Mailer Gateway • Diagnostics Test Pass',
      };

      const finalSubject = subject || defaultSubjects[action] || 'SRIIF Facility Notification';

      const cleanStr = (val) => (typeof val === 'string' ? val.trim() : '') || undefined;
      const brevoKey = cleanStr(payload.brevoApiKey) || cleanStr(env.BREVO_API_KEY);
      const resendKey = cleanStr(payload.resendApiKey) || cleanStr(env.RESEND_API_KEY);
      const gmailUser = cleanStr(payload.gmailUser) || cleanStr(env.GMAIL_USER);
      const gmailPass = cleanStr(payload.gmailAppPassword) || cleanStr(env.GMAIL_APP_PASSWORD);

      let lastProviderError = '';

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
            } catch (_) {
              // continue to Brevo / Resend failover
            }
          }
          lastProviderError = `Gmail SMTP failed: ${smtpErr.message || smtpErr}`;
          // Automatically fall through to Brevo / Resend if configured instead of failing immediately
        }
      }

      // -------------------------------------------------------------
      // DISPATCH METHOD 2: Brevo REST API (Free 300/day to any recipient)
      // -------------------------------------------------------------
      if (brevoKey) {
        const brevoSender = gmailUser || env.GMAIL_USER;
        if (!brevoSender) {
          lastProviderError = lastProviderError || 'Brevo requires a verified sender email in GMAIL_USER.';
        } else {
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
          }
          lastProviderError = brevoData.message || 'Brevo API rejected request';
        }
      }

      // -------------------------------------------------------------
      // DISPATCH METHOD 3: Resend REST API (3,000 free emails/mo)
      // -------------------------------------------------------------
      if (resendKey) {
        const resendSender = env.RESEND_FROM_EMAIL || env.GMAIL_USER || 'onboarding@resend.dev';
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
        }
        lastProviderError = resData.message || 'Resend API rejected request';
      }

      // -------------------------------------------------------------
      // NO ACTIVE PROVIDER OR ALL PROVIDERS FAILED
      // -------------------------------------------------------------
      if (lastProviderError) {
        return new Response(
          JSON.stringify({
            success: false,
            error: lastProviderError,
          }),
          { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({
          success: false,
          error: 'Mail gateway secrets (GMAIL_USER / GMAIL_APP_PASSWORD or BREVO_API_KEY / RESEND_API_KEY) are not configured on Cloudflare.',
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
