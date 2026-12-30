import { Resend } from "resend";
import { services } from "@/data/services";
import { site } from "@/data/site";
import { validateEnquiry } from "@/lib/validation";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MAX_BODY_LENGTH = 20_000;
const MIN_FILL_MS = 2_000;

/**
 * Best-effort limit held in memory, so it applies per server instance.
 * Use a shared store if the form ever attracts heavy spam.
 */
const attempts = new Map<string, number[]>();

function isRateLimited(key: string) {
  const now = Date.now();
  if (attempts.size > 1000) {
    for (const [entry, times] of attempts)
      if (times.every((time) => now - time > WINDOW_MS)) attempts.delete(entry);
  }
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  attempts.set(key, [...recent, now]);
  return false;
}

function fail(status: number, message: string, errors?: object) {
  return Response.json({ ok: false, message, errors }, { status });
}

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return fail(403, "This request was not accepted.");

  const raw = await request.text();
  if (raw.length > MAX_BODY_LENGTH) return fail(413, "Your message is too long.");

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed))
      throw new Error("Not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return fail(400, "We could not read your enquiry. Please try again.");
  }

  // Spam checks: a field people never see, and a minimum time to fill the form.
  const tooFast =
    typeof body.elapsed !== "number" || !(body.elapsed >= MIN_FILL_MS);
  if (body.company_website || tooFast)
    return fail(
      400,
      "Your enquiry was not sent. Please wait a moment and try again, or call us.",
    );

  const result = validateEnquiry(body);
  if (!result.ok)
    return fail(422, "Please check the highlighted fields.", result.errors);

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (isRateLimited(ip))
    return fail(
      429,
      "Too many enquiries were sent from this connection. Please try again in a few minutes, or call us.",
    );

  const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL) {
    console.error(
      "Contact form: set RESEND_API_KEY and CONTACT_FROM_EMAIL (see .env.example).",
    );
    return fail(
      503,
      "Online enquiries are not available right now. Please call or WhatsApp us instead.",
    );
  }

  const { name, phone, email, projectType, message } = result.data;
  const typeLabel =
    services.find((service) => service.slug === projectType)?.title ?? "Other";

  try {
    const { error } = await new Resend(RESEND_API_KEY).emails.send({
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL || site.email,
      replyTo: email,
      subject: `Website enquiry: ${typeLabel} (${name})`,
      text: [
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Email: ${email}`,
        `Project type: ${typeLabel}`,
        "",
        message,
      ].join("\n"),
    });
    if (error) throw new Error(`${error.name}: ${error.message}`);
  } catch (error) {
    console.error("Contact form: email delivery failed.", error);
    return fail(
      502,
      "We could not send your enquiry. Please try again, or call or WhatsApp us.",
    );
  }

  return Response.json({ ok: true });
}
