import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const SERVICES = [
  { id: "gebaeudereinigung", label: "Gebäudereinigung" },
  { id: "gartenpflege", label: "Gartenpflege" },
  { id: "gartenbau", label: "Gartenbau und Gartengestaltung" },
  { id: "rollrasen", label: "Rollrasen verlegen" },
  { id: "entruempelung", label: "Entrümpelung und Haushaltsauflösung" },
];

interface ManualQuoteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function ManualQuoteModal({ open, onOpenChange, onSuccess }: ManualQuoteModalProps) {
  const [formData, setFormData] = useState({
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    postalCode: "",
    city: "",
    services: [] as string[],
    timeFrame: "flexibel",
    additionalNotes: "",
  });

  const createManualRequest = trpc.manualQuote.createManualRequest.useMutation();

  const handleServiceToggle = (serviceId: string) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.includes(serviceId)
        ? prev.services.filter((s) => s !== serviceId)
        : [...prev.services, serviceId],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.contactName || !formData.contactEmail || !formData.postalCode || !formData.city) {
      toast.error("Bitte füllen Sie alle erforderlichen Felder aus");
      return;
    }

    if (formData.services.length === 0) {
      toast.error("Bitte wählen Sie mindestens eine Dienstleistung");
      return;
    }

    try {
      await createManualRequest.mutateAsync({
        contactName: formData.contactName,
        contactEmail: formData.contactEmail,
        contactPhone: formData.contactPhone || undefined,
        postalCode: formData.postalCode,
        city: formData.city,
        services: formData.services,
        timeFrame: formData.timeFrame,
        additionalNotes: formData.additionalNotes || undefined,
      });

      toast.success("Anfrage erfolgreich erstellt");
      setFormData({
        contactName: "",
        contactEmail: "",
        contactPhone: "",
        postalCode: "",
        city: "",
        services: [],
        timeFrame: "flexibel",
        additionalNotes: "",
      });
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error("Fehler beim Erstellen der Anfrage");
      console.error(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Neue Anfrage manuell hinzufügen</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Kontaktdaten */}
          <div className="space-y-4">
            <h3 className="font-semibold">Kontaktdaten</h3>

            <div>
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.contactName}
                onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                placeholder="Kundenname"
                required
              />
            </div>

            <div>
              <Label htmlFor="email">E-Mail *</Label>
              <Input
                id="email"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                placeholder="kunde@example.com"
                required
              />
            </div>

            <div>
              <Label htmlFor="phone">Telefon</Label>
              <Input
                id="phone"
                value={formData.contactPhone}
                onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                placeholder="+49 123 456789"
              />
            </div>
          </div>

          {/* Standort */}
          <div className="space-y-4">
            <h3 className="font-semibold">Standort</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="postalCode">PLZ *</Label>
                <Input
                  id="postalCode"
                  value={formData.postalCode}
                  onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                  placeholder="12345"
                  maxLength={5}
                  required
                />
              </div>

              <div>
                <Label htmlFor="city">Stadt *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Berlin"
                  required
                />
              </div>
            </div>
          </div>

          {/* Dienstleistungen */}
          <div className="space-y-4">
            <h3 className="font-semibold">Dienstleistungen *</h3>

            <div className="space-y-2">
              {SERVICES.map((service) => (
                <div key={service.id} className="flex items-center gap-2">
                  <Checkbox
                    id={service.id}
                    checked={formData.services.includes(service.id)}
                    onCheckedChange={() => handleServiceToggle(service.id)}
                  />
                  <Label htmlFor={service.id} className="cursor-pointer">
                    {service.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Zeitrahmen */}
          <div className="space-y-4">
            <h3 className="font-semibold">Zeitrahmen</h3>

            <select
              value={formData.timeFrame}
              onChange={(e) => setFormData({ ...formData, timeFrame: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="flexibel">Flexibel</option>
              <option value="sofort">Sofort</option>
              <option value="1_2_wochen">1-2 Wochen</option>
              <option value="1_monat">1 Monat</option>
            </select>
          </div>

          {/* Notizen */}
          <div className="space-y-4">
            <h3 className="font-semibold">Zusätzliche Notizen</h3>

            <Textarea
              value={formData.additionalNotes}
              onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
              placeholder="z.B. Vereinbarung über WhatsApp, spezielle Anforderungen, etc."
              rows={4}
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createManualRequest.isPending}
            >
              Abbrechen
            </Button>
            <Button
              type="submit"
              disabled={createManualRequest.isPending}
            >
              {createManualRequest.isPending ? "Wird erstellt..." : "Anfrage erstellen"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
