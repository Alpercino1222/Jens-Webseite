import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import {
  GardenDetails,
  GardenObjectType,
  GardenSize,
  GardenService,
  Frequency,
  GARDEN_OBJECT_TYPE_LABELS,
  GARDEN_SIZE_LABELS,
  GARDEN_SERVICE_LABELS,
  FREQUENCY_LABELS,
  ServiceType,
  SERVICE_LABELS,
} from '../../../../shared/quoteTypes';
import { TreeDeciduous, Shovel, Leaf } from 'lucide-react';

interface GardenDetailsFormProps {
  details: GardenDetails;
  onChange: (details: GardenDetails) => void;
  serviceType: ServiceType;
}

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  gartenpflege: <TreeDeciduous className="w-5 h-5" />,
  gartenbau: <Shovel className="w-5 h-5" />,
  rollrasen: <Leaf className="w-5 h-5" />,
};

export function GardenDetailsForm({ details, onChange, serviceType }: GardenDetailsFormProps) {
  const objectTypes: GardenObjectType[] = ['privat', 'gewerbe'];
  const gardenSizes: GardenSize[] = ['klein', 'mittel', 'gross', 'sehr_gross'];
  const frequencies: Frequency[] = ['einmalig', 'regelmaessig'];
  
  // Unterschiedliche Services je nach Dienstleistungstyp
  const getAvailableServices = (): GardenService[] => {
    switch (serviceType) {
      case 'gartenpflege':
        return ['rasen_maehen', 'hecken_schneiden', 'baeume_schneiden', 'unkraut_entfernen', 'bepflanzung'];
      case 'gartenbau':
        return ['neuanlage', 'umgestaltung', 'terrasse', 'wege', 'bepflanzung', 'bewaesserung'];
      case 'rollrasen':
        return ['neuanlage', 'bepflanzung', 'bewaesserung'];
      default:
        return [];
    }
  };

  const availableServices = getAvailableServices();

  const handleServiceToggle = (service: GardenService) => {
    const newServices = details.services.includes(service)
      ? details.services.filter(s => s !== service)
      : [...details.services, service];
    onChange({ ...details, services: newServices });
  };

  return (
    <Card className="border-l-4 border-l-primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          {SERVICE_ICONS[serviceType]}
          {SERVICE_LABELS[serviceType]} - Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Art des Objekts */}
        <div className="space-y-3">
          <Label className="text-base font-medium">Art des Objekts</Label>
          <RadioGroup
            value={details.objectType}
            onValueChange={(value) => onChange({ ...details, objectType: value as GardenObjectType })}
            className="flex flex-col sm:flex-row gap-3 sm:gap-6"
          >
            {objectTypes.map((type) => (
              <div key={type} className="flex items-center space-x-2">
                <RadioGroupItem value={type} id={`garden-object-${serviceType}-${type}`} />
                <Label htmlFor={`garden-object-${serviceType}-${type}`} className="cursor-pointer text-sm sm:text-base">
                  {GARDEN_OBJECT_TYPE_LABELS[type]}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* Größe des Gartens */}
        <div className="space-y-3">
          <Label className="text-base font-medium">Größe des Gartens</Label>
          <RadioGroup
            value={details.gardenSize}
            onValueChange={(value) => onChange({ ...details, gardenSize: value as GardenSize })}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            {gardenSizes.map((size) => (
              <div key={size} className="flex items-center space-x-2">
                <RadioGroupItem value={size} id={`garden-size-${serviceType}-${size}`} />
                <Label htmlFor={`garden-size-${serviceType}-${size}`} className="cursor-pointer text-sm sm:text-base break-words">
                  {GARDEN_SIZE_LABELS[size]}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* Gewünschte Leistungen */}
        <div className="space-y-3">
          <Label className="text-base font-medium">Gewünschte Leistungen (Mehrfachauswahl möglich)</Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {availableServices.map((service) => (
              <div key={service} className="flex items-start space-x-2">
                <Checkbox
                  id={`garden-service-${serviceType}-${service}`}
                  checked={details.services.includes(service)}
                  onCheckedChange={() => handleServiceToggle(service)}
                  className="mt-1 flex-shrink-0"
                />
                <Label htmlFor={`garden-service-${serviceType}-${service}`} className="cursor-pointer text-sm sm:text-base break-words">
                  {GARDEN_SERVICE_LABELS[service]}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Häufigkeit */}
        <div className="space-y-3">
          <Label className="text-base font-medium">Häufigkeit</Label>
          <RadioGroup
            value={details.frequency}
            onValueChange={(value) => onChange({ ...details, frequency: value as Frequency })}
            className="flex flex-col sm:flex-row gap-3 sm:gap-6"
          >
            {frequencies.map((freq) => (
              <div key={freq} className="flex items-center space-x-2">
                <RadioGroupItem value={freq} id={`garden-freq-${serviceType}-${freq}`} />
                <Label htmlFor={`garden-freq-${serviceType}-${freq}`} className="cursor-pointer text-sm sm:text-base">
                  {FREQUENCY_LABELS[freq]}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      </CardContent>
    </Card>
  );
}
