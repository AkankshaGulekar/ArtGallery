import { SITE } from '../siteInfo'

export const PAGES = {
  about: {
    title: 'About the artist',
    sections: [
      {
        text: `Welcome to ${SITE.name}, the studio of ${SITE.artist}. Every painting here is made by hand, one colour at a time.`,
      },
      { text: 'Add a few lines about the artist, her story and her style.' },
    ],
  },
  contact: {
    title: 'Contact',
    sections: [
      {
        text: 'Questions about a painting, an order or a custom piece? Write to us and we will reply as soon as we can.',
      },
      { text: SITE.email, href: `mailto:${SITE.email}` },
      { text: 'Instagram', href: SITE.instagram },
    ],
  },
  faq: {
    title: 'Frequently asked questions',
    sections: [
      {
        heading: 'How can I pay?',
        text: 'Customers in India pay by UPI. Customers in other countries pay with PayPal. Payments are processed securely, and we never see your payment details.',
      },
      {
        heading: 'Are the originals really one of a kind?',
        text: 'Yes. Each original is a single piece. Once it is sold, it disappears from the shop. Prints can be ordered more than once.',
      },
      {
        heading: 'Do you ship internationally?',
        text: 'Add your shipping countries, delivery times and shipping charges here.',
      },
      {
        heading: 'Can I order a custom painting?',
        text: 'Yes. Use the Custom orders page to send us your idea.',
      },
    ],
  },
  returns: {
    title: 'Returns and cancellation',
    sections: [
      {
        text: 'Replace this text with your real policy. It should say whether returns are accepted, within how many days, who pays for return shipping, and how refunds are made.',
      },
    ],
  },
  policy: {
    title: 'Store policy',
    sections: [
      {
        text: 'Replace this text with your store policy: processing time, packaging, shipping, damage in transit, and how customs duties are handled for international orders.',
      },
    ],
  },
  terms: {
    title: 'Terms and conditions',
    sections: [
      {
        text: 'Replace this text with your terms and conditions. Please have them reviewed by someone qualified before the shop goes live.',
      },
    ],
  },
}