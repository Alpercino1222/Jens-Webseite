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
  const [contactErrors, setContactErrors] = useState<{ name?: string; email?: string; phone?: string }>({});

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
    const errors: { name?: string; email?: string; phone?: string } = {};
    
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
            <div className="flex items-center gap-3">
              <img 
                src="/logo.jpeg" 
                alt="J.Company Logo" 
                className="h-12 w-auto rounded-lg"
              />
              <div className="hidden sm:block">
                <h1 className="font-semibold text-foreground">J.Company</h1>
                <p className="text-xs text-muted-foreground">Garten und Gebäudeservice</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-primary">Angebotsanfrage</p>
              <p className="text-xs text-muted-foreground">Sulzbach und Umgebung</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <div className="max-w-4xl mx-auto">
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
        </div>
      </main>
    </div>
  );
}
