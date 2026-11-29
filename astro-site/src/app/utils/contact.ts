/**
 * Single source of truth for the phone numbers behind every call / WhatsApp button.
 *
 * Rule:
 *  - Call buttons always dial the central hotline: 09638-000505.
 *  - WhatsApp buttons always use the WhatsApp line: 01400-786162.
 */

export const HOTLINE = "09638000505";
export const HOTLINE_DISPLAY = "09638-000505";
export const HOTLINE_TEL = "tel:+8809638000505";

/**
 * Single booking destination for the whole site.
 *
 * Every "Book" button/link points at the TDMS serial-booking flow, and the
 * `/book-an-appointment` page embeds the same URL. `embed=1` is what TDMS
 * expects when the flow is shown inside an iframe.
 */
export const BOOKING_URL = "https://tdms.techdentalcare.com/serial?source=website&embed=1";

/**
 * Resolve a stored booking URL to the live booking destination.
 *
 * Database values and page defaults may still hold the old internal routes
 * (`/book-an-appointment`, `/bn/appointment`, `#book`); those all resolve to
 * BOOKING_URL so no Book CTA can point at a page that no longer books.
 */
export const resolveBookingUrl = (raw?: string | null): string => {
  const value = String(raw || "").trim();
  if (!value || value === "#" || value === "#book") return BOOKING_URL;
  if (/^\/(bn\/)?(book-an-appointment|appointment)\/?(\?.*)?$/i.test(value)) return BOOKING_URL;
  return value;
};

export const WHATSAPP = "01400786162";
export const WHATSAPP_DISPLAY = "01400-786162";
export const WHATSAPP_INTL = "8801400786162";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_INTL}`;

/** Normalise any stored number (e.g. "01400786162", "+8801400786162") to wa.me format. */
export const toWhatsAppNumber = (raw?: string | null): string => {
  const digits = String(raw || "").replace(/[^0-9]/g, "");
  if (!digits) return WHATSAPP_INTL;
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("01")) return `88${digits}`;
  if (digits.startsWith("1") && digits.length === 10) return `880${digits}`;
  return digits;
};

/** Build a wa.me link from a stored number, keeping full links untouched. */
export const buildWhatsAppUrl = (raw?: string | null, text?: string): string => {
  const value = String(raw || "").trim();
  if (/^https?:\/\//i.test(value)) return value;
  const url = `https://wa.me/${toWhatsAppNumber(value)}`;
  return text ? `${url}?text=${encodeURIComponent(text)}` : url;
};
