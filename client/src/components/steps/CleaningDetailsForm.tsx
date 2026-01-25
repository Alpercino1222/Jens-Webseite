import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import {
  CleaningDetails,
  ObjectType,
  CleaningType,
  Frequency,
  OBJECT_TYPE_LABELS,
  CLEANING_TYPE_LABELS,
  FREQUENCY_LABELS,
} from '../../../../shared/quoteTypes';
import { Building2 } from 'lucide-react';

interface CleaningDetailsFormProps {
  details: CleaningDetails;
  onChange: (details: CleaningDetails) => void;
}

export function CleaningDetailsForm({ details, onChange }: CleaningDetailsFormProps) {
  const objectTypes: ObjectType[] = ['privat', 'gewerbe', 'hausverwaltung', 'oeffentlich'];
  const cleaningTypes: CleaningType[] = ['unterhaltsreinigung', 'treppenhaus', 'buero', 'glas', 'sonderreinigung'];
  const frequencies: Frequency[] = ['einmalig', 'regelmaessig'];

  const handleCleaningTypeToggle = (type: CleaningType) => {
    const newTypes = details.cleaningTypes.includes(type)
      ? details.cleaningTypes.filter(t => t !== type)
      : [...details.cleaningTypes, type];
    onChange({ ...details, cleaningTypes: newTypes });
  };

  return (
    <Card className="border-l-4 border-l-secondary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-secondary">
          <Building2 className="w-5 h-5" />
          Gebäudereinigung - Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Art des Objekts */}
        <div className="space-y-3">
          <Label className="text-base font-medium">Art des Objekts</Label>
          <RadioGroup
            value={details.objectType}
            onValueChange={(value) => onChange({ ...details, objectType: value as ObjectType })}
            className="grid grid-cols-2 gap-3"
          >
            {objectTypes.map((type) => (
              <div key={type} className="flex items-center space-x-2">
                <RadioGroupItem value={type} id={`cleaning-object-${type}`} />
                <Label htmlFor={`cleaning-object-${type}`} className="cursor-pointer">
                  {OBJECT_TYPE_LABELS[type]}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* Art der Reinigung */}
        <div className="space-y-3">
          <Label className="text-base font-medium">Art der Reinigung (Mehrfachauswahl möglich)</Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {cleaningTypes.map((type) => (
              <div key={type} className="flex items-center space-x-2">
                <Checkbox
                  id={`cleaning-type-${type}`}
                  checked={details.cleaningTypes.includes(type)}
                  onCheckedChange={() => handleCleaningTypeToggle(type)}
                />
                <Label htmlFor={`cleaning-type-${type}`} className="cursor-pointer">
                  {CLEANING_TYPE_LABELS[type]}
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
            className="flex gap-6"
          >
            {frequencies.map((freq) => (
              <div key={freq} className="flex items-center space-x-2">
                <RadioGroupItem value={freq} id={`cleaning-freq-${freq}`} />
                <Label htmlFor={`cleaning-freq-${freq}`} className="cursor-pointer">
                  {FREQUENCY_LABELS[freq]}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* Größe/Anzahl */}
        <div className="space-y-3">
          <Label htmlFor="cleaning-size" className="text-base font-medium">
            Ungefähre Größe oder Anzahl der Einheiten
          </Label>
          <Textarea
            id="cleaning-size"
            placeholder="z.B. 150 m² Bürofläche, 3 Etagen Treppenhaus, 10 Fenster..."
            value={details.sizeDescription}
            onChange={(e) => onChange({ ...details, sizeDescription: e.target.value })}
            className="min-h-[80px]"
          />
        </div>
      </CardContent>
    </Card>
  );
}
