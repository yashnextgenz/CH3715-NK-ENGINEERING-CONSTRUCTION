"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useSpring } from "motion/react";
import { ArrowRight, Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { navigation } from "@/data/navigation";
import { site, telHref } from "@/data/site";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { MobileMenu } from "./MobileMenu";

export function isActive(pathname: string, href: string) {
  // "/#services" jumps to the home page; it also stands for the /services page.
  const page = href.replace("/#", "/");
  return page === "/" ? pathname === "/" : pathname.startsWith(page);
}

/** The header stays clear over the pinned home hero, then turns to tinted glass. */
function isPastTop(y: number) {
  const track = document.querySelector<HTMLElement>("[data-hero-track]");
  return y > (track ? track.offsetHeight - 96 : 48);
}

/**
 * Reads what sits behind the header, in one pass. Areas that need
 * white text carry data-nav-dark; those that also want no tint at all carry
 * data-nav-clear. Hit testing respects clip-path, so a photograph that is still
 * opening only counts once it reaches the header.
 */
function readBehind(header: HTMLElement) {
  // Just below the scroll padding, so a section reached from the menu is the one read.
  const y = header.offsetHeight + 12;
  const behind = [0.15, 0.5, 0.85].map((x) =>
    document
      .elementsFromPoint(window.innerWidth * x, y)
      .find((el) => !header.contains(el) && el.matches("[data-nav-dark], section, footer")),
  );
  const mostly = (selector: string) =>
    behind.filter((el) => el?.matches(selector)).length >= 2;
  return { dark: mostly("[data-nav-dark]"), clear: mostly("[data-nav-clear]") };
}

export function Navbar() {
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const [past, setPast] = useState(false);
  const [dark, setDark] = useState(pathname === "/");
  const [scrollHref, setScrollHref] = useState("/");
  const [clear, setClear] = useState(false);
  const atTop = pathname === "/" && !past;
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  // Pages can open already scrolled, for example at /services#building-renovation.
  useEffect(() => {
    let frame = 0;
    const read = () => {
      setPast(isPastTop(window.scrollY));
      const behind = readBehind(header.current!);
      setDark(behind.dark);
      setClear(behind.clear);
      if (pathname === "/") {
        const probeY = window.innerHeight * 0.35;
        const sections = document.querySelectorAll<HTMLElement>("[data-nav-section]");
        let matched = "/";
        for (const sec of sections) {
          const rect = sec.getBoundingClientRect();
          if (rect.top <= probeY && rect.bottom >= probeY) {
            matched = sec.dataset.navSection || "/";
          }
        }
        setScrollHref(matched);
      }
    };
    // Two frames, so scroll-driven styles have been applied before measuring.
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(read);
      });
    };
    update();
    // Once more after the page cross-fade, which covers the page while it runs.
    const settled = setTimeout(update, 600);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("scrollend", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settled);
      window.removeEventListener("scroll", update);
      window.removeEventListener("scrollend", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  return (
    <header
      ref={header}
      className={cn(
        "site-header fixed inset-x-0 top-0 z-50 border-b transition-all duration-500",
        clear
          ? "on-dark border-transparent text-white"
          : dark
            ? "on-dark border-white/15 bg-petrol/40 text-white shadow-[0_8px_32px_0_rgb(0_0_0_/_0.18)] backdrop-blur-xl backdrop-saturate-150"
            : "border-ink/10 bg-paper/65 text-ink shadow-[0_8px_30px_0_rgb(24_24_27_/_0.06)] backdrop-blur-xl backdrop-saturate-150",
      )}
    >
      {/* Over the hero the bar is clear; a soft shade keeps the words readable against a bright sky. */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-petrol/70 to-petrol/15 transition-opacity duration-500",
          !atTop && "opacity-0",
        )}
      />
      <div className="shell flex h-18 items-center justify-between gap-2 lg:h-22 lg:gap-6">
        <Link href="/" aria-label={`${site.name}, home`}>
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden self-stretch lg:block">
          <motion.ul layoutRoot className="flex h-full gap-8 xl:gap-11">
            {navigation.map(({ label, href }) => {
              const active =
                pathname === "/" ? scrollHref === href : isActive(pathname, href);
              return (
                <li key={href} className="flex">
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center font-heading text-[max(0.8125rem,12px)] font-medium tracking-[0.14em] uppercase transition-opacity duration-300 focus-visible:-outline-offset-4",
                      !active && "opacity-75 hover:opacity-100",
                    )}
                  >
                    <span className="relative pb-1">
                      <span className={cn(!active && "link-line pb-1")}>{label}</span>
                      {active && (
                        <motion.span
                          layoutId="nav-marker"
                          aria-hidden="true"
                          transition={{ type: "spring", stiffness: 380, damping: 34 }}
                          className={cn(
                            "absolute inset-x-0 bottom-0 h-0.5",
                            dark ? "bg-signal" : "bg-accent",
                          )}
                        />
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </motion.ul>
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/contact"
            className={cn(
              "group hidden min-h-[44px] items-center gap-3 border px-5 font-heading text-[max(0.8125rem,12px)] font-medium tracking-[0.1em] uppercase transition-colors duration-300 lg:inline-flex",
              dark
                ? "border-signal hover:border-sage hover:bg-sage hover:text-petrol"
                : "border-ink/30 hover:border-ink hover:bg-ink hover:text-white",
            )}
          >
            Get in Touch
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
          <a
            href={telHref}
            aria-label={`Call ${site.phone.display}`}
            className="grid size-12 place-items-center lg:hidden"
          >
            <Phone aria-hidden="true" className="size-5" />
          </a>
          <MobileMenu />
        </div>
      </div>
      {!atTop && !clear && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className={cn("absolute inset-x-0 top-0 h-0.5 origin-left", dark ? "bg-signal" : "bg-accent")}
        />
      )}
    </header>
  );
}
