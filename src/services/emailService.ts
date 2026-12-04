import { Booking, Instrument, IncidentTicket, LabVisitLog } from '../types';
import {
  generateBookingConfirmationHtml,
  generateRegistrationOtpHtml,
  generateBookingOtpHtml,
  generateIncidentAlertAdminHtml,
  generateBookingCancellationHtml,
  generateLabVisitAdminAlertHtml,
} from '../utils/emailTemplates';

export interface EmailDispatchResult {
  success: boolean;
  message: string;
  timestamp: string;
  recipient: string;
  action?: string;
  deliveryMethod: 'cloudflare-worker' | 'emailjs' | 'simulated';
}

const STORAGE_KEY_WORKER_URL = 'sriif_cf_worker_url';
const STORAGE_KEY_ADMIN_EMAIL = 'sriif_admin_alert_email_v1';
const STORAGE_KEY_EMAIL_LOGS = 'sriif_email_logs_v1';
const STORAGE_KEY_EMAIL_PROVIDER = 'sriif_email_provider_v1';
const STORAGE_KEY_EMAIL_API_KEY = 'sriif_email_api_key_v1';
const STORAGE_KEY_GMAIL_USER = 'sriif_gmail_user_v1';
const STORAGE_KEY_GMAIL_PASS = 'sriif_gmail_pass_v1';

export const DEFAULT_ADMIN_EMAIL = '';
export const DEFAULT_WORKER_URL = 'https://sriic-booking-portal.vnaveensomashekarvarma.workers.dev';

export interface WorkerGatewayStatus {
  status: string;
  version?: string;
  gatewayStatus?: {
    gmailSmtpReady: boolean;
    brevoApiReady: boolean;
    resendApiReady: boolean;
    senderConfigured: boolean;
    senderPreview: string;
  };
}

export async function fetchWorkerGatewayStatus(workerUrl?: string): Promise<WorkerGatewayStatus | null> {
  const endpoint = (workerUrl || getCustomWorkerUrl()).trim();
  if (!endpoint) return null;
  try {
    const res = await fetch(endpoint, { method: 'GET' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export function getEmailProviderConfig() {
  if (typeof window === 'undefined') {
    return { provider: 'gmail', apiKey: '', gmailUser: '', gmailPass: '' };
  }
  return {
    provider: localStorage.getItem(STORAGE_KEY_EMAIL_PROVIDER) || 'gmail',
    apiKey: localStorage.getItem(STORAGE_KEY_EMAIL_API_KEY) || '',
    gmailUser: localStorage.getItem(STORAGE_KEY_GMAIL_USER) || '',
    gmailPass: localStorage.getItem(STORAGE_KEY_GMAIL_PASS) || '',
  };
}

export function saveEmailProviderConfig(config: { provider: string; apiKey?: string; gmailUser?: string; gmailPass?: string }) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_EMAIL_PROVIDER, config.provider);
  if (config.apiKey !== undefined) localStorage.setItem(STORAGE_KEY_EMAIL_API_KEY, config.apiKey.trim());
  if (config.gmailUser !== undefined) localStorage.setItem(STORAGE_KEY_GMAIL_USER, config.gmailUser.trim());
  if (config.gmailPass !== undefined) localStorage.setItem(STORAGE_KEY_GMAIL_PASS, config.gmailPass.trim());
}

export function getAdminNotificationEmail(): string {
  if (typeof window === 'undefined') return DEFAULT_ADMIN_EMAIL;
  return localStorage.getItem(STORAGE_KEY_ADMIN_EMAIL) || DEFAULT_ADMIN_EMAIL;
}

export function setAdminNotificationEmail(email: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_ADMIN_EMAIL, email.trim());
}

export function getCustomWorkerUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_WORKER_URL;
  return localStorage.getItem(STORAGE_KEY_WORKER_URL) || DEFAULT_WORKER_URL;
}

export function setCustomWorkerUrl(url: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_WORKER_URL, url.trim());
}

export function getEmailDeliveryLogs(): EmailDispatchResult[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EMAIL_LOGS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function recordEmailLog(log: EmailDispatchResult) {
  if (typeof window === 'undefined') return;
  try {
    const logs = getEmailDeliveryLogs();
    logs.unshift(log);
    // Keep last 50 logs
    localStorage.setItem(STORAGE_KEY_EMAIL_LOGS, JSON.stringify(logs.slice(0, 50)));
  } catch (e) {
    console.error('Failed to save email log', e);
  }
}

/**
 * Core dispatch function to call Cloudflare Worker
 */
async function dispatchToWorker(payload: {
  action: string;
  to: string;
  subject: string;
  html: string;
  recipientName?: string;
  bookingRef?: string;
}): Promise<EmailDispatchResult> {
  const customUrl = getCustomWorkerUrl();
  const config = getEmailProviderConfig();
  const targetEndpoints = [customUrl, '/api/send-confirmation'].filter(Boolean);

  const fullPayload = {
    ...payload,
    brevoApiKey: config.apiKey.startsWith('xkeysib') ? config.apiKey : (config.provider === 'brevo' ? config.apiKey : undefined),
    resendApiKey: config.apiKey.startsWith('re_') ? config.apiKey : (config.provider === 'resend' ? config.apiKey : undefined),
    gmailUser: config.gmailUser || undefined,
    gmailAppPassword: config.gmailPass || undefined,
  };

  let lastError = 'No mail endpoint responded';

  for (const endpoint of targetEndpoints) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(fullPayload),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success !== false) {
        const log: EmailDispatchResult = {
          success: true,
          message: data.message || `Dispatched via Cloudflare (${data.provider || 'gateway'}) to ${payload.to}`,
          timestamp: new Date().toISOString(),
          recipient: payload.to,
          action: payload.action,
          deliveryMethod: 'cloudflare-worker',
        };
        recordEmailLog(log);
        return log;
      } else {
        lastError = data.error || data.message || `HTTP ${response.status}: Failed to deliver email`;
        const log: EmailDispatchResult = {
          success: false,
          message: lastError,
          timestamp: new Date().toISOString(),
          recipient: payload.to,
          action: payload.action,
          deliveryMethod: 'cloudflare-worker',
        };
        recordEmailLog(log);
        return log;
      }
    } catch (err: any) {
      lastError = err?.message || 'Network error reaching Cloudflare gateway';
      console.warn(`Worker endpoint ${endpoint} failed:`, err);
    }
  }

  const failedLog: EmailDispatchResult = {
    success: false,
    message: lastError,
    timestamp: new Date().toISOString(),
    recipient: payload.to,
    action: payload.action,
    deliveryMethod: 'cloudflare-worker',
  };
  recordEmailLog(failedLog);
  return failedLog;
}

/**
 * 1. Send Booking Confirmation Pass (with apparatus details)
 */
export async function sendBookingConfirmationEmail(booking: Booking, instrument?: Instrument): Promise<EmailDispatchResult> {
  const htmlContent = generateBookingConfirmationHtml(booking, instrument);
  const subject = `SRIIF Booking Confirmation Pass - ${booking.bookingRef} [${booking.instrumentName}]`;

  return dispatchToWorker({
    action: 'booking_confirmation',
    to: booking.contactEmail,
    recipientName: booking.researcherName,
    subject,
    html: htmlContent,
    bookingRef: booking.bookingRef,
  });
}

/**
 * 2. Send Registration OTP Email
 */
export async function sendRegistrationOtpEmail(name: string, email: string, otp: string): Promise<EmailDispatchResult> {
  const htmlContent = generateRegistrationOtpHtml(name, email, otp);
  const subject = `SRIIF Portal • Account Verification OTP: ${otp}`;

  return dispatchToWorker({
    action: 'registration_otp',
    to: email,
    recipientName: name,
    subject,
    html: htmlContent,
  });
}

/**
 * 3. Send Booking Slot OTP Email
 */
export async function sendBookingOtpEmail(
  name: string,
  email: string,
  instrumentName: string,
  slotLabel: string,
  date: string,
  otp: string
): Promise<EmailDispatchResult> {
  const htmlContent = generateBookingOtpHtml(name, instrumentName, slotLabel, date, otp);
  const subject = `SRIIF Slot Authorization Passcode: ${otp} [${instrumentName}]`;

  return dispatchToWorker({
    action: 'booking_otp',
    to: email,
    recipientName: name,
    subject,
    html: htmlContent,
  });
}

/**
 * 4. Send Hardware Malfunction / Incident Alert to Chief Superintendent Admin
 */
export async function sendIncidentAlertEmail(incident: IncidentTicket, instrument?: Instrument): Promise<EmailDispatchResult> {
  const htmlContent = generateIncidentAlertAdminHtml(incident, instrument);
  const subject = `🚨 URGENT HARDWARE INCIDENT ALERT: ${incident.instrumentName} (S.No #${incident.instrumentId})`;

  return dispatchToWorker({
    action: 'incident_alert',
    to: getAdminNotificationEmail(),
    recipientName: 'Chief Superintendent Admin',
    subject,
    html: htmlContent,
    bookingRef: incident.bookingRef,
  });
}

/**
 * 5. Send Booking Cancellation Notice
 */
export async function sendBookingCancellationEmail(booking: Booking): Promise<EmailDispatchResult> {
  const htmlContent = generateBookingCancellationHtml(booking);
  const subject = `SRIIF Slot Cancellation Notice - ${booking.bookingRef} [${booking.instrumentName}]`;

  return dispatchToWorker({
    action: 'booking_cancellation',
    to: booking.contactEmail,
    recipientName: booking.researcherName,
    subject,
    html: htmlContent,
    bookingRef: booking.bookingRef,
  });
}

/**
 * 6. Send Lab Check-In / Check-Out & Compliance Alert to Facility Superintendent Admin
 */
export async function sendLabVisitAdminEmail(
  log: LabVisitLog,
  eventType: 'CHECK_IN' | 'CHECK_OUT' | 'COMPLIANCE_FLAG'
): Promise<EmailDispatchResult> {
  const htmlContent = generateLabVisitAdminAlertHtml(log, eventType);
  const subject =
    eventType === 'COMPLIANCE_FLAG'
      ? `🚨 LAB COMPLIANCE ALERT: ${log.visitorName} (${log.uniqueId}) — ${log.status}`
      : eventType === 'CHECK_OUT'
      ? `SRIIF Lab Check-Out: ${log.visitorName} (${log.uniqueId}) at ${log.checkOutTime}`
      : `SRIIF Lab Check-In: ${log.visitorName} (${log.uniqueId}) at ${log.checkInTime}`;

  const configuredAdminEmail = getAdminNotificationEmail();
  const primaryAction = eventType === 'COMPLIANCE_FLAG' ? 'lab_compliance_alert' : 'lab_visit_activity';

  const result = await dispatchToWorker({
    action: primaryAction,
    to: configuredAdminEmail,
    recipientName: 'Chief Superintendent Admin',
    subject,
    html: htmlContent,
    bookingRef: log.linkedBookingId || log.id,
  });

  // Backwards-compatibility fallback if deployed Cloudflare Worker has not yet been redeployed with new action names
  if (!result.success && !configuredAdminEmail && result.message.includes('targetRecipient')) {
    return dispatchToWorker({
      action: 'incident_alert',
      to: '',
      recipientName: 'Chief Superintendent Admin',
      subject,
      html: htmlContent,
      bookingRef: log.linkedBookingId || log.id,
    });
  }

  return result;
}
