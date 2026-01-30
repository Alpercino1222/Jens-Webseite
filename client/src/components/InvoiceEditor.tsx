import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { de } from "date-fns/locale";

interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface InvoiceData {
  id?: number;
  invoiceNumber: string;
  invoiceDate: Date;
  dueDate: Date;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerPostalCode: string;
  customerCity: string;
  lineItems: LineItem[];
  subtotal: number;
  tax: number;
  total: number;
  notes?: string;
  paymentTerms?: string;
  status: "draft" | "sent" | "paid" | "cancelled";
}

interface InvoiceEditorProps {
  requestId: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerPostalCode: string;
  customerCity: string;
  onSave?: (invoice: InvoiceData) => void;
}

export function InvoiceEditor({
  requestId,
  customerName,
  customerEmail,
  customerPhone,
  customerPostalCode,
  customerCity,
  onSave,
}: InvoiceEditorProps) {
  const [invoice, setInvoice] = useState<InvoiceData>({
    invoiceNumber: "",
    invoiceDate: new Date(),
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    customerName,
    customerEmail,
    customerPhone,
    customerPostalCode,
    customerCity,
    lineItems: [
      {
        description: "Dienstleistung",
        quantity: 1,
        unitPrice: 0,
        total: 0,
      },
    ],
    subtotal: 0,
    tax: 0,
    total: 0,
    status: "draft",
  });

  const [servicesLoaded, setServicesLoaded] = useState(false);

  const generateNumber = trpc.invoice.generateNumber.useQuery();
  const createInvoice = trpc.invoice.create.useMutation();
  const requestQuery = trpc.dashboard.getRequests.useQuery();
  const exportPDFQuery = trpc.invoiceExport.exportPDF.useQuery(
    { invoiceId: invoice.id || 0 },
    { enabled: false }
  );
  const exportWord = trpc.invoiceExport.exportWord.useMutation();

  // Generiere Rechnungsnummer beim Laden
  useEffect(() => {
    if (generateNumber.data?.invoiceNumber && !invoice.invoiceNumber) {
      setInvoice((prev) => ({
        ...prev,
        invoiceNumber: generateNumber.data.invoiceNumber,
      }));
    }
  }, [generateNumber.data]);

  // Auto-Befüllung der Services aus der Anfrage
  useEffect(() => {
    if (!servicesLoaded && requestQuery.data) {
      const request = requestQuery.data.find((r) => r.id === requestId);
      if (request && request.services) {
        try {
          const parsedServices = typeof request.services === "string"
            ? JSON.parse(request.services)
            : request.services;

          const serviceMap: Record<string, string> = {
            gebaeudereinigung: "Gebäudereinigung",
            gartenpflege: "Gartenpflege",
            gartenbau: "Gartenbau und Gartengestaltung",
            rollrasen: "Rollrasen verlegen",
            entruempelung: "Entrümpelung und Haushaltsauflösung",
          };

          const serviceLabels = parsedServices.map((service: string) =>
            serviceMap[service] || service
          );

          setInvoice((prev) => ({
            ...prev,
            lineItems: serviceLabels.map((service: string) => ({
              description: service,
              quantity: 1,
              unitPrice: 0,
              total: 0,
            })),
          }));

          setServicesLoaded(true);
        } catch (e) {
          // Services konnten nicht geparst werden
          setServicesLoaded(true);
        }
      } else {
        setServicesLoaded(true);
      }
    }
  }, [requestQuery.data, requestId, servicesLoaded]);

  // Berechne Summen
  useEffect(() => {
    const subtotal = invoice.lineItems.reduce((sum, item) => sum + item.total, 0);
    const tax = Math.round(subtotal * 0.19);
    const total = subtotal + tax;

    setInvoice((prev) => ({
      ...prev,
      subtotal,
      tax,
      total,
    }));
  }, [invoice.lineItems]);

  const updateLineItem = (index: number, field: keyof LineItem, value: any) => {
    const newItems = [...invoice.lineItems];
    newItems[index] = {
      ...newItems[index],
      [field]: value,
    };

    if (field === "quantity" || field === "unitPrice") {
      newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
    }

    setInvoice((prev) => ({
      ...prev,
      lineItems: newItems,
    }));
  };

  const addLineItem = () => {
    setInvoice((prev) => ({
      ...prev,
      lineItems: [
        ...prev.lineItems,
        {
          description: "",
          quantity: 1,
          unitPrice: 0,
          total: 0,
        },
      ],
    }));
  };

  const removeLineItem = (index: number) => {
    setInvoice((prev) => ({
      ...prev,
      lineItems: prev.lineItems.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    try {
      const result = await createInvoice.mutateAsync({
        requestId,
        lineItems: invoice.lineItems,
        dueDate: invoice.dueDate,
        notes: invoice.notes,
        paymentTerms: invoice.paymentTerms,
      });

      setInvoice((prev) => ({
        ...prev,
        id: result.invoiceId,
      }));

      if (onSave) {
        onSave(invoice);
      }
    } catch (error) {
      console.error("Fehler beim Speichern der Rechnung:", error);
    }
  };

  const handleExportPDF = async () => {
    try {
      if (!invoice.id) {
        console.error("Rechnung muss zuerst gespeichert werden");
        return;
      }

      const result = await exportPDFQuery.refetch();
      if (!result.data) return;

      // Konvertiere Base64 zu Blob
      const binaryString = atob(result.data.data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: result.data.mimeType });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = result.data.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Fehler beim PDF-Export:", error);
    }
  };

  const handleExportWord = async () => {
    try {
      if (!invoice.id) {
        console.error("Rechnung muss zuerst gespeichert werden");
        return;
      }

      const result = await exportWord.mutateAsync({
        invoiceId: invoice.id,
      });

      // Konvertiere Base64 zu Blob
      const binaryString = atob(result.data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: result.mimeType });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = result.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Fehler beim Word-Export:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Rechnung erstellen</h2>
        <div className="text-right">
          <p className="text-sm text-gray-500">Rechnungsnummer</p>
          <p className="text-lg font-mono">{invoice.invoiceNumber}</p>
        </div>
      </div>

      {/* Kundendaten */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Kundendaten</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <Input
              value={invoice.customerName}
              onChange={(e) =>
                setInvoice((prev) => ({
                  ...prev,
                  customerName: e.target.value,
                }))
              }
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">E-Mail</label>
            <Input
              type="email"
              value={invoice.customerEmail}
              onChange={(e) =>
                setInvoice((prev) => ({
                  ...prev,
                  customerEmail: e.target.value,
                }))
              }
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Telefon</label>
            <Input
              value={invoice.customerPhone || ""}
              onChange={(e) =>
                setInvoice((prev) => ({
                  ...prev,
                  customerPhone: e.target.value,
                }))
              }
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">PLZ</label>
            <Input
              value={invoice.customerPostalCode}
              onChange={(e) =>
                setInvoice((prev) => ({
                  ...prev,
                  customerPostalCode: e.target.value,
                }))
              }
            />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Stadt</label>
            <Input
              value={invoice.customerCity}
              onChange={(e) =>
                setInvoice((prev) => ({
                  ...prev,
                  customerCity: e.target.value,
                }))
              }
            />
          </div>
        </div>
      </Card>

      {/* Rechnungspositionen */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Rechnungspositionen</h3>
        <div className="space-y-4">
          {invoice.lineItems.map((item, index) => (
            <div key={index} className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-5">
                <label className="block text-sm font-medium mb-1">
                  Beschreibung
                </label>
                <Input
                  value={item.description}
                  onChange={(e) =>
                    updateLineItem(index, "description", e.target.value)
                  }
                  placeholder="z.B. Gebäudereinigung"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">Menge</label>
                <Input
                  type="number"
                  value={item.quantity}
                  onChange={(e) =>
                    updateLineItem(index, "quantity", parseFloat(e.target.value))
                  }
                  min="0"
                  step="0.5"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">
                  Preis (€)
                </label>
                <Input
                  type="number"
                  value={item.unitPrice / 100}
                  onChange={(e) =>
                    updateLineItem(
                      index,
                      "unitPrice",
                      Math.round(parseFloat(e.target.value) * 100)
                    )
                  }
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">
                  Gesamt (€)
                </label>
                <div className="p-2 bg-gray-100 rounded">
                  {(item.total / 100).toFixed(2)}
                </div>
              </div>
              <div className="col-span-1">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => removeLineItem(index)}
                >
                  Löschen
                </Button>
              </div>
            </div>
          ))}
        </div>
        <Button onClick={addLineItem} className="mt-4" variant="outline">
          Position hinzufügen
        </Button>
      </Card>

      {/* Summen */}
      <Card className="p-6">
        <div className="space-y-2 text-right">
          <div className="flex justify-between">
            <span>Zwischensumme:</span>
            <span>€ {(invoice.subtotal / 100).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>MwSt. (19%):</span>
            <span>€ {(invoice.tax / 100).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold border-t pt-2">
            <span>Gesamtbetrag:</span>
            <span>€ {(invoice.total / 100).toFixed(2)}</span>
          </div>
        </div>
      </Card>

      {/* Notizen */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Notizen</h3>
        <Textarea
          value={invoice.notes || ""}
          onChange={(e) =>
            setInvoice((prev) => ({
              ...prev,
              notes: e.target.value,
            }))
          }
          placeholder="Interne Notizen zur Rechnung..."
          rows={4}
        />
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button onClick={handleSave} className="flex-1">
          Speichern
        </Button>
        {invoice.id && (
          <>
            <Button 
              onClick={handleExportPDF} 
              variant="outline"
              disabled={exportPDFQuery.isLoading}
            >
              {exportPDFQuery.isLoading ? "Wird generiert..." : "PDF herunterladen"}
            </Button>
            <Button 
              onClick={handleExportWord} 
              variant="outline"
              disabled={exportWord.isPending}
            >
              {exportWord.isPending ? "Wird generiert..." : "Word herunterladen"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
