"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, Menu, Phone, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { navigation } from "@/data/navigation";
import { mailHref, site, telHref, whatsappHref } from "@/data/site";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { isActive } from "./Navbar";

/** A native modal dialog, so focus trapping and Escape come from the browser. */
export function MobileMenu() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  // Close if the window grows to the desktop layout while the menu is open.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onChange = () => desktop.matches && dialog.current?.close();
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="-mr-3 grid size-12 place-items-center"
      >
        <Menu aria-hidden="true" className="size-6" />
      </button>

      <dialog
        ref={dialog}
        aria-label="Menu"
        className="mobile-menu on-dark m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-petrol text-white"
      >
        <div className="flex min-h-full flex-col">
          <div className="shell flex h-18 shrink-0 items-center justify-between border-b border-white/15">
            <Logo />
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="-mr-3 grid size-12 place-items-center"
            >
              <X aria-hidden="true" className="size-6" />
            </button>
          </div>

          <nav aria-label="Mobile" className="shell py-6">
            <ul>
              {navigation.map(({ label, href }) => {
                const active = isActive(pathname, href);
                return (
                  <li key={href} className="border-b border-white/12">
                    <Link
                      href={href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between py-4 font-heading text-[1.75rem] font-medium tracking-[-0.02em]",
                        active && "text-sage",
                      )}
                    >
                      {label}
                      {active && (
                        <span aria-hidden="true" className="h-0.5 w-8 bg-signal" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="shell mt-auto pb-8" onClick={close}>
            <ButtonLink href="/contact" className="w-full">
              Get in Touch
            </ButtonLink>
            <ul className="mt-5 space-y-1 text-white/85">
              {[
                { href: telHref, text: site.phone.display, Icon: Phone },
                { href: whatsappHref(), text: "WhatsApp", Icon: FaWhatsapp },
                { href: mailHref, text: site.email, Icon: Mail },
              ].map(({ href, text, Icon }) => (
                <li key={href}>
                  <a href={href} className="flex min-h-11 items-center gap-3">
                    <Icon aria-hidden="true" className="size-4.5 text-signal" />
                    {text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </dialog>
    </div>
  );
}
