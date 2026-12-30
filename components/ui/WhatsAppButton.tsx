import { FaWhatsapp } from "react-icons/fa6";
import { whatsappHref } from "@/data/site";

export function WhatsAppButton() {
  return (
    <a
      href={whatsappHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid size-14 place-items-center rounded-full border border-signal bg-petrol text-sage shadow-soft transition-colors duration-300 hover:bg-sage hover:text-petrol focus-visible:outline-signal lg:right-8 lg:bottom-8"
    >
      <FaWhatsapp aria-hidden="true" className="size-7" />
    </a>
  );
}
