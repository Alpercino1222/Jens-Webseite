import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { ContactData } from '../../../../shared/quoteTypes';
import { User, Mail, Phone, MessageSquare, Shield } from 'lucide-react';

interface ContactFormProps {
  contact: ContactData;
  onChange: (contact: ContactData) => void;
  errors?: {
    name?: string;
    email?: string;
    phone?: string;
    privacy?: string;
  };
}

export function ContactForm({ contact, onChange, errors }: ContactFormProps) {
  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Ihre Kontaktdaten
        </h2>
        <p className="text-muted-foreground">
          Damit wir Ihnen ein persönliches Angebot zusenden können, benötigen wir Ihre Kontaktdaten.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Kontaktinformationen
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-base font-medium flex items-center gap-2">
              <User className="w-4 h-4 text-muted-foreground" />
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="Ihr vollständiger Name"
              value={contact.name}
              onChange={(e) => onChange({ ...contact, name: e.target.value })}
              className={errors?.name ? 'border-destructive' : ''}
            />
            {errors?.name && (
              <p className="text-sm text-destructive">{errors.name}</p>
            )}
          </div>

          {/* E-Mail */}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-base font-medium flex items-center gap-2">
              <Mail className="w-4 h-4 text-muted-foreground" />
              E-Mail-Adresse <span className="text-destructive">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="ihre.email@beispiel.de"
              value={contact.email}
              onChange={(e) => onChange({ ...contact, email: e.target.value })}
              className={errors?.email ? 'border-destructive' : ''}
            />
            {errors?.email && (
              <p className="text-sm text-destructive">{errors.email}</p>
            )}
          </div>

          {/* Telefon */}
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-base font-medium flex items-center gap-2">
              <Phone className="w-4 h-4 text-muted-foreground" />
              Telefonnummer <span className="text-muted-foreground text-sm">(optional)</span>
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="z.B. 0171 1234567"
              value={contact.phone}
              onChange={(e) => onChange({ ...contact, phone: e.target.value })}
              className={errors?.phone ? 'border-destructive' : ''}
            />
            {errors?.phone && (
              <p className="text-sm text-destructive">{errors.phone}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Für Rückfragen zu Ihrer Anfrage
            </p>
          </div>

          {/* Zusätzliche Hinweise */}
          <div className="space-y-2 pt-4 border-t">
            <Label htmlFor="notes" className="text-base font-medium flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-muted-foreground" />
              Zusätzliche Hinweise <span className="text-muted-foreground text-sm">(optional)</span>
            </Label>
            <Textarea
              id="notes"
              placeholder="Haben Sie besondere Wünsche oder Anmerkungen? Teilen Sie uns gerne weitere Details mit..."
              value={contact.additionalNotes}
              onChange={(e) => onChange({ ...contact, additionalNotes: e.target.value })}
              className="min-h-[120px]"
            />
          </div>

          {/* Datenschutz-Checkbox */}
          <div className="pt-4 border-t">
            <div className="flex items-start gap-3">
              <Checkbox
                id="privacy"
                checked={contact.privacyAccepted}
                onCheckedChange={(checked) => 
                  onChange({ ...contact, privacyAccepted: checked === true })
                }
                className={errors?.privacy ? 'border-destructive' : ''}
              />
              <div className="space-y-1">
                <Label 
                  htmlFor="privacy" 
                  className="text-sm font-normal leading-relaxed cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-medium mb-1">
                    <Shield className="w-4 h-4 text-primary" />
                    Datenschutzerklärung <span className="text-destructive">*</span>
                  </span>
                  Ich habe die Datenschutzhinweise zur Kenntnis genommen und bin damit einverstanden, 
                  dass meine Daten zur Bearbeitung meiner Anfrage und zur Kontaktaufnahme verwendet werden. 
                  Meine Daten werden nicht an Dritte weitergegeben.
                </Label>
                {errors?.privacy && (
                  <p className="text-sm text-destructive">{errors.privacy}</p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground text-center">
        <span className="text-destructive">*</span> Pflichtfelder
      </p>
    </div>
  );
}
