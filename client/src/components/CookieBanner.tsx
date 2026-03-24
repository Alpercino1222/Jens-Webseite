import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const COOKIE_CONSENT_KEY = "j-company-cookie-consent";

type ConsentState = "accepted" | "declined" | null;

export function CookieBanner() {
  const [consent, setConsent] = useState<ConsentState>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(COOKIE_CONSENT_KEY) as ConsentState | null;
    if (!stored) {
      // Kurze Verzögerung, damit die Seite zuerst lädt
      const timer = setTimeout(() => setVisible(true), 500);
      return () => clearTimeout(timer);
    } else {
      setConsent(stored);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, "accepted");
    setConsent("accepted");
    setVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, "declined");
    setConsent("declined");
    setVisible(false);
  };

  if (!visible || consent !== null) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6">
      <div className="max-w-4xl mx-auto bg-gray-900 border border-gray-700 rounded-xl shadow-2xl p-5 md:p-6">
        <div className="flex flex-col gap-4">
          {/* Header */}
          <div className="flex items-start gap-3">
            <span className="text-2xl">🍪</span>
            <div>
              <h3 className="text-white font-semibold text-base mb-1">
                Diese Website verwendet Cookies
              </h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                Wir verwenden Cookies, um die Nutzung unserer Website zu verbessern und Ihnen eine optimale Erfahrung zu bieten.
                Dazu gehören technisch notwendige Cookies für den Betrieb der Website.
              </p>
            </div>
          </div>

          {/* Details */}
          {showDetails && (
            <div className="bg-gray-800 rounded-lg p-4 text-sm text-gray-300 space-y-2">
              <div>
                <strong className="text-white">Notwendige Cookies</strong>
                <p>Diese Cookies sind für den Betrieb der Website erforderlich und können nicht deaktiviert werden. Sie speichern z.B. Ihre Login-Session.</p>
              </div>
              <div>
                <strong className="text-white">Funktionale Cookies</strong>
                <p>Diese Cookies ermöglichen erweiterte Funktionen wie das Speichern Ihrer Einstellungen und Präferenzen.</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex gap-2 flex-wrap">
              <Button
                onClick={handleAccept}
                className="bg-green-600 hover:bg-green-700 text-white font-medium px-6"
              >
                Alle akzeptieren
              </Button>
              <Button
                onClick={handleDecline}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white"
              >
                Nur notwendige
              </Button>
            </div>
            <div className="flex gap-3 text-xs text-gray-400">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="hover:text-gray-200 underline underline-offset-2"
              >
                {showDetails ? "Weniger anzeigen" : "Details anzeigen"}
              </button>
              <span>·</span>
              <Link href="/datenschutz" className="hover:text-gray-200 underline underline-offset-2">
                Datenschutzerklärung
              </Link>
              <span>·</span>
              <Link href="/impressum" className="hover:text-gray-200 underline underline-offset-2">
                Impressum
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
