// Copy and scoring model for the automation check on the contact page.
// The model (weights, task lists) is language-neutral; the copy exists once per language.
import type { Lang } from '../../config/site';

export const QUESTIONS = ['industry', 'size', 'tasks', 'hours', 'data', 'flow', 'goal'] as const;

export type IndustryId =
  | 'logistics'
  | 'fuel'
  | 'ecommerce'
  | 'manufacturing'
  | 'automotive'
  | 'services'
  | 'realestate'
  | 'hospitality'
  | 'software'
  | 'other';

export type TaskId =
  | 'email'
  | 'orders'
  | 'quotes'
  | 'invoicesIn'
  | 'invoicesOut'
  | 'reports'
  | 'copy'
  | 'docs'
  | 'status'
  | 'scheduling'
  | 'stock'
  | 'carriers'
  | 'dailyReports'
  | 'deliveries'
  | 'leads'
  | 'onboarding'
  | 'support'
  | 'listings'
  | 'bookings'
  | 'timesheets'
  | 'feedback'
  | 'retention'
  | 'devDocs'
  | 'production'
  | 'reviews'
  | 'pricing';

export const model = {
  industries: [
    { id: 'logistics', icon: 'truck' },
    { id: 'fuel', icon: 'pump' },
    { id: 'ecommerce', icon: 'cart' },
    { id: 'manufacturing', icon: 'factory' },
    { id: 'automotive', icon: 'car' },
    { id: 'services', icon: 'briefcase' },
    { id: 'realestate', icon: 'building' },
    { id: 'hospitality', icon: 'bed' },
    { id: 'software', icon: 'code' },
    { id: 'other', icon: 'dots' },
  ] as { id: IndustryId; icon: string }[],

  // The tasks offered for each industry, most typical first.
  industryTasks: {
    logistics: ['carriers', 'orders', 'quotes', 'invoicesIn', 'docs', 'status', 'invoicesOut'],
    fuel: ['dailyReports', 'deliveries', 'invoicesIn', 'stock', 'reports', 'copy'],
    ecommerce: ['status', 'support', 'stock', 'listings', 'email', 'reports', 'invoicesIn'],
    manufacturing: ['orders', 'quotes', 'stock', 'production', 'invoicesIn', 'docs', 'reports'],
    automotive: ['leads', 'listings', 'pricing', 'scheduling', 'docs', 'status', 'reports'],
    services: ['onboarding', 'email', 'timesheets', 'docs', 'scheduling', 'reports', 'invoicesOut'],
    realestate: ['leads', 'listings', 'scheduling', 'docs', 'support', 'invoicesOut', 'reports'],
    hospitality: ['bookings', 'support', 'reviews', 'scheduling', 'stock', 'invoicesIn', 'reports'],
    software: ['support', 'feedback', 'retention', 'onboarding', 'devDocs', 'reports', 'copy'],
    other: ['email', 'copy', 'reports', 'docs', 'invoicesIn', 'invoicesOut', 'status', 'scheduling'],
  } as Record<IndustryId, TaskId[]>,

  // Share of a task that software can take over (0–1). 0.85 and up runs on its own;
  // below that, AI prepares and a person approves.
  taskWeight: {
    email: 0.8,
    orders: 0.9,
    quotes: 0.7,
    invoicesIn: 0.85,
    invoicesOut: 0.9,
    reports: 0.9,
    copy: 0.95,
    docs: 0.8,
    status: 0.8,
    scheduling: 0.6,
    stock: 0.75,
    carriers: 0.85,
    dailyReports: 0.9,
    deliveries: 0.7,
    leads: 0.7,
    onboarding: 0.65,
    support: 0.7,
    listings: 0.75,
    bookings: 0.7,
    timesheets: 0.8,
    feedback: 0.8,
    retention: 0.7,
    devDocs: 0.7,
    production: 0.55,
    reviews: 0.7,
    pricing: 0.75,
  } as Record<TaskId, number>,

  sizes: ['s1', 's10', 's50', 's250'],
  hours: ['lt5', 'h5', 'h15', 'h40'],
  // Midpoint of each answer, in hours per week for the whole team.
  hoursMid: { lt5: 3, h5: 10, h15: 25, h40: 50 } as Record<string, number>,
  hoursVolume: { lt5: 0.25, h5: 0.55, h15: 0.8, h40: 1 } as Record<string, number>,

  data: ['email', 'excel', 'paper', 'erp', 'crm', 'portals', 'desktop'],
  // How easy the source is to automate (structured and connected = higher).
  dataWeight: { email: 0.7, excel: 0.8, paper: 0.35, erp: 0.9, crm: 0.9, portals: 0.6, desktop: 0.55 } as Record<string, number>,

  flow: ['manual', 'files', 'partly', 'mostly'],
  flowWeight: { manual: 0.2, files: 0.5, partly: 0.75, mostly: 0.95 } as Record<string, number>,

  goals: ['growth', 'speed', 'errors', 'costs', 'scale', 'evenings'],
  timing: ['asap', 'soon', 'exploring'],

  // Real references shown as proof on the result.
  industryCase: {
    logistics: 'freight-enquiries',
    fuel: 'fuel-station-back-office',
    automotive: 'autolensio',
    software: 'autolensio',
  } as Partial<Record<IndustryId, string>>,
  // Solution pages that show how a task is automated.
  taskPage: {
    carriers: 'freight-dispatcher',
    orders: 'order-intake',
    invoicesIn: 'invoice-checker',
    dailyReports: 'station-back-office',
    deliveries: 'station-back-office',
    feedback: 'customer-success',
    retention: 'customer-success',
    devDocs: 'claude-code',
  } as Partial<Record<TaskId, string>>,

  // Default cost of one working hour incl. overheads, per page language (EUR).
  defaultRate: { en: 30, de: 45, bg: 12 } as Record<Lang, number>,
};

type Options = Record<string, string>;

export interface CheckCopy {
  trust: string[];
  emailLead: string;
  start: {
    title: string;
    recommended: string;
    check: { title: string; text: string; meta: string[] };
    message: { title: string; text: string; meta: string[] };
  };
  nav: {
    progress: string;
    stepOf: string;
    last: string;
    back: string;
    next: string;
    pickOne: string;
    orWrite: string;
    orCheck: string;
    tailored: string;
  };
  q: {
    industry: { title: string; options: Record<IndustryId, string> };
    size: { title: string; options: Options };
    tasks: { title: string; hint: string; other: string; otherLabel: string };
    hours: { title: string; hint: string; options: Options };
    data: { title: string; hint: string; options: Options };
    flow: { title: string; options: Options };
    goal: { title: string; options: Options };
  };
  tasks: Record<TaskId, { label: string; how: string }>;
  analysing: { title: string; lines: string[] };
  result: {
    eyebrow: string;
    scoreLabel: string;
    bands: { high: string; good: string; moderate: string };
    barWork: string;
    barReady: string;
    archetypes: Record<'ready' | 'goldmine' | 'lean' | 'starter', { name: string; text: string }>;
    timeTitle: string;
    perWeek: string;
    perYear: string;
    perYearMoney: string;
    rateLabel: string;
    rateNote: string;
    goals: Options;
    oppTitle: string;
    oppAuto: string;
    oppAssist: string;
    oppOwn: string;
    oppOwnHow: string;
    oppMore: string;
    suggested: string;
    proofTitle: string;
    proofLink: string;
    casesTitle: string;
    casesText: string;
    casesLink: string;
    estimateNote: string;
    retake: string;
  };
  lead: {
    title: string;
    text: string;
    basedOn: string;
    name: string;
    email: string;
    company: string;
    phone: string;
    optional: string;
    timing: string;
    timingOptions: Options;
    addNote: string;
    note: string;
    submit: string;
    sticky: string;
    sending: string;
    fine: string;
    privacy: string;
    errName: string;
    errEmail: string;
    errMsg: string;
    errSend: string;
  };
  message: { title: string; text: string; label: string; placeholder: string; submit: string };
  sent: {
    leadTitle: string;
    leadText: string;
    msgText: string;
    next: string[];
    tip: string;
    shareTitle: string;
    shareBtn: string;
    shareText: string;
    copied: string;
    checkCta: string;
    mailTitle: string;
    mailText: string;
    mailFallback: string;
    copyText: string;
  };
  noscript: string;
}

const en: CheckCopy = {
  trust: ['Free and without obligation', 'A personal reply within one working day', 'Projects mainly in DACH and across Europe'],
  emailLead: 'Or email us directly:',
  start: {
    title: 'Where would you like to start?',
    recommended: 'Recommended',
    check: {
      title: 'Check what I could automate',
      text: '7 quick questions. See your score, the hours you could get back and your top 3 opportunities.',
      meta: ['About 60 seconds', 'Instant result', 'No email needed'],
    },
    message: {
      title: 'Write to us directly',
      text: 'You already know what you need? Tell us in a few lines.',
      meta: ['Reply within one working day'],
    },
  },
  nav: {
    progress: 'Progress',
    stepOf: 'Question {n} of {total}',
    last: 'Last question',
    back: 'Back',
    next: 'Continue',
    pickOne: 'Pick at least one option.',
    orWrite: 'Prefer to write? Send us a message',
    orCheck: 'Not sure yet? Take the 60-second check',
    tailored: 'Tailored to',
  },
  q: {
    industry: {
      title: 'What does your company do?',
      options: {
        logistics: 'Transport & logistics',
        fuel: 'Fuel stations & chains',
        ecommerce: 'E-commerce',
        manufacturing: 'Manufacturing & wholesale',
        automotive: 'Car dealers & workshops',
        services: 'Accounting, legal & consulting',
        realestate: 'Real estate & construction',
        hospitality: 'Hotels & restaurants',
        software: 'Software & SaaS',
        other: 'Something else',
      },
    },
    size: {
      title: 'How many people work there?',
      options: { s1: '1–9 people', s10: '10–49 people', s50: '50–249 people', s250: '250+ people' },
    },
    tasks: {
      title: 'Which tasks come back every week?',
      hint: 'Pick all that apply.',
      other: 'Something else',
      otherLabel: 'Which task? (optional)',
    },
    hours: {
      title: 'How many hours a week go into these tasks?',
      hint: 'For the whole team. A rough guess is fine.',
      options: { lt5: 'Less than 5 hours', h5: '5 to 15 hours', h15: '15 to 40 hours', h40: 'More than 40 hours' },
    },
    data: {
      title: 'Where is the information for this work?',
      hint: 'Pick all that apply.',
      options: {
        email: 'Emails and attachments',
        excel: 'Excel or Google Sheets',
        paper: 'Paper, PDFs and scans',
        erp: 'ERP, TMS or accounting software',
        crm: 'CRM or online shop system',
        portals: 'Online portals and exchanges',
        desktop: 'An older desktop program',
      },
    },
    flow: {
      title: 'How does information get from one system to the next?',
      options: {
        manual: 'By hand: copy, paste, retype',
        files: 'Through exports and imports',
        partly: 'Some systems are connected',
        mostly: 'Almost everything is connected',
      },
    },
    goal: {
      title: 'What would you do with the time you get back?',
      options: {
        growth: 'Win and serve more customers',
        speed: 'Answer customers faster',
        errors: 'Make fewer mistakes',
        costs: 'Lower our costs',
        scale: 'Grow without hiring',
        evenings: 'Stop working evenings',
      },
    },
  },
  tasks: {
    email: { label: 'Reading and sorting incoming email', how: 'AI reads every incoming email, sorts it and drafts the reply. Your team checks and sends.' },
    orders: { label: 'Typing orders into the system', how: 'Orders arrive by email, PDF or Excel and land as clean records in your ERP or TMS. Nobody retypes them.' },
    quotes: { label: 'Preparing quotes and offers', how: 'Quotes are calculated from your price rules and past jobs, then wait for one click to send.' },
    invoicesIn: { label: 'Checking supplier invoices', how: 'Every invoice is checked against the order and the agreed price before anyone pays it.' },
    invoicesOut: { label: 'Invoicing and payment reminders', how: 'Invoices are created from finished jobs, and friendly reminders go out on their own.' },
    reports: { label: 'Building reports in Excel', how: 'Reports put themselves together from your systems and are ready every morning.' },
    copy: { label: 'Copying data between systems', how: 'Data moves between your systems on its own. No copy-paste, no typos.' },
    docs: { label: 'Processing documents and scans', how: 'Documents are read, checked for missing details and filed in the right place.' },
    status: { label: 'Answering “where is my order?”', how: 'Customers get status updates from live data, without anyone looking it up.' },
    scheduling: { label: 'Planning schedules and appointments', how: 'Schedules are proposed from availability and your rules. A person only confirms.' },
    stock: { label: 'Checking stock and reordering', how: 'Stock levels are watched, and reorders are prepared for one-click approval.' },
    carriers: { label: 'Asking carriers for prices', how: 'Carriers are asked through your freight exchanges and mailbox, every offer is checked and ranked, and the dispatcher approves.' },
    dailyReports: { label: 'Collecting daily reports from every site', how: 'Each site’s daily report is read, checked and merged. You only see what needs attention.' },
    deliveries: { label: 'Booking deliveries and cash collections', how: 'Deliveries and collections are planned from stock levels and takings. Only the order waits for your approval.' },
    leads: { label: 'Following up on enquiries', how: 'Every enquiry gets a fast, personal first reply and a follow-up, so no lead goes cold.' },
    onboarding: { label: 'Onboarding new clients', how: 'New clients get the right forms and reminders, and their documents are checked as they arrive.' },
    support: { label: 'Answering the same questions again and again', how: 'Repeat questions are answered from your own documents. Tricky ones go to your team with a draft reply.' },
    listings: { label: 'Creating listings and adverts', how: 'Listings are written from your stock data and published on every portal at once.' },
    bookings: { label: 'Handling bookings and changes', how: 'Bookings, changes and cancellations are processed across all channels, and the guest is kept informed.' },
    timesheets: { label: 'Tracking time and billing clients', how: 'Hours are collected from calendars and tools and turned into invoices for you to approve.' },
    feedback: { label: 'Turning customer feedback into tasks', how: 'Calls and messages become clear tasks. After your approval, AI builds and tests the fix.' },
    retention: { label: 'Bringing inactive users back', how: 'Each user gets content picked from what they search and open, so they have a reason to come back.' },
    devDocs: { label: 'Answering questions about code and docs', how: 'An AI assistant connected to your docs, tickets and code answers your team’s questions.' },
    production: { label: 'Planning production', how: 'Production plans are drafted from orders, stock and capacity. Your planner adjusts and approves.' },
    reviews: { label: 'Replying to reviews and guest messages', how: 'Reviews and messages get a drafted reply in your tone, ready to approve.' },
    pricing: { label: 'Pricing cars and trade-ins', how: 'Prices are suggested from live market data: what similar cars sell for, and how fast.' },
  },
  analysing: {
    title: 'Analysing your answers',
    lines: ['Checking your tasks against proven automation patterns', 'Estimating the hours you could get back', 'Picking your top 3 opportunities'],
  },
  result: {
    eyebrow: 'Your result',
    scoreLabel: 'Automation potential',
    bands: { high: 'High', good: 'Good', moderate: 'Moderate' },
    barWork: 'Repetitive work',
    barReady: 'System readiness',
    archetypes: {
      ready: {
        name: 'Ready for take-off',
        text: 'Lots of repetitive work and systems we can plug straight into. This is where automation pays off fastest: first results within weeks.',
      },
      goldmine: {
        name: 'Hidden goldmine',
        text: 'Lots of repetitive work, much of it still done by hand. That’s exactly where automation pays off most. We start where the information arrives: emails, PDFs and screens.',
      },
      lean: {
        name: 'Lean machine',
        text: 'Your systems are in good shape. The remaining gains sit in the decisions between them: checks, approvals and exceptions.',
      },
      starter: {
        name: 'Smart starter',
        text: 'Start small: one process, one quick win, then build on it. Even a few hours a week add up over a year.',
      },
    },
    timeTitle: 'Time you could get back',
    perWeek: 'hours a week',
    perYear: 'working days a year',
    perYearMoney: 'a year',
    rateLabel: 'Cost of one working hour, incl. overheads',
    rateNote: 'at {rate} per hour',
    goals: {
      growth: 'That’s time to win and serve more customers.',
      speed: 'That’s time to answer every customer faster.',
      errors: 'And software doesn’t mistype, so there are fewer mistakes too.',
      costs: 'That’s cost you could cut without cutting service.',
      scale: 'That’s growth without the next hire.',
      evenings: 'That’s your evenings back.',
    },
    oppTitle: 'Your top 3 opportunities',
    oppAuto: 'Runs on its own',
    oppAssist: 'AI prepares, you approve',
    oppOwn: 'Your own task',
    oppOwnHow: 'We look at this one with you in the free analysis.',
    oppMore: 'See how it works',
    suggested: 'Also worth a look',
    proofTitle: 'We’ve built this before',
    proofLink: 'Read the case study',
    casesTitle: 'See what we’ve built',
    casesText: 'Freight enquiries, fuel-station back offices, invoice checks and more, each with measured results.',
    casesLink: 'See our case studies',
    estimateNote: 'Estimates based on your answers and typical results. The free analysis gives you exact figures.',
    retake: 'Change my answers',
  },
  lead: {
    title: 'Get your free automation plan',
    text: 'We go through your answers and reply within one working day with concrete ideas for your top opportunities: how each would work, what it would save and what it would cost.',
    basedOn: 'Based on your answers',
    name: 'Your name',
    email: 'Work email',
    company: 'Company',
    phone: 'Phone',
    optional: 'optional',
    timing: 'When would you like to start?',
    timingOptions: { asap: 'As soon as possible', soon: 'In the next 3 months', exploring: 'Just exploring' },
    addNote: 'Add a note',
    note: 'Anything we should know?',
    submit: 'Send me my plan',
    sticky: 'Get my free plan',
    sending: 'Sending…',
    fine: 'Free and without obligation. No newsletter: we only use your details to reply to you.',
    privacy: 'Privacy policy',
    errName: 'Please enter your name.',
    errEmail: 'Please enter a valid email address.',
    errMsg: 'Please write a few words.',
    errSend: 'That didn’t work. Please try again, or email us at {email}.',
  },
  message: {
    title: 'Write to us',
    text: 'Tell us what you’d like to automate, or ask us anything.',
    label: 'Your message',
    placeholder: 'E.g. “We get about 40 orders a day by email and type them into our ERP.”',
    submit: 'Send message',
  },
  sent: {
    leadTitle: 'Thank you, {name}!',
    leadText: 'Your answers are with us. You’ll get your plan by email within one working day.',
    msgText: 'Your message is with us. We’ll reply within one working day.',
    next: [
      'We go through your answers.',
      'Within one working day, you get concrete ideas by email.',
      'If one fits, we map it together in a free 30-minute call and tell you what it would take.',
    ],
    tip: 'Tip: add {email} to your contacts so our reply doesn’t end up in spam.',
    shareTitle: 'Know someone buried in admin work?',
    shareBtn: 'Share the check',
    shareText: 'How much of your work could run on its own? This 60-second check tells you.',
    copied: 'Link copied',
    checkCta: 'Take the 60-second check',
    mailTitle: 'Almost there, {name}',
    mailText: 'Your email app has opened with everything filled in. Just press send.',
    mailFallback: 'Nothing opened? Copy the text and send it to {email}.',
    copyText: 'Copy the text',
  },
  noscript: 'The check needs JavaScript. Email us at {email} and we’ll reply within one working day.',
};

const de: CheckCopy = {
  trust: ['Kostenlos und unverbindlich', 'Persönliche Antwort innerhalb eines Werktags', 'Projekte vor allem im DACH-Raum und in Europa'],
  emailLead: 'Oder direkt per E-Mail:',
  start: {
    title: 'Womit möchten Sie beginnen?',
    recommended: 'Empfohlen',
    check: {
      title: 'Prüfen, was ich automatisieren kann',
      text: '7 kurze Fragen. Sie sehen Ihren Score, die Stunden, die Sie zurückgewinnen, und Ihre 3 größten Hebel.',
      meta: ['Etwa 60 Sekunden', 'Sofort ein Ergebnis', 'Ohne E-Mail-Adresse'],
    },
    message: {
      title: 'Direkt schreiben',
      text: 'Sie wissen schon, was Sie brauchen? Schreiben Sie uns ein paar Zeilen.',
      meta: ['Antwort innerhalb eines Werktags'],
    },
  },
  nav: {
    progress: 'Fortschritt',
    stepOf: 'Frage {n} von {total}',
    last: 'Letzte Frage',
    back: 'Zurück',
    next: 'Weiter',
    pickOne: 'Bitte wählen Sie mindestens eine Option.',
    orWrite: 'Lieber schreiben? Nachricht senden',
    orCheck: 'Noch unsicher? Zum 60-Sekunden-Check',
    tailored: 'Passend für',
  },
  q: {
    industry: {
      title: 'Was macht Ihr Unternehmen?',
      options: {
        logistics: 'Transport & Logistik',
        fuel: 'Tankstellen & Filialnetze',
        ecommerce: 'E-Commerce',
        manufacturing: 'Produktion & Großhandel',
        automotive: 'Autohandel & Werkstätten',
        services: 'Steuer, Recht & Beratung',
        realestate: 'Immobilien & Bau',
        hospitality: 'Hotels & Gastronomie',
        software: 'Software & SaaS',
        other: 'Etwas anderes',
      },
    },
    size: {
      title: 'Wie viele Menschen arbeiten bei Ihnen?',
      options: { s1: '1–9 Personen', s10: '10–49 Personen', s50: '50–249 Personen', s250: '250+ Personen' },
    },
    tasks: {
      title: 'Welche Aufgaben kommen jede Woche wieder?',
      hint: 'Mehrfachauswahl möglich.',
      other: 'Etwas anderes',
      otherLabel: 'Welche Aufgabe? (optional)',
    },
    hours: {
      title: 'Wie viele Stunden pro Woche fließen in diese Aufgaben?',
      hint: 'Für das ganze Team. Eine grobe Schätzung reicht.',
      options: { lt5: 'Weniger als 5 Stunden', h5: '5 bis 15 Stunden', h15: '15 bis 40 Stunden', h40: 'Mehr als 40 Stunden' },
    },
    data: {
      title: 'Wo liegen die Informationen für diese Arbeit?',
      hint: 'Mehrfachauswahl möglich.',
      options: {
        email: 'E-Mails und Anhänge',
        excel: 'Excel oder Google Sheets',
        paper: 'Papier, PDFs und Scans',
        erp: 'ERP, TMS oder Buchhaltung',
        crm: 'CRM oder Shopsystem',
        portals: 'Onlineportale und Börsen',
        desktop: 'Ein älteres Desktop-Programm',
      },
    },
    flow: {
      title: 'Wie kommen Informationen von einem System ins nächste?',
      options: {
        manual: 'Von Hand: kopieren, einfügen, abtippen',
        files: 'Über Exporte und Importe',
        partly: 'Einige Systeme sind verbunden',
        mostly: 'Fast alles ist verbunden',
      },
    },
    goal: {
      title: 'Was würden Sie mit der gewonnenen Zeit machen?',
      options: {
        growth: 'Mehr Kunden gewinnen und betreuen',
        speed: 'Kunden schneller antworten',
        errors: 'Weniger Fehler machen',
        costs: 'Kosten senken',
        scale: 'Wachsen, ohne neu einzustellen',
        evenings: 'Abends pünktlich Feierabend machen',
      },
    },
  },
  tasks: {
    email: { label: 'Eingehende E-Mails lesen und sortieren', how: 'KI liest jede eingehende E-Mail, sortiert sie und entwirft die Antwort. Ihr Team prüft und sendet.' },
    orders: { label: 'Aufträge ins System abtippen', how: 'Aufträge kommen per E-Mail, PDF oder Excel und landen als saubere Datensätze in Ihrem ERP oder TMS. Niemand tippt sie ab.' },
    quotes: { label: 'Angebote erstellen', how: 'Angebote werden aus Ihren Preisregeln und früheren Aufträgen berechnet und warten nur noch auf einen Klick.' },
    invoicesIn: { label: 'Lieferantenrechnungen prüfen', how: 'Jede Rechnung wird mit Auftrag und vereinbartem Preis abgeglichen, bevor jemand sie bezahlt.' },
    invoicesOut: { label: 'Rechnungen und Zahlungserinnerungen', how: 'Rechnungen entstehen aus abgeschlossenen Aufträgen, freundliche Erinnerungen gehen von selbst raus.' },
    reports: { label: 'Berichte in Excel bauen', how: 'Berichte stellen sich aus Ihren Systemen selbst zusammen und liegen jeden Morgen bereit.' },
    copy: { label: 'Daten zwischen Systemen übertragen', how: 'Daten wandern von selbst zwischen Ihren Systemen. Kein Copy-and-paste, keine Tippfehler.' },
    docs: { label: 'Dokumente und Scans bearbeiten', how: 'Dokumente werden gelesen, auf fehlende Angaben geprüft und am richtigen Ort abgelegt.' },
    status: { label: '„Wo ist meine Bestellung?“ beantworten', how: 'Kunden erhalten Statusmeldungen aus Live-Daten, ohne dass jemand nachsehen muss.' },
    scheduling: { label: 'Einsatzpläne und Termine planen', how: 'Pläne werden aus Verfügbarkeiten und Ihren Regeln vorgeschlagen. Ein Mensch bestätigt nur noch.' },
    stock: { label: 'Bestände prüfen und nachbestellen', how: 'Bestände werden überwacht, Nachbestellungen liegen zur Freigabe mit einem Klick bereit.' },
    carriers: { label: 'Frachtpreise bei Transporteuren anfragen', how: 'Transporteure werden über Ihre Frachtenbörsen und Ihr Postfach angefragt, jedes Angebot wird geprüft und gerankt. Der Disponent gibt frei.' },
    dailyReports: { label: 'Tagesberichte aller Standorte sammeln', how: 'Der Tagesbericht jedes Standorts wird gelesen, geprüft und zusammengeführt. Sie sehen nur, was Aufmerksamkeit braucht.' },
    deliveries: { label: 'Lieferungen und Geldabholungen planen', how: 'Lieferungen und Abholungen werden aus Beständen und Einnahmen geplant. Nur die Bestellung wartet auf Ihre Freigabe.' },
    leads: { label: 'Bei Anfragen nachfassen', how: 'Jede Anfrage bekommt schnell eine persönliche erste Antwort und ein Nachfassen. So kühlt kein Interessent ab.' },
    onboarding: { label: 'Neue Mandanten aufnehmen', how: 'Neue Mandanten erhalten die richtigen Formulare und Erinnerungen, ihre Unterlagen werden beim Eingang geprüft.' },
    support: { label: 'Immer wieder dieselben Fragen beantworten', how: 'Wiederkehrende Fragen werden aus Ihren eigenen Unterlagen beantwortet. Knifflige gehen mit einem Antwortentwurf an Ihr Team.' },
    listings: { label: 'Inserate und Anzeigen erstellen', how: 'Inserate entstehen aus Ihren Bestandsdaten und gehen auf allen Portalen gleichzeitig online.' },
    bookings: { label: 'Buchungen und Änderungen bearbeiten', how: 'Buchungen, Änderungen und Stornos werden über alle Kanäle verarbeitet, und der Gast wird informiert.' },
    timesheets: { label: 'Zeiten erfassen und abrechnen', how: 'Stunden werden aus Kalendern und Tools gesammelt und als Rechnung zur Freigabe vorbereitet.' },
    feedback: { label: 'Kundenfeedback in Aufgaben verwandeln', how: 'Anrufe und Nachrichten werden zu klaren Aufgaben. Nach Ihrer Freigabe baut und testet KI die Lösung.' },
    retention: { label: 'Inaktive Nutzer zurückholen', how: 'Jeder Nutzer bekommt Inhalte passend zu dem, was er sucht und öffnet. So hat er einen Grund zurückzukommen.' },
    devDocs: { label: 'Fragen zu Code und Dokumentation beantworten', how: 'Ein KI-Assistent mit Zugriff auf Ihre Dokumentation, Tickets und Ihren Code beantwortet die Fragen Ihres Teams.' },
    production: { label: 'Produktion planen', how: 'Produktionspläne werden aus Aufträgen, Beständen und Kapazitäten entworfen. Ihr Planer passt an und gibt frei.' },
    reviews: { label: 'Bewertungen und Gästenachrichten beantworten', how: 'Bewertungen und Nachrichten erhalten einen Antwortentwurf in Ihrem Ton, bereit zur Freigabe.' },
    pricing: { label: 'Fahrzeuge und Inzahlungnahmen bewerten', how: 'Preise werden aus Live-Marktdaten vorgeschlagen: wofür ähnliche Autos verkauft werden und wie schnell.' },
  },
  analysing: {
    title: 'Ihre Antworten werden ausgewertet',
    lines: ['Aufgaben mit bewährten Automatisierungsmustern abgleichen', 'Zurückgewonnene Stunden schätzen', 'Ihre 3 größten Hebel auswählen'],
  },
  result: {
    eyebrow: 'Ihr Ergebnis',
    scoreLabel: 'Automatisierungspotenzial',
    bands: { high: 'Hoch', good: 'Gut', moderate: 'Mittel' },
    barWork: 'Wiederkehrende Arbeit',
    barReady: 'Bereitschaft der Systeme',
    archetypes: {
      ready: {
        name: 'Startklar',
        text: 'Viel wiederkehrende Arbeit und Systeme, an die wir direkt andocken können. Hier zahlt sich Automatisierung am schnellsten aus: erste Ergebnisse in wenigen Wochen.',
      },
      goldmine: {
        name: 'Verborgene Goldmine',
        text: 'Viel wiederkehrende Arbeit, vieles davon noch von Hand. Genau dort lohnt sich Automatisierung am meisten. Wir setzen dort an, wo die Informationen ankommen: in E-Mails, PDFs und auf Bildschirmen.',
      },
      lean: {
        name: 'Gut geölte Maschine',
        text: 'Ihre Systeme sind gut aufgestellt. Das restliche Potenzial steckt in den Entscheidungen dazwischen: Prüfungen, Freigaben und Ausnahmen.',
      },
      starter: {
        name: 'Smarter Einstieg',
        text: 'Klein anfangen: ein Prozess, ein schneller Erfolg, dann darauf aufbauen. Schon wenige Stunden pro Woche summieren sich übers Jahr.',
      },
    },
    timeTitle: 'Zeit, die Sie zurückgewinnen',
    perWeek: 'Stunden pro Woche',
    perYear: 'Arbeitstage pro Jahr',
    perYearMoney: 'pro Jahr',
    rateLabel: 'Kosten einer Arbeitsstunde inkl. Nebenkosten',
    rateNote: 'bei {rate} pro Stunde',
    goals: {
      growth: 'Zeit, um mehr Kunden zu gewinnen und zu betreuen.',
      speed: 'Zeit, um jedem Kunden schneller zu antworten.',
      errors: 'Und Software vertippt sich nicht. Also auch weniger Fehler.',
      costs: 'Kosten, die Sie senken, ohne beim Service zu sparen.',
      scale: 'Wachstum ohne die nächste Neueinstellung.',
      evenings: 'Ihre Abende gehören wieder Ihnen.',
    },
    oppTitle: 'Ihre 3 größten Hebel',
    oppAuto: 'Läuft von selbst',
    oppAssist: 'KI bereitet vor, Sie geben frei',
    oppOwn: 'Ihre eigene Aufgabe',
    oppOwnHow: 'Diese schauen wir uns in der kostenlosen Analyse gemeinsam an.',
    oppMore: 'So funktioniert es',
    suggested: 'Auch einen Blick wert',
    proofTitle: 'Das haben wir schon gebaut',
    proofLink: 'Zur Referenz',
    casesTitle: 'Sehen Sie, was wir gebaut haben',
    casesText: 'Frachtanfragen, Tankstellen-Backoffice, Rechnungsprüfung und mehr, jeweils mit gemessenen Ergebnissen.',
    casesLink: 'Zu unseren Referenzen',
    estimateNote: 'Schätzung auf Basis Ihrer Antworten und typischer Ergebnisse. Genaue Zahlen liefert die kostenlose Analyse.',
    retake: 'Antworten ändern',
  },
  lead: {
    title: 'Ihr kostenloser Automatisierungsplan',
    text: 'Wir gehen Ihre Antworten durch und melden uns innerhalb eines Werktags mit konkreten Ideen zu Ihren größten Hebeln: wie sie funktionieren, was sie sparen und was sie kosten.',
    basedOn: 'Auf Basis Ihrer Antworten',
    name: 'Ihr Name',
    email: 'Geschäftliche E-Mail',
    company: 'Unternehmen',
    phone: 'Telefon',
    optional: 'optional',
    timing: 'Wann möchten Sie starten?',
    timingOptions: { asap: 'So bald wie möglich', soon: 'In den nächsten 3 Monaten', exploring: 'Ich informiere mich erst' },
    addNote: 'Notiz hinzufügen',
    note: 'Gibt es etwas, das wir wissen sollten?',
    submit: 'Meinen Plan anfordern',
    sticky: 'Kostenlosen Plan anfordern',
    sending: 'Wird gesendet …',
    fine: 'Kostenlos und unverbindlich. Kein Newsletter: Wir nutzen Ihre Angaben nur, um Ihnen zu antworten.',
    privacy: 'Datenschutzerklärung',
    errName: 'Bitte geben Sie Ihren Namen ein.',
    errEmail: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
    errMsg: 'Bitte schreiben Sie ein paar Worte.',
    errSend: 'Das hat nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie an {email}.',
  },
  message: {
    title: 'Schreiben Sie uns',
    text: 'Erzählen Sie uns, was Sie automatisieren möchten, oder fragen Sie uns etwas.',
    label: 'Ihre Nachricht',
    placeholder: 'Z. B. „Wir bekommen täglich rund 40 Aufträge per E-Mail und tippen sie in unser ERP ab.“',
    submit: 'Nachricht senden',
  },
  sent: {
    leadTitle: 'Vielen Dank, {name}!',
    leadText: 'Ihre Antworten sind bei uns. Ihren Plan erhalten Sie innerhalb eines Werktags per E-Mail.',
    msgText: 'Ihre Nachricht ist bei uns. Wir antworten innerhalb eines Werktags.',
    next: [
      'Wir gehen Ihre Antworten durch.',
      'Innerhalb eines Werktags erhalten Sie konkrete Ideen per E-Mail.',
      'Passt eine davon, erfassen wir sie gemeinsam in einem kostenlosen 30-minütigen Gespräch und sagen Ihnen, was dafür nötig wäre.',
    ],
    tip: 'Tipp: Speichern Sie {email} in Ihren Kontakten, damit unsere Antwort nicht im Spam landet.',
    shareTitle: 'Kennen Sie jemanden, der in Verwaltungsarbeit versinkt?',
    shareBtn: 'Check teilen',
    shareText: 'Wie viel Ihrer Arbeit könnte von selbst laufen? Dieser 60-Sekunden-Check zeigt es.',
    copied: 'Link kopiert',
    checkCta: 'Zum 60-Sekunden-Check',
    mailTitle: 'Fast geschafft, {name}',
    mailText: 'Ihr E-Mail-Programm hat sich mit allen Angaben geöffnet. Sie müssen nur noch auf Senden klicken.',
    mailFallback: 'Hat sich nichts geöffnet? Kopieren Sie den Text und senden Sie ihn an {email}.',
    copyText: 'Text kopieren',
  },
  noscript: 'Der Check braucht JavaScript. Schreiben Sie uns an {email}, wir antworten innerhalb eines Werktags.',
};

const bg: CheckCopy = {
  trust: ['Безплатно и без ангажимент', 'Личен отговор до един работен ден', 'Проекти основно в DACH и в Европа'],
  emailLead: 'Или директно по имейл:',
  start: {
    title: 'С какво искате да започнем?',
    recommended: 'Препоръчано',
    check: {
      title: 'Какво мога да автоматизирам?',
      text: '7 бързи въпроса. Виждате резултата си, колко часа можете да си върнете и 3-те най-големи възможности.',
      meta: ['Около 60 секунди', 'Резултат веднага', 'Без имейл'],
    },
    message: {
      title: 'Пишете ни директно',
      text: 'Вече знаете какво ви трябва? Опишете го в няколко реда.',
      meta: ['Отговор до един работен ден'],
    },
  },
  nav: {
    progress: 'Напредък',
    stepOf: 'Въпрос {n} от {total}',
    last: 'Последен въпрос',
    back: 'Назад',
    next: 'Напред',
    pickOne: 'Изберете поне една възможност.',
    orWrite: 'Предпочитате да пишете? Изпратете съобщение',
    orCheck: 'Още не сте сигурни? Направете проверката за 60 секунди',
    tailored: 'Подбрано за',
  },
  q: {
    industry: {
      title: 'С какво се занимава фирмата ви?',
      options: {
        logistics: 'Транспорт и логистика',
        fuel: 'Бензиностанции и вериги',
        ecommerce: 'Онлайн търговия',
        manufacturing: 'Производство и търговия на едро',
        automotive: 'Автокъщи и сервизи',
        services: 'Счетоводство, право и консултации',
        realestate: 'Имоти и строителство',
        hospitality: 'Хотели и ресторанти',
        software: 'Софтуер и SaaS',
        other: 'Друго',
      },
    },
    size: {
      title: 'Колко души работят във фирмата?',
      options: { s1: '1–9 души', s10: '10–49 души', s50: '50–249 души', s250: '250+ души' },
    },
    tasks: {
      title: 'Кои задачи се повтарят всяка седмица?',
      hint: 'Изберете всички, които важат.',
      other: 'Нещо друго',
      otherLabel: 'Коя задача? (по желание)',
    },
    hours: {
      title: 'Колко часа седмично отиват за тези задачи?',
      hint: 'За целия екип. Приблизителна оценка е достатъчна.',
      options: { lt5: 'Под 5 часа', h5: '5 до 15 часа', h15: '15 до 40 часа', h40: 'Над 40 часа' },
    },
    data: {
      title: 'Къде е информацията за тази работа?',
      hint: 'Изберете всички, които важат.',
      options: {
        email: 'Имейли и прикачени файлове',
        excel: 'Excel или Google Sheets',
        paper: 'Хартия, PDF-и и сканирани документи',
        erp: 'ERP, TMS или счетоводен софтуер',
        crm: 'CRM или система на онлайн магазин',
        portals: 'Онлайн портали и борси',
        desktop: 'Стара десктоп програма',
      },
    },
    flow: {
      title: 'Как информацията стига от една система до друга?',
      options: {
        manual: 'На ръка: копиране, поставяне, преписване',
        files: 'Чрез експорт и импорт на файлове',
        partly: 'Някои системи са свързани',
        mostly: 'Почти всичко е свързано',
      },
    },
    goal: {
      title: 'Какво бихте правили с освободеното време?',
      options: {
        growth: 'Повече и по-добре обслужени клиенти',
        speed: 'По-бързи отговори на клиентите',
        errors: 'По-малко грешки',
        costs: 'По-ниски разходи',
        scale: 'Растеж без нови назначения',
        evenings: 'Да не работя вечер',
      },
    },
  },
  tasks: {
    email: { label: 'Четене и сортиране на входящи имейли', how: 'AI чете всеки входящ имейл, сортира го и подготвя отговор. Екипът ви само проверява и изпраща.' },
    orders: { label: 'Въвеждане на поръчки в системата', how: 'Поръчките идват по имейл, в PDF или Excel и влизат като чисти записи в ERP или TMS системата ви. Никой не ги преписва.' },
    quotes: { label: 'Изготвяне на оферти', how: 'Офертите се изчисляват по вашите ценови правила и минали поръчки и чакат само един клик за изпращане.' },
    invoicesIn: { label: 'Проверка на фактури от доставчици', how: 'Всяка фактура се сверява с поръчката и договорената цена, преди някой да я плати.' },
    invoicesOut: { label: 'Фактуриране и напомняния за плащане', how: 'Фактурите се създават от приключени поръчки, а учтивите напомняния тръгват сами.' },
    reports: { label: 'Изготвяне на отчети в Excel', how: 'Отчетите се сглобяват сами от системите ви и са готови всяка сутрин.' },
    copy: { label: 'Прехвърляне на данни между системи', how: 'Данните минават сами между системите ви. Без копиране и без грешки при писане.' },
    docs: { label: 'Обработка на документи и сканирания', how: 'Документите се четат, проверяват за липсващи данни и се архивират на правилното място.' },
    status: { label: 'Отговори на „Къде е поръчката ми?“', how: 'Клиентите получават статус от реалните данни, без някой да проверява ръчно.' },
    scheduling: { label: 'Графици и записване на часове', how: 'Графиците се предлагат според наличността и вашите правила. Човек само потвърждава.' },
    stock: { label: 'Проверка на наличности и поръчки', how: 'Наличностите се следят, а поръчките се подготвят за одобрение с един клик.' },
    carriers: { label: 'Запитвания към превозвачи за цени', how: 'Превозвачите се питат през товарните борси и пощата ви, всяка оферта се проверява и класира, а диспечерът одобрява.' },
    dailyReports: { label: 'Събиране на дневни отчети от всеки обект', how: 'Дневният отчет на всеки обект се чете, проверява и обединява. Виждате само това, което изисква внимание.' },
    deliveries: { label: 'Доставки и инкасо', how: 'Доставките и инкасото се планират по наличностите и оборота. Само поръчката чака вашето одобрение.' },
    leads: { label: 'Проследяване на запитвания', how: 'Всяко запитване получава бърз, личен първи отговор и напомняне след това. Така нито един клиент не изстива.' },
    onboarding: { label: 'Приемане на нови клиенти', how: 'Новите клиенти получават правилните формуляри и напомняния, а документите им се проверяват веднага щом пристигнат.' },
    support: { label: 'Отговори на едни и същи въпроси', how: 'Повтарящите се въпроси получават отговор от вашите собствени документи. Сложните отиват при екипа ви с готова чернова.' },
    listings: { label: 'Обяви и реклами', how: 'Обявите се пишат от данните за наличността и се публикуват във всички портали наведнъж.' },
    bookings: { label: 'Резервации и промени', how: 'Резервации, промени и анулации се обработват във всички канали, а гостът е информиран.' },
    timesheets: { label: 'Отчитане на часове и фактуриране', how: 'Часовете се събират от календари и инструменти и стават фактури за ваше одобрение.' },
    feedback: { label: 'Обратна връзка от клиенти към задачи', how: 'Обажданията и съобщенията стават ясни задачи. След вашето одобрение AI изгражда и тества решението.' },
    retention: { label: 'Връщане на неактивни потребители', how: 'Всеки потребител получава съдържание според това, което търси и отваря, и има причина да се върне.' },
    devDocs: { label: 'Въпроси за кода и документацията', how: 'AI асистент, свързан с документацията, задачите и кода ви, отговаря на въпросите на екипа.' },
    production: { label: 'Планиране на производството', how: 'Производственият план се изготвя от поръчките, наличностите и капацитета. Планиращият коригира и одобрява.' },
    reviews: { label: 'Отговори на отзиви и съобщения от гости', how: 'Отзивите и съобщенията получават чернова на отговор във вашия тон, готова за одобрение.' },
    pricing: { label: 'Оценка на автомобили и коли на замяна', how: 'Цените се предлагат по реални пазарни данни: за колко се продават подобни коли и колко бързо.' },
  },
  analysing: {
    title: 'Анализираме отговорите ви',
    lines: ['Сравняваме задачите ви с доказани модели за автоматизация', 'Изчисляваме колко часа можете да си върнете', 'Избираме 3-те ви най-големи възможности'],
  },
  result: {
    eyebrow: 'Вашият резултат',
    scoreLabel: 'Потенциал за автоматизация',
    bands: { high: 'Висок', good: 'Добър', moderate: 'Умерен' },
    barWork: 'Повтаряща се работа',
    barReady: 'Готовност на системите',
    archetypes: {
      ready: {
        name: 'Готови за старт',
        text: 'Много повтаряща се работа и системи, към които можем да се свържем директно. Тук автоматизацията се изплаща най-бързо: първи резултати до седмици.',
      },
      goldmine: {
        name: 'Скрита златна мина',
        text: 'Много повтаряща се работа, голяма част от нея все още ръчна. Точно там автоматизацията се изплаща най-много. Започваме оттам, откъдето идва информацията: имейли, PDF-и и екрани.',
      },
      lean: {
        name: 'Добре смазана машина',
        text: 'Системите ви са в добра форма. Останалият потенциал е в решенията между тях: проверки, одобрения и изключения.',
      },
      starter: {
        name: 'Умен старт',
        text: 'Започнете с малко: един процес, една бърза победа, после надграждате. Дори няколко часа седмично се натрупват за една година.',
      },
    },
    timeTitle: 'Време, което можете да си върнете',
    perWeek: 'часа седмично',
    perYear: 'работни дни годишно',
    perYearMoney: 'годишно',
    rateLabel: 'Цена на един работен час с всички разходи',
    rateNote: 'при {rate} на час',
    goals: {
      growth: 'Време да спечелите и обслужите повече клиенти.',
      speed: 'Време да отговаряте на всеки клиент по-бързо.',
      errors: 'А софтуерът не греши при писане, така че и грешките са по-малко.',
      costs: 'Разходи, които намалявате, без да жертвате обслужването.',
      scale: 'Растеж без следващото назначение.',
      evenings: 'Вечерите ви отново са ваши.',
    },
    oppTitle: '3-те ви най-големи възможности',
    oppAuto: 'Работи само',
    oppAssist: 'AI подготвя, вие одобрявате',
    oppOwn: 'Ваша задача',
    oppOwnHow: 'Ще я разгледаме заедно в безплатния анализ.',
    oppMore: 'Вижте как работи',
    suggested: 'Също си струва',
    proofTitle: 'Вече сме правили това',
    proofLink: 'Прочетете казуса',
    casesTitle: 'Вижте какво сме изградили',
    casesText: 'Запитвания за превоз, бек офис на бензиностанции, проверка на фактури и още, всяко с измерени резултати.',
    casesLink: 'Вижте нашите казуси',
    estimateNote: 'Оценка по вашите отговори и типични резултати. Точните цифри ще получите от безплатния анализ.',
    retake: 'Промени отговорите',
  },
  lead: {
    title: 'Вашият безплатен план за автоматизация',
    text: 'Преглеждаме отговорите ви и до един работен ден ви пишем с конкретни идеи за най-големите ви възможности: как работи всяка, колко спестява и колко струва.',
    basedOn: 'По вашите отговори',
    name: 'Вашето име',
    email: 'Служебен имейл',
    company: 'Фирма',
    phone: 'Телефон',
    optional: 'по желание',
    timing: 'Кога искате да започнете?',
    timingOptions: { asap: 'Възможно най-скоро', soon: 'До 3 месеца', exploring: 'Само проучвам' },
    addNote: 'Добавете бележка',
    note: 'Има ли нещо, което трябва да знаем?',
    submit: 'Изпратете ми плана',
    sticky: 'Искам безплатния план',
    sending: 'Изпращане…',
    fine: 'Безплатно и без ангажимент. Без бюлетин: използваме данните ви само за да ви отговорим.',
    privacy: 'Политика за поверителност',
    errName: 'Моля, въведете името си.',
    errEmail: 'Моля, въведете валиден имейл адрес.',
    errMsg: 'Моля, напишете няколко думи.',
    errSend: 'Нещо се обърка. Опитайте отново или ни пишете на {email}.',
  },
  message: {
    title: 'Пишете ни',
    text: 'Разкажете ни какво искате да автоматизирате или ни попитайте каквото и да е.',
    label: 'Вашето съобщение',
    placeholder: 'Напр. „Получаваме около 40 поръчки дневно по имейл и ги въвеждаме ръчно в ERP системата.“',
    submit: 'Изпратете съобщението',
  },
  sent: {
    leadTitle: 'Благодарим ви, {name}!',
    leadText: 'Отговорите ви са при нас. Ще получите плана си по имейл до един работен ден.',
    msgText: 'Съобщението ви е при нас. Ще ви отговорим до един работен ден.',
    next: [
      'Преглеждаме отговорите ви.',
      'До един работен ден получавате конкретни идеи по имейл.',
      'Ако някоя пасне, я описваме заедно в безплатен 30-минутен разговор и ви казваме какво ще е нужно.',
    ],
    tip: 'Съвет: добавете {email} към контактите си, за да не попадне отговорът ни в спам.',
    shareTitle: 'Познавате ли някого, който се дави в административна работа?',
    shareBtn: 'Споделете проверката',
    shareText: 'Колко от работата ви може да върви сама? Тази проверка за 60 секунди ще ви покаже.',
    copied: 'Линкът е копиран',
    checkCta: 'Направете проверката за 60 секунди',
    mailTitle: 'Почти готово, {name}',
    mailText: 'Имейл програмата ви се отвори с всичко попълнено. Остава само да натиснете „Изпрати“.',
    mailFallback: 'Не се отвори нищо? Копирайте текста и го изпратете на {email}.',
    copyText: 'Копирай текста',
  },
  noscript: 'Проверката изисква JavaScript. Пишете ни на {email} и ще ви отговорим до един работен ден.',
};

export const checkCopy: Record<Lang, CheckCopy> = { en, de, bg };
