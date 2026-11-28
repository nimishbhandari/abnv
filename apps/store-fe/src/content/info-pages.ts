import { FAQS } from "./faqs.ts";

export interface InfoPageContent {
  title: string;
  intro: string;
  sections: { heading: string; body: string }[];
}

/** Draft policy copy — have the team review these before launch. */
export const INFO_PAGES: Record<string, InfoPageContent> = {
  about: {
    title: "Our story",
    intro:
      "abnv is Aryan, Bishal, Nimish and Vasu — four friends who decided socks deserved better.",
    sections: [
      {
        heading: "Why socks?",
        body: "Because they're the one thing everyone wears every day and nobody gets excited about. We wanted socks that are soft, last long and make you smile when you put them on.",
      },
      {
        heading: "How we make them",
        body: "Every design is drawn by us, knitted from combed cotton in India and checked by hand before it goes into your parcel.",
      },
      {
        heading: "What's next",
        body: "More designs, more sizes and gift boxes. Tell us what you'd like to see — we read every message.",
      },
    ],
  },
  shipping: {
    title: "Shipping & delivery",
    intro: "We ship across India and pack every order within 24 hours (Monday to Saturday).",
    sections: [
      {
        heading: "Delivery time",
        body: "Metro cities: 2–4 working days. Rest of India: 4–7 working days. You'll get a tracking number once your order ships.",
      },
      {
        heading: "Shipping charges",
        body: "Free on orders above the free-shipping amount shown in your bag. Below that, a flat shipping fee is added at checkout.",
      },
      {
        heading: "Cash on delivery",
        body: "Available on every order. Please keep the exact amount or UPI ready for the courier.",
      },
    ],
  },
  returns: {
    title: "Returns & exchanges",
    intro: "Wrong size or changed your mind? We've got you.",
    sections: [
      {
        heading: "7-day exchange",
        body: "Unworn socks in their original packaging can be exchanged within 7 days of delivery.",
      },
      {
        heading: "How to request",
        body: "Email or message us with your order number and what you'd like instead. We'll arrange a pickup or tell you where to send it.",
      },
      {
        heading: "Damaged items",
        body: "If something arrives damaged, send us a photo within 48 hours and we'll replace it free.",
      },
    ],
  },
  "size-guide": {
    title: "Size guide",
    intro: "Most of our socks are free size. Styles with sizes use the chart below.",
    sections: [
      {
        heading: "Free size",
        body: "Fits UK 6 to 10 (EU 40–44) comfortably thanks to the stretch knit.",
      },
      {
        heading: "S / M / L",
        body: "S fits UK 4–6, M fits UK 7–9, L fits UK 10–12. Between sizes? Pick the bigger one.",
      },
    ],
  },
  privacy: {
    title: "Privacy policy",
    intro: "We only collect what we need to deliver your socks and never sell your data.",
    sections: [
      {
        heading: "What we collect",
        body: "Your name, email, phone number and delivery address when you order or create an account.",
      },
      {
        heading: "How we use it",
        body: "To deliver orders, send order updates and — only if you sign up — occasional offers.",
      },
      {
        heading: "Your choices",
        body: "Write to us any time to see, change or delete your information.",
      },
    ],
  },
  terms: {
    title: "Terms of service",
    intro: "By ordering from us you agree to these terms.",
    sections: [
      {
        heading: "Orders",
        body: "Orders are confirmed once we call or message you. We may cancel orders that look fraudulent or can't be delivered.",
      },
      {
        heading: "Prices & offers",
        body: "Prices include taxes. Offers apply as shown in your bag at the time of ordering and can't be combined unless stated.",
      },
    ],
  },
  faq: {
    title: "FAQs",
    intro: "Quick answers to the questions we get most.",
    sections: FAQS.map((faq) => ({ heading: faq.title, body: faq.content })),
  },
};
