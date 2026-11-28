import { Booking } from '../types';
import { formatEditorialDate } from './dateUtils';

/**
 * Generates a fully responsive, inline-styled HTML email template
 * compatible with Gmail (desktop, Android, iOS), Outlook, and Apple Mail.
 */
export function generateBookingConfirmationHtml(booking: Booking, portalUrl: string = 'https://naveenvaidani.github.io/SRIIC-Booking-portal/'): string {
  const formattedDate = formatEditorialDate(booking.bookingDate);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SRIIF Booking Confirmation - ${booking.bookingRef}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f5f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #171e19; -webkit-font-smoothing: antialiased;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f4f5f7; padding: 24px 12px;">
    <tr>
      <td align="center">
        <!-- Main Email Container -->
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 620px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid rgba(23, 30, 25, 0.12); box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);">
          
          <!-- Header Bar with Golden Yellow Accent -->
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
                      VERIFIED PASS
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Confirmation Hero -->
          <tr>
            <td style="padding: 32px 32px 20px 32px;">
              <h1 style="font-size: 24px; font-weight: 800; color: #171e19; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: -0.5px;">
                Instrument Slot Confirmed!
              </h1>
              <p style="font-size: 14px; line-height: 1.6; color: #4b5563; margin: 0;">
                Dear <strong>${booking.researcherName}</strong>, your laboratory apparatus requisition has been registered and verified in the official SRIIF Central Facility Ledger for tomorrow's analytical cycle.
              </p>
            </td>
          </tr>

          <!-- Reference Code Stamp Box -->
          <tr>
            <td style="padding: 0 32px 24px 32px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8f9fa; border: 1px dashed #171e19; border-radius: 12px; padding: 16px;">
                <tr>
                  <td align="center">
                    <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #6b7280; display: block; margin-bottom: 4px;">
                      ALLOCATION REFERENCE CODE
                    </span>
                    <span style="font-family: 'SF Mono', Consolas, Monaco, monospace; font-size: 22px; font-weight: 800; letter-spacing: 1.5px; color: #155A95; display: block;">
                      ${booking.bookingRef}
                    </span>
                    <span style="font-size: 11px; color: #1E7E53; font-weight: 600; margin-top: 4px; display: block;">
                      ✓ 24-Hour Advance Reservation Verified
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Requisition Summary Details Card -->
          <tr>
            <td style="padding: 0 32px 24px 32px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="border: 1px solid rgba(23, 30, 25, 0.1); border-radius: 12px; overflow: hidden; font-size: 13px;">
                
                <!-- Apparatus Name Row -->
                <tr style="background-color: #f8f9fa; border-bottom: 1px solid rgba(23, 30, 25, 0.08);">
                  <td style="padding: 12px 16px; font-weight: 700; color: #6b7280; width: 35%;">
                    APPARATUS:
                  </td>
                  <td style="padding: 12px 16px; font-weight: 700; color: #171e19; font-size: 14px;">
                    ${booking.instrumentName}
                  </td>
                </tr>

                <!-- Asset Code -->
                <tr style="border-bottom: 1px solid rgba(23, 30, 25, 0.08);">
                  <td style="padding: 12px 16px; font-weight: 700; color: #6b7280;">
                    ASSET CODE:
                  </td>
                  <td style="padding: 12px 16px; font-family: monospace; font-weight: 700; color: #171e19;">
                    ${booking.productCode || 'N/A'} (ID #${String(booking.instrumentId).padStart(2, '0')})
                  </td>
                </tr>

                <!-- Reserved Date -->
                <tr style="background-color: #f8f9fa; border-bottom: 1px solid rgba(23, 30, 25, 0.08);">
                  <td style="padding: 12px 16px; font-weight: 700; color: #6b7280;">
                    RESERVED DATE:
                  </td>
                  <td style="padding: 12px 16px; font-weight: 700; color: #1E7E53;">
                    ${formattedDate}
                  </td>
                </tr>

                <!-- Time Slot -->
                <tr style="border-bottom: 1px solid rgba(23, 30, 25, 0.08);">
                  <td style="padding: 12px 16px; font-weight: 700; color: #6b7280;">
                    TIME INTERVAL:
                  </td>
                  <td style="padding: 12px 16px; font-weight: 700; color: #171e19;">
                    ${booking.slotLabel} (${booking.slotId.replace('slot-', 'Slot ')})
                  </td>
                </tr>

                <!-- Researcher Unit -->
                <tr style="background-color: #f8f9fa; border-bottom: 1px solid rgba(23, 30, 25, 0.08);">
                  <td style="padding: 12px 16px; font-weight: 700; color: #6b7280;">
                    RESEARCH UNIT:
                  </td>
                  <td style="padding: 12px 16px; color: #171e19;">
                    ${booking.department}
                  </td>
                </tr>

                <!-- Experiment Purpose -->
                <tr>
                  <td style="padding: 12px 16px; font-weight: 700; color: #6b7280;">
                    EXPERIMENT TOPIC:
                  </td>
                  <td style="padding: 12px 16px; color: #171e19; font-style: italic;">
                    &quot;${booking.experimentPurpose}&quot;
                  </td>
                </tr>

              </table>
            </td>
          </tr>

          <!-- Standard Operating Directives -->
          <tr>
            <td style="padding: 0 32px 28px 32px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #171e19; border-radius: 12px; padding: 20px; color: #ffffff;">
                <tr>
                  <td>
                    <span style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #ffe17c; display: block; margin-bottom: 8px;">
                      MANDATORY BENCHTOP CHECK-IN PROTOCOL
                    </span>
                    <ul style="margin: 0; padding-left: 20px; font-size: 12px; line-height: 1.6; color: #d1d5db;">
                      <li>Present this email pass or digital reference code to the floor supervisor upon bay entry.</li>
                      <li>Arrive within the first 15 minutes of your assigned 2-hour window.</li>
                      <li>Follow biosafety containment level guidelines (lab coat, nitrile gloves, eyewear).</li>
                      <li>Clean quartz pedestals, rotors, and benches with 70% isopropanol after test run.</li>
                    </ul>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Action Button: Open Portal -->
          <tr>
            <td align="center" style="padding: 0 32px 32px 32px;">
              <a href="${portalUrl}" style="background-color: #171e19; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; display: inline-block; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
                Open Live Portal & Schedule &rarr;
              </a>
            </td>
          </tr>

          <!-- Footer Information -->
          <tr>
            <td style="background-color: #f8f9fa; border-top: 1px solid rgba(23, 30, 25, 0.08); padding: 24px 32px; font-size: 11px; color: #6b7280; line-height: 1.6;">
              <p style="margin: 0 0 6px 0; font-weight: 700; color: #171e19;">
                CENTRAL RESEARCH FACILITY • SCIENTIFIC INSTRUMENTATION DIVISION
              </p>
              <p style="margin: 0 0 6px 0;">
                Room 101, Central Research Building • Phone: +91 44 2257 8890 • Support: safety@sriif-research.ac.in
              </p>
              <p style="margin: 0; font-size: 10px; color: #9ca3af;">
                This is an automated allocation dispatch certificate. Retain for academic audit records.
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
