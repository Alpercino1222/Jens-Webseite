import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, ArrowLeft, Phone, Mail } from 'lucide-react';

interface SuccessMessageProps {
  onReset: () => void;
}

export function SuccessMessage({ onReset }: SuccessMessageProps) {
  return (
    <div className="max-w-2xl mx-auto text-center space-y-8">
      {/* Erfolgs-Icon */}
      <div className="flex justify-center">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
            <CheckCircle2 className="w-12 h-12 text-primary" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-primary-foreground" />
          </div>
        </div>
      </div>

      {/* Dankesnachricht */}
      <div className="space-y-4">
        <h1 className="text-3xl font-bold text-foreground">
          Vielen Dank für Ihre Anfrage!
        </h1>
        <p className="text-lg text-muted-foreground">
          Ihre Angaben wurden erfolgreich an Herr Jezussek,<br />Inhaber von 
          <strong className="text-foreground">J.Company Garten und Gebäudeservice</strong> übermittelt.
        </p>
      </div>

      {/* Info-Card */}
      <Card className="bg-accent/30 border-primary/20">
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-semibold text-lg">Was passiert als Nächstes?</h3>
          <div className="text-left space-y-3 text-muted-foreground">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">1</span>
              </div>
              <p>Wir prüfen Ihre Anfrage sorgfältig und bewerten den Umfang der gewünschten Leistungen.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">2</span>
              </div>
              <p>Sie erhalten in Kürze ein <strong className="text-foreground">persönliches und unverbindliches Angebot</strong> per E-Mail.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">3</span>
              </div>
              <p>Bei Rückfragen melden wir uns telefonisch oder per E-Mail bei Ihnen.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Kontaktinformationen */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="font-semibold mb-4">Sie haben Fragen?</h3>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Phone className="w-4 h-4 text-primary" />
              <span>Rufen Sie uns an</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Mail className="w-4 h-4 text-primary" />
              <span>Schreiben Sie uns</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Zurück-Button */}
      <Button
        variant="outline"
        onClick={onReset}
        className="gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        Neue Anfrage stellen
      </Button>

      {/* Vertrauens-Hinweis */}
      <p className="text-sm text-muted-foreground">
        J.Company Garten und Gebäudeservice – Ihr regionaler Partner in Sulzbach und Umgebung
      </p>
    </div>
  );
}
