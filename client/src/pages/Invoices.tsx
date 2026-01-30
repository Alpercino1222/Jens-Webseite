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
import { Plus, Search, Download } from "lucide-react";
import { InvoiceEditor } from "@/components/InvoiceEditor";
import { toast } from "sonner";

export function InvoicesPage() {
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showInvoiceEditor, setShowInvoiceEditor] = useState(false);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<number | null>(null);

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

  const handleDownloadPDF = async (invoiceId: number) => {
    try {
      setDownloadingInvoiceId(invoiceId);
      
      // Rufe die Export-Funktion direkt auf
      const response = await fetch(`/api/trpc/invoiceExport.exportPDF?input=${JSON.stringify({invoiceId})}`);
      
      if (!response.ok) {
        toast.error("PDF konnte nicht generiert werden");
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `Rechnung-${invoiceId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success("PDF heruntergeladen");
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
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Rechnungen</h1>
          <Button 
            size="lg" 
            className="gap-2"
            onClick={() => setShowInvoiceEditor(true)}
            disabled={!selectedRequestId}
          >
            <Plus className="w-4 h-4" />
            Neue Rechnung
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Anfragen Liste */}
          <Card className="p-4">
            <h2 className="font-bold mb-4">Anfragen</h2>
            <div className="relative mb-4">
              <Search className="absolute left-2 top-2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Suchen..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredRequests.map((req) => (
                <button
                  key={req.id}
                  onClick={() => setSelectedRequestId(req.id)}
                  className={`w-full text-left p-3 rounded-lg border-2 transition ${
                    selectedRequestId === req.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <p className="font-medium text-sm break-words">{req.contactName}</p>
                  <p className="text-xs text-gray-600 break-words">{req.contactEmail}</p>
                  <p className="text-xs text-gray-500">
                    {format(new Date(req.createdAt), "dd.MM.yyyy", { locale: de })}
                  </p>
                </button>
              ))}
            </div>
          </Card>

          {/* Rechnungen für Anfrage */}
          <div className="md:col-span-2">
            {selectedRequest ? (
              <Card className="p-6">
                <h2 className="font-bold mb-4">Rechnungen für diese Anfrage</h2>
                {invoices.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">Noch keine Rechnungen erstellt</p>
                    <Button 
                      onClick={() => setShowInvoiceEditor(true)}
                      className="gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Neue Rechnung erstellen
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {invoices.map((invoice) => (
                      <div
                        key={invoice.id}
                        className="border rounded-lg p-4 flex justify-between items-center"
                      >
                        <div>
                          <p className="font-mono font-semibold">{invoice.invoiceNumber}</p>
                          <p className="text-sm text-gray-600">
                            {format(new Date(invoice.invoiceDate), "dd.MM.yyyy", { locale: de })}
                          </p>
                          <p className="font-semibold mt-2">
                            {(invoice.total / 100).toFixed(2)} €
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={getStatusColor(invoice.status)}>
                            {getStatusLabel(invoice.status)}
                          </Badge>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1"
                            onClick={() => handleDownloadPDF(invoice.id)}
                            disabled={downloadingInvoiceId === invoice.id}
                          >
                            <Download className="w-4 h-4" />
                            PDF
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ) : (
              <Card className="p-6 text-center text-gray-500">
                Wähle eine Anfrage aus, um Rechnungen zu verwalten
              </Card>
            )}
          </div>
        </div>

        {/* Invoice Editor Modal */}
        <Dialog open={showInvoiceEditor} onOpenChange={setShowInvoiceEditor}>
          <DialogContent className="max-w-4xl max-h-96 overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Neue Rechnung erstellen</DialogTitle>
            </DialogHeader>
            {selectedRequest && (
              <InvoiceEditor
                requestId={selectedRequestId!}
                customerName={selectedRequest.contactName}
                customerEmail={selectedRequest.contactEmail}
                customerPhone={selectedRequest.contactPhone || ""}
                customerPostalCode={selectedRequest.postalCode || ""}
                customerCity={selectedRequest.city || ""}
                onSave={() => {
                  setShowInvoiceEditor(false);
                  invoicesQuery.refetch();
                }}
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
