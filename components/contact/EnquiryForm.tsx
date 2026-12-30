"use client";

import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { services } from "@/data/services";
import { site, telHref, whatsappHref } from "@/data/site";
import { cn } from "@/lib/utils";
import {
  isEnquiryType,
  limits,
  validateEnquiry,
  type Enquiry,
  type EnquiryErrors,
} from "@/lib/validation";
import { buttonClass } from "@/components/ui/Button";

type Status =
  | { state: "idle" | "sending" | "sent" }
  | { state: "failed"; message: string };

const inputClass =
  "block min-h-13 w-full rounded-none border border-ink/15 bg-paper/40 px-4 py-3 text-base text-ink transition-colors placeholder:text-slate hover:border-slate focus:border-ink focus:bg-white focus:outline-2 focus:outline-offset-0 focus:outline-ink";

function Field({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block font-medium text-ink">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function EnquiryForm() {
  const form = useRef<HTMLFormElement>(null);
  const sentMessage = useRef<HTMLDivElement>(null);
  const openedAt = useRef(0);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });

  // Links such as /contact?service=building-renovation preselect the type.
  useEffect(() => {
    openedAt.current = Date.now();
    const service = new URLSearchParams(window.location.search).get("service");
    const select = form.current?.elements.namedItem("projectType");
    if (isEnquiryType(service) && select instanceof HTMLSelectElement)
      select.value = service;
  }, []);

  useEffect(() => {
    if (status.state === "sent") sentMessage.current?.focus();
  }, [status.state]);

  function showErrors(next: EnquiryErrors) {
    setErrors(next);
    const first = Object.keys(next)[0];
    const field = first && form.current?.elements.namedItem(first);
    if (field instanceof HTMLElement) field.focus();
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.state === "sending") return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const result = validateEnquiry(values);
    if (!result.ok) {
      setStatus({ state: "idle" });
      showErrors(result.errors);
      return;
    }
    setErrors({});
    setStatus({ state: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          elapsed: Date.now() - openedAt.current,
        }),
      });
      const reply = await response.json();
      if (response.ok && reply.ok) {
        setStatus({ state: "sent" });
        return;
      }
      setStatus({ state: "failed", message: reply.message });
      if (reply.errors) showErrors(reply.errors);
    } catch {
      setStatus({
        state: "failed",
        message:
          "We could not reach the server. Check your connection and try again, or call or WhatsApp us.",
      });
    }
  }

  const field = (name: keyof Enquiry) => ({
    id: `enquiry-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `enquiry-${name}-error` : undefined,
    className: cn(inputClass, errors[name] ? "border-error" : "border-ink/30"),
  });

  if (status.state === "sent")
    return (
      <div
        ref={sentMessage}
        tabIndex={-1}
        className="rounded-none border-t-4 border-signal bg-white p-7 outline-none sm:p-10"
      >
        <CircleCheck aria-hidden="true" className="size-8 text-brand-green" />
        <h3 className="h-item mt-5 text-ink">Your enquiry has been sent.</h3>
        <p className="mt-3 leading-relaxed text-slate">
          Thank you. We will reply using the phone number or email address you
          gave us. If it is urgent, call{" "}
          <a href={telHref} className="font-medium text-ink underline">
            {site.phone.display}
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => {
            openedAt.current = Date.now();
            setStatus({ state: "idle" });
          }}
          className={buttonClass("outline", "mt-8 text-ink")}
        >
          Send Another Enquiry
        </button>
      </div>
    );

  const sending = status.state === "sending";
  return (
    <form
      ref={form}
      noValidate
      onSubmit={handleSubmit}
      className="grid gap-x-6 gap-y-6 sm:grid-cols-2"
    >
      <Field id="enquiry-name" label="Full Name" error={errors.name}>
        <input {...field("name")} type="text" autoComplete="name" maxLength={limits.name} required />
      </Field>
      <Field id="enquiry-phone" label="Phone Number" error={errors.phone}>
        <input {...field("phone")} type="tel" autoComplete="tel" maxLength={limits.phone} required />
      </Field>
      <Field id="enquiry-email" label="Email Address" error={errors.email}>
        <input {...field("email")} type="email" autoComplete="email" maxLength={limits.email} required />
      </Field>
      <Field id="enquiry-projectType" label="Project Type" error={errors.projectType}>
        <select {...field("projectType")} defaultValue="" required>
          <option value="" disabled>
            Choose a type
          </option>
          {services.map(({ slug, title }) => (
            <option key={slug} value={slug}>
              {title}
            </option>
          ))}
          <option value="other">Other</option>
        </select>
      </Field>
      <Field
        id="enquiry-message"
        label="Message"
        error={errors.message}
        className="sm:col-span-2"
      >
        <textarea
          {...field("message")}
          rows={5}
          maxLength={limits.message}
          placeholder="Location, type of work and when you would like to start"
          required
        />
      </Field>

      {/* Hidden from people. Only automated form fillers complete it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          Leave this field empty
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="sm:col-span-2">
        <div role="alert">
          {status.state === "failed" && (
            <div className="mb-6 flex gap-3 border-l-4 border-error bg-white p-4">
              <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-error" />
              <p>
                {status.message}{" "}
                <span className="mt-2 flex gap-5 font-medium text-ink">
                  <a href={telHref} className="underline">
                    Call
                  </a>
                  <a
                    href={whatsappHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    WhatsApp
                  </a>
                </span>
              </p>
            </div>
          )}
        </div>
        <button
          type="submit"
          aria-disabled={sending}
          className={buttonClass("ink", "w-full sm:w-auto sm:min-w-52")}
        >
          {sending ? "Sending" : "Send Enquiry"}
          {sending && (
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          )}
        </button>
        <p className="mt-5 max-w-lg text-sm leading-relaxed text-slate">
          We use these details only to reply to your enquiry. See our{" "}
          <a href="/privacy-policy" className="text-ink underline">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </form>
  );
}
