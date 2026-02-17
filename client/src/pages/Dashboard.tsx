import { useState } from "react";
import { Link, useLocation } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  RefreshCw,
  Filter,
  Calendar,
  MapPin,
  User,
  Phone,
  Mail,
  FileText,
  Loader2,
} from "lucide-react";
import { COMPANY_CONFIG } from "../../../shared/siteConfig";

type RequestStatus = "neu" | "in_bearbeitung" | "angebot_gesendet" | "abgelehnt" | "erledigt";

const STATUS_COLORS: Record<RequestStatus, string> = {
  neu: "bg-blue-100 text-blue-800 border-blue-200",
  in_bearbeitung: "bg-yellow-100 text-yellow-800 border-yellow-200",
  angebot_gesendet: "bg-purple-100 text-purple-800 border-purple-200",
  abgelehnt: "bg-red-100 text-red-800 border-red-200",
  erledigt: "bg-green-100 text-green-800 border-green-200",
};

const STATUS_LABELS: Record<RequestStatus, string> = {
  neu: "Neu",
  in_bearbeitung: "In Bearbeitung",
  angebot_gesendet: "Angebot gesendet",
  abgelehnt: "Abgelehnt",
  erledigt: "Erledigt",
};

const SERVICE_LABELS: Record<string, string> = {
  gebaeudereinigung: "Gebäudereinigung",
  gartenpflege: "Gartenpflege",
  gartenbau: "Gartenbau",
  rollrasen: "Rollrasen",
  entruempelung: "Entrümpelung",
};

export function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "alle">("alle");

  // Redirect to login if not authenticated
  if (!user || user.role !== "admin") {
    setLocation("/login");
    return null;
  }

  const { data: requests, isLoading, refetch } = trpc.dashboard.getRequests.useQuery(
    statusFilter === "alle" ? undefined : { status: statusFilter },
    { enabled: !!user && user.role === "admin" }
  );

  const { data: stats } = trpc.dashboard.getStats.useQuery(undefined, {
    enabled: !!user && user.role === "admin",
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-gray-600 mt-1">Anfragenverwaltung</p>
          </div>
          <Button onClick={() => refetch()} variant="outline" size="lg">
            <RefreshCw className="w-4 h-4 mr-2" />
            Aktualisieren
          </Button>
        </div>

        {/* Statistik-Karten */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">{stats?.total || 0}</div>
              <div className="text-sm text-muted-foreground">Gesamt</div>
            </CardContent>
          </Card>
          <Card className="border-blue-200 bg-blue-50/50">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-blue-800">{stats?.neu || 0}</div>
              <div className="text-sm text-blue-600">Neu</div>
            </CardContent>
          </Card>
          <Card className="border-yellow-200 bg-yellow-50/50">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-yellow-800">{stats?.in_bearbeitung || 0}</div>
              <div className="text-sm text-yellow-600">In Bearbeitung</div>
            </CardContent>
          </Card>
          <Card className="border-purple-200 bg-purple-50/50">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-purple-800">{stats?.angebot_gesendet || 0}</div>
              <div className="text-sm text-purple-600">Angebot gesendet</div>
            </CardContent>
          </Card>
          <Card className="border-green-200 bg-green-50/50">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-green-800">{stats?.erledigt || 0}</div>
              <div className="text-sm text-green-600">Erledigt</div>
            </CardContent>
          </Card>
          <Card className="border-red-200 bg-red-50/50">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-red-800">{stats?.abgelehnt || 0}</div>
              <div className="text-sm text-red-600">Abgelehnt</div>
            </CardContent>
          </Card>
        </div>

        {/* Filter */}
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filter:</span>
            </div>
            <Select
              value={statusFilter}
              onValueChange={(value) => setStatusFilter(value as RequestStatus | "alle")}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Status wählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="alle">Alle Anfragen</SelectItem>
                <SelectItem value="neu">Neu</SelectItem>
                <SelectItem value="in_bearbeitung">In Bearbeitung</SelectItem>
                <SelectItem value="angebot_gesendet">Angebot gesendet</SelectItem>
                <SelectItem value="abgelehnt">Abgelehnt</SelectItem>
                <SelectItem value="erledigt">Erledigt</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* Anfragen Liste */}
        <div className="space-y-4">
          {!requests || requests.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground">Keine Anfragen gefunden</p>
            </Card>
          ) : (
            requests.map((request) => (
              <Card key={request.id} className="p-6 hover:shadow-lg transition">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-lg font-semibold">{request.contactName}</h3>
                      <Badge className={STATUS_COLORS[request.status as RequestStatus]}>
                        {STATUS_LABELS[request.status as RequestStatus]}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="w-4 h-4" />
                        <span>{request.contactEmail}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="w-4 h-4" />
                        <span>{request.contactPhone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{request.postalCode} {request.city}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(request.createdAt).toLocaleDateString("de-DE")}</span>
                      </div>
                    </div>

                    {request.services && request.services.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {request.services.map((service: string) => (
                          <Badge key={service} variant="outline">
                            {SERVICE_LABELS[service] || service}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <Link href={`/dashboard/${request.id}`}>
                    <Button size="sm">
                      <FileText className="w-4 h-4 mr-2" />
                      Details
                    </Button>
                  </Link>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
