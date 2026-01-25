import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  LocationData,
  TimeFrame,
  TIME_FRAME_LABELS,
} from '../../../../shared/quoteTypes';
import { MapPin, Info } from 'lucide-react';

interface LocationFormProps {
  location: LocationData;
  onChange: (location: LocationData) => void;
  errors?: {
    postalCode?: string;
    city?: string;
  };
}

export function LocationForm({ location, onChange, errors }: LocationFormProps) {
  const timeFrames: TimeFrame[] = ['sofort', '1_2_wochen', '1_monat', 'flexibel'];

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Wo sollen wir tätig werden?
        </h2>
        <p className="text-muted-foreground">
          Unser Einsatzgebiet umfasst Sulzbach und einen Umkreis von ca. 25 km.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            Einsatzort
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert className="bg-accent/50 border-primary/20">
            <Info className="h-4 w-4 text-primary" />
            <AlertDescription>
              J.Company Garten und Gebäudeservice hat seinen Sitz in <strong>Sulzbach</strong> und ist 
              im Umkreis von ca. <strong>25 km</strong> tätig.
            </AlertDescription>
          </Alert>

          <div className="grid gap-4 md:grid-cols-2">
            {/* Postleitzahl */}
            <div className="space-y-2">
              <Label htmlFor="postalCode" className="text-base font-medium">
                Postleitzahl <span className="text-destructive">*</span>
              </Label>
              <Input
                id="postalCode"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={5}
                placeholder="z.B. 65843"
                value={location.postalCode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 5);
                  onChange({ ...location, postalCode: value });
                }}
                className={errors?.postalCode ? 'border-destructive' : ''}
              />
              {errors?.postalCode && (
                <p className="text-sm text-destructive">{errors.postalCode}</p>
              )}
            </div>

            {/* Ort */}
            <div className="space-y-2">
              <Label htmlFor="city" className="text-base font-medium">
                Ort <span className="text-destructive">*</span>
              </Label>
              <Input
                id="city"
                type="text"
                placeholder="z.B. Sulzbach (Taunus)"
                value={location.city}
                onChange={(e) => onChange({ ...location, city: e.target.value })}
                className={errors?.city ? 'border-destructive' : ''}
              />
              {errors?.city && (
                <p className="text-sm text-destructive">{errors.city}</p>
              )}
            </div>
          </div>

          {/* Zeitrahmen */}
          <div className="space-y-3 pt-4 border-t">
            <Label className="text-base font-medium">
              Gewünschter Ausführungszeitraum
            </Label>
            <RadioGroup
              value={location.timeFrame}
              onValueChange={(value) => onChange({ ...location, timeFrame: value as TimeFrame })}
              className="grid grid-cols-2 gap-3"
            >
              {timeFrames.map((frame) => (
                <div key={frame} className="flex items-center space-x-2">
                  <RadioGroupItem value={frame} id={`timeframe-${frame}`} />
                  <Label htmlFor={`timeframe-${frame}`} className="cursor-pointer">
                    {TIME_FRAME_LABELS[frame]}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
