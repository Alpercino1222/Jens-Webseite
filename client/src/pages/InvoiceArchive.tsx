import { useState, useMemo } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { Search, Download, Send, Check } from "lucide-react";
import { toast } from "sonner";

type SortField = "invoiceNumber" | "invoiceDate" | "total" | "status";
type SortOrder = "asc" | "desc";

export function InvoiceArchivePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("invoiceDate");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [actioningInvoiceId, setActioningInvoiceId] = useState<number | null>(null);

  // Hole alle Rechnungen
  const invoicesQuery = trpc.invoice.getAll.useQuery();
  const allInvoices = invoicesQuery.data || [];

  // Mutations für Status-Updates
  const sendInvoiceMutation = trpc.invoiceSend.sendInvoice.useMutation();
  const markAsPaidMutation = trpc.invoiceSend.markAsPaid.useMutation();
  const deleteInvoiceMutation = trpc.invoice.delete.useMutation();

  // Filtere und sortiere Rechnungen
  const filteredInvoices = useMemo(() => {
    let filtered = allInvoices.filter((inv) => {
      const matchesSearch =
        inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.customerName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || inv.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    // Sortiere
    filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (sortField === "total") {
        aVal = a.total;
        bVal = b.total;
      }

      if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
      if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [allInvoices, searchTerm, statusFilter, sortField, sortOrder]);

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

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  const handleSendInvoice = async (invoiceId: number) => {
    try {
      setActioningInvoiceId(invoiceId);
      await sendInvoiceMutation.mutateAsync({ invoiceId });
      toast.success("Rechnung versendet");
      invoicesQuery.refetch();
    } catch (error) {
      toast.error("Fehler beim Versenden");
      console.error(error);
    } finally {
      setActioningInvoiceId(null);
    }
  };

  const handleMarkAsPaid = async (invoiceId: number) => {
    try {
      setActioningInvoiceId(invoiceId);
      await markAsPaidMutation.mutateAsync({ invoiceId });
      toast.success("Rechnung als bezahlt markiert");
      invoicesQuery.refetch();
    } catch (error) {
      toast.error("Fehler beim Aktualisieren");
      console.error(error);
    } finally {
      setActioningInvoiceId(null);
    }
  };

  const handleDeleteInvoice = async (invoiceId: number) => {
    try {
      setActioningInvoiceId(invoiceId);
      await deleteInvoiceMutation.mutateAsync({ invoiceId });
      toast.success("Rechnung gelöscht");
      invoicesQuery.refetch();
    } catch (error) {
      toast.error("Fehler beim Löschen");
      console.error(error);
    } finally {
      setActioningInvoiceId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Rechnungs-Archiv</h1>
          <p className="text-gray-600 mt-2">
            Alle erstellten Rechnungen im Überblick
          </p>
        </div>

        {/* Filter und Suche */}
        <Card className="p-6">
          <div className="grid grid-cols-3 gap-4">
            {/* Suchfeld */}
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Rechnungsnummer oder Kunde..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg bg-white"
            >
              <option value="all">Alle Status</option>
              <option value="draft">Entwurf</option>
              <option value="sent">Versendet</option>
              <option value="paid">Bezahlt</option>
              <option value="cancelled">Storniert</option>
            </select>

            {/* Info */}
            <div className="text-right flex items-center justify-end">
              <p className="text-sm text-gray-600">
                {filteredInvoices.length} Rechnungen
              </p>
            </div>
          </div>
        </Card>

        {/* Rechnungen Tabelle */}
        <Card className="p-6">
          {filteredInvoices.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">Keine Rechnungen gefunden</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">
                      <button
                        onClick={() => toggleSort("invoiceNumber")}
                        className="font-semibold hover:text-blue-600 flex items-center gap-2"
                      >
                        Rechnungsnummer
                        {sortField === "invoiceNumber" && (
                          <span>{sortOrder === "asc" ? "↑" : "↓"}</span>
                        )}
                      </button>
                    </th>
                    <th className="text-left py-3 px-4">Kunde</th>
                    <th className="text-left py-3 px-4">
                      <button
                        onClick={() => toggleSort("invoiceDate")}
                        className="font-semibold hover:text-blue-600 flex items-center gap-2"
                      >
                        Datum
                        {sortField === "invoiceDate" && (
                          <span>{sortOrder === "asc" ? "↑" : "↓"}</span>
                        )}
                      </button>
                    </th>
                    <th className="text-right py-3 px-4">
                      <button
                        onClick={() => toggleSort("total")}
                        className="font-semibold hover:text-blue-600 flex items-center gap-2 ml-auto"
                      >
                        Betrag
                        {sortField === "total" && (
                          <span>{sortOrder === "asc" ? "↑" : "↓"}</span>
                        )}
                      </button>
                    </th>
                    <th className="text-center py-3 px-4">
                      <span className="font-semibold">Status</span>
                    </th>
                    <th className="text-right py-3 px-4">
                      <span className="font-semibold">Aktionen</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-mono font-semibold">
                        {invoice.invoiceNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium">{invoice.customerName}</p>
                          <p className="text-sm text-gray-600">
                            {invoice.customerEmail}
                          </p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {format(new Date(invoice.invoiceDate), "dd.MM.yyyy", {
                          locale: de,
                        })}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold">
                        {(invoice.total / 100).toFixed(2)} €
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Badge className={getStatusColor(invoice.status)}>
                          {getStatusLabel(invoice.status)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end gap-2 flex-wrap">
                          {invoice.status === "draft" && (
                            <Button
                              size="sm"
                              className="gap-1 bg-blue-600 hover:bg-blue-700"
                              onClick={() => handleSendInvoice(invoice.id)}
                              disabled={actioningInvoiceId === invoice.id}
                              title="Rechnung versenden"
                            >
                              <Send className="w-4 h-4" />
                              Versenden
                            </Button>
                          )}
                          {invoice.status === "sent" && (
                            <Button
                              size="sm"
                              className="gap-1 bg-green-600 hover:bg-green-700"
                              onClick={() => handleMarkAsPaid(invoice.id)}
                              disabled={actioningInvoiceId === invoice.id}
                              title="Als bezahlt markieren"
                            >
                              <Check className="w-4 h-4" />
                              Bezahlt
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="gap-1 text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteInvoice(invoice.id)}
                            disabled={actioningInvoiceId === invoice.id}
                            title="Rechnung löschen"
                          >
                            {actioningInvoiceId === invoice.id ? "Wird gelöscht..." : "Löschen"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Statistiken */}
        <div className="grid grid-cols-4 gap-4">
          <Card className="p-6 text-center">
            <p className="text-gray-600 text-sm">Entwürfe</p>
            <p className="text-3xl font-bold mt-2">
              {allInvoices.filter((inv) => inv.status === "draft").length}
            </p>
          </Card>
          <Card className="p-6 text-center">
            <p className="text-gray-600 text-sm">Versendet</p>
            <p className="text-3xl font-bold mt-2">
              {allInvoices.filter((inv) => inv.status === "sent").length}
            </p>
          </Card>
          <Card className="p-6 text-center">
            <p className="text-gray-600 text-sm">Bezahlt</p>
            <p className="text-3xl font-bold mt-2">
              {allInvoices.filter((inv) => inv.status === "paid").length}
            </p>
          </Card>
          <Card className="p-6 text-center">
            <p className="text-gray-600 text-sm">Gesamtvolumen</p>
            <p className="text-3xl font-bold mt-2">
              {(
                allInvoices.reduce((sum, inv) => sum + inv.total, 0) / 100
              ).toFixed(2)}{" "}
              €
            </p>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
