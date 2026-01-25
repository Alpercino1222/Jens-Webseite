import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { ServiceType, SERVICE_LABELS } from '../../../../shared/quoteTypes';
import { Building2, TreeDeciduous, Shovel, Leaf, Trash2 } from 'lucide-react';

interface ServiceSelectionProps {
  selectedServices: ServiceType[];
  onServiceChange: (services: ServiceType[]) => void;
}

const SERVICE_ICONS: Record<ServiceType, React.ReactNode> = {
  gebaeudereinigung: <Building2 className="w-8 h-8" />,
  gartenpflege: <TreeDeciduous className="w-8 h-8" />,
  gartenbau: <Shovel className="w-8 h-8" />,
  rollrasen: <Leaf className="w-8 h-8" />,
  entruempelung: <Trash2 className="w-8 h-8" />,
};

const SERVICE_DESCRIPTIONS: Record<ServiceType, string> = {
  gebaeudereinigung: 'Professionelle Reinigung für Privat, Gewerbe und öffentliche Einrichtungen',
  gartenpflege: 'Regelmäßige Pflege und Instandhaltung Ihres Gartens',
  gartenbau: 'Neuanlage, Umgestaltung und kreative Gartengestaltung',
  rollrasen: 'Schnell zum perfekten Rasen mit professioneller Verlegung',
  entruempelung: 'Entrümpelung und Haushaltsauflösung schnell und zuverlässig',
};

export function ServiceSelection({ selectedServices, onServiceChange }: ServiceSelectionProps) {
  const handleServiceToggle = (service: ServiceType) => {
    if (selectedServices.includes(service)) {
      onServiceChange(selectedServices.filter(s => s !== service));
    } else {
      onServiceChange([...selectedServices, service]);
    }
  };

  const services: ServiceType[] = [
    'gebaeudereinigung',
    'gartenpflege',
    'gartenbau',
    'rollrasen',
    'entruempelung',
  ];

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Welche Dienstleistungen benötigen Sie?
        </h2>
        <p className="text-muted-foreground">
          Wählen Sie eine oder mehrere Leistungen aus. Wir erstellen Ihnen gerne ein individuelles Angebot.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => {
          const isSelected = selectedServices.includes(service);
          return (
            <Card
              key={service}
              className={cn(
                'cursor-pointer transition-all duration-200 hover:shadow-md',
                isSelected && 'ring-2 ring-primary bg-accent/50'
              )}
              onClick={() => handleServiceToggle(service)}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Checkbox
                    id={service}
                    checked={isSelected}
                    onCheckedChange={() => handleServiceToggle(service)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className={cn(
                      'mb-3 p-3 rounded-lg inline-block',
                      isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                    )}>
                      {SERVICE_ICONS[service]}
                    </div>
                    <Label
                      htmlFor={service}
                      className="text-lg font-medium cursor-pointer block mb-1"
                    >
                      {SERVICE_LABELS[service]}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      {SERVICE_DESCRIPTIONS[service]}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {selectedServices.length === 0 && (
        <p className="text-center text-muted-foreground text-sm mt-4">
          Bitte wählen Sie mindestens eine Dienstleistung aus, um fortzufahren.
        </p>
      )}
    </div>
  );
}
