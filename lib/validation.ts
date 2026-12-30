import { serviceSlugs, type ServiceSlug } from "@/data/services";

export type EnquiryType = ServiceSlug | "other";

export type Enquiry = {
  name: string;
  phone: string;
  email: string;
  projectType: EnquiryType;
  message: string;
};

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

export const limits = { name: 100, phone: 20, email: 200, message: 3000 };

const enquiryTypes: string[] = [...serviceSlugs, "other"];

export function isEnquiryType(value: unknown): value is EnquiryType {
  return typeof value === "string" && enquiryTypes.includes(value);
}

/** Runs in the browser before sending and again on the server. */
export function validateEnquiry(
  input: Record<string, unknown>,
): { ok: true; data: Enquiry } | { ok: false; errors: EnquiryErrors } {
  const text = (key: string) => {
    const value = input[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const name = text("name").replace(/\s+/g, " ");
  const phone = text("phone");
  const email = text("email");
  const message = text("message");
  const projectType = input.projectType;
  const errors: EnquiryErrors = {};

  if (name.length < 2) errors.name = "Enter your full name.";
  else if (name.length > limits.name)
    errors.name = `Keep your name under ${limits.name} characters.`;

  const digits = phone.replace(/\D/g, "");
  if (!phone) errors.phone = "Enter a phone number we can call.";
  else if (
    !/^\+?[\d\s()-]+$/.test(phone) ||
    phone.length > limits.phone ||
    digits.length < 10 ||
    digits.length > 15
  )
    errors.phone = "Enter a valid phone number, for example 98765 43210.";

  if (!email) errors.email = "Enter your email address.";
  else if (
    email.length > limits.email ||
    !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(email)
  )
    errors.email = "Enter a valid email address, for example name@example.com.";

  if (!isEnquiryType(projectType)) errors.projectType = "Choose a project type.";

  if (message.length < 10)
    errors.message = "Tell us a little more, in at least 10 characters.";
  else if (message.length > limits.message)
    errors.message = `Keep your message under ${limits.message} characters.`;

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    data: { name, phone, email, projectType: projectType as EnquiryType, message },
  };
}
