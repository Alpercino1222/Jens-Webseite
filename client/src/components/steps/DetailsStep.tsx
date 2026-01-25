import { 
  ServiceType,
  CleaningDetails,
  GardenDetails,
  ClearanceDetails,
} from '../../../../shared/quoteTypes';
import { CleaningDetailsForm } from './CleaningDetailsForm';
import { GardenDetailsForm } from './GardenDetailsForm';
import { ClearanceDetailsForm } from './ClearanceDetailsForm';

interface DetailsStepProps {
  selectedServices: ServiceType[];
  cleaningDetails: CleaningDetails;
  gardenDetails: GardenDetails;
  clearanceDetails: ClearanceDetails;
  onCleaningChange: (details: CleaningDetails) => void;
  onGardenChange: (details: GardenDetails) => void;
  onClearanceChange: (details: ClearanceDetails) => void;
}

export function DetailsStep({
  selectedServices,
  cleaningDetails,
  gardenDetails,
  clearanceDetails,
  onCleaningChange,
  onGardenChange,
  onClearanceChange,
}: DetailsStepProps) {
  const hasGardenServices = selectedServices.some(s => 
    ['gartenpflege', 'gartenbau', 'rollrasen'].includes(s)
  );
  
  // Finde den ersten Garten-Service für die Anzeige
  const gardenServiceType = selectedServices.find(s => 
    ['gartenpflege', 'gartenbau', 'rollrasen'].includes(s)
  ) as ServiceType | undefined;

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Details zu Ihren gewünschten Leistungen
        </h2>
        <p className="text-muted-foreground">
          Bitte geben Sie weitere Informationen an, damit wir Ihnen ein passendes Angebot erstellen können.
        </p>
      </div>

      <div className="space-y-6">
        {/* Gebäudereinigung */}
        {selectedServices.includes('gebaeudereinigung') && (
          <CleaningDetailsForm
            details={cleaningDetails}
            onChange={onCleaningChange}
          />
        )}

        {/* Garten-Services (kombiniert) */}
        {hasGardenServices && gardenServiceType && (
          <GardenDetailsForm
            details={gardenDetails}
            onChange={onGardenChange}
            serviceType={gardenServiceType}
          />
        )}

        {/* Entrümpelung */}
        {selectedServices.includes('entruempelung') && (
          <ClearanceDetailsForm
            details={clearanceDetails}
            onChange={onClearanceChange}
          />
        )}
      </div>
    </div>
  );
}
