// Dienstleistungstypen
export type ServiceType = 
  | 'gebaeudereinigung'
  | 'gartenpflege'
  | 'gartenbau'
  | 'rollrasen'
  | 'entruempelung';

export const SERVICE_LABELS: Record<ServiceType, string> = {
  gebaeudereinigung: 'Gebäudereinigung',
  gartenpflege: 'Gartenpflege',
  gartenbau: 'Gartenbau und Gartengestaltung',
  rollrasen: 'Rollrasen verlegen',
  entruempelung: 'Entrümpelung und Haushaltsauflösung',
};

// Gebäudereinigung Details
export type ObjectType = 'privat' | 'gewerbe' | 'hausverwaltung' | 'oeffentlich';
export type CleaningType = 'unterhaltsreinigung' | 'treppenhaus' | 'buero' | 'glas' | 'sonderreinigung';
export type Frequency = 'einmalig' | 'regelmaessig';

export const OBJECT_TYPE_LABELS: Record<ObjectType, string> = {
  privat: 'Privat',
  gewerbe: 'Gewerbe',
  hausverwaltung: 'Hausverwaltung',
  oeffentlich: 'Öffentlich',
};

export const CLEANING_TYPE_LABELS: Record<CleaningType, string> = {
  unterhaltsreinigung: 'Unterhaltsreinigung',
  treppenhaus: 'Treppenhausreinigung',
  buero: 'Büroreinigung',
  glas: 'Glasreinigung',
  sonderreinigung: 'Sonderreinigung',
};

export const FREQUENCY_LABELS: Record<Frequency, string> = {
  einmalig: 'Einmalig',
  regelmaessig: 'Regelmäßig',
};

// Garten Details
export type GardenObjectType = 'privat' | 'gewerbe';
export type GardenSize = 'klein' | 'mittel' | 'gross' | 'sehr_gross';
export type GardenService = 
  | 'rasen_maehen'
  | 'hecken_schneiden'
  | 'baeume_schneiden'
  | 'unkraut_entfernen'
  | 'bepflanzung'
  | 'bewaesserung'
  | 'neuanlage'
  | 'umgestaltung'
  | 'terrasse'
  | 'wege';

export const GARDEN_OBJECT_TYPE_LABELS: Record<GardenObjectType, string> = {
  privat: 'Privat',
  gewerbe: 'Gewerbe',
};

export const GARDEN_SIZE_LABELS: Record<GardenSize, string> = {
  klein: 'Klein (bis 200 m²)',
  mittel: 'Mittel (200-500 m²)',
  gross: 'Groß (500-1000 m²)',
  sehr_gross: 'Sehr groß (über 1000 m²)',
};

export const GARDEN_SERVICE_LABELS: Record<GardenService, string> = {
  rasen_maehen: 'Rasen mähen',
  hecken_schneiden: 'Hecken schneiden',
  baeume_schneiden: 'Bäume/Sträucher schneiden',
  unkraut_entfernen: 'Unkraut entfernen',
  bepflanzung: 'Bepflanzung',
  bewaesserung: 'Bewässerungssystem',
  neuanlage: 'Neuanlage Garten',
  umgestaltung: 'Umgestaltung',
  terrasse: 'Terrasse/Pflasterarbeiten',
  wege: 'Wege anlegen',
};

// Entrümpelung Details
export type ClearanceObjectType = 'wohnung' | 'haus' | 'keller' | 'garage' | 'gewerbe';
export type ClearanceSize = '1_raum' | '2_3_raeume' | '4_5_raeume' | 'mehr_als_5';
export type Accessibility = 'gut' | 'eingeschraenkt' | 'schwierig';

export const CLEARANCE_OBJECT_TYPE_LABELS: Record<ClearanceObjectType, string> = {
  wohnung: 'Wohnung',
  haus: 'Haus',
  keller: 'Keller',
  garage: 'Garage',
  gewerbe: 'Gewerbe',
};

export const CLEARANCE_SIZE_LABELS: Record<ClearanceSize, string> = {
  '1_raum': '1 Raum',
  '2_3_raeume': '2-3 Räume',
  '4_5_raeume': '4-5 Räume',
  'mehr_als_5': 'Mehr als 5 Räume',
};

export const ACCESSIBILITY_LABELS: Record<Accessibility, string> = {
  gut: 'Gut zugänglich (Erdgeschoss/Aufzug)',
  eingeschraenkt: 'Eingeschränkt (Treppen)',
  schwierig: 'Schwierig (enge Treppen/kein Aufzug)',
};

// Zeitrahmen
export type TimeFrame = 'sofort' | '1_2_wochen' | '1_monat' | 'flexibel';

export const TIME_FRAME_LABELS: Record<TimeFrame, string> = {
  sofort: 'So schnell wie möglich',
  '1_2_wochen': 'In 1-2 Wochen',
  '1_monat': 'Innerhalb eines Monats',
  flexibel: 'Flexibel / Nach Absprache',
};

// Formular-Daten Interfaces
export interface CleaningDetails {
  objectType: ObjectType | '';
  cleaningTypes: CleaningType[];
  frequency: Frequency | '';
  sizeDescription: string;
}

export interface GardenDetails {
  objectType: GardenObjectType | '';
  gardenSize: GardenSize | '';
  services: GardenService[];
  frequency: Frequency | '';
}

export interface ClearanceDetails {
  objectType: ClearanceObjectType | '';
  size: ClearanceSize | '';
  accessibility: Accessibility | '';
  preferredTimeFrame: string;
}

export interface LocationData {
  postalCode: string;
  city: string;
  timeFrame: TimeFrame | '';
}

export interface ContactData {
  name: string;
  email: string;
  phone: string;
  additionalNotes: string;
  privacyAccepted: boolean;
}

export interface QuoteRequestData {
  services: ServiceType[];
  cleaningDetails?: CleaningDetails;
  gardenDetails?: GardenDetails;
  clearanceDetails?: ClearanceDetails;
  location: LocationData;
  contact: ContactData;
}

// Formular-Schritte
export type FormStep = 
  | 'services'
  | 'details'
  | 'location'
  | 'contact'
  | 'confirmation';

export const FORM_STEPS: { id: FormStep; title: string; description: string }[] = [
  { id: 'services', title: 'Dienstleistungen', description: 'Wählen Sie die gewünschten Leistungen' },
  { id: 'details', title: 'Details', description: 'Geben Sie weitere Informationen an' },
  { id: 'location', title: 'Einsatzort', description: 'Wo sollen wir tätig werden?' },
  { id: 'contact', title: 'Kontakt', description: 'Ihre Kontaktdaten' },
  { id: 'confirmation', title: 'Bestätigung', description: 'Anfrage absenden' },
];
