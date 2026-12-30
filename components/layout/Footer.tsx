import Link from "next/link";
import { navigation } from "@/data/navigation";
import { services } from "@/data/services";
import { mailHref, mapHref, site, telHref, whatsappHref } from "@/data/site";
import { SmartLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

const linkClass =
  "link-line tap inline py-1 text-white/85 transition-colors hover:text-white";

export function Footer() {
  const { address } = site;
  return (
    <footer data-nav-dark className="on-dark bg-petrol text-white">
      <div className="shell pt-16 pb-28 lg:pt-20 lg:pb-12">
        <p className="h-item max-w-4xl">
          Building with Purpose.
          <span className="block text-white/80">Delivering with Commitment.</span>
        </p>

        <div className="mt-10 grid gap-x-10 gap-y-12 border-t border-white/15 pt-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" aria-label={`${site.name}, home`} className="inline-block">
              <Logo />
            </Link>
            <p className="mt-6 max-w-xs leading-relaxed text-white/85">
              {site.intro}
            </p>
          </div>

          <nav aria-label="Footer" className="lg:col-span-2">
            <h2 className="label text-white/75">Company</h2>
            <ul className="mt-5 space-y-4.5 lg:space-y-3">
              {navigation.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className={linkClass}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Services" className="lg:col-span-3">
            <h2 className="label text-white/75">Services</h2>
            <ul className="mt-5 space-y-4.5 lg:space-y-3">
              {services.map(({ slug, title }) => (
                <li key={slug}>
                  <Link href={`/services#${slug}`} className={linkClass}>
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h2 className="label text-white/75">Contact</h2>
            <ul className="mt-5 space-y-4.5 lg:space-y-3">
              {[
                { href: telHref, text: site.phone.display },
                { href: whatsappHref(), text: "Chat on WhatsApp" },
                { href: mailHref, text: site.email },
              ].map(({ href, text }) => (
                <li key={href}>
                  <SmartLink href={href} className={linkClass}>
                    {text}
                  </SmartLink>
                </li>
              ))}
              <li>
                <SmartLink
                  href={mapHref}
                  className="block leading-relaxed text-white/85 transition-colors hover:text-white"
                >
                  {address.street}, {address.city} – {address.postalCode},{" "}
                  {address.region}, {address.country}
                </SmartLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/15 pt-8 text-sm text-white/80 lg:flex-row lg:items-start lg:justify-between lg:pr-24">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <p className="max-w-md">
            Photographs are illustrative and do not show completed projects
            unless stated.
          </p>
          <Link href="/privacy-policy" className="link-line tap self-start text-white/85">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
