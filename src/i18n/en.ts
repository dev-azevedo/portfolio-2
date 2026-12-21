import type ptBR from './pt-BR'

/**
 * Typed against pt-BR: dropping or renaming a key fails `astro check`.
 * English headings use Title Case (Chicago).
 */
const en: typeof ptBR = {
  meta: {
    description:
      'Custom websites, management systems and automations for small and mid-sized businesses. Jhonatan Azevedo, full-stack developer and Development Coordinator.',
    ogImageAlt: 'Jhonatan Azevedo — Development Coordinator',
    notFoundTitle: 'Page not found',
    notFoundBody: "This stage doesn't exist. Head back to the start and try again.",
    notFoundCta: 'Back to start',
  },

  nav: {
    primary: 'Main navigation',
    open: 'Open options',
    close: 'Close options',
    options: 'Options',
    social: 'Social',
    homeLabel: 'Jhonatan Azevedo, back to top',
    items: {
      services: 'Services',
      projects: 'Projects',
      process: 'How I Work',
      experience: 'Experience',
      contact: 'Contact',
    },
  },

  hero: {
    eyebrow: 'Full-stack developer · custom websites and systems',
    heading: 'Systems and websites that keep your business organised.',
    deck: 'I coordinate a development team and have been coding since 2021. I build websites, management systems and automations for small and mid-sized businesses, from database to deploy.',
    portraitAlt: 'Jhonatan Azevedo',
    ctaPrimary: 'Tell me about your project on WhatsApp',
    ctaSecondary: "I'm a recruiter",
  },

  whatsapp: {
    cta: 'Message me on WhatsApp',
    fab: 'Chat on WhatsApp',
    messages: {
      general: "Hi Jhonatan! I saw your website and I'd like to talk about a project.",
      site: "Hi Jhonatan! I saw your website and I'd like to talk about a website for my business.",
      system: "Hi Jhonatan! I saw your website and I'd like to talk about a management system.",
      automation: "Hi Jhonatan! I saw your website and I'd like to automate a task in my business.",
    },
  },

  problems: {
    heading: 'Does Any of This Happen in Your Business?',
  },

  services: {
    kicker: 'Services',
    heading: 'What I Build for You',
    featured: 'Specialty',
    cta: 'I want this',
  },

  process: {
    kicker: 'How I work',
    heading: 'From First Chat to a Live System',
    bandTitle: 'Got a spreadsheet that turned into a system by accident?',
  },

  faq: {
    heading: 'Common Questions',
  },

  recruiter: {
    divider: 'For recruiters and technical partners',
  },

  career: {
    label: 'Career path',
    a11yLabel: 'Career path, from first role to current',
  },

  experience: {
    heading: 'Experience',
    deck: 'From intern to development coordinator in {years} years, {leadYears} of them leading a team, and what I shipped in each role.',
    present: 'Present',
    currentBadge: 'Current role',
  },

  projects: {
    kicker: 'Delivered projects',
    heading: 'Systems Running Real Operations',
    deck: 'From database to deploy, for real clients.',
    before: 'Before',
    delivered: 'What I delivered',
    viewLive: 'View Project',
    viewCode: 'View Code',
    moreTitle: 'See More on GitHub',
    moreBody: 'Experiments, studies and everyday code.',
    stackLabel: 'Tech used',
    openGallery: 'View screens',
    galleryLabel: 'Project screens',
    screenOf: 'Screen {n} of {total}',
    close: 'Close',
    prev: 'Previous screen',
    next: 'Next screen',
  },

  skills: {
    heading: 'Skills',
    tabs: 'Skill groups',
    pause: 'Pause the skills wheel',
    play: 'Resume the skills wheel',
    deck: 'What I use day to day, grouped by layer.',
    also: 'Also: DDD, Clean Architecture, SOLID and CQRS, agile methods (Scrum and Kanban), data modelling and systems integration.',
    groups: {
      languages: 'Languages',
      backend: 'Back-end',
      frontend: 'Front-end',
      data: 'Data',
      infra: 'Infrastructure',
    },
    groupDecks: {
      languages:
        'Python and Go for new work, C# for what carries the legacy, JavaScript and TypeScript on the front.',
      backend:
        'APIs in FastAPI, Flask and Django, .NET with DDD, Go with Gin and Node.js with Express.',
      frontend: 'HTML and CSS at the base; interfaces in Vue and React, web and mobile, with Tailwind and Bootstrap.',
      data: "Modelling and queries in PostgreSQL, SQL Server and MySQL; MongoDB when the data isn't relational.",
      infra: 'Services in Docker, messaging with RabbitMQ and version control in Git.',
    },
  },

  about: {
    heading: 'About',
    photoAlt: 'Jhonatan Azevedo wearing headphones, at work in the office',
    body: [
      'I started as an intern in 2021 and now coordinate the development team. Along the way I went through junior, mid-level, tech lead and technology manager. That is {years} years of career, {leadYears} of them in leadership roles.',
      'I build APIs and integrations for tax calculation platforms and financial applications: Python with FastAPI, Flask and Django, .NET with DDD and Entity Framework Core, Go with Gin and Node.js with Express. Lately the focus is event-driven microservices, with RabbitMQ for messaging and Docker to orchestrate the services.',
      'Leading, to me, means defining architecture and standards, reviewing code and mentoring developers from junior to senior, and being the point of contact between engineering, product and business, turning requirements into technical solutions.',
    ],
    facts: {
      tenureLabel: 'Experience',
      tenureValue: '{years} years',
      pathLabel: 'Path',
      pathValue: 'Intern → coordinator',
      leadershipLabel: 'Leadership',
      leadershipValue: '{leadYears} years: Tech Lead, Technology Manager and Coordination',
      degreeLabel: 'Degree',
      degreeValue: 'Systems Analysis and Development, UNINTER Curitiba, 2021',
      postgradLabel: 'Postgraduate',
      postgradValue: 'Data Science and Artificial Intelligence, UNINTER Curitiba, 2026',
      ageLabel: 'Age',
      ageValue: '{age}',
    },
  },

  contact: {
    projectKicker: 'I have a project',
    projectHeading: 'Tell me what slows your operation down.',
    projectBody: "I reply personally. If a system isn't the answer, I'll tell you.",
    jobKicker: 'Job or partnership',
    jobHeading: "Let's talk.",
  },

  theme: {
    label: 'Theme',
    toDark: 'Switch to dark theme',
    toLight: 'Switch to light theme',
    system: 'Use system theme',
  },

  lang: {
    label: 'Language',
    group: 'Site language',
  },

  intro: {
    skip: 'Click to skip',
    replay: 'Replay intro',
    till: 'Till open',
    products: ['Coffee', 'Croissant', 'Juice'],
    prices: ['R$ 6', 'R$ 9,50', 'R$ 8'],
    pay: 'Pay',
    sales: 'Sales',
    ranges: ['Day', 'Week', 'Month'],
    shop: 'Good Morning Bakery',
    shopDeck: 'Order in 1 minute',
    order: 'Order on WhatsApp',
    online: 'online',
    msgMe: 'Hi! I need 2 cakes for Saturday 🎂',
    msgThem: 'Got it! Pick up at 9am ✅',
  },

  a11y: {
    skip: 'Skip to Content',
    newTab: '(opens in a new tab)',
  },

  labels: {
    level: 'Level',
    kickers: {
      experience: 'Career path',
      skills: 'Toolbox',
      about: 'Background',
    },
  },

  footer: {
    builtBy: 'Built by Jhonatan Azevedo',
    links: 'Social and contact',
  },
}

export default en
