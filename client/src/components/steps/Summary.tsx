import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  QuoteRequestData,
  SERVICE_LABELS,
  OBJECT_TYPE_LABELS,
  CLEANING_TYPE_LABELS,
  FREQUENCY_LABELS,
  GARDEN_OBJECT_TYPE_LABELS,
  GARDEN_SIZE_LABELS,
  GARDEN_SERVICE_LABELS,
  CLEARANCE_OBJECT_TYPE_LABELS,
  CLEARANCE_SIZE_LABELS,
  ACCESSIBILITY_LABELS,
  TIME_FRAME_LABELS,
} from '../../../../shared/quoteTypes';
import { 
  ClipboardList, 
  MapPin, 
  User, 
  Building2, 
  TreeDeciduous, 
  Trash2,
  CheckCircle2
} from 'lucide-react';

interface SummaryProps {
  data: QuoteRequestData;
}

export function Summary({ data }: SummaryProps) {
  const hasGardenServices = data.services.some(s => 
    ['gartenpflege', 'gartenbau', 'rollrasen'].includes(s)
  );

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
          <ClipboardList className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Zusammenfassung Ihrer Anfrage
        </h2>
        <p className="text-muted-foreground">
          Bitte überprüfen Sie Ihre Angaben, bevor Sie die Anfrage absenden.
        </p>
      </div>

      {/* Gewählte Dienstleistungen */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-primary" />
            Gewählte Dienstleistungen
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {data.services.map((service) => (
              <span
                key={service}
                className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium"
              >
                {SERVICE_LABELS[service]}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Gebäudereinigung Details */}
      {data.services.includes('gebaeudereinigung') && data.cleaningDetails && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Building2 className="w-5 h-5 text-secondary" />
              Gebäudereinigung
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              {data.cleaningDetails.objectType && (
                <div>
                  <span className="text-muted-foreground">Objektart:</span>
                  <p className="font-medium">{OBJECT_TYPE_LABELS[data.cleaningDetails.objectType]}</p>
                </div>
              )}
              {data.cleaningDetails.frequency && (
                <div>
                  <span className="text-muted-foreground">Häufigkeit:</span>
                  <p className="font-medium">{FREQUENCY_LABELS[data.cleaningDetails.frequency]}</p>
                </div>
              )}
            </div>
            {data.cleaningDetails.cleaningTypes.length > 0 && (
              <div>
                <span className="text-muted-foreground text-sm">Reinigungsarten:</span>
                <p className="font-medium">
                  {data.cleaningDetails.cleaningTypes.map(t => CLEANING_TYPE_LABELS[t]).join(', ')}
                </p>
              </div>
            )}
            {data.cleaningDetails.sizeDescription && (
              <div>
                <span className="text-muted-foreground text-sm">Größe/Umfang:</span>
                <p className="font-medium">{data.cleaningDetails.sizeDescription}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Garten Details */}
      {hasGardenServices && data.gardenDetails && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <TreeDeciduous className="w-5 h-5 text-primary" />
              Gartenarbeiten
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              {data.gardenDetails.objectType && (
                <div>
                  <span className="text-muted-foreground">Objektart:</span>
                  <p className="font-medium">{GARDEN_OBJECT_TYPE_LABELS[data.gardenDetails.objectType]}</p>
                </div>
              )}
              {data.gardenDetails.gardenSize && (
                <div>
                  <span className="text-muted-foreground">Gartengröße:</span>
                  <p className="font-medium">{GARDEN_SIZE_LABELS[data.gardenDetails.gardenSize]}</p>
                </div>
              )}
              {data.gardenDetails.frequency && (
                <div>
                  <span className="text-muted-foreground">Häufigkeit:</span>
                  <p className="font-medium">{FREQUENCY_LABELS[data.gardenDetails.frequency]}</p>
                </div>
              )}
            </div>
            {data.gardenDetails.services.length > 0 && (
              <div>
                <span className="text-muted-foreground text-sm">Gewünschte Leistungen:</span>
                <p className="font-medium">
                  {data.gardenDetails.services.map(s => GARDEN_SERVICE_LABELS[s]).join(', ')}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Entrümpelung Details */}
      {data.services.includes('entruempelung') && data.clearanceDetails && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-destructive" />
              Entrümpelung
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              {data.clearanceDetails.objectType && (
                <div>
                  <span className="text-muted-foreground">Objektart:</span>
                  <p className="font-medium">{CLEARANCE_OBJECT_TYPE_LABELS[data.clearanceDetails.objectType]}</p>
                </div>
              )}
              {data.clearanceDetails.size && (
                <div>
                  <span className="text-muted-foreground">Größe:</span>
                  <p className="font-medium">{CLEARANCE_SIZE_LABELS[data.clearanceDetails.size]}</p>
                </div>
              )}
              {data.clearanceDetails.accessibility && (
                <div className="col-span-2">
                  <span className="text-muted-foreground">Zugänglichkeit:</span>
                  <p className="font-medium">{ACCESSIBILITY_LABELS[data.clearanceDetails.accessibility]}</p>
                </div>
              )}
            </div>
            {data.clearanceDetails.preferredTimeFrame && (
              <div>
                <span className="text-muted-foreground text-sm">Gewünschter Zeitraum:</span>
                <p className="font-medium">{data.clearanceDetails.preferredTimeFrame}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Separator />

      {/* Einsatzort */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            Einsatzort
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Postleitzahl:</span>
              <p className="font-medium">{data.location.postalCode}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Ort:</span>
              <p className="font-medium">{data.location.city}</p>
            </div>
            {data.location.timeFrame && (
              <div className="col-span-2">
                <span className="text-muted-foreground">Gewünschter Zeitrahmen:</span>
                <p className="font-medium">{TIME_FRAME_LABELS[data.location.timeFrame]}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Kontaktdaten */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Kontaktdaten
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Name:</span>
              <p className="font-medium">{data.contact.name}</p>
            </div>
            <div>
              <span className="text-muted-foreground">E-Mail:</span>
              <p className="font-medium">{data.contact.email}</p>
            </div>
            {data.contact.phone && (
              <div>
                <span className="text-muted-foreground">Telefon:</span>
                <p className="font-medium">{data.contact.phone}</p>
              </div>
            )}
          </div>
          {data.contact.additionalNotes && (
            <div className="mt-4 pt-4 border-t">
              <span className="text-muted-foreground text-sm">Zusätzliche Hinweise:</span>
              <p className="font-medium mt-1">{data.contact.additionalNotes}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
