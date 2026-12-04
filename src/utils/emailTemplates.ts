import { Booking, Instrument, IncidentTicket, LabVisitLog } from '../types';
import { formatEditorialDate } from './dateUtils';

const DEFAULT_PORTAL_URL = 'https://naveenvaidani.github.io/SRIIC-Booking-portal/';

/**
 * 1. REGISTRATION VERIFICATION OTP EMAIL
 */
export function generateRegistrationOtpHtml(
  name: string,
  email: string,
  otp: string,
  portalUrl: string = DEFAULT_PORTAL_URL
): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SRIIF Verification Code</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f5f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #171e19;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f4f5f7; padding: 32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 580px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid rgba(23, 30, 25, 0.12); box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);">
          <!-- Header -->
          <tr>
            <td style="background-color: #171e19; padding: 24px 32px; border-bottom: 4px solid #ffe17c;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td>
                    <span style="font-size: 24px; font-weight: 900; color: #ffffff; display: block; letter-spacing: -0.5px;">
                      SRIIF <span style="color: #ffe17c;">•</span> CORE LEDGER
                    </span>
                    <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #ffe17c; margin-top: 4px; display: block;">
                      BIRAC-BioNEST @ SRIHER
                    </span>
                  </td>
                  <td align="right">
                    <span style="background-color: #ffe17c; color: #171e19; font-size: 10px; font-weight: 800; padding: 5px 10px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px;">
                      ID VERIFICATION
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 32px 32px 24px 32px;">
              <h2 style="font-size: 20px; font-weight: 800; color: #171e19; margin: 0 0 12px 0; text-transform: uppercase;">
                Account Registration OTP
              </h2>
              <p style="font-size: 14px; line-height: 1.6; color: #4b5563; margin: 0 0 24px 0;">
                Dear <strong>${name}</strong>, please use the 6-digit one-time password below to authenticate your institutional scholar profile on the SRIIF Core Instrumentation Booking Portal.
              </p>

              <!-- OTP Display Box -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #FAF9F6; border: 2px dashed #171e19; border-radius: 12px; margin-bottom: 24px;">
                <tr>
                  <td align="center" style="padding: 24px;">
                    <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #6b7280; display: block; margin-bottom: 8px;">
                      Your One-Time Passcode
                    </span>
                    <span style="font-family: 'Courier New', Courier, monospace; font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #171e19; display: block;">
                      ${otp}
                    </span>
                    <span style="font-size: 11px; color: #BA2026; font-weight: 600; margin-top: 8px; display: block;">
                      Valid for 10 minutes • Do not share with anyone
                    </span>
                  </td>
                </tr>
              </table>

              <p style="font-size: 12px; line-height: 1.5; color: #6b7280; margin: 0;">
                If you did not initiate this registration request, please ignore this email or notify the Biosafety Directorate at <strong>support@sriif-research.ac.in</strong>.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 20px 32px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #9ca3af; text-align: center;">
              SRIIF Central Research Instrumentation Directorate • BioNEST Block @ SRIHER Campus
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * 2. BOOKING SLOT OTP VERIFICATION EMAIL
 */
export function generateBookingOtpHtml(
  name: string,
  instrumentName: string,
  slotLabel: string,
  date: string,
  otp: string,
  portalUrl: string = DEFAULT_PORTAL_URL
): string {
  const formattedDate = formatEditorialDate(date);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SRIIF Slot Requisition Authorization</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f5f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #171e19;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f4f5f7; padding: 32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 580px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid rgba(23, 30, 25, 0.12); box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);">
          <!-- Header -->
          <tr>
            <td style="background-color: #171e19; padding: 24px 32px; border-bottom: 4px solid #1E7E53;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td>
                    <span style="font-size: 24px; font-weight: 900; color: #ffffff; display: block; letter-spacing: -0.5px;">
                      SRIIF <span style="color: #ffe17c;">•</span> SLOT DISPATCH
                    </span>
                    <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #ffe17c; margin-top: 4px; display: block;">
                      BIRAC-BioNEST @ SRIHER
                    </span>
                  </td>
                  <td align="right">
                    <span style="background-color: #1E7E53; color: #ffffff; font-size: 10px; font-weight: 800; padding: 5px 10px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px;">
                      SLOT AUTHORIZATION
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 32px 32px 24px 32px;">
              <h2 style="font-size: 20px; font-weight: 800; color: #171e19; margin: 0 0 12px 0; text-transform: uppercase;">
                Confirm Slot Reservation OTP
              </h2>
              <p style="font-size: 14px; line-height: 1.6; color: #4b5563; margin: 0 0 16px 0;">
                Dear <strong>${name}</strong>, enter this OTP in your booking drawer to lock your 2-hour beamtime slot.
              </p>

              <!-- Requisition Summary Card -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #FAF9F6; border: 1px solid #e5e7eb; border-radius: 12px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 16px 20px;">
                    <div style="font-size: 12px; color: #6b7280; font-weight: 700; text-transform: uppercase; margin-bottom: 4px;">Apparatus Target:</div>
                    <div style="font-size: 15px; font-weight: 800; color: #171e19; margin-bottom: 12px;">${instrumentName}</div>
                    <div style="font-size: 12px; color: #6b7280; font-weight: 700; text-transform: uppercase; margin-bottom: 4px;">Requested Window:</div>
                    <div style="font-size: 14px; font-weight: 700; color: #155A95;">${formattedDate} • ${slotLabel}</div>
                  </td>
                </tr>
              </table>

              <!-- OTP Box -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F0FDF4; border: 2px solid #1E7E53; border-radius: 12px; margin-bottom: 24px;">
                <tr>
                  <td align="center" style="padding: 20px;">
                    <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #1E7E53; display: block; margin-bottom: 6px;">
                      Authorization Passcode
                    </span>
                    <span style="font-family: 'Courier New', Courier, monospace; font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #171e19; display: block;">
                      ${otp}
                    </span>
                    <span style="font-size: 11px; color: #4b5563; margin-top: 6px; display: block;">
                      Valid for 5 minutes
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 20px 32px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #9ca3af; text-align: center;">
              SRIIF Central Research Portal • FORM 404-B REGULATION
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * 3. BOOKING CONFIRMATION & OFFICIAL FORM 404 PASS EMAIL
 */
export function generateBookingConfirmationHtml(
  booking: Booking,
  instrument?: Instrument,
  portalUrl: string = DEFAULT_PORTAL_URL
): string {
  const formattedDate = formatEditorialDate(booking.bookingDate);
  const company = instrument?.company || 'Certified Manufacturer';
  const labBay = instrument?.labLocation || 'Central Analytical Bay';
  const safetyLevel = instrument?.safetyLevel || 'BSL-1';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SRIIF Form 404 Pass - ${booking.bookingRef}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f5f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #171e19; -webkit-font-smoothing: antialiased;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f4f5f7; padding: 32px 12px;">
    <tr>
      <td align="center">
        <!-- Main Container -->
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 620px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid rgba(23, 30, 25, 0.12); box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);">
          <!-- Top Masthead -->
          <tr>
            <td style="background-color: #171e19; padding: 24px 32px; border-bottom: 4px solid #ffe17c;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td>
                    <span style="font-size: 26px; font-weight: 900; letter-spacing: -0.5px; color: #ffffff; display: block; line-height: 1.1;">
                      SRIIF <span style="color: #ffe17c;">•</span> FLUX TRACK
                    </span>
                    <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #ffe17c; margin-top: 4px; display: block;">
                      BIRAC-BioNEST Central Research Facility @ SRIHER
                    </span>
                  </td>
                  <td align="right">
                    <span style="background-color: #ffe17c; color: #171e19; font-size: 11px; font-weight: 800; padding: 6px 12px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px; display: inline-block;">
                      FORM 404 PASS
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Hero Headline -->
          <tr>
            <td style="padding: 32px 32px 20px 32px;">
              <h1 style="font-size: 22px; font-weight: 800; color: #171e19; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: -0.5px;">
                Instrument Slot Verified & Confirmed!
              </h1>
              <p style="font-size: 14px; line-height: 1.6; color: #4b5563; margin: 0;">
                Dear <strong>${booking.researcherName}</strong>, your laboratory allocation pass has been confirmed and registered in the central institutional ledger. Present this digital pass to the duty manager desk upon arrival.
              </p>
            </td>
          </tr>

          <!-- Reference Code Stamp Box -->
          <tr>
            <td style="padding: 0 32px 24px 32px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #FAF9F6; border: 2px dashed #171e19; border-radius: 12px;">
                <tr>
                  <td style="padding: 20px; text-align: center;">
                    <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #6b7280; display: block; margin-bottom: 4px;">
                      Official Pass Reference Number
                    </span>
                    <span style="font-family: 'Courier New', Courier, monospace; font-size: 24px; font-weight: 900; letter-spacing: 2px; color: #171e19; display: block;">
                      ${booking.bookingRef}
                    </span>
                    <span style="font-size: 11px; color: #1E7E53; font-weight: 700; margin-top: 6px; display: inline-block; background-color: #e8f5e9; padding: 2px 10px; border-radius: 10px;">
                      STATUS: ACTIVE ALLOCATION
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Requisition & Instrument Details -->
          <tr>
            <td style="padding: 0 32px 24px 32px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse; font-size: 13px;">
                <tr style="border-bottom: 1px solid #e5e7eb;">
                  <td style="padding: 10px 0; color: #6b7280; font-weight: 600; width: 40%;">Apparatus Name:</td>
                  <td style="padding: 10px 0; color: #171e19; font-weight: 800;">${booking.instrumentName} (#${booking.instrumentId})</td>
                </tr>
                <tr style="border-bottom: 1px solid #e5e7eb;">
                  <td style="padding: 10px 0; color: #6b7280; font-weight: 600;">Manufacturer / Code:</td>
                  <td style="padding: 10px 0; color: #171e19; font-weight: 700;">${company} • <span style="font-family: monospace;">${booking.productCode}</span></td>
                </tr>
                <tr style="border-bottom: 1px solid #e5e7eb;">
                  <td style="padding: 10px 0; color: #6b7280; font-weight: 600;">Laboratory Location:</td>
                  <td style="padding: 10px 0; color: #155A95; font-weight: 700;">${labBay} (${safetyLevel})</td>
                </tr>
                <tr style="border-bottom: 1px solid #e5e7eb;">
                  <td style="padding: 10px 0; color: #6b7280; font-weight: 600;">Allocation Date:</td>
                  <td style="padding: 10px 0; color: #171e19; font-weight: 800;">${formattedDate} (Tomorrow)</td>
                </tr>
                <tr style="border-bottom: 1px solid #e5e7eb;">
                  <td style="padding: 10px 0; color: #6b7280; font-weight: 600;">Reserved Time Slot:</td>
                  <td style="padding: 10px 0; color: #1E7E53; font-weight: 800;">${booking.slotLabel}</td>
                </tr>
                <tr style="border-bottom: 1px solid #e5e7eb;">
                  <td style="padding: 10px 0; color: #6b7280; font-weight: 600;">Scholar ID / PI:</td>
                  <td style="padding: 10px 0; color: #171e19; font-weight: 700;">${booking.scholarId || 'JRF/SRF'} • ${booking.supervisingPi || 'Department PI'}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #6b7280; font-weight: 600;">Requisition Purpose:</td>
                  <td style="padding: 10px 0; color: #4b5563; font-style: italic;">"${booking.experimentPurpose}"</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Safety Guidelines -->
          <tr>
            <td style="padding: 0 32px 32px 32px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #FEF3C7; border: 1px solid #F59E0B; border-radius: 12px;">
                <tr>
                  <td style="padding: 16px 20px;">
                    <div style="font-size: 12px; font-weight: 800; color: #92400E; text-transform: uppercase; margin-bottom: 4px;">
                      ⚠️ Mandatory SOP & Check-Out Protocol:
                    </div>
                    <div style="font-size: 12px; line-height: 1.5; color: #78350F;">
                      1. Check in 5 minutes prior at the Duty Manager desk.<br>
                      2. Clean bench surfaces with 70% ethanol upon run completion.<br>
                      3. Log session check-out in your Scholar Workspace to avoid 7-day cooldown.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 24px 32px; border-top: 1px solid #e5e7eb; text-align: center;">
              <p style="font-size: 12px; color: #6b7280; margin: 0 0 8px 0;">
                Have questions or need calibration logs? Contact duty desk: <strong>+91 9344841820</strong>
              </p>
              <p style="font-size: 11px; color: #9ca3af; margin: 0;">
                SRIIF Central Research Portal • FORM 404-B REGULATION VOL. XLIV
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * 4. HARDWARE INCIDENT & TECHNICAL FAILURE ALERT TO ADMIN
 */
export function generateIncidentAlertAdminHtml(
  incident: IncidentTicket,
  instrument?: Instrument,
  portalUrl: string = DEFAULT_PORTAL_URL
): string {
  const company = instrument?.company || 'N/A';
  const labBay = instrument?.labLocation || 'Central Facility';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CRITICAL ALERT: Hardware Incident Logged</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f5f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #171e19;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f4f5f7; padding: 32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 620px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #C83E3B; box-shadow: 0 4px 20px rgba(200, 62, 59, 0.15);">
          <!-- Top Urgent Masthead -->
          <tr>
            <td style="background-color: #C83E3B; padding: 24px 32px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td>
                    <span style="font-size: 22px; font-weight: 900; color: #ffffff; display: block; letter-spacing: -0.5px;">
                      🚨 HARDWARE INCIDENT ALERT
                    </span>
                    <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #fee2e2; margin-top: 4px; display: block;">
                      Chief Superintendent Action Required
                    </span>
                  </td>
                  <td align="right">
                    <span style="background-color: #ffffff; color: #C83E3B; font-size: 11px; font-weight: 900; padding: 6px 12px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px;">
                      PRIORITY 1
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Incident Overview -->
          <tr>
            <td style="padding: 28px 32px 20px 32px;">
              <p style="font-size: 14px; line-height: 1.6; color: #171e19; margin: 0 0 16px 0;">
                Dear <strong>Chief Superintendent Dr. K. Rajasekaran</strong>, a research scholar has flagged a technical fault or hardware issue during post-session check-out.
              </p>

              <!-- Incident Details Card -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #FFF5F5; border: 1px solid #FECACA; border-radius: 12px; margin-bottom: 24px; font-size: 13px;">
                <tr>
                  <td style="padding: 18px 20px;">
                    <div style="font-size: 11px; font-weight: 800; color: #991B1B; text-transform: uppercase; margin-bottom: 6px;">
                      Flagged Apparatus (#${incident.instrumentId})
                    </div>
                    <div style="font-size: 18px; font-weight: 900; color: #171e19; margin-bottom: 12px;">
                      ${incident.instrumentName}
                    </div>

                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="font-size: 12px; color: #4b5563;">
                      <tr>
                        <td style="padding: 4px 0; width: 40%; font-weight: 600;">Lab Location:</td>
                        <td style="padding: 4px 0; font-weight: 700; color: #171e19;">${labBay}</td>
                      </tr>
                      <tr>
                        <td style="padding: 4px 0; font-weight: 600;">Manufacturer:</td>
                        <td style="padding: 4px 0; font-weight: 700; color: #171e19;">${company}</td>
                      </tr>
                      <tr>
                        <td style="padding: 4px 0; font-weight: 600;">Ticket Reference:</td>
                        <td style="padding: 4px 0; font-weight: 700; font-family: monospace; color: #C83E3B;">${incident.id} (${incident.bookingRef})</td>
                      </tr>
                      <tr>
                        <td style="padding: 4px 0; font-weight: 600;">Reporting Scholar:</td>
                        <td style="padding: 4px 0; font-weight: 700; color: #171e19;">${incident.scholarName} (${incident.scholarId || 'JRF'})</td>
                      </tr>
                      <tr>
                        <td style="padding: 4px 0; font-weight: 600;">Department:</td>
                        <td style="padding: 4px 0; font-weight: 700; color: #171e19;">${incident.department}</td>
                      </tr>
                      <tr>
                        <td style="padding: 4px 0; font-weight: 600;">Date & Time:</td>
                        <td style="padding: 4px 0; font-weight: 700; color: #171e19;">${incident.dateLogged}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Reported Observation Box -->
              <div style="background-color: #FAF9F6; border-left: 4px solid #C83E3B; padding: 16px 20px; border-radius: 0 8px 8px 0; margin-bottom: 24px;">
                <span style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #991B1B; display: block; margin-bottom: 4px;">
                  Scholar Incident Notes:
                </span>
                <span style="font-size: 14px; font-style: italic; color: #171e19; line-height: 1.6; display: block;">
                  "${incident.incidentNotes}"
                </span>
              </div>

              <!-- Admin Action CTA -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td align="center">
                    <a href="${portalUrl}" style="background-color: #171e19; color: #ffe17c; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; display: inline-block;">
                      Open Admin Portal & Inspect Apparatus &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 20px 32px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #9ca3af; text-align: center;">
              SRIIF Central Research Directorate • Biosafety & Hardware Maintenance Operations
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * 5. BOOKING CANCELLATION EMAIL
 */
export function generateBookingCancellationHtml(
  booking: Booking,
  portalUrl: string = DEFAULT_PORTAL_URL
): string {
  const formattedDate = formatEditorialDate(booking.bookingDate);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SRIIF Slot Cancellation</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f5f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #171e19;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f4f5f7; padding: 32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 580px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid rgba(23, 30, 25, 0.12); box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);">
          <tr>
            <td style="background-color: #171e19; padding: 24px 32px; border-bottom: 4px solid #C83E3B;">
              <span style="font-size: 22px; font-weight: 900; color: #ffffff; display: block;">
                SRIIF <span style="color: #ffe17c;">•</span> SLOT CANCELLED
              </span>
              <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #fee2e2; margin-top: 4px; display: block;">
                Pass Revocation Notice
              </span>
            </td>
          </tr>
          <tr>
            <td style="padding: 28px 32px;">
              <p style="font-size: 14px; line-height: 1.6; color: #4b5563; margin: 0 0 16px 0;">
                Dear <strong>${booking.researcherName}</strong>, your reservation pass <strong>${booking.bookingRef}</strong> for <strong>${booking.instrumentName}</strong> on <strong>${formattedDate} (${booking.slotLabel})</strong> has been successfully cancelled. The allocation window has been released.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * 6. ADMIN LAB CHECK-IN / CHECK-OUT & COMPLIANCE NOTIFICATION EMAIL
 */
export function generateLabVisitAdminAlertHtml(
  log: LabVisitLog,
  eventType: 'CHECK_IN' | 'CHECK_OUT' | 'COMPLIANCE_FLAG',
  portalUrl: string = DEFAULT_PORTAL_URL
): string {
  const isFlag = eventType === 'COMPLIANCE_FLAG';
  const isCheckOut = eventType === 'CHECK_OUT';

  const headerAccent = isFlag ? '#c0202a' : isCheckOut ? '#1b60b1' : '#009767';
  const badgeText = isFlag
    ? 'COMPLIANCE VIOLATION'
    : isCheckOut
    ? 'LAB CHECK-OUT LOGGED'
    : 'ACTIVE IN LAB';
  const headline = isFlag
    ? 'Automated Lab Compliance Flag'
    : isCheckOut
    ? 'Visitor Lab Check-Out Logged'
    : 'Visitor Lab Check-In Verified';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SRIIF Lab Entry/Exit Response</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f5f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0a1630;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f4f5f7; padding: 28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #d3dde8;">
          <tr>
            <td style="background-color: #0a1630; padding: 22px 28px; border-bottom: 4px solid ${headerAccent};">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td>
                    <span style="font-size: 20px; font-weight: 900; color: #ffffff; display: block;">
                      SRIIF • DIGITAL LAB GATE
                    </span>
                    <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #eef4fb; margin-top: 4px; display: block;">
                      BIRAC-BioNEST @ SRIHER
                    </span>
                  </td>
                  <td align="right">
                    <span style="background-color: ${headerAccent}; color: #ffffff; font-size: 10px; font-weight: 800; padding: 5px 10px; border-radius: 6px; text-transform: uppercase;">
                      ${badgeText}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 26px 28px;">
              <h2 style="font-size: 18px; font-weight: 800; color: #0a1630; margin: 0 0 12px 0; text-transform: uppercase;">
                ${headline}
              </h2>
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; border: 1px solid #d3dde8; border-radius: 12px; font-size: 13px;">
                <tr>
                  <td style="padding: 16px;">
                    <p style="margin: 0 0 6px 0;"><strong>Visitor:</strong> ${log.visitorName} (${log.uniqueId})</p>
                    <p style="margin: 0 0 6px 0;"><strong>Role &amp; Dept:</strong> ${log.role} • ${log.department}</p>
                    <p style="margin: 0 0 6px 0;"><strong>Email / Phone:</strong> ${log.visitorEmail} / ${log.phoneNumber || '—'}</p>
                    <p style="margin: 0 0 6px 0;"><strong>Date:</strong> ${log.visitDate} &nbsp;|&nbsp; <strong>QR Version:</strong> ${log.qrVersionUsed}</p>
                    <p style="margin: 0 0 6px 0;"><strong>Purpose / Booking:</strong> ${log.purpose}${log.linkedBookingId ? ` (${log.linkedBookingId})` : ''}</p>
                    <p style="margin: 0 0 6px 0;"><strong>Check-In Time:</strong> ${log.checkInTime || '—'} &nbsp;|&nbsp; <strong>Check-Out Time:</strong> ${log.checkOutTime || '—'}</p>
                    <p style="margin: 0;"><strong>Status:</strong> <strong style="color: ${headerAccent};">${log.status}</strong></p>
                    ${log.exitNote ? `<p style="margin: 8px 0 0 0;"><strong>Exit Note:</strong> ${log.exitNote}</p>` : ''}
                    ${log.flagReason ? `<p style="margin: 8px 0 0 0; color: #c0202a;"><strong>Flag Reason:</strong> ${log.flagReason}</p>` : ''}
                  </td>
                </tr>
              </table>
              <div style="margin-top: 20px; text-align: center;">
                <a href="${portalUrl}#admin" style="background-color: #0a1630; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 10px; font-size: 12px; font-weight: 800; text-transform: uppercase; display: inline-block;">
                  View Admin Daily Visitors Register &rarr;
                </a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
