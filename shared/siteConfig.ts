/**
 * Zentrale Konfiguration für die Angebotsanfrage-Website
 * 
 * Diese Datei enthält alle anpassbaren Einstellungen für das Template.
 * Um das Projekt für einen anderen Kunden anzupassen, müssen nur die
 * Werte in dieser Datei geändert werden.
 */

// ==================== FIRMEN-INFORMATIONEN ====================

export const COMPANY_CONFIG = {
  // Firmenname
  name: "J.Company",
  fullName: "J.Company Garten und Gebäudeservice",
  
  // Inhaber
  owner: {
    name: "Jens Jezussek",
    title: "Inhaber",
  },
  
  // Standort
  location: {
    street: "Hochstraße 37",
    postalCode: "66280",
    city: "Sulzbach/Saar",
    region: "Saarland",
    country: "Deutschland",
  },
  
  // Kontakt
  contact: {
    phone: "+49 15510 734263",
    phoneFormatted: "+49 15510 734263",
    phoneWhatsApp: "4915510734263", // Ohne + und Leerzeichen für WhatsApp-Link
    email: "info@j-company.de", // Geschäftliche E-Mail für E-Mail-Versand
    whatsappMessage: "Hallo, ich interessiere mich für Ihre Dienstleistungen.",
  },
  
  // Einsatzgebiet
  serviceArea: {
    radius: 50, // in km
    centerCity: "Sulzbach",
    description: "Sulzbach und Umgebung",
  },
  
  // Öffnungszeiten
  openingHours: {
    weekdays: "Mo-Fr 8-19 Uhr",
    saturday: "Sa 8-15 Uhr",
    sunday: "Geschlossen",
  },
  
  // Rechtliche Informationen
  legal: {
    businessType: "Kleingewerbe",
    vatExempt: true, // Kleinunternehmerregelung
    vatExemptText: "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.",
  },
  
  // Social Media (optional)
  socialMedia: {
    facebook: "",
    instagram: "",
    whatsapp: true,
  },
};

// ==================== DESIGN-KONFIGURATION ====================

export const DESIGN_CONFIG = {
  // Primärfarbe für UI
  primaryColor: "#4CAF50",
  
  // SMTP-Einstellungen (werden aus Umgebungsvariablen geladen)
  smtp: {
    // SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM_EMAIL
    // sollten als Umgebungsvariablen gesetzt werden
  }, // green-600
  primaryColorLight: "#22c55e", // green-500
  primaryColorDark: "#15803d", // green-700
  
  // Sekundärfarbe (Blau)
  secondaryColor: "#2563eb", // blue-600
  secondaryColorLight: "#3b82f6", // blue-500
  secondaryColorDark: "#1d4ed8", // blue-700
  
  // Logo
  logo: "/logo.png",
  logoAlt: "J.Company Logo",
  
  // Hero-Banner
  heroBanner: "/hero-banner.png",
  heroBannerAlt: "J.Company - Ihr Partner für Garten- und Gebäudeservice",
  
  // Inhaberbild (falls separates Bild gewünscht)
  ownerImage: "/inhaber.jpeg",
  ownerImageAlt: "Jens Jezussek - Inhaber von J.Company",
};

// ==================== DIENSTLEISTUNGEN ====================

export type ServiceId = 
  | "gebaeudereinigung"
  | "gartenpflege"
  | "gartenbau"
  | "rollrasen"
  | "entruempelung";

export interface ServiceConfig {
  id: ServiceId;
  label: string;
  description: string;
  icon: string; // Lucide icon name
  enabled: boolean;
}

export const SERVICES_CONFIG: ServiceConfig[] = [
  {
    id: "gebaeudereinigung",
    label: "Gebäudereinigung",
    description: "Professionelle Reinigung für Privat und Gewerbe",
    icon: "Sparkles",
    enabled: true,
  },
  {
    id: "gartenpflege",
    label: "Gartenpflege",
    description: "Regelmäßige Pflege Ihres Gartens",
    icon: "Leaf",
    enabled: true,
  },
  {
    id: "gartenbau",
    label: "Gartenbau und Gartengestaltung",
    description: "Neuanlage und Umgestaltung von Gärten",
    icon: "TreeDeciduous",
    enabled: true,
  },
  {
    id: "rollrasen",
    label: "Rollrasen verlegen",
    description: "Schnell zum perfekten Rasen",
    icon: "Layers",
    enabled: true,
  },
  {
    id: "entruempelung",
    label: "Entrümpelung und Haushaltsauflösung",
    description: "Schnelle und zuverlässige Entrümpelung",
    icon: "Trash2",
    enabled: true,
  },
];

// ==================== FORMULAR-FRAGEN PRO DIENSTLEISTUNG ====================

export interface QuestionOption {
  value: string;
  label: string;
}

export interface FormQuestion {
  id: string;
  type: "select" | "multiselect" | "text" | "textarea";
  label: string;
  placeholder?: string;
  required: boolean;
  options?: QuestionOption[];
}

export interface ServiceQuestions {
  serviceId: ServiceId;
  questions: FormQuestion[];
}

export const SERVICE_QUESTIONS: ServiceQuestions[] = [
  {
    serviceId: "gebaeudereinigung",
    questions: [
      {
        id: "objectType",
        type: "select",
        label: "Art des Objekts",
        required: true,
        options: [
          { value: "privat", label: "Privat" },
          { value: "gewerbe", label: "Gewerbe" },
          { value: "hausverwaltung", label: "Hausverwaltung" },
          { value: "oeffentlich", label: "Öffentlich" },
        ],
      },
      {
        id: "cleaningTypes",
        type: "multiselect",
        label: "Art der Reinigung",
        required: true,
        options: [
          { value: "unterhaltsreinigung", label: "Unterhaltsreinigung" },
          { value: "treppenhaus", label: "Treppenhausreinigung" },
          { value: "buero", label: "Büroreinigung" },
          { value: "glas", label: "Glasreinigung" },
          { value: "sonderreinigung", label: "Sonderreinigung" },
        ],
      },
      {
        id: "frequency",
        type: "select",
        label: "Häufigkeit",
        required: true,
        options: [
          { value: "einmalig", label: "Einmalig" },
          { value: "regelmaessig", label: "Regelmäßig" },
        ],
      },
      {
        id: "sizeDescription",
        type: "textarea",
        label: "Größe/Beschreibung des Objekts",
        placeholder: "z.B. 3-Zimmer-Wohnung, 80m², Bürofläche 200m²...",
        required: false,
      },
    ],
  },
  {
    serviceId: "gartenpflege",
    questions: [
      {
        id: "objectType",
        type: "select",
        label: "Art des Objekts",
        required: true,
        options: [
          { value: "privat", label: "Privat" },
          { value: "gewerbe", label: "Gewerbe" },
        ],
      },
      {
        id: "gardenSize",
        type: "select",
        label: "Gartengröße",
        required: true,
        options: [
          { value: "klein", label: "Klein (bis 200 m²)" },
          { value: "mittel", label: "Mittel (200-500 m²)" },
          { value: "gross", label: "Groß (500-1000 m²)" },
          { value: "sehr_gross", label: "Sehr groß (über 1000 m²)" },
        ],
      },
      {
        id: "services",
        type: "multiselect",
        label: "Gewünschte Leistungen",
        required: true,
        options: [
          { value: "rasen_maehen", label: "Rasen mähen" },
          { value: "hecken_schneiden", label: "Hecken schneiden" },
          { value: "baeume_schneiden", label: "Bäume/Sträucher schneiden" },
          { value: "unkraut_entfernen", label: "Unkraut entfernen" },
          { value: "bepflanzung", label: "Bepflanzung" },
          { value: "bewaesserung", label: "Bewässerungssystem" },
        ],
      },
      {
        id: "frequency",
        type: "select",
        label: "Häufigkeit",
        required: true,
        options: [
          { value: "einmalig", label: "Einmalig" },
          { value: "regelmaessig", label: "Regelmäßig" },
        ],
      },
    ],
  },
  {
    serviceId: "gartenbau",
    questions: [
      {
        id: "objectType",
        type: "select",
        label: "Art des Objekts",
        required: true,
        options: [
          { value: "privat", label: "Privat" },
          { value: "gewerbe", label: "Gewerbe" },
        ],
      },
      {
        id: "gardenSize",
        type: "select",
        label: "Gartengröße",
        required: true,
        options: [
          { value: "klein", label: "Klein (bis 200 m²)" },
          { value: "mittel", label: "Mittel (200-500 m²)" },
          { value: "gross", label: "Groß (500-1000 m²)" },
          { value: "sehr_gross", label: "Sehr groß (über 1000 m²)" },
        ],
      },
      {
        id: "services",
        type: "multiselect",
        label: "Gewünschte Leistungen",
        required: true,
        options: [
          { value: "neuanlage", label: "Neuanlage Garten" },
          { value: "umgestaltung", label: "Umgestaltung" },
          { value: "terrasse", label: "Terrasse/Pflasterarbeiten" },
          { value: "wege", label: "Wege anlegen" },
          { value: "bepflanzung", label: "Bepflanzung" },
          { value: "bewaesserung", label: "Bewässerungssystem" },
        ],
      },
      {
        id: "frequency",
        type: "select",
        label: "Häufigkeit",
        required: true,
        options: [
          { value: "einmalig", label: "Einmalig" },
          { value: "regelmaessig", label: "Regelmäßig" },
        ],
      },
    ],
  },
  {
    serviceId: "rollrasen",
    questions: [
      {
        id: "objectType",
        type: "select",
        label: "Art des Objekts",
        required: true,
        options: [
          { value: "privat", label: "Privat" },
          { value: "gewerbe", label: "Gewerbe" },
        ],
      },
      {
        id: "gardenSize",
        type: "select",
        label: "Zu verlegende Fläche",
        required: true,
        options: [
          { value: "klein", label: "Klein (bis 200 m²)" },
          { value: "mittel", label: "Mittel (200-500 m²)" },
          { value: "gross", label: "Groß (500-1000 m²)" },
          { value: "sehr_gross", label: "Sehr groß (über 1000 m²)" },
        ],
      },
      {
        id: "services",
        type: "multiselect",
        label: "Zusätzliche Leistungen",
        required: false,
        options: [
          { value: "bodenvorbereitung", label: "Bodenvorbereitung" },
          { value: "bewaesserung", label: "Bewässerungssystem" },
          { value: "entsorgung", label: "Entsorgung alter Rasen" },
        ],
      },
      {
        id: "frequency",
        type: "select",
        label: "Zeitrahmen",
        required: true,
        options: [
          { value: "einmalig", label: "Einmalig" },
        ],
      },
    ],
  },
  {
    serviceId: "entruempelung",
    questions: [
      {
        id: "objectType",
        type: "select",
        label: "Art des Objekts",
        required: true,
        options: [
          { value: "wohnung", label: "Wohnung" },
          { value: "haus", label: "Haus" },
          { value: "keller", label: "Keller" },
          { value: "garage", label: "Garage" },
          { value: "gewerbe", label: "Gewerbe" },
        ],
      },
      {
        id: "size",
        type: "select",
        label: "Größe/Anzahl Räume",
        required: true,
        options: [
          { value: "1_raum", label: "1 Raum" },
          { value: "2_3_raeume", label: "2-3 Räume" },
          { value: "4_5_raeume", label: "4-5 Räume" },
          { value: "mehr_als_5", label: "Mehr als 5 Räume" },
        ],
      },
      {
        id: "accessibility",
        type: "select",
        label: "Zugänglichkeit",
        required: true,
        options: [
          { value: "gut", label: "Gut zugänglich (Erdgeschoss/Aufzug)" },
          { value: "eingeschraenkt", label: "Eingeschränkt (Treppen)" },
          { value: "schwierig", label: "Schwierig (enge Treppen/kein Aufzug)" },
        ],
      },
      {
        id: "preferredTimeFrame",
        type: "textarea",
        label: "Gewünschter Zeitraum",
        placeholder: "z.B. Möglichst schnell, in den nächsten 2 Wochen...",
        required: false,
      },
    ],
  },
];

// ==================== ZEITRAHMEN-OPTIONEN ====================

export const TIME_FRAME_OPTIONS: QuestionOption[] = [
  { value: "sofort", label: "So schnell wie möglich" },
  { value: "1_2_wochen", label: "In 1-2 Wochen" },
  { value: "1_monat", label: "Innerhalb eines Monats" },
  { value: "flexibel", label: "Flexibel / Nach Absprache" },
];

// ==================== TEXTE UND ÜBERSCHRIFTEN ====================

export const TEXTS = {
  // Hero-Bereich
  hero: {
    tagline: "Ihr Partner für Garten- und Gebäudeservice",
    slogan: "Zuverlässig. Professionell. Kundennah.",
    description: "Professionelle Dienstleistungen rund um Garten- und Gebäudeservice. Von der regelmäßigen Pflege bis zum zuverlässigen Werterhalt Ihrer Immobilie – persönlich, regional und professionell.",
  },
  
  // Trust-Badges
  badges: {
    freeRequest: "Kostenlose Anfrage",
    noObligation: "Unverbindliches Angebot",
    serviceArea: "50 km Umkreis",
  },
  
  // Formular
  form: {
    title: "Angebotsanfrage",
    subtitle: "Füllen Sie das Formular aus und erhalten Sie ein unverbindliches Angebot",
    steps: {
      services: {
        title: "Dienstleistungen",
        description: "Wählen Sie die gewünschten Leistungen",
        question: "Welche Dienstleistungen benötigen Sie?",
      },
      details: {
        title: "Details",
        description: "Geben Sie weitere Informationen an",
      },
      location: {
        title: "Einsatzort",
        description: "Wo sollen wir tätig werden?",
      },
      contact: {
        title: "Kontakt",
        description: "Ihre Kontaktdaten",
      },
      confirmation: {
        title: "Bestätigung",
        description: "Anfrage absenden",
      },
    },
    success: {
      title: "Vielen Dank für Ihre Anfrage!",
      message: "Wir haben Ihre Angebotsanfrage erhalten und werden uns schnellstmöglich bei Ihnen melden.",
    },
  },
  
  // Footer
  footer: {
    copyright: "© {year} J.Company Garten und Gebäudeservice. Alle Rechte vorbehalten.",
  },
  
  // E-Mail-Texte
  email: {
    newRequest: {
      subject: "Neue Angebotsanfrage – {companyName}",
      greeting: "Hallo {ownerName},",
      intro: "Sie haben eine neue Angebotsanfrage erhalten:",
    },
    followUp: {
      subject: "Nachfrage zu Ihrem Angebot – {companyName}",
      greeting: "Guten Tag {customerName},",
      message: "vor einigen Tagen haben wir Ihnen ein Angebot für {services} zugesendet. Wir möchten gerne nachfragen, ob Sie noch Fragen haben oder weitere Informationen benötigen.",
      closing: "Wir freuen uns auf Ihre Rückmeldung!",
    },
    reviewRequest: {
      subject: "Wie zufrieden waren Sie? – {companyName}",
      greeting: "Guten Tag {customerName},",
      message: "wir hoffen, dass Sie mit unserer Arbeit zufrieden waren. Ihre Meinung ist uns wichtig! Würden Sie uns eine kurze Bewertung hinterlassen?",
      closing: "Vielen Dank für Ihr Vertrauen!",
    },
  },
};

// ==================== DASHBOARD-KONFIGURATION ====================

export const DASHBOARD_CONFIG = {
  // Status-Farben für das Dashboard
  statusColors: {
    neu: "bg-blue-100 text-blue-800",
    in_bearbeitung: "bg-yellow-100 text-yellow-800",
    angebot_gesendet: "bg-purple-100 text-purple-800",
    abgelehnt: "bg-red-100 text-red-800",
    erledigt: "bg-green-100 text-green-800",
  },
  
  // Follow-up Timer (in Stunden)
  followUpDelay: 48,
  
  // Dashboard-Einstellungen
  itemsPerPage: 20,
};

// ==================== HELPER FUNCTIONS ====================

export function getServiceLabel(serviceId: ServiceId): string {
  const service = SERVICES_CONFIG.find(s => s.id === serviceId);
  return service?.label || serviceId;
}

export function getEnabledServices(): ServiceConfig[] {
  return SERVICES_CONFIG.filter(s => s.enabled);
}

export function getServiceQuestions(serviceId: ServiceId): FormQuestion[] {
  const serviceQuestions = SERVICE_QUESTIONS.find(sq => sq.serviceId === serviceId);
  return serviceQuestions?.questions || [];
}

export function getWhatsAppLink(message?: string): string {
  const msg = message || COMPANY_CONFIG.contact.whatsappMessage;
  return `https://wa.me/${COMPANY_CONFIG.contact.phoneWhatsApp}?text=${encodeURIComponent(msg)}`;
}

export function getPhoneLink(): string {
  return `tel:${COMPANY_CONFIG.contact.phone.replace(/\s/g, '')}`;
}
