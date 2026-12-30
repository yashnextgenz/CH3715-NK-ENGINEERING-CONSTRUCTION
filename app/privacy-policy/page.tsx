import type { ReactNode } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { mailHref, site, telHref } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy | NK Engineering Construction",
  description:
    "How NK Engineering Construction handles the details you share through this website.",
  path: "/privacy-policy",
});

const sections: { title: string; body: ReactNode }[] = [
  {
    title: "What we collect",
    body: "When you send the enquiry form, we receive your name, phone number, email address, project type and message. If you call, email or message us on WhatsApp, we receive the details you choose to share there.",
  },
  {
    title: "How we use it",
    body: "We use your details to reply to your enquiry and to discuss the work you have asked about. We do not sell them or use them for unrelated marketing.",
  },
  {
    title: "Services that process your details",
    body: "The enquiry form is delivered to our inbox through an email delivery provider. The contact page shows a map from Google, which may receive your IP address and may set its own cookies when the map loads. WhatsApp links open a service run by Meta. Each of these follows its own privacy policy.",
  },
  {
    title: "Cookies and server logs",
    body: "This website does not set advertising or analytics cookies. Our server briefly uses your IP address to limit spam through the enquiry form, and our hosting provider may keep standard access logs for security.",
  },
  {
    title: "How long we keep it",
    body: "We keep enquiries for as long as needed to respond, carry out any resulting work and meet legal or accounting duties.",
  },
  {
    title: "Your choices",
    body: (
      <>
        You can ask us to show, correct or delete the details we hold about you.
        Write to{" "}
        <a href={mailHref} className="font-medium wrap-break-word text-ink underline">
          {site.email}
        </a>{" "}
        or call{" "}
        <a href={telHref} className="font-medium whitespace-nowrap text-ink underline">
          {site.phone.display}
        </a>
        .
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        label="Legal"
        title="Privacy Policy"
        text="Last updated 29 December 2026"
      />
      <div className="shell section-y">
        <div className="max-w-3xl space-y-12">
          {sections.map(({ title, body }) => (
            <section key={title}>
              <h2 className="h-item text-ink">{title}</h2>
              <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink">
                {body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
