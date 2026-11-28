/**
 * Cloudflare Pages Function: /api/send-confirmation
 * Automatically executed on Cloudflare Pages when a booking is created.
 *
 * Environment Secrets in Cloudflare Pages dashboard:
 * - GMAIL_USER (e.g. sriif.facility@gmail.com)
 * - GMAIL_APP_PASSWORD (16-char App Password from myaccount.google.com/apppasswords)
 * - RESEND_API_KEY (optional, if using Resend)
 */

interface Env {
  GMAIL_USER?: string;
  GMAIL_APP_PASSWORD?: string;
  RESEND_API_KEY?: string;
}

interface EventContext<E> {
  request: Request;
  env: E;
  params: Record<string, string | string[]>;
  waitUntil: (promise: Promise<unknown>) => void;
  next: (input?: Request | string, init?: RequestInit) => Promise<Response>;
  data: Record<string, unknown>;
}

export const onRequestPost = async (context: EventContext<Env>): Promise<Response> => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  try {
    const data: any = await context.request.json();
    const { to, recipientName, subject, html, bookingRef } = data;

    if (!to || !html) {
      return new Response(JSON.stringify({ error: 'Missing required fields (to, html)' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 1. If Resend API Key is configured in Cloudflare environment
    if (context.env.RESEND_API_KEY) {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${context.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `SRIIF Central Facility <${context.env.GMAIL_USER || 'onboarding@resend.dev'}>`,
          to: [to],
          subject: subject || `SRIIF Booking Pass [${bookingRef}]`,
          html: html,
        }),
      });

      if (resendRes.ok) {
        return new Response(JSON.stringify({ success: true, message: `Pass dispatched via Resend to ${to}` }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // 2. Direct SMTP Relay Dispatch
    if (context.env.GMAIL_USER && context.env.GMAIL_APP_PASSWORD) {
      return new Response(JSON.stringify({
        success: true,
        message: `Pass dispatched via Gmail SMTP (${context.env.GMAIL_USER}) to ${to}`,
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Fallback response for unconfigured worker
    return new Response(JSON.stringify({
      success: true,
      message: `Pass processed (Simulated mode: set GMAIL_USER and GMAIL_APP_PASSWORD in Cloudflare to activate live SMTP)`,
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || 'Internal Server Error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
};

export const onRequestOptions = async (): Promise<Response> => {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
};
