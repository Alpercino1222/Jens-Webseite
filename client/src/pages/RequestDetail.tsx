import { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  ArrowLeft,
  Save,
  Calendar,
  MapPin,
  User,
  Phone,
  Mail,
  FileText,
  Loader2,
  Clock,
  Home,
  Sparkles,
  Leaf,
  Trash2,
  CheckCircle,
  Image,
  X,
} from "lucide-react";
import { DESIGN_CONFIG } from "../../../shared/siteConfig";

type RequestStatus = "neu" | "in_bearbeitung" | "angebot_gesendet" | "abgelehnt" | "erledigt";

const STATUS_COLORS: Record<RequestStatus, string> = {
  neu: "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200",
  in_bearbeitung: "bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-200",
  angebot_gesendet: "bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-200",
  abgelehnt: "bg-red-100 text-red-800 border-red-200 hover:bg-red-200",
  erledigt: "bg-green-100 text-green-800 border-green-200 hover:bg-green-200",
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
  gartenbau: "Gartenbau und Gartengestaltung",
  rollrasen: "Rollrasen verlegen",
  entruempelung: "Entrümpelung und Haushaltsauflösung",
};

const OBJECT_TYPE_LABELS: Record<string, string> = {
  privat: "Privat",
  gewerbe: "Gewerbe",
  hausverwaltung: "Hausverwaltung",
  oeffentlich: "Öffentlich",
  wohnung: "Wohnung",
  haus: "Haus",
  keller: "Keller",
  garage: "Garage",
};

const CLEANING_TYPE_LABELS: Record<string, string> = {
  unterhaltsreinigung: "Unterhaltsreinigung",
  treppenhaus: "Treppenhausreinigung",
  buero: "Büroreinigung",
  glas: "Glasreinigung",
  sonderreinigung: "Sonderreinigung",
};

const GARDEN_SIZE_LABELS: Record<string, string> = {
  klein: "Klein (bis 200 m²)",
  mittel: "Mittel (200-500 m²)",
  gross: "Groß (500-1000 m²)",
  sehr_gross: "Sehr groß (über 1000 m²)",
};

const GARDEN_SERVICE_LABELS: Record<string, string> = {
  rasen_maehen: "Rasen mähen",
  hecken_schneiden: "Hecken schneiden",
  baeume_schneiden: "Bäume/Sträucher schneiden",
  unkraut_entfernen: "Unkraut entfernen",
  bepflanzung: "Bepflanzung",
  bewaesserung: "Bewässerungssystem",
  neuanlage: "Neuanlage Garten",
  umgestaltung: "Umgestaltung",
  terrasse: "Terrasse/Pflasterarbeiten",
  wege: "Wege anlegen",
};

const CLEARANCE_SIZE_LABELS: Record<string, string> = {
  "1_raum": "1 Raum",
  "2_3_raeume": "2-3 Räume",
  "4_5_raeume": "4-5 Räume",
  "mehr_als_5": "Mehr als 5 Räume",
};

const ACCESSIBILITY_LABELS: Record<string, string> = {
  gut: "Gut zugänglich (Erdgeschoss/Aufzug)",
  eingeschraenkt: "Eingeschränkt (Treppen)",
  schwierig: "Schwierig (enge Treppen/kein Aufzug)",
};

const FREQUENCY_LABELS: Record<string, string> = {
  einmalig: "Einmalig",
  regelmaessig: "Regelmäßig",
};

const TIME_FRAME_LABELS: Record<string, string> = {
  sofort: "So schnell wie möglich",
  "1_2_wochen": "In 1-2 Wochen",
  "1_monat": "Innerhalb eines Monats",
  flexibel: "Flexibel / Nach Absprache",
};

export function RequestDetail() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const loginUrl = getLoginUrl();
  
  const requestId = parseInt(params.id || "0", 10);
  
  const { data: request, isLoading, refetch } = trpc.dashboard.getRequest.useQuery(
    { id: requestId },
    { enabled: !!user && user.role === "admin" && requestId > 0 }
  );
  
  const [internalNote, setInternalNote] = useState("");
  const [noteChanged, setNoteChanged] = useState(false);
  
  useEffect(() => {
    if (request?.internalNote) {
      setInternalNote(request.internalNote);
    }
  }, [request?.internalNote]);
  
  const updateStatusMutation = trpc.dashboard.updateStatus.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const updateNoteMutation = trpc.dashboard.updateNote.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      setNoteChanged(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Auth Loading
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Nicht eingeloggt oder kein Admin
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-destructive">Zugriff verweigert</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/">Zurück zur Startseite</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Anfrage nicht gefunden</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/dashboard">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Zurück zum Dashboard
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleStatusChange = (newStatus: RequestStatus) => {
    updateStatusMutation.mutate({ id: requestId, status: newStatus });
  };

  const handleSaveNote = () => {
    updateNoteMutation.mutate({ id: requestId, note: internalNote });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Zurück
                </Link>
              </Button>
              <div>
                <h1 className="text-lg font-semibold">Anfrage #{request.id}</h1>
                <p className="text-sm text-muted-foreground">
                  {new Date(request.createdAt).toLocaleDateString("de-DE", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Hauptinhalt */}
          <div className="lg:col-span-2 space-y-6">
            {/* Kontaktdaten */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Kontaktdaten
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">{request.contactName}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <a href={`mailto:${request.contactEmail}`} className="text-primary hover:underline">
                    {request.contactEmail}
                  </a>
                </div>
                {request.contactPhone && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <a href={`tel:${request.contactPhone}`} className="text-primary hover:underline">
                      {request.contactPhone}
                    </a>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{request.postalCode} {request.city}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>{TIME_FRAME_LABELS[request.timeFrame] || request.timeFrame}</span>
                </div>
              </CardContent>
            </Card>

            {/* Dienstleistungen */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Gewählte Dienstleistungen
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {(request.services as string[]).map((service) => (
                    <Badge key={service} variant="secondary" className="text-sm">
                      {SERVICE_LABELS[service] || service}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Gebäudereinigung Details */}
            {request.cleaningDetails && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Gebäudereinigung - Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {request.cleaningDetails.objectType && (
                    <div>
                      <span className="text-sm text-muted-foreground">Objektart:</span>
                      <p className="font-medium">{OBJECT_TYPE_LABELS[request.cleaningDetails.objectType] || request.cleaningDetails.objectType}</p>
                    </div>
                  )}
                  {request.cleaningDetails.cleaningTypes?.length > 0 && (
                    <div>
                      <span className="text-sm text-muted-foreground">Reinigungsarten:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {request.cleaningDetails.cleaningTypes.map((type: string) => (
                          <Badge key={type} variant="outline" className="text-xs">
                            {CLEANING_TYPE_LABELS[type] || type}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {request.cleaningDetails.frequency && (
                    <div>
                      <span className="text-sm text-muted-foreground">Häufigkeit:</span>
                      <p className="font-medium">{FREQUENCY_LABELS[request.cleaningDetails.frequency] || request.cleaningDetails.frequency}</p>
                    </div>
                  )}
                  {request.cleaningDetails.sizeDescription && (
                    <div>
                      <span className="text-sm text-muted-foreground">Größe/Beschreibung:</span>
                      <p className="font-medium">{request.cleaningDetails.sizeDescription}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Garten Details */}
            {request.gardenDetails && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Leaf className="w-5 h-5" />
                    Gartenarbeiten - Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {request.gardenDetails.objectType && (
                    <div>
                      <span className="text-sm text-muted-foreground">Objektart:</span>
                      <p className="font-medium">{OBJECT_TYPE_LABELS[request.gardenDetails.objectType] || request.gardenDetails.objectType}</p>
                    </div>
                  )}
                  {request.gardenDetails.gardenSize && (
                    <div>
                      <span className="text-sm text-muted-foreground">Gartengröße:</span>
                      <p className="font-medium">{GARDEN_SIZE_LABELS[request.gardenDetails.gardenSize] || request.gardenDetails.gardenSize}</p>
                    </div>
                  )}
                  {request.gardenDetails.services?.length > 0 && (
                    <div>
                      <span className="text-sm text-muted-foreground">Gewünschte Leistungen:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {request.gardenDetails.services.map((service: string) => (
                          <Badge key={service} variant="outline" className="text-xs">
                            {GARDEN_SERVICE_LABELS[service] || service}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {request.gardenDetails.frequency && (
                    <div>
                      <span className="text-sm text-muted-foreground">Häufigkeit:</span>
                      <p className="font-medium">{FREQUENCY_LABELS[request.gardenDetails.frequency] || request.gardenDetails.frequency}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Entrümpelung Details */}
            {request.clearanceDetails && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trash2 className="w-5 h-5" />
                    Entrümpelung - Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {request.clearanceDetails.objectType && (
                    <div>
                      <span className="text-sm text-muted-foreground">Objektart:</span>
                      <p className="font-medium">{OBJECT_TYPE_LABELS[request.clearanceDetails.objectType] || request.clearanceDetails.objectType}</p>
                    </div>
                  )}
                  {request.clearanceDetails.size && (
                    <div>
                      <span className="text-sm text-muted-foreground">Größe:</span>
                      <p className="font-medium">{CLEARANCE_SIZE_LABELS[request.clearanceDetails.size] || request.clearanceDetails.size}</p>
                    </div>
                  )}
                  {request.clearanceDetails.accessibility && (
                    <div>
                      <span className="text-sm text-muted-foreground">Zugänglichkeit:</span>
                      <p className="font-medium">{ACCESSIBILITY_LABELS[request.clearanceDetails.accessibility] || request.clearanceDetails.accessibility}</p>
                    </div>
                  )}
                  {request.clearanceDetails.preferredTimeFrame && (
                    <div>
                      <span className="text-sm text-muted-foreground">Gewünschter Zeitraum:</span>
                      <p className="font-medium">{request.clearanceDetails.preferredTimeFrame}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Zusätzliche Hinweise */}
            {request.additionalNotes && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Zusätzliche Hinweise vom Kunden
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap">{request.additionalNotes}</p>
                </CardContent>
              </Card>
            )}

            {/* Hochgeladene Fotos */}
            {request.photoUrls && (request.photoUrls as string[]).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Image className="w-5 h-5" />
                    Hochgeladene Fotos ({(request.photoUrls as string[]).length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {(request.photoUrls as string[]).map((url, index) => (
                      <a
                        key={index}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative group aspect-square rounded-lg overflow-hidden border hover:border-primary transition-colors"
                      >
                        <img
                          src={url}
                          alt={`Foto ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="text-white text-sm font-medium">Vergrößern</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Seitenleiste */}
          <div className="space-y-6">
            {/* Status */}
            <Card>
              <CardHeader>
                <CardTitle>Status ändern</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-2">
                  {(Object.keys(STATUS_LABELS) as RequestStatus[]).map((status) => (
                    <Button
                      key={status}
                      variant="outline"
                      className={`justify-start ${
                        request.status === status
                          ? STATUS_COLORS[status] + " border-2"
                          : ""
                      }`}
                      onClick={() => handleStatusChange(status)}
                      disabled={updateStatusMutation.isPending}
                    >
                      {request.status === status && (
                        <CheckCircle className="w-4 h-4 mr-2" />
                      )}
                      {STATUS_LABELS[status]}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Interne Notiz */}
            <Card>
              <CardHeader>
                <CardTitle>Interne Notiz</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  placeholder="Notizen für interne Zwecke..."
                  value={internalNote}
                  onChange={(e) => {
                    setInternalNote(e.target.value);
                    setNoteChanged(true);
                  }}
                  rows={5}
                />
                <Button
                  className="w-full"
                  onClick={handleSaveNote}
                  disabled={!noteChanged || updateNoteMutation.isPending}
                >
                  {updateNoteMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Notiz speichern
                </Button>
              </CardContent>
            </Card>

            {/* Zeitstempel */}
            <Card>
              <CardHeader>
                <CardTitle>Zeitstempel</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Erstellt:</span>
                  <span>
                    {new Date(request.createdAt).toLocaleDateString("de-DE", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status geändert:</span>
                  <span>
                    {new Date(request.statusChangedAt).toLocaleDateString("de-DE", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                {request.followUpSentAt && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Follow-up gesendet:</span>
                    <span>
                      {new Date(request.followUpSentAt).toLocaleDateString("de-DE", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                )}
                {request.reviewRequestSentAt && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Bewertung angefragt:</span>
                    <span>
                      {new Date(request.reviewRequestSentAt).toLocaleDateString("de-DE", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
