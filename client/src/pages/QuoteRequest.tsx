import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { StepIndicator } from '@/components/StepIndicator';
import { ServiceSelection } from '@/components/steps/ServiceSelection';
import { DetailsStep } from '@/components/steps/DetailsStep';
import { LocationForm } from '@/components/steps/LocationForm';
import { ContactForm } from '@/components/steps/ContactForm';
import { Summary } from '@/components/steps/Summary';
import { SuccessMessage } from '@/components/steps/SuccessMessage';
import { Testimonials } from '@/components/Testimonials';
import { ServiceGallery } from '@/components/ServiceGallery';
import { BeforeAfter } from '@/components/BeforeAfter';
import { Link } from 'wouter';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import {
  ServiceType,
  CleaningDetails,
  GardenDetails,
  ClearanceDetails,
  LocationData,
  ContactData,
  QuoteRequestData,
  FORM_STEPS,
} from '../../../shared/quoteTypes';
import { ArrowLeft, ArrowRight, Send, Loader2, AlertCircle } from 'lucide-react';

// Initial states
const initialCleaningDetails: CleaningDetails = {
  objectType: '',
  cleaningTypes: [],
  frequency: '',
  sizeDescription: '',
};

const initialGardenDetails: GardenDetails = {
  objectType: '',
  gardenSize: '',
  services: [],
  frequency: '',
};

const initialClearanceDetails: ClearanceDetails = {
  objectType: '',
  size: '',
  accessibility: '',
  preferredTimeFrame: '',
};

const initialLocationData: LocationData = {
  postalCode: '',
  city: '',
  timeFrame: '',
};

const initialContactData: ContactData = {
  name: '',
  email: '',
  phone: '',
  additionalNotes: '',
  privacyAccepted: false,
};

export default function QuoteRequest() {
  // Form state
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedServices, setSelectedServices] = useState<ServiceType[]>([]);
  const [cleaningDetails, setCleaningDetails] = useState<CleaningDetails>(initialCleaningDetails);
  const [gardenDetails, setGardenDetails] = useState<GardenDetails>(initialGardenDetails);
  const [clearanceDetails, setClearanceDetails] = useState<ClearanceDetails>(initialClearanceDetails);
  const [location, setLocation] = useState<LocationData>(initialLocationData);
  const [contact, setContact] = useState<ContactData>(initialContactData);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Validation errors
  const [locationErrors, setLocationErrors] = useState<{ postalCode?: string; city?: string }>({});
  const [contactErrors, setContactErrors] = useState<{ name?: string; email?: string; phone?: string; privacy?: string }>({});

  // tRPC mutation
  const submitQuote = trpc.quote.submit.useMutation({
    onSuccess: () => {
      setIsSubmitted(true);
      toast.success('Ihre Anfrage wurde erfolgreich übermittelt!');
    },
    onError: (error) => {
      toast.error('Fehler beim Senden der Anfrage. Bitte versuchen Sie es erneut.');
      console.error('Quote submission error:', error);
    },
  });

  // Dynamische Schritte basierend auf Auswahl
  const steps = useMemo(() => {
    const baseSteps = [...FORM_STEPS];
    // Wenn keine Details benötigt werden, überspringe den Details-Schritt
    if (selectedServices.length === 0) {
      return baseSteps;
    }
    return baseSteps;
  }, [selectedServices]);

  // Validierung
  const validateLocation = (): boolean => {
    const errors: { postalCode?: string; city?: string } = {};
    
    if (!location.postalCode) {
      errors.postalCode = 'Bitte geben Sie eine Postleitzahl ein.';
    } else if (!/^\d{5}$/.test(location.postalCode)) {
      errors.postalCode = 'Bitte geben Sie eine gültige 5-stellige Postleitzahl ein.';
    }
    
    if (!location.city.trim()) {
      errors.city = 'Bitte geben Sie einen Ort ein.';
    }
    
    setLocationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateContact = (): boolean => {
    const errors: { name?: string; email?: string; phone?: string; privacy?: string } = {};
    
    if (!contact.name.trim()) {
      errors.name = 'Bitte geben Sie Ihren Namen ein.';
    }
    
    if (!contact.email.trim()) {
      errors.email = 'Bitte geben Sie Ihre E-Mail-Adresse ein.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
      errors.email = 'Bitte geben Sie eine gültige E-Mail-Adresse ein.';
    }
    
    if (contact.phone && !/^[\d\s\-+()]+$/.test(contact.phone)) {
      errors.phone = 'Bitte geben Sie eine gültige Telefonnummer ein.';
    }

    if (!contact.privacyAccepted) {
      errors.privacy = 'Bitte stimmen Sie der Datenschutzerklärung zu.';
    }
    
    setContactErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const canProceed = (): boolean => {
    switch (steps[currentStep]?.id) {
      case 'services':
        return selectedServices.length > 0;
      case 'details':
        return true; // Details sind optional
      case 'location':
        return validateLocation();
      case 'contact':
        return validateContact();
      case 'confirmation':
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (!canProceed()) return;
    
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async () => {
    if (!canProceed()) return;

    const hasGardenServices = selectedServices.some(s => 
      ['gartenpflege', 'gartenbau', 'rollrasen'].includes(s)
    );

    const data: QuoteRequestData = {
      services: selectedServices,
      cleaningDetails: selectedServices.includes('gebaeudereinigung') ? cleaningDetails : undefined,
      gardenDetails: hasGardenServices ? gardenDetails : undefined,
      clearanceDetails: selectedServices.includes('entruempelung') ? clearanceDetails : undefined,
      location,
      contact,
    };

    submitQuote.mutate(data);
  };

  const handleReset = () => {
    setCurrentStep(0);
    setSelectedServices([]);
    setCleaningDetails(initialCleaningDetails);
    setGardenDetails(initialGardenDetails);
    setClearanceDetails(initialClearanceDetails);
    setLocation(initialLocationData);
    setContact(initialContactData);
    setIsSubmitted(false);
    setLocationErrors({});
    setContactErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Erfolgsseite
  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <SuccessMessage onReset={handleReset} />
        </div>
      </div>
    );
  }

  const currentStepId = steps[currentStep]?.id;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img 
                src="/logo.jpeg" 
                alt="J.Company Garten und Gebäudeservice Logo" 
                className="h-16 md:h-20 w-auto"
              />
            </div>
            <div className="flex items-center gap-4">
              <a 
                href="tel:+4915510734263" 
                className="hidden md:flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                +49 15510 734263
              </a>
              <div className="text-right">
                <p className="text-sm font-medium text-primary">Angebotsanfrage</p>
                <p className="text-xs text-muted-foreground">Sulzbach und Umgebung</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <div className="max-w-4xl mx-auto">
          {/* Hero-Bereich mit SEO-Überschrift */}
          {currentStep === 0 && (
            <div className="mb-10">
              <div className="bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/10 rounded-2xl p-6 md:p-8 border border-primary/10">
                <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8">
                  {/* Inhaberbild */}
                  <div className="flex-shrink-0">
                    <div className="relative">
                      <img 
                        src="/inhaber.jpeg" 
                        alt="Jens Jezusek - Inhaber von J.Company Garten und Gebäudeservice" 
                        className="w-32 h-32 md:w-40 md:h-40 rounded-full object-cover border-4 border-white shadow-lg"
                      />
                      <div className="absolute -bottom-2 -right-2 bg-primary text-white text-xs font-medium px-3 py-1 rounded-full shadow">
                        Jens Jezusek
                      </div>
                    </div>
                  </div>
                  
                  {/* Text-Bereich */}
                  <div className="text-center md:text-left flex-1">
                    <div className="mb-2">
                      <span className="text-3xl md:text-4xl lg:text-5xl font-bold">
                        <span className="text-primary">J.</span><span className="text-secondary">Company</span>
                      </span>
                    </div>
                    <h1 className="text-xl md:text-2xl lg:text-3xl font-semibold text-foreground mb-3 leading-tight">
                      Garten- und Gebäudeservice in Sulzbach und Umgebung
                    </h1>
                    <p className="text-base md:text-lg text-muted-foreground mb-4 leading-relaxed">
                      Professionelle Dienstleistungen rund um Garten- und Gebäudeservice. 
                      Von der regelmäßigen Pflege bis zum zuverlässigen Werterhalt <strong className="text-foreground">Ihrer Immobilie</strong> – 
                      persönlich, regional und professionell.
                    </p>
                    <div className="flex flex-wrap justify-center md:justify-start gap-3 text-sm">
                      <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 rounded-full font-medium">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Kostenlose Anfrage
                      </span>
                      <span className="inline-flex items-center gap-1.5 bg-secondary/20 text-secondary px-3 py-1.5 rounded-full font-medium">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Unverbindliches Angebot
                      </span>
                      <span className="inline-flex items-center gap-1.5 bg-accent/10 text-accent-foreground px-3 py-1.5 rounded-full font-medium">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        50 km Umkreis
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Fortschrittsanzeige */}
          <div className="mb-8">
            <StepIndicator steps={steps} currentStepIndex={currentStep} />
          </div>

          {/* Formular-Inhalt */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              {currentStepId === 'services' && (
                <ServiceSelection
                  selectedServices={selectedServices}
                  onServiceChange={setSelectedServices}
                />
              )}

              {currentStepId === 'details' && (
                <DetailsStep
                  selectedServices={selectedServices}
                  cleaningDetails={cleaningDetails}
                  gardenDetails={gardenDetails}
                  clearanceDetails={clearanceDetails}
                  onCleaningChange={setCleaningDetails}
                  onGardenChange={setGardenDetails}
                  onClearanceChange={setClearanceDetails}
                />
              )}

              {currentStepId === 'location' && (
                <LocationForm
                  location={location}
                  onChange={setLocation}
                  errors={locationErrors}
                />
              )}

              {currentStepId === 'contact' && (
                <ContactForm
                  contact={contact}
                  onChange={setContact}
                  errors={contactErrors}
                />
              )}

              {currentStepId === 'confirmation' && (
                <Summary
                  data={{
                    services: selectedServices,
                    cleaningDetails: selectedServices.includes('gebaeudereinigung') ? cleaningDetails : undefined,
                    gardenDetails: selectedServices.some(s => ['gartenpflege', 'gartenbau', 'rollrasen'].includes(s)) ? gardenDetails : undefined,
                    clearanceDetails: selectedServices.includes('entruempelung') ? clearanceDetails : undefined,
                    location,
                    contact,
                  }}
                />
              )}
            </CardContent>
          </Card>

          {/* Fehler-Anzeige */}
          {submitQuote.isError && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut oder kontaktieren Sie uns direkt.
              </AlertDescription>
            </Alert>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between gap-4">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Zurück
            </Button>

            {currentStepId === 'confirmation' ? (
              <Button
                onClick={handleSubmit}
                disabled={submitQuote.isPending}
                className="gap-2 bg-primary hover:bg-primary/90"
              >
                {submitQuote.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Wird gesendet...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Anfrage absenden
                  </>
                )}
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={currentStepId === 'services' && selectedServices.length === 0}
                className="gap-2"
              >
                Weiter
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* Vertrauens-Hinweis */}
          <div className="mt-8 text-center text-sm text-muted-foreground">
            <p>
              Ihre Daten werden vertraulich behandelt und ausschließlich zur Angebotserstellung verwendet.
            </p>
            <p className="mt-1">
              <strong>Keine automatische Preisberechnung</strong> – Sie erhalten ein persönliches Angebot vom Inhaber.
            </p>
          </div>

          {/* Kundenbewertungen - nur auf der ersten Seite */}
          {currentStep === 0 && (
            <>
              <div className="mt-12">
                <ServiceGallery />
              </div>
              <div className="mt-12">
                <BeforeAfter />
              </div>
              <div className="mt-12">
                <Testimonials />
              </div>
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t mt-16">
        <div className="container py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Kontakt */}
            <div>
              <h3 className="font-semibold text-foreground mb-3">Kontakt</h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p><strong>Jens Jezusek</strong></p>
                <p>Hochstraße 37</p>
                <p>66280 Sulzbach/Saar</p>
                <p className="mt-3">
                  <a href="tel:+4915510734263" className="text-primary hover:underline">
                    +49 15510 734263
                  </a>
                </p>
              </div>
            </div>

            {/* Öffnungszeiten */}
            <div>
              <h3 className="font-semibold text-foreground mb-3">Öffnungszeiten</h3>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>Mo – Fr: 08:00 – 19:00 Uhr</p>
                <p>Sa: 08:00 – 15:00 Uhr</p>
                <p>So: Geschlossen</p>
              </div>
            </div>

            {/* Rechtliches */}
            <div>
              <h3 className="font-semibold text-foreground mb-3">Rechtliches</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <Link href="/impressum" className="text-muted-foreground hover:text-primary transition-colors">
                    Impressum
                  </Link>
                </p>
                <p>
                  <Link href="/datenschutz" className="text-muted-foreground hover:text-primary transition-colors">
                    Datenschutzerklärung
                  </Link>
                </p>
              </div>
            </div>
          </div>

          <div className="border-t mt-8 pt-6 text-center text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} J.Company Garten und Gebäudeservice. Alle Rechte vorbehalten.</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/4915510734263"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
        aria-label="WhatsApp kontaktieren"
      >
        <svg
          className="w-7 h-7"
          fill="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>
    </div>
  );
}
