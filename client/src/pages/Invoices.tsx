import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { Plus, Search, Download } from "lucide-react";

export function InvoicesPage() {
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Rechnungen</h1>
          <Button size="lg" className="gap-2">
            <Plus className="w-4 h-4" />
            Neue Rechnung
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Anfragen Liste */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Anfragen</h2>

            {/* Suchfeld */}
            <div className="mb-4 relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Suchen..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Anfragen Liste */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredRequests.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  Keine Anfragen gefunden
                </p>
              ) : (
                filteredRequests.map((req) => (
                  <button
                    key={req.id}
                    onClick={() => setSelectedRequestId(req.id)}
                    className={`w-full text-left p-3 rounded-lg transition ${
                      selectedRequestId === req.id
                        ? "bg-blue-100 border-2 border-blue-500"
                        : "bg-gray-50 hover:bg-gray-100 border border-gray-200"
                    }`}
                  >
                    <p className="font-medium text-sm">{req.contactName}</p>
                    <p className="text-xs text-gray-600">{req.contactEmail}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(req.createdAt), "dd.MM.yyyy", {
                        locale: de,
                      })}
                    </p>
                  </button>
                ))
              )}
            </div>
          </Card>

          {/* Rechnungen Liste */}
          <div className="col-span-2">
            {selectedRequestId ? (
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">
                  Rechnungen für diese Anfrage
                </h2>

                {invoices.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">
                      Noch keine Rechnungen erstellt
                    </p>
                    <Button size="sm">Neue Rechnung erstellen</Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {invoices.map((invoice) => (
                      <div
                        key={invoice.id}
                        className="border rounded-lg p-4 hover:bg-gray-50 transition"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-mono font-semibold">
                              {invoice.invoiceNumber}
                            </p>
                            <p className="text-sm text-gray-600">
                              {format(new Date(invoice.invoiceDate), "dd.MM.yyyy", {
                                locale: de,
                              })}
                            </p>
                            <p className="text-sm font-semibold mt-2">
                              {(invoice.total / 100).toFixed(2)} €
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(invoice.status)}>
                              {getStatusLabel(invoice.status)}
                            </Badge>
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1"
                            >
                              <Download className="w-4 h-4" />
                              PDF
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ) : (
              <Card className="p-6 flex items-center justify-center h-96">
                <p className="text-gray-500">
                  Wähle eine Anfrage aus, um Rechnungen zu verwalten
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
