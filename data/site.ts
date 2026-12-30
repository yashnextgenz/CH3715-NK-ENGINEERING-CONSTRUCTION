/** Company details used across the whole site. Edit them here only. */
export const site = {
  name: "NK Engineering Construction",
  tagline: "Building with Purpose. Delivering with Commitment.",
  description:
    "NK Engineering Construction provides government building construction, renovation, infrastructure development, and civil engineering services in Namakkal, Tamil Nadu.",
  intro:
    "A civil engineering and construction company in Namakkal, specializing in government projects.",
  email: "nkenggconstruction@gmail.com",
  phone: { display: "+91 73737 54099", e164: "+917373754099" },
  whatsapp: {
    number: "917373754099",
    message:
      "Hello NK Engineering Construction, I would like to discuss a construction project. Please share more information.",
  },
  address: {
    street: "256-C, Thiruchengodu Road, Near Water Tank",
    city: "Namakkal",
    region: "Tamil Nadu",
    postalCode: "637001",
    country: "India",
  },
  mapQuery: "Thiruchengodu Road, Namakkal, Tamil Nadu 637001",
} as const;

export const telHref = `tel:${site.phone.e164}`;
export const mailHref = `mailto:${site.email}`;
export const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`;
export const mapEmbedSrc = `https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&z=16&t=k&output=embed`;

export function whatsappHref(message: string = site.whatsapp.message) {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(message)}`;
}
