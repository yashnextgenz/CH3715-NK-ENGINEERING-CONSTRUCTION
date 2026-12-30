import { Mail, MapPin, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { mailHref, mapHref, site, telHref, whatsappHref } from "@/data/site";
import { SmartLink } from "@/components/ui/Button";

export function ContactDetails() {
  const { address } = site;
  const rows = [
    { label: "Phone", text: site.phone.display, href: telHref, Icon: Phone },
    {
      label: "WhatsApp",
      text: site.phone.display,
      href: whatsappHref(),
      Icon: FaWhatsapp,
    },
    { label: "Email", text: site.email, href: mailHref, Icon: Mail },
    {
      label: "Address",
      text: `${address.street}, ${address.city} – ${address.postalCode}, ${address.region}, ${address.country}`,
      href: mapHref,
      Icon: MapPin,
    },
  ];
  return (
    <ul className="border-b border-ink/15">
      {rows.map(({ label, text, href, Icon }) => (
        <li key={label} className="border-t border-ink/15">
          <SmartLink
            href={href}
            className="group grid grid-cols-[2.25rem_1fr] items-start py-5"
          >
            <Icon aria-hidden="true" className="mt-1 size-5 text-ink" />
            <span className="min-w-0">
              <span className="block text-sm text-slate">{label}</span>
              <span className="mt-0.5 block font-heading text-[1.0625rem] leading-snug font-medium wrap-break-word text-ink">
                <span className="link-line">{text}</span>
              </span>
            </span>
          </SmartLink>
        </li>
      ))}
    </ul>
  );
}
