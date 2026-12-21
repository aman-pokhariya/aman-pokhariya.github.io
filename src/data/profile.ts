// Everything about you that appears on the site, in one place.
// Change the text here and every page updates.

export const profile = {
  name: 'Aman Pokhariya',
  role: 'Full-stack developer',

  // The big sentence at the top of the home page, and the paragraph under it.
  // Words between *asterisks* are set in italics.
  headline: 'Building web applications end to end, with a *careful eye* for the interface.',
  intro:
    "I'm Aman, a student developer working across the stack: React and Three.js in the browser, Node, Express and Java on the server, MongoDB and Docker underneath. Below is a selection of what I've built, and how I built it.",

  // Used by search engines and link previews (LinkedIn, WhatsApp, X).
  description:
    'Aman Pokhariya is a full-stack developer who builds web applications end to end, with a focus on careful frontend work. Selected projects, background and contact details.',

  // The green "available" line in the home page facts. Set it to '' to hide it.
  availability: 'Open to internships',

  location: 'India',
  // Drives the live clock on the home page. Any IANA time zone works.
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',

  focus: 'Frontend and full-stack web',
  email: 'amanpokheriya@gmail.com',

  // The PDF in public/. To change it, edit resume/resume.html and print it again (see
  // the README). While this is empty (''), the résumé links stay hidden.
  resume: '/Aman-Pokhariya-Resume.pdf',

  socials: [
    { label: 'GitHub', handle: '@aman-pokhariya', href: 'https://github.com/aman-pokhariya' },
    {
      label: 'LinkedIn',
      handle: 'aman-pokhariya',
      href: 'https://www.linkedin.com/in/aman-pokhariya-671104309',
    },
  ],

  // Where this site's own code lives. Shown in the footer.
  source: 'https://github.com/aman-pokhariya/aman-pokhariya.github.io',

  // Visitor counting with GoatCounter (free, no cookies, nothing personal stored).
  // Sign up at https://www.goatcounter.com/signup and write the code you pick there,
  // for example 'aman' if your dashboard is at aman.goatcounter.com. While it's
  // empty, nothing is counted and the footer says "no trackers".
  analytics: '',

  // The About section. The first paragraph is set larger, like an introduction.
  about: [
    "I'm a student developer who likes building things properly: not just getting them to work, but making them clear, quick and pleasant to use.",
    'I started with HTML and CSS, making small pages and animations to understand how the web fits together. That curiosity led to Java, C++ and Python, and then to full-stack work: a campus marketplace, an online store, a UNIX shell written in Java, and a portfolio you explore as a basketball player.',
    "Most of my time goes into the frontend, where small decisions add up: type, spacing, motion, loading states, keyboard support. I still like to own the whole system, so I write the APIs, model the data and deploy the result myself.",
    "Right now I'm sharpening my data structures and algorithms, and going deeper on Java backends with Spring Boot.",
  ],
} as const;
