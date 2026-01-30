import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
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
  LogIn,
  LayoutDashboard,
  LogOut,
  Users,
} from "lucide-react";
import { COMPANY_CONFIG, DESIGN_CONFIG } from "../../../shared/siteConfig";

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
  const { user, loading: authLoading } = useAuth();
  const loginUrl = getLoginUrl();
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "alle">("alle");
  
  const { data: requests, isLoading, refetch } = trpc.dashboard.getRequests.useQuery(
    statusFilter === "alle" ? undefined : { status: statusFilter },
    { enabled: !!user && user.role === "admin" }
  );
  
  const { data: stats } = trpc.dashboard.getStats.useQuery(undefined, {
    enabled: !!user && user.role === "admin",
  });

  // Auth Loading
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Nicht eingeloggt
  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <LayoutDashboard className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Betreiber-Dashboard</CardTitle>
            <p className="text-muted-foreground mt-2">
              Bitte melden Sie sich an, um auf das Dashboard zuzugreifen.
            </p>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" size="lg">
              <a href={loginUrl}>
                <LogIn className="w-4 h-4 mr-2" />
                Anmelden
              </a>
            </Button>
            <div className="mt-4 text-center">
              <Link href="/" className="text-sm text-muted-foreground hover:text-primary">
                ← Zurück zur Startseite
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Kein Admin
  if (user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-destructive">Zugriff verweigert</CardTitle>
            <p className="text-muted-foreground mt-2">
              Sie haben keine Berechtigung, auf das Dashboard zuzugreifen.
            </p>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Zurück zur Startseite
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <img
                  src={DESIGN_CONFIG.logo}
                  alt={DESIGN_CONFIG.logoAlt}
                  className="h-10 w-auto"
                />
              </Link>
              <div>
                <h1 className="text-lg font-semibold">Dashboard</h1>
                <p className="text-sm text-muted-foreground">Anfragenverwaltung</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden sm:block">
                {user.name || user.email}
              </span>
              <Link href="/team-management">
                <Button variant="outline" size="sm">
                  <Users className="w-4 h-4" />
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCw className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  // Logout durch Cookie löschen
                  document.cookie = "session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
                  window.location.href = "/";
                }}
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-6">
        {/* Statistik-Karten */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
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
        <div className="flex items-center gap-4 mb-6">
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

        {/* Anfragen-Liste */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : requests && requests.length > 0 ? (
          <div className="space-y-4">
            {requests.map((request) => (
              <Link key={request.id} href={`/dashboard/${request.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      {/* Linke Seite: Hauptinfos */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge className={STATUS_COLORS[request.status as RequestStatus]}>
                            {STATUS_LABELS[request.status as RequestStatus]}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            #{request.id}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2 mb-1">
                          <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <span className="font-medium truncate">{request.contactName}</span>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            {(request.services as string[]).map(s => SERVICE_LABELS[s] || s).join(", ")}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {request.postalCode} {request.city}
                          </span>
                        </div>
                      </div>
                      
                      {/* Rechte Seite: Datum & Kontakt */}
                      <div className="flex flex-col items-end gap-1 text-sm">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {new Date(request.createdAt).toLocaleDateString("de-DE", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          })}
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Mail className="w-3 h-3" />
                          <span className="truncate max-w-[150px]">{request.contactEmail}</span>
                        </div>
                        {request.contactPhone && (
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Phone className="w-3 h-3" />
                            {request.contactPhone}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">Keine Anfragen gefunden</h3>
              <p className="text-muted-foreground">
                {statusFilter === "alle"
                  ? "Es sind noch keine Anfragen eingegangen."
                  : `Keine Anfragen mit Status "${STATUS_LABELS[statusFilter as RequestStatus]}".`}
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
