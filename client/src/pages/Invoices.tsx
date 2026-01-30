import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { Plus, Search, Download, Mail } from "lucide-react";
import { InvoiceEditor } from "@/components/InvoiceEditor";
import { toast } from "sonner";

export function InvoicesPage() {
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showInvoiceEditor, setShowInvoiceEditor] = useState(false);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<number | null>(null);
  const [sendingInvoiceId, setSendingInvoiceId] = useState<number | null>(null);

  // Hole alle Anfragen
  const requestsQuery = trpc.dashboard.getRequests.useQuery();
  const requests = requestsQuery.data || [];

  // Hole Rechnungen für ausgewählte Anfrage
  const invoicesQuery = trpc.invoice.getByRequestId.useQuery(
    { requestId: selectedRequestId || 0 },
    { enabled: !!selectedRequestId }
  );
  const invoices = invoicesQuery.data || [];

  // Filtere Anfragen nach Suchbegriff
  const filteredRequests = requests.filter((req) =>
    req.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    req.contactEmail.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedRequest = requests.find(r => r.id === selectedRequestId);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: "bg-gray-100 text-gray-800",
      sent: "bg-blue-100 text-blue-800",
      paid: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      draft: "Entwurf",
      sent: "Versendet",
      paid: "Bezahlt",
      cancelled: "Storniert",
    };
    return labels[status] || status;
  };

  const handleSendEmail = async (invoiceId: number) => {
    try {
      setSendingInvoiceId(invoiceId);
      
      const response = await fetch("/api/invoice/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error("API Error:", errorData);
        toast.error("E-Mail konnte nicht versendet werden");
        return;
      }

      const data = await response.json();
      toast.success(`Rechnung an ${data.email} versendet`);
      
      // Aktualisiere die Rechnungsliste
      invoicesQuery.refetch();
    } catch (error) {
      console.error("Fehler beim E-Mail-Versand:", error);
      toast.error("Fehler beim Versand");
    } finally {
      setSendingInvoiceId(null);
    }
  };

  const handleDownloadPDF = async (invoiceId: number, openInBrowser: boolean = false) => {
    try {
      setDownloadingInvoiceId(invoiceId);
      
      const response = await fetch("/api/invoice/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error("API Error:", errorData);
        toast.error("PDF konnte nicht generiert werden");
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      if (openInBrowser) {
        // Öffne PDF im Browser
        window.open(url, '_blank');
        toast.success("PDF wird im Browser geöffnet");
      } else {
        // Download PDF
        const link = document.createElement("a");
        link.href = url;
        link.download = `Rechnung_${invoiceId}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("PDF erfolgreich heruntergeladen");
      }
      
      // URL nach kurzer Verzögerung freigeben
      setTimeout(() => URL.revokeObjectURL(url), 100);
    } catch (error) {
      console.error("Fehler beim PDF-Download:", error);
      toast.error("Fehler beim Download");
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Rechnungen</h1>
          <Button onClick={() => setShowInvoiceEditor(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Neue Rechnung
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Anfragen Liste */}
          <Card className="lg:col-span-1 p-6">
            <h2 className="text-lg font-semibold mb-4">Anfragen</h2>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Suchen..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {filteredRequests.map((req) => (
                <button
                  key={req.id}
                  onClick={() => setSelectedRequestId(req.id)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    selectedRequestId === req.id
                      ? "bg-green-100 border border-green-300"
                      : "hover:bg-gray-100"
                  }`}
                >
                  <div className="font-medium text-sm">{req.contactName}</div>
                  <div className="text-xs text-gray-600">{req.contactEmail}</div>
                  <div className="text-xs text-gray-500 mt-1">{format(new Date(req.createdAt), "dd.MM.yyyy", { locale: de })}</div>
                </button>
              ))}
            </div>
          </Card>

          {/* Rechnungen für ausgewählte Anfrage */}
          <Card className="lg:col-span-2 p-6">
            <h2 className="text-lg font-semibold mb-4">Rechnungen für diese Anfrage</h2>
            {!selectedRequestId ? (
              <p className="text-gray-500">Wähle eine Anfrage aus, um Rechnungen zu verwalten</p>
            ) : invoices.length === 0 ? (
              <p className="text-gray-500">Noch keine Rechnungen erstellt</p>
            ) : (
              <div className="space-y-4">
                {invoices.map((invoice) => (
                  <div key={invoice.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h3 className="font-semibold">{invoice.invoiceNumber}</h3>
                        <p className="text-sm text-gray-600">{format(new Date(invoice.invoiceDate), "dd.MM.yyyy", { locale: de })}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">{(invoice.total / 100).toFixed(2)} €</p>
                        <Badge className={getStatusColor(invoice.status)}>
                          {getStatusLabel(invoice.status)}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4 flex-wrap">
                      <a
                        href={`/api/invoice/pdf?id=${invoice.id}`}
                        download={`Rechnung_${invoice.id}.pdf`}
                        className="inline-flex items-center justify-center rounded-md border border-input bg-background px-3 py-2 text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Herunterladen
                      </a>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadPDF(invoice.id, true)}
                        disabled={downloadingInvoiceId === invoice.id}
                        className="gap-2"
                      >
                        {downloadingInvoiceId === invoice.id ? "Wird geladen..." : "Im Browser öffnen"}
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleSendEmail(invoice.id)}
                        disabled={sendingInvoiceId === invoice.id}
                        className="gap-2 bg-green-600 hover:bg-green-700"
                      >
                        <Mail className="w-4 h-4" />
                        {sendingInvoiceId === invoice.id ? "Wird versendet..." : "Per E-Mail senden"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )
            }
          </Card>
        </div>
      </div>

      {showInvoiceEditor && selectedRequest && (
        <Dialog open={showInvoiceEditor} onOpenChange={setShowInvoiceEditor}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Neue Rechnung erstellen</DialogTitle>
            </DialogHeader>
            <InvoiceEditor
              requestId={selectedRequestId!}
              customerName={selectedRequest?.contactName || ""}
              customerEmail={selectedRequest?.contactEmail || ""}
              customerPostalCode={selectedRequest?.postalCode || ""}
              customerCity={selectedRequest?.city || ""}
              onSave={() => {
                setShowInvoiceEditor(false);
                invoicesQuery.refetch();
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </DashboardLayout>
  );
}
