import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";

export function AdminTransfer() {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  const acceptTransferMutation = trpc.team.acceptAdminTransfer.useMutation();

  useEffect(() => {
    const acceptTransfer = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const token = params.get("token");

        if (!token) {
          setStatus("error");
          setMessage("Kein Transfer-Token gefunden");
          return;
        }

        if (!user) {
          setStatus("error");
          setMessage("Bitte melden Sie sich an, um die Admin-Übergabe zu akzeptieren");
          return;
        }

        await acceptTransferMutation.mutateAsync({ token });
        setStatus("success");
        setMessage("Admin-Übergabe erfolgreich! Sie sind jetzt Administrator.");
        setTimeout(() => setLocation("/dashboard"), 3000);
      } catch (error: any) {
        setStatus("error");
        setMessage(error.message || "Fehler bei der Admin-Übergabe");
      }
    };

    acceptTransfer();
  }, [user]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {status === "loading" && (
            <>
              <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
              <CardTitle>Admin-Übergabe wird verarbeitet...</CardTitle>
            </>
          )}
          {status === "success" && (
            <>
              <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <CardTitle className="text-green-600">Erfolgreich!</CardTitle>
            </>
          )}
          {status === "error" && (
            <>
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <CardTitle className="text-destructive">Fehler</CardTitle>
            </>
          )}
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-muted-foreground">{message}</p>
          {status === "success" && (
            <p className="text-sm text-muted-foreground">
              Sie werden in Kürze zum Dashboard weitergeleitet...
            </p>
          )}
          {status === "error" && (
            <Button asChild className="w-full">
              <a href="/dashboard">Zum Dashboard</a>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
