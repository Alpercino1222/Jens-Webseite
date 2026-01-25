import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import {
  ClearanceDetails,
  ClearanceObjectType,
  ClearanceSize,
  Accessibility,
  CLEARANCE_OBJECT_TYPE_LABELS,
  CLEARANCE_SIZE_LABELS,
  ACCESSIBILITY_LABELS,
} from '../../../../shared/quoteTypes';
import { Trash2 } from 'lucide-react';

interface ClearanceDetailsFormProps {
  details: ClearanceDetails;
  onChange: (details: ClearanceDetails) => void;
}

export function ClearanceDetailsForm({ details, onChange }: ClearanceDetailsFormProps) {
  const objectTypes: ClearanceObjectType[] = ['wohnung', 'haus', 'keller', 'garage', 'gewerbe'];
  const sizes: ClearanceSize[] = ['1_raum', '2_3_raeume', '4_5_raeume', 'mehr_als_5'];
  const accessibilities: Accessibility[] = ['gut', 'eingeschraenkt', 'schwierig'];

  return (
    <Card className="border-l-4 border-l-destructive">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-destructive">
          <Trash2 className="w-5 h-5" />
          Entrümpelung - Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Art des Objekts */}
        <div className="space-y-3">
          <Label className="text-base font-medium">Art des Objekts</Label>
          <RadioGroup
            value={details.objectType}
            onValueChange={(value) => onChange({ ...details, objectType: value as ClearanceObjectType })}
            className="grid grid-cols-2 md:grid-cols-3 gap-3"
          >
            {objectTypes.map((type) => (
              <div key={type} className="flex items-center space-x-2">
                <RadioGroupItem value={type} id={`clearance-object-${type}`} />
                <Label htmlFor={`clearance-object-${type}`} className="cursor-pointer">
                  {CLEARANCE_OBJECT_TYPE_LABELS[type]}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* Größe / Anzahl der Räume */}
        <div className="space-y-3">
          <Label className="text-base font-medium">Größe / Anzahl der Räume</Label>
          <RadioGroup
            value={details.size}
            onValueChange={(value) => onChange({ ...details, size: value as ClearanceSize })}
            className="grid grid-cols-2 gap-3"
          >
            {sizes.map((size) => (
              <div key={size} className="flex items-center space-x-2">
                <RadioGroupItem value={size} id={`clearance-size-${size}`} />
                <Label htmlFor={`clearance-size-${size}`} className="cursor-pointer">
                  {CLEARANCE_SIZE_LABELS[size]}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* Zugänglichkeit */}
        <div className="space-y-3">
          <Label className="text-base font-medium">Zugänglichkeit</Label>
          <RadioGroup
            value={details.accessibility}
            onValueChange={(value) => onChange({ ...details, accessibility: value as Accessibility })}
            className="space-y-2"
          >
            {accessibilities.map((acc) => (
              <div key={acc} className="flex items-center space-x-2">
                <RadioGroupItem value={acc} id={`clearance-acc-${acc}`} />
                <Label htmlFor={`clearance-acc-${acc}`} className="cursor-pointer">
                  {ACCESSIBILITY_LABELS[acc]}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* Gewünschter Zeitraum */}
        <div className="space-y-3">
          <Label htmlFor="clearance-timeframe" className="text-base font-medium">
            Gewünschter Zeitraum für die Entrümpelung
          </Label>
          <Textarea
            id="clearance-timeframe"
            placeholder="z.B. Möglichst schnell, ab nächster Woche, bis Ende des Monats..."
            value={details.preferredTimeFrame}
            onChange={(e) => onChange({ ...details, preferredTimeFrame: e.target.value })}
            className="min-h-[80px]"
          />
        </div>
      </CardContent>
    </Card>
  );
}
