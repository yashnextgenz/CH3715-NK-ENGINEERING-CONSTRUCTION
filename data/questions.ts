import { services } from "./services";
import { site } from "./site";

const { address } = site;

/** Answers restate company information only. Keep it that way. */
export const questions = [
  {
    question: "What kind of work do you take on?",
    answer: `${services.map(({ title }) => title).join(", ")}.`,
  },
  {
    question: "Do you work on government projects?",
    answer:
      "Yes. NK Engineering Construction is a civil engineering and construction company specializing in government projects.",
  },
  {
    question: "Do you renovate existing buildings?",
    answer:
      "Yes. Building renovation is one of our four areas of work: improvements that help a building function better and serve for longer.",
  },
  {
    question: "What should I include in my enquiry?",
    answer:
      "The location, the type of work and when you would like to start. Drawings, a scope of work, a tender reference or photographs of the site are helpful if you have them.",
  },
  {
    question: "How is the information I send used?",
    answer:
      "We use your details to reply to your enquiry and discuss the work you asked about. We do not sell them. The Privacy Policy explains this in full.",
  },
  {
    question: "Where are you based?",
    answer: `${address.street}, ${address.city} – ${address.postalCode}, ${address.region}.`,
  },
  {
    question: "How do I start an enquiry?",
    answer:
      "Send the enquiry form, or reach us by phone, WhatsApp or email. Include the location and the type of work.",
  },
];
