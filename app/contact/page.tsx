import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { ContactSection } from "@/components/home/ContactSection";
import { Questions } from "@/components/home/Questions";
import { ButtonLink, SmartLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { images } from "@/data/images";
import { mailHref, mapHref, site, telHref, whatsappHref } from "@/data/site";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";
import Image from "next/image";

export const metadata = pageMetadata({
  title: "Contact Us | NK Engineering Construction, Namakkal",
  description:
    "Call, WhatsApp or email NK Engineering Construction at Thiruchengodu Road, Namakkal, or send an enquiry about your construction project.",
  path: "/contact",
});

export default function ContactPage() {
  const { address } = site;

  return (
    <>
      <JsonLd data={[breadcrumbJsonLd("Contact", "/contact"), faqJsonLd]} />
      {/* Cinematic dark architectural contact hero */}
      <section
        data-nav-dark
        className="on-dark relative isolate overflow-hidden bg-petrol pt-32 pb-16 text-white lg:pt-40 lg:pb-24"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <Image
            src={images.bridgeUnderside.src}
            alt=""
            fill
            preload
            fetchPriority="high"
            quality={55}
            sizes="100vw"
            className="object-cover object-[45%_40%] opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-petrol/95 via-petrol/80 to-petrol/65" />
          <div className="absolute inset-0 bg-gradient-to-b from-petrol/75 via-transparent to-petrol/90" />
        </div>

        <div className="shell grid items-end gap-12 lg:grid-cols-12">
          <div className="enter lg:col-span-7">
            <p className="eyebrow mb-4 flex items-center gap-2.5 text-sage">
              <span aria-hidden="true" className="inline-block h-px w-6 bg-sage" />
              Contact Us
            </p>
            <h1 className="h-page max-w-[16ch] text-white">
              Let&apos;s Build Something Reliable Together.
            </h1>
            <p className="lead mt-5 max-w-xl text-white/80">
              Tell us what you need built, renovated, or improved. Reach our
              Namakkal office directly or send your project scope below.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink
                href={whatsappHref()}
                icon={<FaWhatsapp aria-hidden="true" className="size-5" />}
              >
                WhatsApp Us
              </ButtonLink>
              <ButtonLink
                href={telHref}
                variant="outline"
                icon={<Phone aria-hidden="true" className="size-4.5" />}
              >
                {site.phone.display}
              </ButtonLink>
              <ButtonLink
                href={mailHref}
                variant="outline"
                icon={<Mail aria-hidden="true" className="size-4.5" />}
              >
                Email Us
              </ButtonLink>
            </div>
          </div>

          {/* Frosted glass office summary card */}
          <div className="border border-white/15 bg-white/[0.04] p-7 backdrop-blur-md lg:col-span-5">
            <p className="eyebrow text-sage">Head Office</p>
            <address className="mt-4 flex items-start gap-3 text-sm leading-relaxed text-white/85 not-italic sm:text-base">
              <MapPin aria-hidden="true" className="mt-1 size-4.5 shrink-0 text-signal" />
              <span>
                {address.street}, {address.city} – {address.postalCode},{" "}
                {address.region}, {address.country}
              </span>
            </address>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-white/12 pt-5">
              <div>
                <dt className="text-xs tracking-wider text-white/55 uppercase">
                  Specialization
                </dt>
                <dd className="mt-1 font-display text-sm font-medium text-white">
                  Govt. &amp; Civil Works
                </dd>
              </div>
              <div>
                <dt className="text-xs tracking-wider text-white/55 uppercase">
                  Enquiry Reply
                </dt>
                <dd className="mt-1 font-display text-sm font-medium text-white">
                  Direct Office Review
                </dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-white/12 pt-5">
              <SmartLink
                href={mapHref}
                className="group tap inline-flex items-center gap-2 text-sm font-medium text-sage transition-colors hover:text-white"
              >
                <span className="link-line pb-0.5">Open in Google Maps</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </SmartLink>
            </div>
          </div>
        </div>
      </section>

      <ContactSection
        eyebrow="Start a Project"
        title="Send a Business Enquiry."
        text="Include the location, project type, and expected timeline so we can give you a clear, useful reply."
      />

      <Questions eyebrow="FAQ" />
    </>
  );
}
